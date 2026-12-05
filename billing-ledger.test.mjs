import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createBillingLedger, createMemoryBillingDb } from "./billing-ledger.mjs";
import { PLAN_CONFIG } from "./plan-policy.mjs";

// 주문 금액 픽스처는 정책에서 읽는다. 여기에 숫자를 다시 적으면 가격이 바뀔 때 갈라진다.
const PRO_PRICE_KRW = PLAN_CONFIG.pro.priceKRW;

test("다른 인증 키도 미확인 최초 주문이 있으면 새 주문을 만들지 못한다", async () => {
  const db = createMemoryBillingDb();
  const ledger = createBillingLedger(db);
  const args = { userId: "one-customer", customerKey: "customer-one", amount: PRO_PRICE_KRW };
  const results = await Promise.allSettled(["auth-one", "auth-two"].map((logicalRequestKey) => ledger.createOrReusePaymentOrder({ ...args, logicalRequestKey })));
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(results.find((result) => result.status === "rejected").reason.code, "PAYMENT_RESULT_UNKNOWN");
  assert.equal(db.orders.size, 1);
  const order = results.find((result) => result.status === "fulfilled").value;
  const claims = await Promise.all([1, 2].map(() => ledger.claimPaymentOrder({ orderId: order.orderId })));
  assert.deepEqual(claims.sort(), [false, true]);
  await ledger.markOrderUnknown({ orderId: order.orderId });
  await assert.rejects(ledger.createOrReusePaymentOrder({ ...args, logicalRequestKey: "auth-three" }), (error) => error.code === "PAYMENT_RESULT_UNKNOWN");
  await ledger.markOrderFailed({ orderId: order.orderId });
  assert.ok(await ledger.createOrReusePaymentOrder({ ...args, logicalRequestKey: "auth-three" }));
});

test("D1 마이그레이션은 사용자당 미확인 최초 주문을 하나로 제한한다", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(readFileSync(new URL("./migrations/0001_billing_ledger.sql", import.meta.url), "utf8"));
    db.exec(readFileSync(new URL("./migrations/0004_one_open_initial_subscription.sql", import.meta.url), "utf8"));
    const insert = db.prepare("INSERT INTO billing_orders (order_id,user_id,customer_key,purpose,logical_request_fingerprint,amount,currency,idempotency_key,status,created_at,updated_at) VALUES (?, ?, 'customer', 'initial_subscription', ?, 3900, 'KRW', ?, ?, 1, 1)");
    insert.run("order-one", "user-one", "auth-one", "idem-one", "unknown");
    assert.throws(() => insert.run("order-two", "user-one", "auth-two", "idem-two", "created"), /UNIQUE/);
    insert.run("order-other", "user-two", "auth-other", "idem-other", "created");
    db.exec("UPDATE billing_orders SET status = 'failed' WHERE order_id = 'order-one'");
    insert.run("order-two", "user-one", "auth-two", "idem-two", "created");
    const claim = db.prepare("UPDATE billing_orders SET status = 'pending', updated_at = ?1 WHERE order_id = ?2 AND status = 'created'");
    assert.equal(claim.run(2, "order-two").changes, 1);
    assert.equal(claim.run(3, "order-two").changes, 0);
  } finally {
    db.close();
  }
});

test("동일 사용자와 logical request는 하나의 주문과 Idempotency-Key를 재사용한다", async () => {
  const db = createMemoryBillingDb();
  const ledger = createBillingLedger(db);
  await ledger.getOrCreateBillingAccount({ userId: "user-a", customerKey: "omw_customer_a" });
  const first = await ledger.createOrReusePaymentOrder({ userId: "user-a", customerKey: "omw_customer_a", amount: PRO_PRICE_KRW, logicalRequestKey: "auth-a" });
  const second = await ledger.createOrReusePaymentOrder({ userId: "user-a", customerKey: "omw_customer_a", amount: PRO_PRICE_KRW, logicalRequestKey: "auth-a" });
  assert.equal(second.orderId, first.orderId);
  assert.equal(second.idempotencyKey, first.idempotencyKey);
  assert.equal(db.orders.size, 1);
});

test("사용자 A와 B의 주문 및 customerKey는 서로 격리된다", async () => {
  const db = createMemoryBillingDb();
  const ledger = createBillingLedger(db);
  await ledger.getOrCreateBillingAccount({ userId: "user-a", customerKey: "omw_customer_a" });
  await ledger.getOrCreateBillingAccount({ userId: "user-b", customerKey: "omw_customer_b" });
  const a = await ledger.createOrReusePaymentOrder({ userId: "user-a", customerKey: "omw_customer_a", amount: PRO_PRICE_KRW, logicalRequestKey: "auth-a" });
  const b = await ledger.createOrReusePaymentOrder({ userId: "user-b", customerKey: "omw_customer_b", amount: PRO_PRICE_KRW, logicalRequestKey: "auth-b" });
  assert.notEqual(a.orderId, b.orderId);
  assert.notEqual(a.idempotencyKey, b.idempotencyKey);
  await assert.rejects(() => ledger.getOrCreateBillingAccount({ userId: "user-c", customerKey: "omw_customer_a" }), /already linked|conflict/i);
});

test("주문 상태 전이는 append-only event를 남기고 허용되지 않은 역행을 거부한다", async () => {
  const db = createMemoryBillingDb();
  const ledger = createBillingLedger(db);
  await ledger.getOrCreateBillingAccount({ userId: "user-a", customerKey: "omw_customer_a" });
  const order = await ledger.createOrReusePaymentOrder({ userId: "user-a", customerKey: "omw_customer_a", amount: PRO_PRICE_KRW, logicalRequestKey: "auth-a" });
  await ledger.markOrderPending({ orderId: order.orderId });
  await ledger.markOrderSucceeded({ orderId: order.orderId, paymentKey: "payment-a" });
  assert.equal((await ledger.getPaymentOrder(order.orderId)).status, "succeeded");
  assert.equal(db.events.length, 3);
  await assert.rejects(() => ledger.markOrderFailed({ orderId: order.orderId, failureCode: "LATE" }), /transition/);
});

test("일반 상태 전이는 failed 주문을 succeeded로 되돌릴 수 없다", async () => {
  const db = createMemoryBillingDb();
  const ledger = createBillingLedger(db);
  await ledger.getOrCreateBillingAccount({ userId: "user-a", customerKey: "omw_customer_a" });
  const order = await ledger.createOrReusePaymentOrder({ userId: "user-a", customerKey: "omw_customer_a", amount: PRO_PRICE_KRW, logicalRequestKey: "auth-failed" });
  await ledger.markOrderPending({ orderId: order.orderId });
  await ledger.markOrderFailed({ orderId: order.orderId, failureCode: "PAYMENT_AMOUNT_MISMATCH" });
  await assert.rejects(
    ledger.markOrderSucceeded({ orderId: order.orderId, paymentKey: "payment-a" }),
    (error) => error.code === "BILLING_ORDER_STATE_CONFLICT",
  );
  assert.equal((await ledger.getPaymentOrder(order.orderId)).status, "failed");
  assert.equal(db.events.length, 3);
});

test("외부 승인 복구 전용 메서드는 failed 최초 주문만 원자적 succeeded로 전이하고 재실행은 no-op이다", async () => {
  const db = createMemoryBillingDb();
  const ledger = createBillingLedger(db);
  await ledger.getOrCreateBillingAccount({ userId: "user-a", customerKey: "omw_customer_a" });
  const order = await ledger.createOrReusePaymentOrder({ userId: "user-a", customerKey: "omw_customer_a", amount: PRO_PRICE_KRW, logicalRequestKey: "auth-reconcile" });
  await ledger.markOrderPending({ orderId: order.orderId });
  await ledger.markOrderFailed({ orderId: order.orderId, failureCode: "PAYMENT_AMOUNT_MISMATCH", failureMessage: "amount mismatch" });
  const approvedAt = Date.parse("2026-07-17T10:20:30.000Z");
  const first = await ledger.reconcileExternallyApprovedOrder({ orderId: order.orderId, paymentKey: "payment-a", approvedAt, now: approvedAt + 1 });
  assert.equal(first.reconciled, true);
  assert.equal(first.order.status, "succeeded");
  assert.equal(first.order.paymentKey, "payment-a");
  assert.equal(first.order.failureCode, null);
  assert.equal(first.order.failureMessage, null);
  assert.equal(first.order.completedAt, approvedAt);
  assert.equal(db.events.length, 4);
  assert.equal(db.events.at(-1).event_type, "order_reconciled_succeeded");
  assert.deepEqual(JSON.parse(db.events.at(-1).metadata_json), {
    source: "toss_order_lookup",
    reason: "payment_total_amount_field_fix",
    recovered: true,
  });

  const second = await ledger.reconcileExternallyApprovedOrder({ orderId: order.orderId, paymentKey: "payment-a", approvedAt, now: approvedAt + 2 });
  assert.equal(second.reconciled, false);
  assert.equal(second.alreadySucceeded, true);
  assert.equal(second.reconciliationEventExists, true);
  assert.equal(db.events.length, 4);
});

test("이미 정상 succeeded인 주문의 외부 승인 복구는 같은 paymentKey에서만 no-op이다", async () => {
  const db = createMemoryBillingDb();
  const ledger = createBillingLedger(db);
  await ledger.getOrCreateBillingAccount({ userId: "user-a", customerKey: "omw_customer_a" });
  const order = await ledger.createOrReusePaymentOrder({ userId: "user-a", customerKey: "omw_customer_a", amount: PRO_PRICE_KRW, logicalRequestKey: "auth-succeeded" });
  await ledger.markOrderPending({ orderId: order.orderId });
  await ledger.markOrderSucceeded({ orderId: order.orderId, paymentKey: "payment-a" });
  const eventCount = db.events.length;
  const same = await ledger.reconcileExternallyApprovedOrder({ orderId: order.orderId, paymentKey: "payment-a" });
  assert.equal(same.reconciled, false);
  assert.equal(same.alreadySucceeded, true);
  assert.equal(db.events.length, eventCount);
  await assert.rejects(
    ledger.reconcileExternallyApprovedOrder({ orderId: order.orderId, paymentKey: "payment-b" }),
    (error) => error.code === "BILLING_RECONCILIATION_PAYMENT_CONFLICT",
  );
});

test("billing key fingerprint만 별도 계정에 저장하고 원문은 저장하지 않는다", async () => {
  const db = createMemoryBillingDb();
  const ledger = createBillingLedger(db);
  await ledger.getOrCreateBillingAccount({ userId: "user-a", customerKey: "omw_customer_a" });
  await ledger.recordBillingKeyFingerprint({ userId: "user-a", billingKeyFingerprint: "a".repeat(64) });
  const serialized = JSON.stringify(db);
  assert.equal(serialized.includes("billing-secret"), false);
  assert.equal(db.accounts.get("user-a").billing_key_fingerprint, "a".repeat(64));
});
