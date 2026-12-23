import test from "node:test";
import assert from "node:assert/strict";
import {
  ENERGY_LEDGER_SCHEMA_VERSION,
  EnergyLedgerError,
  STATE_KEY,
  RESERVATION_TTL_MS,
  claimCheer, commitEnergy, getEnergyUsage, getLedgerPeriod, listTransactions,
  releaseEnergy, reserveEnergy, resetLedgerForPlan,
} from "./energy-ledger.mjs";
import { AI_FEATURE_LIMITS, PRO_ONLY_LOCK_REASON } from "./plan-policy.mjs";
import { EnergyLedgerObject } from "./energy-ledger-object.mjs";

// DO storage.transaction을 흉내 내는 최소 저장소. 순서 보장을 위해 연산을 직렬화한다.
function memoryStorage() {
  const values = new Map();
  return {
    values,
    async get(key) {
      const value = values.get(key);
      return value === undefined ? undefined : structuredClone(value);
    },
    async put(key, value) {
      values.set(key, structuredClone(value));
    },
    async delete(key) {
      values.delete(key);
    },
    async list({ prefix = "" } = {}) {
      const result = new Map();
      for (const [key, value] of [...values.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
        if (key.startsWith(prefix)) result.set(key, structuredClone(value));
      }
      return result;
    },
  };
}

// 2026-03-15 12:00 KST
const MARCH = Date.UTC(2026, 2, 15, 3, 0, 0);

const opts = (requestId = "one", action = "companion_chat", now = MARCH) => ({ plan: "pro", requestId, action, now });
const DAY = 86_400_000;

async function run(storage, options) {
  const reserved = await reserveEnergy(storage, options);
  assert.equal(reserved.shouldExecute, true);
  return (await commitEnergy(storage, options)).usage;
}

test("가입·조회만으로 지급되거나 거래가 생기지 않는다", async () => {
  const store = memoryStorage();
  for (const plan of ["free", "pro", "pro"]) {
    const result = await getEnergyUsage(store, { plan, now: MARCH });
    assert.equal(result.schemaVersion, ENERGY_LEDGER_SCHEMA_VERSION);
    assert.equal(result.diaryBook.allowed, plan === "pro");
    assert.equal(result.diaryBook.lockReason, plan === "pro" ? "" : PRO_ONLY_LOCK_REASON);
    assert.deepEqual(Object.keys(result.features), Object.keys(AI_FEATURE_LIMITS));
    assert.doesNotMatch(JSON.stringify(result), /balance|cost|credit|amount|purchase|remaining/i);
  }
  assert.deepEqual(await listTransactions(store), []);
});

for (const [action, limits] of Object.entries(AI_FEATURE_LIMITS)) {
  test(action + " 이용은 해당 기능만 한 번 집계하고 다른 기능에 영향을 주지 않는다", async () => {
    const store = memoryStorage();
    const usage = await run(store, opts("only", action));
    for (const [name, feature] of Object.entries(usage.features)) {
      assert.equal(feature.daily.used, Number(name === action));
      assert.equal(feature.monthly.used, Number(name === action));
      assert.equal(feature.daily.reserved, 0);
    }
    const [event] = await listTransactions(store);
    assert.equal(event.type, "feature_use");
    assert.equal(event.reason, action);
    assert.equal(event.amount, undefined);
  });

  test(action + " 한도는 진행 중인 요청까지 포함하고 실패 시 해당 자리만 복구한다", async () => {
    const store = memoryStorage();
    for (let i = 0; i < limits.daily; i++) await reserveEnergy(store, opts("req-" + i, action));
    const last = opts("blocked", action);
    await assert.rejects(reserveEnergy(store, last), { code: "FEATURE_REQUEST_PENDING", status: 429, message: /처리 중/ });
    const released = await releaseEnergy(store, opts("req-0", action));
    assert.equal(released.usage.features[action].daily.reserved, limits.daily - 1);
    assert.equal((await releaseEnergy(store, opts("req-0", action))).idempotent, true);
    assert.equal((await reserveEnergy(store, last)).shouldExecute, true);
    assert.equal((await getEnergyUsage(store, last)).features[action].daily.used, 0);
    assert.deepEqual(await listTransactions(store), []);
  });

  test(action + " 당일 한도까지 완료하면 다음 날 다시 이용할 수 있다", async () => {
    const store = memoryStorage();
    for (let i = 0; i < limits.daily; i++) await run(store, opts("done-" + i, action));
    await assert.rejects(reserveEnergy(store, opts("over", action)), { code: "DAILY_FEATURE_LIMIT", status: 429 });
    assert.equal((await run(store, opts("tomorrow", action, MARCH + DAY))).features[action].daily.used, 1);
  });

  test(action + " 월 한도는 다른 기능을 막지 않고 매월 1일에만 갱신된다", async () => {
    const store = memoryStorage();
    const start = Date.parse("2026-03-01T00:00:00+09:00");
    for (let i = 0; i < limits.monthly; i++) {
      await run(store, opts("used-" + i, action, start + Math.floor(i / limits.daily) * DAY));
    }
    const end = start + 31 * DAY;
    const blocked = opts("month", action, end - 1);
    await assert.rejects(reserveEnergy(store, blocked), { code: "MONTHLY_FEATURE_LIMIT", status: 429 });
    const other = action === "companion_chat" ? "diary_book" : "companion_chat";
    assert.equal((await run(store, opts("other", other, end - 1))).features[action].allowed, false);
    const next = await run(store, opts("next", action, end));
    assert.equal(next.features[action].monthly.used, 1);
    assert.equal(next.features[other].monthly.used, 0);
  });
}

test("KST 일·월 경계를 넘긴 요청은 시작한 기간에만 속한다", async () => {
  for (const date of ["2026-04-15", "2027-01-01"]) {
    const store = memoryStorage();
    const at = Date.parse(date + "T00:00:00+09:00");
    const request = opts("late", "revise_plan", at - 1);
    assert.equal(getLedgerPeriod(at - 1).dailyResetsAtMs, at);
    await reserveEnergy(store, request);
    const usage = (await commitEnergy(store, { ...request, now: at })).usage;
    assert.equal(usage.features.revise_plan.daily.used, 0);
    assert.equal(usage.features.revise_plan.monthly.used, Number(date.endsWith("15")));
    assert.equal(usage.features.revise_plan.daily.reserved, 0);
  }
});

test("플랜 전환, 재전송, 다른 기능으로의 재사용과 중복 완료가 호출 기록을 늘리지 않는다", async () => {
  const store = memoryStorage();
  const req = opts();
  await reserveEnergy(store, req);
  assert.equal((await reserveEnergy(store, req)).shouldExecute, false);
  await assert.rejects(reserveEnergy(store, opts("one", "diary_book")), { code: "REQUEST_ID_CONFLICT" });
  await commitEnergy(store, req);
  assert.equal((await commitEnergy(store, req)).idempotent, true);
  await assert.rejects(releaseEnergy(store, req), { code: "REQUEST_ALREADY_FINISHED" });
  await resetLedgerForPlan(store, { plan: "free", now: MARCH });
  const after = await resetLedgerForPlan(store, req);
  assert.equal(after.features.companion_chat.daily.used, 1);
  assert.equal((await reserveEnergy(store, req)).shouldExecute, false);
  assert.equal((await listTransactions(store)).length, 1);
});

test("지연·실패로 해제한 요청은 재사용하거나 다시 완료할 수 없다", async () => {
  const store = memoryStorage();
  await reserveEnergy(store, opts());
  const later = opts("one", "companion_chat", MARCH + RESERVATION_TTL_MS);
  const expired = await reserveEnergy(store, later);
  assert.equal(expired.status, "released");
  assert.equal(expired.usage.features.companion_chat.daily.reserved, 0);
  await assert.rejects(commitEnergy(store, later), { code: "REQUEST_ALREADY_FINISHED" });
  assert.equal((await run(store, { ...later, requestId: "new" })).features.companion_chat.monthly.used, 1);
});

test("무료·만료·구 체험은 과거 저장 값이나 설정과 무관하게 Pro를 열 수 없다", async () => {
  const store = memoryStorage();
  await store.put("state", { purchasedBalance: 100, balance: 100 });
  for (const plan of ["free", "expired", "trial", "trial_pending"]) {
    for (const action of Object.keys(AI_FEATURE_LIMITS)) {
      await assert.rejects(reserveEnergy(store, { ...opts("id", action), plan, paywallEnabled: false }), { code: "PRO_ONLY_ACTION" });
    }
  }
  assert.equal(await store.get(STATE_KEY), undefined);
});

test("알 수 없는 작업과 잘못된 요청 식별자는 실행하지 않는다", async () => {
  const store = memoryStorage();
  for (const action of ["trial_letter", "constructor", "other"]) {
    await assert.rejects(reserveEnergy(store, opts("bad", action)), { code: "INVALID_AI_ACTION" });
  }
  for (const id of ["", "a/b", "a".repeat(129)]) {
    await assert.rejects(reserveEnergy(store, opts(id)), { code: "INVALID_REQUEST_ID" });
  }
  for (const id of ["__proto__", "toString"]) {
    await run(store, opts(id));
    assert.equal((await reserveEnergy(store, opts(id))).shouldExecute, false);
  }
  await assert.rejects(commitEnergy(store, opts("missing")), EnergyLedgerError);
});

test("전환 시 처리 중인 요청도 시작일에 한 번만 집계한다", async () => {
  const store = memoryStorage();
  await store.put("state", { schemaVersion: 1, requests: {
    one: { action: "companion_chat", status: "reserved", createdAt: MARCH, updatedAt: MARCH },
  } });
  const before = await getEnergyUsage(store, opts());
  assert.equal(before.features.companion_chat.daily.reserved, 1);
  assert.equal((await reserveEnergy(store, opts())).shouldExecute, false);
  const result = await commitEnergy(store, opts());
  assert.equal(result.usage.features.companion_chat.monthly.used, 1);
  assert.equal((await commitEnergy(store, opts())).idempotent, true);
});

test("구형 저장소의 요청 ID·당일 응원을 이어 받고 과거 구매·거래·상태는 원본 그대로 둔다", async () => {
  const store = memoryStorage();
  const old = {
    schemaVersion: 1, balance: 42, purchasedBalance: 7, purchases: { order: { amount: 7 } },
    dailyCheer: { key: "2026-03-15", celebrate: MARCH, comfort: 0 },
    requests: { one: { action: "companion_chat", status: "committed", createdAt: MARCH, updatedAt: MARCH } },
  };
  await store.put("state", old);
  await store.put("seq", 1);
  await store.put("txn:000000000001", { seq: 1, type: "purchase" });
  const usage = await getEnergyUsage(store, opts());
  assert.equal(usage.features.companion_chat.monthly.used, 0);
  assert.equal((await reserveEnergy(store, opts())).shouldExecute, false);
  assert.equal((await claimCheer(store, { ...opts(), eventType: "celebrate" })).claimed, false);
  await run(store, opts("two"));
  await resetLedgerForPlan(store, { plan: "pro", now: MARCH + 31 * DAY });
  assert.deepEqual(await store.get("state"), old);
  assert.deepEqual((await listTransactions(store)).map(t => t.type), ["feature_use", "purchase"]);
});

test("신규 구매와 체험 지급 연산은 사용자별 저장소에도 없다", async () => {
  const store = memoryStorage();
  const ledger = new EnergyLedgerObject({ storage: { transaction: cb => cb(store) } }, {});
  for (const path of ["/purchase", "/trial-grant"]) {
    const reply = await ledger.fetch(new Request("https://internal.test" + path, { method: "POST", body: "{}" }));
    assert.equal(reply.status, 404);
  }
  assert.equal(store.values.size, 0);
});
