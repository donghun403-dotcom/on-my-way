import test from "node:test";
import assert from "node:assert/strict";
import {
  createKvStore,
  createSessionToken,
  verifySessionToken,
  handleAccountApi,
  handlePortOneWebhook,
  applySuccessfulPayment,
  parseCookies,
  renewDueSubscriptions,
  reconcileExternallyApprovedPayment,
  validateInitialPayment,
  purgeDueAccountDeletions,
  upsertUserFromProfile,
} from "./auth-service.mjs";
import { commitAiCredits, getAiCreditUsage, reserveAiCredits, startAiTrial } from "./ai-credits-service.mjs";
import { createBillingLedger, createMemoryBillingDb } from "./billing-ledger.mjs";
import { lookupPortOnePayment, openPortOneKey } from "./portone-billing.mjs";
import { createAdminAuditStore, createMemoryAdminAuditDb } from "./admin-audit.mjs";
import { PAYMENT_FAILURE_GRACE_MS, PLAN_CONFIG, resolveEffectivePlan, resolveTrialEndsAt } from "./plan-policy.mjs";
import { describeTrial } from "./energy-ledger-client.mjs";
import worker from "./worker.mjs";

// 승인 금액 픽스처는 정책에서 읽는다. 여기에 숫자를 다시 적으면 가격이 바뀔 때 갈라진다.
const PRO_PRICE_KRW = PLAN_CONFIG.pro.priceKRW;

function memoryStore(seed = []) {
  const users = new Map(seed.map((user) => [user.id, user]));
  const settings = new Map();
  const identities = new Map();
  const sessions = new Map();
  const oauth = new Map();
  const appStates = new Map();
  return {
    users,
    settings,
    identities,
    sessions,
    oauth,
    appStates,
    async getUser(id) { return users.get(id) || null; },
    async putUser(user) { users.set(user.id, user); },
    async listUsers() { return [...users.values()]; },
    /* KV가 키 이름 순으로 주는 것을 흉내 낸다 — 가입 순이 아니다. */
    async listUsersPage({ cursor, limit = 50 } = {}) {
      const ids = [...users.keys()].sort();
      const from = cursor ? ids.indexOf(cursor) : 0;
      const start = from < 0 ? ids.length : from;
      const slice = ids.slice(start, start + limit);
      return {
        users: slice.map((id) => users.get(id)),
        cursor: start + limit < ids.length ? ids[start + limit] : null,
        total: ids.length,
      };
    },
    async deleteUser(id) { users.delete(id); },
    async getAppState(userId) { return appStates.get(userId) || null; },
    async putAppState(userId, record) { appStates.set(userId, record); },
    async deleteAppState(userId) { appStates.delete(userId); },
    async getIdentity(provider, providerUserId) { return identities.get(`${provider}:${providerUserId}`) || null; },
    async putIdentity(identity) { identities.set(`${identity.provider}:${identity.providerUserId}`, identity); },
    async deleteIdentitiesByUserId(userId) {
      for (const [key, identity] of identities) if (identity.userId === userId) identities.delete(key);
    },
    async getSession(id) { return sessions.get(id) || null; },
    async putSession(session) { sessions.set(session.id, session); },
    async deleteSession(id) { sessions.delete(id); },
    async deleteSessionsByUserId(userId) {
      for (const [key, session] of sessions) if (session.userId === userId) sessions.delete(key);
    },
    async getOAuthTransaction(state) { return oauth.get(state) || null; },
    async putOAuthTransaction(transaction) { oauth.set(transaction.state, transaction); },
    async deleteOAuthTransaction(state) { oauth.delete(state); },
    async getSetting(name) { return settings.get(name) || null; },
    async putSetting(name, value) { settings.set(name, value); },
  };
}

const TEST_SECRET = "test-session-secret-that-is-longer-than-32-characters";
const TEST_TOSS_CLIENT_KEY = "test_ck_TEST_FIXTURE";
const TEST_TOSS_SECRET_KEY = "test_sk_TEST_FIXTURE";
const testEnv = (overrides = {}) => ({ APP_ENV: "test", SESSION_SECRET: TEST_SECRET, BILLING_DB: createMemoryBillingDb(), ...overrides });

function context({ path, method = "GET", env = {}, store, legalStore, body = {}, form = {}, cookie = "", fetcher, origin = "https://example.test" }) {
  const cookies = parseCookies(cookie);
  return {
    method,
    url: new URL(path, `${origin}/`),
    secure: true,
    getCookie: (name) => cookies[name],
    readJson: async () => body,
    readForm: async () => form,
    fetcher,
    env,
    store,
    legalStore,
  };
}

const randomSecret = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));

function portOneTestEnv() {
  return testEnv({ BILLING_PROVIDER: "portone", PAYMENTS_ENABLED: "true", ALLOW_DEV_LOGIN: "true",
    PORTONE_STORE_ID: "store-00000000-0000-0000-0000-000000000001",
    PORTONE_CHANNEL_KEY: "channel-key-00000000-0000-0000-0000-000000000002",
    PORTONE_CHANNEL_MODE: "test", PORTONE_API_SECRET: "fixture-only",
    PORTONE_KEY_ENCRYPTION_SECRET: randomSecret(), PORTONE_WEBHOOK_SECRET: "whsec_" + randomSecret() });
}

async function signedWebhook(env, data, { type = "Transaction.Paid", time = Math.floor(Date.now() / 1000), id = "fixture" } = {}) {
  const raw = JSON.stringify({ type, data: { storeId: env.PORTONE_STORE_ID, ...data } });
  const bytes = Uint8Array.from(atob(env.PORTONE_WEBHOOK_SECRET.slice(6)), ch => ch.charCodeAt(0));
  const key = await crypto.subtle.importKey("raw", bytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode([id, time, raw].join(".")));
  const headers = new Headers({ "webhook-id": id, "webhook-timestamp": String(time),
    "webhook-signature": "v1," + btoa(String.fromCharCode(...new Uint8Array(signature))) });
  return { raw, headers };
}

test("KG이니시스 결제 월말은 한국 시간 기준으로 다음 달의 마지막 날에 맞춘다", () => {
  const user = { billingProvider: "portone" };
  const approvedAt = "2027-01-31T00:30:00+09:00";
  applySuccessfulPayment(user, { orderId: "test", approvedAt }, Date.parse(approvedAt));
  assert.equal(user.currentPeriodEnd, Date.parse("2027-02-28T00:30:00+09:00"));
});

test("KG이니시스의 결제 설정과 서명 검증은 테스트·운영 환경 및 상점을 구분한다", async () => {
  const env = { ...portOneTestEnv(), USERS_KV: {}, ASSETS: { fetch: () => new Response("<html><head></head></html>", { headers: { "Content-Type": "text/html" } }) } };
  const origin = "https://example.test";
  const home = async (changes = {}, path = "/") => worker.fetch(new Request(origin + path), { ...env, ...changes });
  for (const changes of [{ BILLING_DB: null }, { APP_ENV: "production" }, { PORTONE_CHANNEL_MODE: "live" },
    { PORTONE_WEBHOOK_SECRET: "" }, { PORTONE_KEY_ENCRYPTION_SECRET: "short" }, { PORTONE_API_SECRET: "" },
    { APP_ENV: "preview" }, { PAYMENTS_ENABLED: "false" }, { BILLING_PROVIDER: "unsupported" }]) {
    assert.equal((await (await home(changes, "/api/health")).json()).services.payments, false);
    assert.doesNotMatch((await home(changes)).headers.get("content-security-policy"), /portone/);
  }
  assert.equal((await (await home({}, "/api/health")).json()).services.payments, true);
  assert.match((await home()).headers.get("content-security-policy"), /cdn\.portone\.io\/v2\/browser-sdk\.js/);
  assert.doesNotMatch((await home({}, "/privacy")).headers.get("content-security-policy"), /portone/);
  const callback = await home({ APP_ENV: "production", PORTONE_CHANNEL_MODE: "live" }, "/app.html?billing=portone&billingKey=fixture");
  assert.equal(callback.headers.get("cache-control"), "no-store");
  assert.doesNotMatch(await callback.text(), /cloudflareinsights/);
  const path = origin + "/api/billing/portone/webhook";
  const post = ({ raw, headers }) => worker.fetch(new Request(path, { method: "POST", body: raw, headers }), env);
  const event = await signedWebhook(env, { paymentId: "omw_p1_unknown" });
  assert.equal((await worker.fetch(new Request(path), env)).status, 405);
  assert.equal((await post(event)).status, 204);
  assert.equal((await post({ ...event, raw: event.raw + " " })).status, 401);
  assert.equal((await post({ ...event, raw: "x".repeat(65537) })).status, 413);
  assert.equal((await post(await signedWebhook(env, { storeId: "different-store" }))).status, 401);
  assert.equal((await post(await signedWebhook(env, {}, { time: Math.floor(Date.now() / 1000) - 360 }))).status, 401);
});

test("KG이니시스 카드를 확인한 주문만 최초 승인하고 같은 카드로 갱신·해지한다", async () => {
  const env = portOneTestEnv();
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "구독 테스트" } }));
  const cookie = login.cookies[0];
  const call = (path, extras = {}) => handleAccountApi(context({ path: "/api/billing/" + path, env, store, cookie, ...extras }));
  const cfg = (await call("config")).json;
  assert.equal(cfg.provider, "portone");
  assert.equal(cfg.enabled, true);
  assert.ok(!JSON.stringify(cfg).includes(env.PORTONE_API_SECRET));
  assert.equal((await call("config", { env: { ...env, APP_ENV: "production" } })).json.enabled, false);
  const channel = { key: cfg.channelKey, type: "TEST", pgProvider: "INICIS_V2" };
  const user = await store.getUser(login.json.user.id);
  const card = "billing-key-fixture-only";
  let keyOwner = "another-account";
  let keyChannel = channel;
  let keyAge = 0;
  const buyer = { name: "테스트회원", phoneNumber: "010-0000-0000", email: "billingtest@example.com" };
  let contact = buyer;
  let paidAt = Date.now();
  let dropChargeResponse = true;
  let lookupOffline = false;
  let postCount = 0;
  const payments = new Map();
  let deleted = false;
  const fetcher = async (href, options) => {
    const url = new URL(href);
    assert.equal(url.origin, "https://api.portone.io");
    assert.equal(options.headers.Authorization, "PortOne " + env.PORTONE_API_SECRET);
    if (options.method !== "POST") assert.equal(url.searchParams.get("storeId"), cfg.storeId);
    if (url.pathname.startsWith("/billing-keys/")) {
      if (options.method === "DELETE") { deleted = true; return Response.json({ deletedAt: new Date().toISOString() }); }
      return Response.json({ status: "ISSUED", storeId: cfg.storeId, issueId: cfg.issueId, billingKey: decodeURIComponent(url.pathname.split("/").at(-1)),
        channels: [keyChannel], customer: { id: keyOwner, ...contact }, issuedAt: new Date(Date.now() - keyAge).toISOString(), methods: [{ type: "BillingKeyPaymentMethodCard" }] });
    }
    const id = url.pathname.split("/")[2];
    if (options.method === "POST") {
      postCount += 1;
      const body = JSON.parse(options.body);
      assert.equal(body.billingKey, card);
      assert.equal(body.storeId, cfg.storeId);
      assert.equal(body.channelKey, cfg.channelKey);
      assert.deepEqual(body.amount, { total: PRO_PRICE_KRW });
      assert.equal(body.currency, "KRW");
      assert.deepEqual(body.customer, { id: cfg.customerKey, name: { full: buyer.name }, phoneNumber: "01000000000", email: buyer.email });
      assert.equal(body.productCount, 1);
      assert.match(options.headers["Idempotency-Key"], /^"[-A-Za-z0-9_]+"$/);
      assert.ok(!payments.has(id), "one charge per period");
      payments.set(id, { id, status: "PAID", method: { type: "PaymentMethodCard" }, paidAt: new Date(paidAt).toISOString(), transactionId: "receipt-" + id,
        storeId: cfg.storeId, channel, amount: body.amount, currency: "KRW", customer: body.customer, billingKey: card });
      if (dropChargeResponse) { dropChargeResponse = false; throw new Error("response lost"); }
      return Response.json({ payment: { paidAt: new Date(paidAt).toISOString() } });
    }
    if (lookupOffline) throw new Error("lookup offline");
    return payments.has(id) ? Response.json(payments.get(id)) : Response.json({ type: "PAYMENT_NOT_FOUND" }, { status: 404 });
  };
  const activate = (billingKey, issueId = cfg.issueId) => call("activate", { method: "POST", fetcher, body: { billingKey, issueId } });
  assert.equal((await activate(card, "invalid")).status, 400);
  assert.equal((await activate("..")).status, 400);
  await assert.rejects(activate("other-card"), { code: "PORTONE_BILLING_KEY_MISMATCH" });
  keyOwner = cfg.customerKey;
  keyChannel = { ...channel, type: "LIVE" };
  await assert.rejects(activate("wrong-channel"), { code: "PORTONE_BILLING_KEY_MISMATCH" });
  assert.equal(payments.size, 0);
  keyChannel = channel;
  keyAge = 31 * 60_000;
  await assert.rejects(activate("stale"), { code: "PORTONE_BILLING_KEY_MISMATCH" });
  keyAge = 0;
  contact = { ...buyer, phoneNumber: undefined };
  await assert.rejects(activate("missing-phone"), { code: "PORTONE_CUSTOMER_INCOMPLETE" });
  assert.equal(postCount, 0);
  contact = buyer;
  const activation = await activate(card);
  assert.equal(activation.json.user.plan, "pro");
  assert.equal(await openPortOneKey(env, user), card);
  assert.ok(!JSON.stringify([user, activation, env.BILLING_DB.events, ...env.BILLING_DB.orders.values()]).includes(card));
  assert.ok(!JSON.stringify(activation).includes(user.billingKey));
  for (const privateValue of [buyer.email, buyer.name, "01000000000", buyer.phoneNumber]) {
    assert.ok(!JSON.stringify([user, activation, env.BILLING_DB.events, ...env.BILLING_DB.orders.values()]).includes(privateValue));
  }
  await assert.rejects(openPortOneKey(env, { ...user, id: "other-account" }), { code: "PORTONE_KEY_UNAVAILABLE" });
  assert.equal((await activate(card)).json.alreadyActive, true);
  assert.equal(payments.size, 1);
  assert.equal((await call("status", { fetcher })).json.pending, false);
  const initialEnd = user.currentPeriodEnd;
  paidAt = initialEnd;
  keyAge = 32 * 86400_000;
  contact = { ...buyer, email: undefined };
  assert.equal((await renewDueSubscriptions({ env, store, now: paidAt, fetcher })).retrying, 1);
  assert.equal(postCount, 1);
  assert.ok(!user.pendingRenewalOrderId);
  contact = buyer;
  assert.equal((await renewDueSubscriptions({ env, store, now: paidAt, fetcher })).renewed, 1);
  assert.equal(payments.size, 2);
  assert.ok(user.currentPeriodEnd > initialEnd);
  // 실제 승인 이후 네트워크가 끊긴 상태로 멱등 키 수명보다 긴 시간이 지나도 같은 기간에는 재청구하지 않는다.
  paidAt = user.currentPeriodEnd;
  dropChargeResponse = true;
  lookupOffline = true;
  for (const now of [paidAt, paidAt + 86400_000]) {
    assert.equal((await renewDueSubscriptions({ env, store, now, fetcher })).retrying, 1);
  }
  assert.equal(user.currentPeriodEnd, paidAt);
  assert.equal(postCount, 3);
  assert.equal((await call("cancel", { method: "POST", fetcher })).status, 409);
  const paymentId = user.pendingRenewalOrderId;
  const notify = async (type = "Transaction.Paid") => {
    const { headers, raw } = await signedWebhook(env, { paymentId }, { type });
    return handlePortOneWebhook({ env, store, fetcher }, headers, raw);
  };
  assert.equal(await notify(), 503);
  lookupOffline = false;
  const current = payments.get(paymentId);
  payments.set(paymentId, { ...current, amount: { total: 1 } });
  assert.equal(await notify(), 503);
  assert.equal(user.currentPeriodEnd, paidAt);
  payments.set(paymentId, current);
  assert.equal(await notify(), 204);
  const end = user.currentPeriodEnd;
  assert.ok(end > paidAt);
  assert.equal(await notify(), 204);
  assert.equal(user.currentPeriodEnd, end);
  assert.equal(user.pendingRenewalOrderId, null);
  assert.equal(postCount, 3);
  for (const type of ["Transaction.Cancelled", "Transaction.PartialCancelled"]) {
    assert.equal(await notify(type), 204);
    assert.equal(await notify(type), 204);
    assert.equal(env.BILLING_DB.events.filter(row => row.event_type === "review_" + type).length, 1);
  }
  assert.equal(user.currentPeriodEnd, end);
  const disabled = { ...env, PAYMENTS_ENABLED: "false" };
  assert.equal((await renewDueSubscriptions({ env: disabled, store, now: end, fetcher })).processed, 0);
  const cancel = await call("cancel", { method: "POST", env: disabled, fetcher });
  assert.equal(cancel.status, 200);
  assert.equal(deleted, true);
  assert.equal(user.billingKey, null);
  assert.equal((await renewDueSubscriptions({ env, store, now: user.currentPeriodEnd + 1, fetcher })).renewed, 0);
  assert.equal(payments.size, 3);
  assert.equal(postCount, 3);
});

test("KG이니시스 승인 조회는 주문·가격·구매자·카드·채널을 모두 검증한다", async () => {
  const env = { APP_ENV: "staging", PORTONE_CHANNEL_MODE: "test",
    PORTONE_STORE_ID: "store-00000000-0000-0000-0000-000000000001",
    PORTONE_CHANNEL_KEY: "channel-key-00000000-0000-0000-0000-000000000002", PORTONE_API_SECRET: "fixture-only",
    PORTONE_KEY_ENCRYPTION_SECRET: randomSecret(), PORTONE_WEBHOOK_SECRET: "whsec_" + randomSecret() };
  const order = { orderId: "omw_p1_example", customerKey: "payer", billingKey: "registered-card", amount: PRO_PRICE_KRW };
  const channel = { key: env.PORTONE_CHANNEL_KEY, pgProvider: "INICIS_V2", type: "TEST" };
  const paid = { status: "PAID", method: { type: "PaymentMethodCard" }, id: order.orderId, customer: { id: order.customerKey }, billingKey: order.billingKey,
    transactionId: "receipt", storeId: env.PORTONE_STORE_ID, channel, currency: "KRW", amount: { total: order.amount }, paidAt: "2026-12-09T00:00:00Z" };
  for (const change of [{ method: { type: "PaymentMethodTransfer" } }, { id: "other" }, { customer: { id: "other" } }, { billingKey: "other" }, { transactionId: "" },
    { storeId: "other" }, { channel: { ...channel, key: "other" } }, { channel: { ...channel, type: "LIVE" } },
    { channel: { ...channel, pgProvider: "KCP" } }, { currency: "USD" }, { amount: { total: 1 } }, { paidAt: "" }]) {
    await assert.rejects(lookupPortOnePayment(env, order, async () => Response.json({ ...paid, ...change })),
      { code: "PORTONE_PAYMENT_MISMATCH", ambiguous: true });
  }
  assert.equal((await lookupPortOnePayment(env, order, async () => Response.json({ ...paid, status: "PAY_PENDING" }))).status, "unknown");
});

function initialPaymentFixture(overrides = {}) {
  return {
    status: "DONE",
    type: "BILLING",
    totalAmount: PRO_PRICE_KRW,
    currency: "KRW",
    orderId: "order-fixture",
    customerKey: "customer-fixture",
    paymentKey: "payment-fixture",
    approvedAt: "2026-07-17T10:20:30.000Z",
    ...overrides,
  };
}

async function failedExternalApprovalFixture() {
  const now = Date.parse("2026-07-19T03:04:04.000Z");
  const user = {
    id: "google:reconciliation-fixture",
    customerKey: "customer-fixture",
    billingKey: "billing-fixture",
    plan: "trial",
    subscriptionStatus: "payment_failed",
    trialStartedAt: Date.parse("2026-07-18T03:04:04.000Z"),
    trialExpiresAt: Date.parse("2026-07-19T03:04:04.000Z"),
    trialUsedAt: null,
    trialEndedAt: null,
    pendingOrderId: null,
    lastPaymentKey: null,
    lastOrderId: null,
    paymentFailure: { code: "PAYMENT_AMOUNT_MISMATCH", at: now - 1 },
  };
  const env = testEnv();
  const store = memoryStore([user]);
  const ledger = createBillingLedger(env.BILLING_DB);
  await ledger.getOrCreateBillingAccount({ userId: user.id, customerKey: user.customerKey, now: now - 4 });
  await ledger.recordBillingKeyFingerprint({ userId: user.id, billingKeyFingerprint: "a".repeat(64), now: now - 4 });
  const order = await ledger.createOrReusePaymentOrder({
    userId: user.id,
    customerKey: user.customerKey,
    purpose: "initial_subscription",
    amount: PRO_PRICE_KRW,
    currency: "KRW",
    logicalRequestKey: "approved-external-fixture",
    now: now - 3,
  });
  await ledger.markOrderPending({ orderId: order.orderId, now: now - 2 });
  await ledger.markOrderFailed({
    orderId: order.orderId,
    failureCode: "PAYMENT_AMOUNT_MISMATCH",
    failureMessage: "결제 금액이 상품 정책과 일치하지 않습니다.",
    now: now - 1,
  });
  user.pendingOrderId = order.orderId;
  await store.putUser(user);
  return { env, store, ledger, order, user, now };
}

test("서명 세션은 변조와 만료를 거부한다", async () => {
  const valid = await createSessionToken({ sid: "session-1", sub: "usr_1", exp: Date.now() + 1000 }, TEST_SECRET);
  assert.equal((await verifySessionToken(valid, TEST_SECRET)).sub, "usr_1");
  assert.equal(await verifySessionToken(`${valid}x`, TEST_SECRET), null);
  const expired = await createSessionToken({ sid: "session-1", sub: "usr_1", exp: Date.now() - 1 }, TEST_SECRET);
  assert.equal(await verifySessionToken(expired, TEST_SECRET), null);
  assert.equal(await verifySessionToken("malformed", TEST_SECRET), null);
  assert.equal(await verifySessionToken(await createSessionToken({ sid: "session-1", exp: Date.now() + 1000 }, TEST_SECRET), TEST_SECRET), null);
  assert.equal(await verifySessionToken(await createSessionToken({ sid: "session-1", sub: "usr_1", iss: "wrong", exp: Date.now() + 1000 }, TEST_SECRET), TEST_SECRET), null);
  assert.equal(await verifySessionToken(await createSessionToken({ sid: "session-1", sub: "usr_1", aud: "wrong", exp: Date.now() + 1000 }, TEST_SECRET), TEST_SECRET), null);
});

test("배포 기본값에서는 데모 로그인을 허용하지 않는다", async () => {
  const result = await handleAccountApi(context({
    path: "/api/auth/dev-login",
    method: "POST",
    env: { SESSION_SECRET: "secret" },
    store: memoryStore(),
    body: { provider: "google", name: "회원" },
  }));
  assert.equal(result.status, 403);
});

test("신규 가입은 무료 다이어리를 열고 AI 크레딧을 발급하지 않는다", async () => {
  const store = memoryStore();
  const result = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env: testEnv({ ALLOW_DEV_LOGIN: "true" }), store, body: { provider: "kakao", name: "테스트", email: "member@example.com" } }));
  assert.equal(result.status, 200);
  assert.equal(result.json.user.plan, "free");
  assert.equal(result.json.user.trialStartedAt, null);
  assert.equal(describeTrial(result.json.user).eligible, false);
  assert.match(result.cookies[0], /HttpOnly/);
  assert.match(result.cookies[0], /Secure/);
});

test("KV 저장소는 삭제 tombstone과 체험 표식에 절대 만료 시각을 적용한다", async () => {
  const writes = [];
  const deletes = [];
  const kv = {
    async put(key, value, options) { writes.push({ key, value, options }); },
    async delete(key) { deletes.push(key); },
  };
  const store = createKvStore(kv);
  const expiresAt = Date.parse("2027-01-15T03:00:00.000Z");

  await store.putUser({ id: "pending-user", status: "deletion_pending" }, { expiresAt });
  await store.putSetting("ai-trial-used:pending-user", { usedAt: 1, expiresAt }, { expiresAt });
  await store.deleteSetting("ai-trial-used:pending-user");

  assert.deepEqual(writes.map(({ key, options }) => ({ key, options })), [
    { key: "user:pending-user", options: { expiration: Math.floor(expiresAt / 1000) } },
    { key: "setting:ai-trial-used:pending-user", options: { expiration: Math.floor(expiresAt / 1000) } },
  ]);
  assert.deepEqual(deletes, ["setting:ai-trial-used:pending-user"]);
});

test("허용 목록 이메일만 관리자가 된다", async () => {
  const store = memoryStore();
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", ADMIN_EMAILS: "admin@example.com" });
  const login = await handleAccountApi(context({
    path: "/api/auth/dev-login",
    method: "POST",
    env,
    store,
    body: { provider: "google", name: "관리자", email: "admin@example.com" },
  }));
  assert.equal(login.json.user.role, "admin");
  const sessionCookie = login.cookies[0].split(";")[0];
  const users = await handleAccountApi(context({ path: "/api/admin/users", env, store, cookie: sessionCookie }));
  assert.equal(users.status, 200);
  assert.equal(users.json.users.length, 1);
});

/* 관리 화면이 전 회원을 한 번에 읽으면 요청 하나에 붙는 왕복이 회원 수에 비례해
   늘어난다(회원당 KV 읽기 1 + 사용량 DO 호출 1). 회원이 늘었을 때 서비스보다
   관리 화면이 먼저 죽는 구조였다. 한 페이지로 묶어 상한을 회원 수와 끊는다. */
function seedMembers(count) {
  return Array.from({ length: count }, (_, index) => ({
    /* 자리수를 맞춰야 사전순이 예측 가능하다 — KV가 주는 순서를 흉내 낸 것이다. */
    id: `usr_${String(index).padStart(3, "0")}`,
    name: `회원${index}`,
    provider: "google",
    plan: "expired",
    role: "member",
    status: "active",
    createdAt: index,
  }));
}

test("회원 목록은 한 페이지씩 주고 다음 커서를 알려준다", async () => {
  const store = memoryStore(seedMembers(120));
  const env = testEnv({ ADMIN_PASSWORD: "strong-admin-password" });
  const cookie = await adminSession(env, store);

  const first = await handleAccountApi(context({ path: "/api/admin/users", env, store, cookie }));
  assert.equal(first.status, 200);
  assert.equal(first.json.users.length, 50, "페이지 크기를 넘겨 읽었다");
  /* 화면의 "N명"은 전체 인원이다. 지금 그린 수가 아니다. */
  assert.equal(first.json.total, 120);
  assert.equal(first.json.cursor, "usr_050");

  const second = await handleAccountApi(context({
    path: `/api/admin/users?cursor=${encodeURIComponent(first.json.cursor)}`, env, store, cookie,
  }));
  assert.equal(second.json.users[0].id, "usr_050", "커서가 가리킨 자리에서 이어지지 않았다");
  assert.equal(second.json.users.length, 50);

  const last = await handleAccountApi(context({ path: "/api/admin/users?cursor=usr_100", env, store, cookie }));
  assert.equal(last.json.users.length, 20);
  assert.equal(last.json.cursor, null, "마지막 페이지인데 커서가 남았다");
});

/* 관리 화면 상단 수치는 샘플이 아니라 회원 레코드와 퍼널 카운터에서 나와야 한다. */
test("관리자 지표는 실제 회원과 퍼널 카운터를 센다", async () => {
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const store = memoryStore([
    { id: "usr_a", provider: "google", plan: "pro", role: "member", status: "active", createdAt: now - DAY, lastLoginAt: now },
    { id: "usr_b", provider: "kakao", plan: "expired", role: "member", status: "active", createdAt: now - 40 * DAY, lastLoginAt: now - 20 * DAY, trialStartedAt: now - 39 * DAY, trialExpiresAt: now - 38 * DAY },
  ]);
  const kvDay = new Date(now + 9 * 3600 * 1000).toISOString().slice(0, 10);
  const kv = { async get(key) { return key === `funnel:${kvDay}` ? { trial_started: 3 } : null; } };
  const env = testEnv({ ADMIN_PASSWORD: "strong-admin-password", USERS_KV: kv });
  const cookie = await adminSession(env, store);

  const stats = await handleAccountApi(context({ path: "/api/admin/stats", env, store, cookie }));
  assert.equal(stats.status, 200);
  assert.equal(stats.json.total, 2);
  assert.equal(stats.json.plans.pro, 1);
  assert.equal(stats.json.plans.free, 1);
  assert.equal(stats.json.joined7, 1);
  assert.equal(stats.json.active7, 1);
  assert.equal(stats.json.trialEver, 1);
  assert.deepEqual(stats.json.providers, { google: 1, kakao: 1 });
  assert.equal(stats.json.funnel.trial_started, 3);

  const denied = await handleAccountApi(context({ path: "/api/admin/stats", env, store }));
  assert.equal(denied.status, 403);
});

/* limit을 그대로 믿으면 페이지네이션을 넣은 이유가 사라진다 — 관리자 화면에서
   ?limit=100000 하나로 전 회원을 읽어 버릴 수 있다. */
test("limit은 페이지 크기를 넘길 수 없다", async () => {
  const store = memoryStore(seedMembers(120));
  const env = testEnv({ ADMIN_PASSWORD: "strong-admin-password" });
  const cookie = await adminSession(env, store);

  const huge = await handleAccountApi(context({ path: "/api/admin/users?limit=100000", env, store, cookie }));
  assert.equal(huge.json.users.length, 50);

  const small = await handleAccountApi(context({ path: "/api/admin/users?limit=3", env, store, cookie }));
  assert.equal(small.json.users.length, 3, "더 작게 요청한 것은 그대로 받아야 한다");
});

test("서버 비밀번호 인증은 관리자 세션을 발급한다", async () => {
  const store = memoryStore();
  const env = testEnv({ ADMIN_PASSWORD: "strong-admin-password" });
  const login = await handleAccountApi(context({
    path: "/api/admin/login",
    method: "POST",
    env,
    store,
    body: { password: "strong-admin-password" },
  }));
  assert.equal(login.status, 200);
  assert.equal(login.json.user.role, "admin");
  const sessionCookie = login.cookies[0].split(";")[0];
  const me = await handleAccountApi(context({ path: "/api/auth/me", env, store, cookie: sessionCookie }));
  assert.equal(me.json.user.role, "admin");
});

test("관리자는 임시 비밀번호를 안전하게 교체할 수 있다", async () => {
  const store = memoryStore();
  const env = testEnv({ ADMIN_PASSWORD: "Temporary1!Pass" });
  const login = await handleAccountApi(context({
    path: "/api/admin/login", method: "POST", env, store, body: { password: "Temporary1!Pass" },
  }));
  const sessionCookie = login.cookies[0].split(";")[0];
  const changed = await handleAccountApi(context({
    path: "/api/admin/password",
    method: "POST",
    env,
    store,
    cookie: sessionCookie,
    body: { currentPassword: "Temporary1!Pass", newPassword: "MyNewAdminPass1!" },
  }));
  assert.equal(changed.status, 200);
  assert.equal(store.settings.get("admin_password").algorithm, "HMAC-SHA256-PEPPERED");
  assert.equal("password" in store.settings.get("admin_password"), false);
  assert.notEqual(store.settings.get("admin_password").hash, "MyNewAdminPass1!");

  const oldLogin = await handleAccountApi(context({
    path: "/api/admin/login", method: "POST", env, store, body: { password: "Temporary1!Pass" },
  }));
  assert.equal(oldLogin.status, 401);
  const newLogin = await handleAccountApi(context({
    path: "/api/admin/login", method: "POST", env, store, body: { password: "MyNewAdminPass1!" },
  }));
  assert.equal(newLogin.status, 200);
});

/* 관리자 조작 이력 — migrations/0003_admin_actions.sql
   결제로 생긴 변화는 entitlement_events에 남는데 관리자가 직접 바꾼 것은 아무 데도
   남지 않았다. "이 계정은 왜 Pro지?"에 답할 수 없었다.
   BILLING_DB는 세 모듈이 함께 쓰므로 메모리 페이크도 겹쳐서 만든다. */
function auditEnv(overrides = {}) {
  return testEnv({ BILLING_DB: { ...createMemoryBillingDb(), ...createMemoryAdminAuditDb() }, ...overrides });
}

async function adminSession(env, store) {
  const login = await handleAccountApi(context({
    path: "/api/admin/login", method: "POST", env, store, body: { password: "strong-admin-password" },
  }));
  return login.cookies[0].split(";")[0];
}

test("관리자가 회원 plan을 바꾸면 이력이 남는다", async () => {
  const store = memoryStore([{ id: "usr_target", plan: "expired", role: "member", status: "active", createdAt: 1 }]);
  const env = auditEnv({ ADMIN_PASSWORD: "strong-admin-password" });
  const cookie = await adminSession(env, store);

  const updated = await handleAccountApi(context({
    path: "/api/admin/users/update", method: "POST", env, store, cookie, body: { id: "usr_target", plan: "pro" },
  }));
  assert.equal(updated.status, 200);

  const actions = await createAdminAuditStore(env.BILLING_DB).listActions();
  assert.equal(actions.length, 1);
  assert.deepEqual(
    [actions[0].action, actions[0].target_user_id, actions[0].previous_value, actions[0].new_value],
    ["user_plan_change", "usr_target", "expired", "pro"],
  );
  /* 비밀번호 세션은 KV 레코드가 없는 합성 관리자다. 그 둘을 구분해 둬야
     "서버 비밀번호를 아는 사람"과 "특정 계정"을 나눠 볼 수 있다. */
  assert.equal(actions[0].actor_source, "password");
  assert.equal(actions[0].actor_id, "admin:password");
});

test("plan과 role을 함께 바꾸면 각각 한 줄로 남는다", async () => {
  const store = memoryStore([{ id: "usr_two", plan: "expired", role: "member", status: "active", createdAt: 1 }]);
  const env = auditEnv({ ADMIN_PASSWORD: "strong-admin-password" });
  const cookie = await adminSession(env, store);

  await handleAccountApi(context({
    path: "/api/admin/users/update", method: "POST", env, store, cookie,
    body: { id: "usr_two", plan: "pro", role: "admin" },
  }));

  const actions = await createAdminAuditStore(env.BILLING_DB).listActions();
  assert.deepEqual(actions.map((row) => row.action).sort(), ["user_plan_change", "user_role_change"]);
});

/* 바뀐 게 없으면 이력도 없어야 한다. 아니면 "조회했다"와 "바꿨다"가 섞여
   이력이 소음이 된다. */
test("바뀐 것이 없으면 이력을 남기지 않는다", async () => {
  const store = memoryStore([{ id: "usr_same", plan: "pro", role: "member", status: "active", createdAt: 1 }]);
  const env = auditEnv({ ADMIN_PASSWORD: "strong-admin-password" });
  const cookie = await adminSession(env, store);

  await handleAccountApi(context({
    path: "/api/admin/users/update", method: "POST", env, store, cookie, body: { id: "usr_same", plan: "pro" },
  }));

  assert.equal((await createAdminAuditStore(env.BILLING_DB).listActions()).length, 0);
});

/* 해지 분기는 결제사 확인에 실패하면 502로 되돌아가고 아무것도 바꾸지 않는다.
   그때 이력이 남으면 "해지했다"는 거짓 기록이 된다. */
test("해지가 실패해 되돌아가면 이력을 남기지 않는다", async () => {
  const store = memoryStore([{ id: "usr_keep", plan: "pro", role: "member", status: "active", billingKey: "bk_1", createdAt: 1 }]);
  const env = auditEnv({
    ADMIN_PASSWORD: "strong-admin-password",
    TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY,
    TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY,
  });
  const cookie = await adminSession(env, store);

  const failed = await handleAccountApi(context({
    path: "/api/admin/users/update", method: "POST", env, store, cookie,
    body: { id: "usr_keep", plan: "expired" },
    fetcher: async () => { throw new Error("결제사 연결 실패"); },
  }));
  assert.equal(failed.status, 502);
  assert.equal((await createAdminAuditStore(env.BILLING_DB).listActions()).length, 0);
  assert.equal((await store.getUser("usr_keep")).plan, "pro", "되돌아갔는데 plan이 바뀌었다");
});

test("비밀번호 변경은 사실만 남기고 값은 남기지 않는다", async () => {
  const store = memoryStore();
  const env = auditEnv({ ADMIN_PASSWORD: "strong-admin-password" });
  const cookie = await adminSession(env, store);

  const changed = await handleAccountApi(context({
    path: "/api/admin/password", method: "POST", env, store, cookie,
    body: { currentPassword: "strong-admin-password", newPassword: "MyNewAdminPass1!" },
  }));
  assert.equal(changed.status, 200);

  const actions = await createAdminAuditStore(env.BILLING_DB).listActions();
  assert.equal(actions.length, 1);
  assert.equal(actions[0].action, "admin_password_change");
  assert.equal(actions[0].target_user_id, null);
  const dumped = JSON.stringify(actions);
  assert.ok(!dumped.includes("MyNewAdminPass1!"), "새 비밀번호가 이력에 실렸다");
  assert.ok(!dumped.includes("strong-admin-password"), "이전 비밀번호가 이력에 실렸다");
});

/* BILLING_DB가 없는 배포에서도 관리자 작업 자체는 되어야 한다.
   기록이 없는 것보다 잘못된 plan을 못 고치는 쪽이 나쁘다. */
test("감사 저장소가 없어도 관리자 작업은 성공한다", async () => {
  const store = memoryStore([{ id: "usr_nodb", plan: "expired", role: "member", status: "active", createdAt: 1 }]);
  const env = testEnv({ ADMIN_PASSWORD: "strong-admin-password", BILLING_DB: undefined });
  const cookie = await adminSession(env, store);

  const updated = await handleAccountApi(context({
    path: "/api/admin/users/update", method: "POST", env, store, cookie, body: { id: "usr_nodb", plan: "pro" },
  }));
  assert.equal(updated.status, 200);
  assert.equal((await store.getUser("usr_nodb")).plan, "pro");
});

test("Provider identity는 이메일이 아니라 서버 내부 사용자 ID에 연결된다", async () => {
  const store = memoryStore();
  const env = testEnv();
  const googleUser = await upsertUserFromProfile(store, env, "google", {
    providerUserId: "google-subject",
    name: "Google 회원",
    email: "same@example.com",
  });
  const kakaoUser = await upsertUserFromProfile(store, env, "kakao", {
    providerUserId: "kakao-subject",
    name: "Kakao 회원",
    email: "same@example.com",
  });
  assert.match(googleUser.id, /^usr_/);
  assert.match(kakaoUser.id, /^usr_/);
  assert.notEqual(googleUser.id, kakaoUser.id);
  assert.equal(store.identities.get("google:google-subject").userId, googleUser.id);
  assert.equal(store.identities.get("kakao:kakao-subject").userId, kakaoUser.id);
});

test("OAuth 프로필 갱신과 AI 차감이 겹쳐도 최신 사용자 필드를 서로 덮어쓰지 않는다", async () => {
  const store = memoryStore();
  const env = testEnv();
  const user = await upsertUserFromProfile(store, env, "google", {
    providerUserId: "profile-credit-race",
    name: "이전 이름",
    email: "race@example.com",
  });
  await store.putUser({ ...user, plan: "pro" });
  const originalGetUser = store.getUser.bind(store);
  let releaseProfileRead;
  let markProfileRead;
  let pauseNextProfileRead = true;
  const profileRead = new Promise((resolve) => { markProfileRead = resolve; });
  const profileGate = new Promise((resolve) => { releaseProfileRead = resolve; });
  store.getUser = async (id) => {
    const snapshot = JSON.parse(JSON.stringify(await originalGetUser(id)));
    if (pauseNextProfileRead && id === user.id) {
      pauseNextProfileRead = false;
      markProfileRead();
      await profileGate;
    }
    return snapshot;
  };

  const profilePromise = upsertUserFromProfile(store, env, "google", {
    providerUserId: "profile-credit-race",
    name: "새 이름",
    email: "race@example.com",
  });
  await profileRead;
  const creditPromise = (async () => {
    await reserveAiCredits({ store, userId: user.id, action: "companion_chat", requestId: "profile-race-credit" });
    await commitAiCredits({ store, userId: user.id, requestId: "profile-race-credit" });
  })();
  releaseProfileRead();
  await Promise.all([profilePromise, creditPromise]);

  const latest = await originalGetUser(user.id);
  assert.equal(latest.name, "새 이름");
  assert.equal(latest.aiCredits.requests["profile-race-credit"].status, "committed");
  assert.equal(latest.aiCredits.usage.day.used, 1);
});

test("클라이언트가 전달한 userId는 데모 identity 생성에 사용되지 않는다", async () => {
  const store = memoryStore();
  const result = await handleAccountApi(context({
    path: "/api/auth/dev-login",
    method: "POST",
    env: testEnv({ ALLOW_DEV_LOGIN: "true" }),
    store,
    body: { provider: "google", name: "회원", userId: "admin:password" },
  }));
  assert.match(result.json.user.id, /^usr_/);
  assert.notEqual(result.json.user.id, "admin:password");
});

test("Provider 목록은 Android 로그인 세 개를 노출하고 Apple 연기 상태를 공개한다", async () => {
  const result = await handleAccountApi(context({ path: "/api/auth/providers", env: testEnv(), store: memoryStore() }));
  assert.deepEqual(result.json.providers.map(({ id }) => id), ["kakao", "naver", "google", "apple"]);
  assert.equal(result.json.providers.every(({ configured }) => configured === false), true);
  assert.deepEqual(result.json.providers.filter(({ visible }) => visible).map(({ id }) => id), ["kakao", "naver", "google"]);
  assert.equal(result.json.providers.find(({ id }) => id === "apple").visible, false);
});

test("Google provider is configured only when both expected client variables exist", async () => {
  const configurations = [
    [{}, false],
    [{ GOOGLE_CLIENT_ID: "test-google-client-id" }, false],
    [{ GOOGLE_CLIENT_SECRET: "test-google-client-secret" }, false],
    [{ GOOGLE_CLIENT_ID: "test-google-client-id", GOOGLE_CLIENT_SECRET: "test-google-client-secret" }, true],
  ];
  for (const [overrides, expected] of configurations) {
    const result = await handleAccountApi(context({ path: "/api/auth/providers", env: testEnv(overrides), store: memoryStore() }));
    const google = result.json.providers.find(({ id }) => id === "google");
    assert.equal(google.configured, expected);
    assert.deepEqual(Object.keys(google).sort(), ["configured", "id", "label", "visible"]);
  }
});

test("Naver provider는 Client ID와 Client Secret이 모두 있을 때만 설정 상태를 공개한다", async () => {
  const configurations = [
    [{}, false],
    [{ NAVER_CLIENT_ID: "test-naver-client-id" }, false],
    [{ NAVER_CLIENT_SECRET: "test-naver-client-secret" }, false],
    [{ NAVER_CLIENT_ID: "test-naver-client-id", NAVER_CLIENT_SECRET: "test-naver-client-secret" }, true],
  ];
  for (const [overrides, expected] of configurations) {
    const result = await handleAccountApi(context({ path: "/api/auth/providers", env: testEnv(overrides), store: memoryStore() }));
    const naver = result.json.providers.find(({ id }) => id === "naver");
    assert.equal(naver.configured, expected);
    assert.deepEqual(Object.keys(naver).sort(), ["configured", "id", "label", "visible"]);
  }
});

test("Kakao provider는 REST API 키를 기준으로 설정 상태를 공개한다", async () => {
  const configurations = [
    [{}, false],
    [{ KAKAO_CLIENT_SECRET: "test-kakao-client-secret" }, false],
    [{ KAKAO_CLIENT_ID: "test-kakao-rest-api-key" }, true],
    [{ KAKAO_CLIENT_ID: "test-kakao-rest-api-key", KAKAO_CLIENT_SECRET: "test-kakao-client-secret" }, true],
  ];
  for (const [overrides, expected] of configurations) {
    const result = await handleAccountApi(context({ path: "/api/auth/providers", env: testEnv(overrides), store: memoryStore() }));
    const kakao = result.json.providers.find(({ id }) => id === "kakao");
    assert.equal(kakao.configured, expected);
    assert.deepEqual(Object.keys(kakao).sort(), ["configured", "id", "label", "visible"]);
  }
});

test("OAuth 시작은 allowlist, redirect allowlist, PKCE와 일회용 transaction을 적용한다", async () => {
  const store = memoryStore();
  const env = testEnv({ GOOGLE_CLIENT_ID: "google-client", GOOGLE_CLIENT_SECRET: "google-secret" });
  const unsupported = await handleAccountApi(context({ path: "/api/auth/start?provider=github", env, store }));
  assert.equal(unsupported.status, 400);

  const result = await handleAccountApi(context({
    path: "/api/auth/google/start?redirect=https%3A%2F%2Fattacker.example%2Fsteal",
    env,
    store,
  }));
  assert.equal(result.status, 302);
  const authorization = new URL(result.redirect);
  assert.equal(authorization.origin, "https://accounts.google.com");
  assert.equal(authorization.searchParams.get("code_challenge_method"), "S256");
  assert.ok(authorization.searchParams.get("code_challenge"));
  const transaction = [...store.oauth.values()][0];
  assert.equal(transaction.redirect, "/app.html");
  assert.ok(transaction.codeVerifier);
  assert.match(result.cookies[0], /HttpOnly/);

  const deleteReturnStore = memoryStore();
  await handleAccountApi(context({ path: "/api/auth/google/start?redirect=%2Fdelete-account", env, store: deleteReturnStore }));
  assert.equal([...deleteReturnStore.oauth.values()][0].redirect, "/delete-account");
});

test("Google OAuth uses the Preview callback, PKCE, secure host-only cookies, and blocks deletion-pending relogin", async () => {
  const previewOrigin = "https://on-my-way-pr-3.jungslawyer.workers.dev";
  const expectedCallback = `${previewOrigin}/api/auth/callback/google`;
  const env = testEnv({
    GOOGLE_CLIENT_ID: "test-google-client-id",
    GOOGLE_CLIENT_SECRET: "test-google-client-secret",
    IDENTITY_SECRET: "test-identity-secret-that-is-longer-than-32-characters",
  });
  const store = memoryStore();
  let expectedCodeVerifier = "";

  const startGoogleLogin = async () => {
    const start = await handleAccountApi(context({
      path: "/api/auth/google/start?redirect=%2Fapp.html",
      env,
      store,
      origin: previewOrigin,
    }));
    assert.equal(start.status, 302);
    const authorization = new URL(start.redirect);
    assert.equal(authorization.origin, "https://accounts.google.com");
    assert.equal(authorization.searchParams.get("redirect_uri"), expectedCallback);
    assert.equal(authorization.searchParams.get("scope"), "openid email profile");
    assert.equal(authorization.searchParams.get("response_type"), "code");
    assert.equal(authorization.searchParams.get("code_challenge_method"), "S256");
    assert.ok(authorization.searchParams.get("code_challenge"));
    assert.equal(authorization.searchParams.has("nonce"), false);
    assert.match(start.cookies[0], /Path=\//);
    assert.match(start.cookies[0], /SameSite=Lax/);
    assert.match(start.cookies[0], /HttpOnly/);
    assert.match(start.cookies[0], /Secure/);
    assert.doesNotMatch(start.cookies[0], /Domain=/i);
    return { authorization, transaction: store.oauth.get(authorization.searchParams.get("state")) };
  };

  const fetcher = async (url, options = {}) => {
    if (String(url) === "https://oauth2.googleapis.com/token") {
      const body = new URLSearchParams(options.body);
      assert.equal(options.method, "POST");
      assert.equal(body.get("grant_type"), "authorization_code");
      assert.equal(body.get("redirect_uri"), expectedCallback);
      assert.equal(body.get("code_verifier"), expectedCodeVerifier);
      return Response.json({ access_token: "test-access-token" });
    }
    assert.equal(String(url), "https://openidconnect.googleapis.com/v1/userinfo");
    assert.equal(options.headers.Authorization, "Bearer test-access-token");
    return Response.json({ sub: "google-preview-subject", name: "Google Preview User", email: "preview@example.com" });
  };

  const first = await startGoogleLogin();
  assert.ok(first.transaction);
  assert.equal(first.transaction.codeVerifier.length, 64);
  expectedCodeVerifier = first.transaction.codeVerifier;
  const firstState = first.authorization.searchParams.get("state");
  const success = await handleAccountApi(context({
    path: `/api/auth/callback/google?code=test-code&state=${encodeURIComponent(firstState)}`,
    env,
    store,
    cookie: `omw_oauth_state=${firstState}`,
    fetcher,
    origin: previewOrigin,
  }));
  assert.equal(success.redirect, "/app.html?auth=success");
  assert.equal(store.oauth.has(firstState), false);
  assert.equal(store.sessions.size, 1);
  assert.match(success.cookies[0], /Path=\//);
  assert.match(success.cookies[0], /SameSite=Lax/);
  assert.match(success.cookies[0], /HttpOnly/);
  assert.match(success.cookies[0], /Secure/);
  assert.doesNotMatch(success.cookies[0], /Domain=/i);

  const createdUser = [...store.users.values()][0];
  await store.putUser({ id: createdUser.id, status: "deletion_pending", deletionScheduledAt: Date.now() + 86_400_000 });
  const second = await startGoogleLogin();
  expectedCodeVerifier = second.transaction.codeVerifier;
  const secondState = second.authorization.searchParams.get("state");
  const blocked = await handleAccountApi(context({
    path: `/api/auth/callback/google?code=test-code&state=${encodeURIComponent(secondState)}`,
    env,
    store,
    cookie: `omw_oauth_state=${secondState}`,
    fetcher,
    origin: previewOrigin,
  }));
  assert.match(blocked.redirect, /auth=deletion_pending/);
  assert.equal(store.sessions.size, 1);
  assert.equal(store.oauth.has(secondState), false);
});

test("Kakao OAuth는 Preview callback, state, client secret, 고유 ID와 이메일 없는 재로그인을 처리한다", async () => {
  const previewOrigin = "https://on-my-way-pr-9.jungslawyer.workers.dev";
  const expectedCallback = `${previewOrigin}/api/auth/callback/kakao`;
  const env = testEnv({
    KAKAO_CLIENT_ID: "test-kakao-rest-api-key",
    KAKAO_CLIENT_SECRET: "test-kakao-client-secret",
    IDENTITY_SECRET: "test-identity-secret-that-is-longer-than-32-characters",
  });
  const store = memoryStore();

  const startKakaoLogin = async () => {
    const start = await handleAccountApi(context({
      path: "/api/auth/kakao/start?redirect=%2Fapp.html",
      env,
      store,
      origin: previewOrigin,
    }));
    assert.equal(start.status, 302);
    const authorization = new URL(start.redirect);
    const state = authorization.searchParams.get("state");
    assert.equal(authorization.origin, "https://kauth.kakao.com");
    assert.equal(authorization.pathname, "/oauth/authorize");
    assert.equal(authorization.searchParams.get("client_id"), "test-kakao-rest-api-key");
    assert.equal(authorization.searchParams.get("redirect_uri"), expectedCallback);
    assert.equal(authorization.searchParams.get("response_type"), "code");
    assert.ok(state);
    assert.equal(store.oauth.get(state).provider, "kakao");
    assert.match(start.cookies[0], new RegExp(`omw_oauth_state=${state}`));
    return state;
  };

  const mismatchedState = await startKakaoLogin();
  const mismatch = await handleAccountApi(context({
    path: "/api/auth/callback/kakao?error=access_denied&state=attacker-state",
    env,
    store,
    cookie: `omw_oauth_state=${mismatchedState}`,
    origin: previewOrigin,
  }));
  assert.match(mismatch.redirect, /auth=invalid_state/);
  assert.equal(store.oauth.has(mismatchedState), true);

  const cancelledState = await startKakaoLogin();
  const cancelled = await handleAccountApi(context({
    path: `/api/auth/callback/kakao?error=access_denied&state=${encodeURIComponent(cancelledState)}`,
    env,
    store,
    cookie: `omw_oauth_state=${cancelledState}`,
    origin: previewOrigin,
  }));
  assert.equal(cancelled.redirect, "/app.html?auth=cancelled&provider=kakao");
  assert.equal(store.oauth.has(cancelledState), false);
  assert.equal(store.sessions.size, 0);

  const fetcher = async (url, options = {}) => {
    if (String(url) === "https://kauth.kakao.com/oauth/token") {
      const body = new URLSearchParams(options.body);
      assert.equal(options.method, "POST");
      assert.equal(body.get("grant_type"), "authorization_code");
      assert.equal(body.get("client_id"), "test-kakao-rest-api-key");
      assert.equal(body.get("client_secret"), "test-kakao-client-secret");
      assert.equal(body.get("redirect_uri"), expectedCallback);
      return Response.json({ access_token: "test-kakao-access-token" });
    }
    assert.equal(String(url), "https://kapi.kakao.com/v2/user/me");
    assert.equal(options.headers.Authorization, "Bearer test-kakao-access-token");
    return Response.json({ id: 123456789, kakao_account: { profile: { nickname: "Kakao Preview User" } } });
  };

  const login = async () => {
    const state = await startKakaoLogin();
    return handleAccountApi(context({
      path: `/api/auth/callback/kakao?code=test-code&state=${encodeURIComponent(state)}`,
      env,
      store,
      cookie: `omw_oauth_state=${state}`,
      fetcher,
      origin: previewOrigin,
    }));
  };

  const first = await login();
  assert.equal(first.redirect, "/app.html?auth=success");
  assert.equal(store.users.size, 1);
  const createdUser = [...store.users.values()][0];
  assert.equal(createdUser.provider, "kakao");
  assert.equal(createdUser.email, "");
  assert.equal(store.identities.get("kakao:123456789").userId, createdUser.id);
  assert.equal(store.sessions.size, 1);

  const second = await login();
  assert.equal(second.redirect, "/app.html?auth=success");
  assert.equal(store.users.size, 1);
  assert.equal([...store.users.values()][0].id, createdUser.id);
  assert.equal(store.sessions.size, 2);
});

test("Naver OAuth는 Preview callback, state, 취소, token query와 이메일 없는 재로그인을 처리한다", async () => {
  const previewOrigin = "https://on-my-way-pr-9.jungslawyer.workers.dev";
  const expectedCallback = `${previewOrigin}/api/auth/callback/naver`;
  const env = testEnv({
    NAVER_CLIENT_ID: "test-naver-client-id",
    NAVER_CLIENT_SECRET: "test-naver-client-secret",
    IDENTITY_SECRET: "test-identity-secret-that-is-longer-than-32-characters",
  });
  const store = memoryStore();

  const startNaverLogin = async () => {
    const start = await handleAccountApi(context({
      path: "/api/auth/naver/start?redirect=%2Fapp.html",
      env,
      store,
      origin: previewOrigin,
    }));
    assert.equal(start.status, 302);
    const authorization = new URL(start.redirect);
    const state = authorization.searchParams.get("state");
    assert.equal(authorization.origin, "https://nid.naver.com");
    assert.equal(authorization.pathname, "/oauth2.0/authorize");
    assert.equal(authorization.searchParams.get("client_id"), "test-naver-client-id");
    assert.equal(authorization.searchParams.get("redirect_uri"), expectedCallback);
    assert.equal(authorization.searchParams.get("response_type"), "code");
    assert.ok(state);
    assert.equal(store.oauth.get(state).provider, "naver");
    assert.match(start.cookies[0], new RegExp(`omw_oauth_state=${state}`));
    return state;
  };

  const mismatchedState = await startNaverLogin();
  const mismatch = await handleAccountApi(context({
    path: "/api/auth/callback/naver?error=access_denied&state=attacker-state",
    env,
    store,
    cookie: `omw_oauth_state=${mismatchedState}`,
    origin: previewOrigin,
  }));
  assert.match(mismatch.redirect, /auth=invalid_state/);
  assert.equal(store.oauth.has(mismatchedState), true);

  const cancelledState = await startNaverLogin();
  const cancelled = await handleAccountApi(context({
    path: `/api/auth/callback/naver?error=access_denied&state=${encodeURIComponent(cancelledState)}`,
    env,
    store,
    cookie: `omw_oauth_state=${cancelledState}`,
    origin: previewOrigin,
  }));
  assert.equal(cancelled.redirect, "/app.html?auth=cancelled&provider=naver");
  assert.equal(store.oauth.has(cancelledState), false);
  assert.equal(store.sessions.size, 0);

  const fetcher = async (url, options = {}) => {
    if (String(url).startsWith("https://nid.naver.com/oauth2.0/token?")) {
      const tokenRequest = new URL(url);
      assert.equal(options.method, "GET");
      assert.equal(tokenRequest.searchParams.get("grant_type"), "authorization_code");
      assert.equal(tokenRequest.searchParams.get("client_id"), "test-naver-client-id");
      assert.equal(tokenRequest.searchParams.get("client_secret"), "test-naver-client-secret");
      assert.equal(tokenRequest.searchParams.get("redirect_uri"), expectedCallback);
      assert.equal(tokenRequest.searchParams.get("code"), "test-code");
      assert.ok(tokenRequest.searchParams.get("state"));
      return Response.json({ access_token: "test-naver-token" });
    }
    assert.equal(String(url), "https://openapi.naver.com/v1/nid/me");
    assert.equal(options.headers.Authorization, "Bearer test-naver-token");
    return Response.json({ resultcode: "00", response: { id: "naver-preview-subject", nickname: "Naver Preview User" } });
  };

  const login = async () => {
    const state = await startNaverLogin();
    return handleAccountApi(context({
      path: `/api/auth/callback/naver?code=test-code&state=${encodeURIComponent(state)}`,
      env,
      store,
      cookie: `omw_oauth_state=${state}`,
      fetcher,
      origin: previewOrigin,
    }));
  };

  const first = await login();
  assert.equal(first.redirect, "/app.html?auth=success");
  assert.equal(store.users.size, 1);
  const createdUser = [...store.users.values()][0];
  assert.equal(createdUser.provider, "naver");
  assert.equal(createdUser.email, "");
  assert.equal(store.identities.get("naver:naver-preview-subject").userId, createdUser.id);
  assert.equal(store.sessions.size, 1);

  const second = await login();
  assert.equal(second.redirect, "/app.html?auth=success");
  assert.equal(store.users.size, 1);
  assert.equal([...store.users.values()][0].id, createdUser.id);
  assert.equal(store.sessions.size, 2);
});

test("Apple OAuth 시작은 nonce와 form_post를 사용한다", async () => {
  const store = memoryStore();
  const credentials = { APPLE_CLIENT_ID: "com.example.web", APPLE_TEAM_ID: "TEAMID1234", APPLE_KEY_ID: "KEYID12345", APPLE_PRIVATE_KEY: "configured-secret" };
  const deferredProviders = await handleAccountApi(context({ path: "/api/auth/providers", env: testEnv(credentials), store }));
  const deferredApple = deferredProviders.json.providers.find(({ id }) => id === "apple");
  assert.equal(deferredApple.configured, true);
  assert.equal(deferredApple.visible, false);
  const deferredStart = await handleAccountApi(context({ path: "/api/auth/apple/start", env: testEnv(credentials), store }));
  assert.equal(deferredStart.status, 403);
  assert.equal(deferredStart.json.code, "PROVIDER_DEFERRED");

  const visibleWithoutCredentials = await handleAccountApi(context({
    path: "/api/auth/providers",
    env: testEnv({ APPLE_LOGIN_VISIBLE: "true" }),
    store,
  }));
  const unconfiguredApple = visibleWithoutCredentials.json.providers.find(({ id }) => id === "apple");
  assert.equal(unconfiguredApple.visible, true);
  assert.equal(unconfiguredApple.configured, false);

  const env = testEnv({ ...credentials, APPLE_LOGIN_VISIBLE: "true" });
  const result = await handleAccountApi(context({ path: "/api/auth/apple/start", env, store }));
  const authorization = new URL(result.redirect);
  assert.equal(authorization.origin, "https://appleid.apple.com");
  assert.equal(authorization.searchParams.get("response_mode"), "form_post");
  assert.ok(authorization.searchParams.get("nonce"));
  assert.equal([...store.oauth.values()][0].nonce, authorization.searchParams.get("nonce"));
});

test("OAuth callback은 누락·불일치·만료 state와 replay를 차단한다", async () => {
  const store = memoryStore();
  const env = testEnv({ NAVER_CLIENT_ID: "naver-client", NAVER_CLIENT_SECRET: "naver-secret" });
  const missing = await handleAccountApi(context({ path: "/api/auth/callback/naver?code=x", env, store }));
  assert.match(missing.redirect, /auth=invalid_state/);

  await store.putOAuthTransaction({ state: "expired", provider: "naver", redirect: "/app.html", expiresAt: Date.now() - 1 });
  const expired = await handleAccountApi(context({ path: "/api/auth/callback/naver?code=x&state=expired", env, store, cookie: "omw_oauth_state=expired" }));
  assert.match(expired.redirect, /auth=invalid_state/);

  const start = await handleAccountApi(context({ path: "/api/auth/naver/start", env, store }));
  const state = new URL(start.redirect).searchParams.get("state");
  const cookie = `omw_oauth_state=${state}`;
  const fetcher = async (url) => {
    if (String(url).startsWith("https://nid.naver.com/oauth2.0/token")) return Response.json({ access_token: "provider-token" });
    return Response.json({ response: { id: "naver-subject", nickname: "네이버 회원" } });
  };
  const success = await handleAccountApi(context({ path: `/api/auth/callback/naver?code=valid&state=${state}`, env, store, cookie, fetcher }));
  assert.match(success.redirect, /auth=success/);
  assert.equal(store.oauth.has(state), false);
  const replay = await handleAccountApi(context({ path: `/api/auth/callback/naver?code=valid&state=${state}`, env, store, cookie, fetcher }));
  assert.match(replay.redirect, /auth=invalid_state/);
});

test("Naver token·profile 실패와 provider ID 누락은 세션을 만들지 않는다", async () => {
  const env = testEnv({ NAVER_CLIENT_ID: "naver-client", NAVER_CLIENT_SECRET: "naver-secret" });
  for (const failure of ["token", "profile", "identity"]) {
    const store = memoryStore();
    const start = await handleAccountApi(context({ path: "/api/auth/naver/start", env, store }));
    const state = new URL(start.redirect).searchParams.get("state");
    let call = 0;
    const fetcher = async () => {
      call += 1;
      if (failure === "token") return Response.json({ error: "invalid_grant" }, { status: 400 });
      if (call === 1) return Response.json({ access_token: "provider-token" });
      if (failure === "profile") return Response.json({ error: "provider_unavailable" }, { status: 503 });
      return Response.json({ response: { nickname: "식별자 없는 회원" } });
    };
    const result = await handleAccountApi(context({
      path: `/api/auth/callback/naver?code=code&state=${state}`,
      env,
      store,
      cookie: `omw_oauth_state=${state}`,
      fetcher,
    }));
    assert.match(result.redirect, /auth=callback_error/, failure);
    assert.equal(store.sessions.size, 0, failure);
  }
});

test("만료되거나 비활성 사용자의 app session은 복원되지 않는다", async () => {
  const store = memoryStore([{ id: "usr_expired", status: "active", provider: "google" }, { id: "usr_disabled", status: "disabled", provider: "google" }]);
  const env = testEnv();
  const expiredToken = await createSessionToken({ sid: "expired", sub: "usr_expired", exp: Date.now() - 1 }, TEST_SECRET);
  await store.putSession({ id: "expired", userId: "usr_expired", expiresAt: Date.now() - 1 });
  const expired = await handleAccountApi(context({ path: "/api/auth/session", env, store, cookie: `omw_session=${expiredToken}` }));
  assert.equal(expired.json.user, null);

  const disabledToken = await createSessionToken({ sid: "disabled", sub: "usr_disabled", exp: Date.now() + 60_000 }, TEST_SECRET);
  await store.putSession({ id: "disabled", userId: "usr_disabled", expiresAt: Date.now() + 60_000 });
  const disabled = await handleAccountApi(context({ path: "/api/auth/session", env, store, cookie: `omw_session=${disabledToken}` }));
  assert.equal(disabled.json.user, null);
});

test("로그아웃은 서버 세션을 폐기하고 같은 쿠키 재사용을 거부한다", async () => {
  const store = memoryStore();
  const env = testEnv({ ALLOW_DEV_LOGIN: "true" });
  const login = await handleAccountApi(context({
    path: "/api/auth/dev-login",
    method: "POST",
    env,
    store,
    body: { provider: "google", name: "회원" },
  }));
  const sessionCookie = login.cookies[0].split(";")[0];
  assert.equal((await handleAccountApi(context({ path: "/api/auth/session", env, store, cookie: sessionCookie }))).json.user.id, login.json.user.id);
  await handleAccountApi(context({ path: "/api/auth/logout", method: "POST", env, store, cookie: sessionCookie }));
  assert.equal(store.sessions.size, 0);
  assert.equal((await handleAccountApi(context({ path: "/api/auth/session", env, store, cookie: sessionCookie }))).json.user, null);
});

test("해지된 구독은 결제 기간 종료 후 만료로 내려간다", async () => {
  const user = {
    id: "google:paid",
    plan: "pro",
    subscriptionStatus: "canceled",
    currentPeriodEnd: Date.now() - 1,
  };
  const store = memoryStore([user]);
  const result = await renewDueSubscriptions({ env: {}, store });
  assert.equal(result.processed, 1);
  assert.equal(store.users.get(user.id).plan, "expired");
});

test("운영 승인 스위치가 꺼져 있으면 결제 키가 있어도 결제창을 열지 않는다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "회원" } }));
  const result = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie: login.cookies[0] }));
  assert.equal(result.json.configured, true);
  assert.equal(result.json.enabled, false);
  assert.equal(result.json.environment, "test");
  assert.equal(result.json.clientKey, null);
  assert.equal(JSON.stringify(result.json).includes(TEST_TOSS_SECRET_KEY), false);
});

test("Toss 키 구성은 양쪽 키·동일 환경·Preview 테스트 키를 모두 요구한다", async () => {
  const cases = [
    [{}, false, "disabled"],
    [{ TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY }, false, "disabled"],
    [{ TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY }, false, "disabled"],
    [{ TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY }, true, "test"],
    [{ TOSS_CLIENT_KEY: "test_ck_TEST_FIXTURE", TOSS_SECRET_KEY: "live_sk_TEST_FIXTURE" }, false, "disabled"],
    [{ APP_ENV: "preview", TOSS_CLIENT_KEY: "live_ck_TEST_FIXTURE", TOSS_SECRET_KEY: "live_sk_TEST_FIXTURE" }, false, "disabled"],
    [{ APP_ENV: "staging", PAYMENTS_ENABLED: "true", TOSS_CLIENT_KEY: "live_ck_TEST_FIXTURE", TOSS_SECRET_KEY: "live_sk_TEST_FIXTURE" }, false, "disabled"],
  ];
  for (const [overrides, configured, environment] of cases) {
    const env = testEnv({ ALLOW_DEV_LOGIN: "true", ...overrides });
    const store = memoryStore();
    const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env: { ...env, APP_ENV: "test" }, store, body: { provider: "google", name: "구성검사회원" } }));
    const result = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie: login.cookies[0] }));
    assert.equal(result.json.configured, configured, JSON.stringify(overrides));
    assert.equal(result.json.enabled, false, JSON.stringify(overrides));
    assert.equal(result.json.environment, environment, JSON.stringify(overrides));
    assert.equal(JSON.stringify(result.json).includes("TEST_FIXTURE"), false);
  }
});

test("결제가 비활성화되면 빌링키·D1 주문·Pro 권한을 만들지 않는다", async () => {
  const env = testEnv({
    ALLOW_DEV_LOGIN: "true",
    TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY,
    TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY,
    PAYMENTS_ENABLED: "false",
  });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "비활성결제회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  let tossCalls = 0;
  const result = await handleAccountApi(context({
    path: "/api/billing/activate",
    method: "POST",
    env,
    store,
    cookie,
    fetcher: async () => { tossCalls += 1; throw new Error("Toss 호출 금지"); },
    body: { authKey: "TEST_FIXTURE_AUTH", customerKey: config.json.customerKey },
  }));
  assert.equal(result.status, 503);
  assert.equal(tossCalls, 0);
  assert.equal(env.BILLING_DB.accounts.size, 0);
  assert.equal(env.BILLING_DB.orders.size, 0);
  assert.equal((await store.getUser(login.json.user.id)).plan, "free", "실패한 결제로 무료 계정이 승급하지 않는다");
});

test("최초 자동결제 Payment는 totalAmount와 서버 주문 정책을 엄격히 검증한다", () => {
  const expected = { orderId: "order-fixture", customerKey: "customer-fixture", amount: PRO_PRICE_KRW };
  const valid = initialPaymentFixture();
  assert.equal(validateInitialPayment(valid, expected), valid);

  const amountOnly = initialPaymentFixture({ totalAmount: undefined, amount: PRO_PRICE_KRW });
  const cases = [
    ["totalAmount mismatch", initialPaymentFixture({ totalAmount: 1 }), "PAYMENT_AMOUNT_MISMATCH"],
    ["legacy amount fallback", amountOnly, "PAYMENT_AMOUNT_MISMATCH"],
    ["orderId mismatch", initialPaymentFixture({ orderId: "other-order" }), "PAYMENT_ORDER_MISMATCH"],
    ["type mismatch", initialPaymentFixture({ type: "NORMAL" }), "PAYMENT_TYPE_MISMATCH"],
    ["paymentKey missing", initialPaymentFixture({ paymentKey: "" }), "PAYMENT_KEY_MISSING"],
    ["currency mismatch", initialPaymentFixture({ currency: "USD" }), "PAYMENT_CURRENCY_MISMATCH"],
    ["customerKey mismatch", initialPaymentFixture({ customerKey: "other-customer" }), "PAYMENT_CUSTOMER_MISMATCH"],
    ["not done", initialPaymentFixture({ status: "CANCELED" }), "PAYMENT_NOT_SUCCEEDED"],
  ];
  for (const [label, payment, code] of cases) {
    assert.throws(
      () => validateInitialPayment(payment, expected),
      (error) => error.code === code,
      label,
    );
  }

  const withoutCustomerKey = initialPaymentFixture();
  delete withoutCustomerKey.customerKey;
  assert.equal(validateInitialPayment(withoutCustomerKey, expected), withoutCustomerKey);
  const withoutCurrency = initialPaymentFixture();
  delete withoutCurrency.currency;
  assert.equal(validateInitialPayment(withoutCurrency, expected), withoutCurrency);
});

test("외부 승인된 failed 주문과 무료 체험 사용자를 추가 청구 없이 한 번만 복구한다", async () => {
  const { store, ledger, order, user, now, env } = await failedExternalApprovalFixture();
  const approvedAt = "2026-07-17T10:20:30.000Z";
  const payment = initialPaymentFixture({ orderId: order.orderId, customerKey: user.customerKey, approvedAt });

  const first = await reconcileExternallyApprovedPayment({ ledger, userStore: store, orderId: order.orderId, payment, now });
  const repairedOrder = await ledger.getPaymentOrder(order.orderId);
  const repairedUser = await store.getUser(user.id);
  assert.equal(first.reconciled, true);
  assert.equal(first.alreadySucceeded, false);
  assert.equal(repairedOrder.status, "succeeded");
  assert.equal(repairedOrder.paymentKey, payment.paymentKey);
  assert.equal(repairedOrder.failureCode, null);
  assert.equal(repairedOrder.failureMessage, null);
  assert.equal(repairedOrder.completedAt, Date.parse(approvedAt));
  assert.equal(env.BILLING_DB.events.length, 4);
  const event = env.BILLING_DB.events.at(-1);
  assert.equal(event.event_type, "order_reconciled_succeeded");
  assert.equal(event.previous_status, "failed");
  assert.equal(event.new_status, "succeeded");
  assert.deepEqual(JSON.parse(event.metadata_json), {
    source: "toss_order_lookup",
    reason: "payment_total_amount_field_fix",
    recovered: true,
  });
  assert.equal(repairedUser.plan, "pro");
  assert.equal(repairedUser.subscriptionStatus, "active");
  assert.equal(repairedUser.proSince, Date.parse(approvedAt));
  assert.equal(repairedUser.currentPeriodEnd, Date.parse("2026-08-17T10:20:30.000Z"));
  assert.equal(repairedUser.trialEndedAt, Date.parse(approvedAt));
  assert.equal(repairedUser.trialUsedAt, Date.parse(approvedAt));
  assert.equal(repairedUser.trialStartedAt, user.trialStartedAt);
  assert.equal(repairedUser.trialExpiresAt, user.trialExpiresAt);
  assert.equal(repairedUser.lastPaymentKey, payment.paymentKey);
  assert.equal(repairedUser.lastOrderId, order.orderId);
  assert.equal(repairedUser.lastPaymentAt, Date.parse(approvedAt));
  assert.equal(repairedUser.paymentFailure, null);
  assert.equal(repairedUser.pendingOrderId, null);
  assert.equal(repairedUser.billingKey, "billing-fixture");
  assert.equal(repairedUser.customerKey, "customer-fixture");

  const snapshot = JSON.stringify({ order: repairedOrder, user: repairedUser });
  const second = await reconcileExternallyApprovedPayment({ ledger, userStore: store, orderId: order.orderId, payment, now: now + 10_000 });
  assert.equal(second.reconciled, false);
  assert.equal(second.alreadySucceeded, true);
  assert.equal(env.BILLING_DB.events.length, 4);
  assert.equal(JSON.stringify({ order: await ledger.getPaymentOrder(order.orderId), user: await store.getUser(user.id) }), snapshot);
});

test("외부 Payment 검증 실패는 failed 원장과 무료 체험 사용자를 변경하지 않는다", async (t) => {
  const cases = [
    ["totalAmount mismatch", { totalAmount: 1, amount: PRO_PRICE_KRW }, "PAYMENT_AMOUNT_MISMATCH"],
    ["not done", { status: "CANCELED" }, "PAYMENT_NOT_SUCCEEDED"],
    ["paymentKey missing", { paymentKey: "" }, "PAYMENT_KEY_MISSING"],
    ["orderId mismatch", { orderId: "other-order" }, "PAYMENT_ORDER_MISMATCH"],
  ];
  for (const [name, overrides, code] of cases) {
    await t.test(name, async () => {
      const { store, ledger, order, user, now, env } = await failedExternalApprovalFixture();
      const payment = initialPaymentFixture({ orderId: order.orderId, customerKey: user.customerKey, ...overrides });
      const beforeOrder = JSON.stringify(await ledger.getPaymentOrder(order.orderId));
      const beforeUser = JSON.stringify(await store.getUser(user.id));
      const beforeEvents = env.BILLING_DB.events.length;
      await assert.rejects(
        reconcileExternallyApprovedPayment({ ledger, userStore: store, orderId: order.orderId, payment, now }),
        (error) => error.code === code,
      );
      assert.equal(JSON.stringify(await ledger.getPaymentOrder(order.orderId)), beforeOrder);
      assert.equal(JSON.stringify(await store.getUser(user.id)), beforeUser);
      assert.equal(env.BILLING_DB.events.length, beforeEvents);
    });
  }
});

test("무료 체험 중 최초 결제가 성공하면 승인 시각에 체험을 끝내고 Pro 결제 주기를 시작한다", async () => {
  const env = testEnv({
    ALLOW_DEV_LOGIN: "true",
    TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY,
    TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY,
    PAYMENTS_ENABLED: "true",
  });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "무료체험결제회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  const user = await store.getUser(login.json.user.id);
  Object.assign(user, {
    plan: "trial",
    trialStartedAt: Date.parse("2026-07-17T10:20:30.000Z"),
    trialExpiresAt: Date.parse("2026-07-18T10:20:30.000Z"),
    trialUsedAt: Date.parse("2026-07-17T10:20:30.000Z"),
    trialEndedAt: null,
  });
  await store.putUser(user);
  const approvedAt = "2026-07-17T10:20:30.000Z";
  const fetcher = async (url, options = {}) => {
    if (url.includes("/authorizations/issue")) return Response.json({ billingKey: "billing-key", customerKey: config.json.customerKey });
    if (url.includes("/v1/billing/")) {
      const orderId = JSON.parse(options.body || "{}").orderId;
      return Response.json({ status: "DONE", type: "BILLING", totalAmount: PRO_PRICE_KRW, currency: "KRW", customerKey: config.json.customerKey, paymentKey: "payment-key", orderId, approvedAt });
    }
    throw new Error("unexpected payment lookup");
  };

  const activated = await handleAccountApi(context({
    path: "/api/billing/activate",
    method: "POST",
    env,
    store,
    cookie,
    fetcher,
    body: { authKey: "trial-to-pro-auth", customerKey: config.json.customerKey },
  }));

  const stored = await store.getUser(login.json.user.id);
  assert.equal(activated.status, 200);
  assert.equal(stored.plan, "pro");
  assert.equal(stored.subscriptionStatus, "active");
  assert.equal(stored.trialEndedAt, Date.parse(approvedAt));
  assert.equal(stored.proSince, Date.parse(approvedAt));
  assert.equal(stored.lastPaymentAt, Date.parse(approvedAt));
  assert.equal(stored.currentPeriodEnd, Date.parse("2026-08-17T10:20:30.000Z"));
});

test("무료 체험 중 최초 결제가 실패하면 체험 기간과 Free 기반 권한을 그대로 유지한다", async () => {
  const env = testEnv({
    ALLOW_DEV_LOGIN: "true",
    TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY,
    TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY,
    PAYMENTS_ENABLED: "true",
  });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "무료체험결제실패회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  const user = await store.getUser(login.json.user.id);
  const trialStartedAt = Date.now() - 60 * 60 * 1000;
  const trialExpiresAt = trialStartedAt + 24 * 60 * 60 * 1000;
  Object.assign(user, { plan: "trial", trialStartedAt, trialExpiresAt, trialUsedAt: trialStartedAt, trialEndedAt: null });
  await store.putUser(user);
  const fetcher = async (url, options = {}) => {
    if (url.includes("/authorizations/issue")) return Response.json({ billingKey: "billing-key", customerKey: config.json.customerKey });
    if (url.includes("/v1/billing/")) {
      const orderId = JSON.parse(options.body || "{}").orderId;
      return Response.json({ status: "DONE", type: "BILLING", totalAmount: 1, currency: "KRW", customerKey: config.json.customerKey, paymentKey: "payment-key", orderId });
    }
    return Response.json({ status: "FAILED" });
  };

  await assert.rejects(
    handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie, fetcher, body: { authKey: "trial-payment-failure", customerKey: config.json.customerKey } })),
    (error) => error.code === "PAYMENT_AMOUNT_MISMATCH",
  );

  const stored = await store.getUser(login.json.user.id);
  assert.equal(stored.plan, "trial");
  assert.equal(stored.subscriptionStatus, "payment_failed");
  assert.equal(stored.trialExpiresAt, trialExpiresAt);
  assert.equal(stored.trialEndedAt, null);
  assert.equal(stored.proSince || null, null);
});

test("첫 결제 응답이 유실돼도 주문 조회로 복구하고 다시 청구하지 않는다", async () => {
  const env = testEnv({
    ALLOW_DEV_LOGIN: "true",
    TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY,
    TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY,
    PAYMENTS_ENABLED: "true",
  });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "결제회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  let charges = 0;
  const idempotencyKeys = [];
  const fetcher = async (url, options) => {
    if (url.includes("/authorizations/issue")) return Response.json({ billingKey: "billing-key" });
    if (url.includes("/v1/billing/")) {
      charges += 1;
      idempotencyKeys.push(options.headers["Idempotency-Key"]);
      return Response.json({ code: "TEMPORARY_ERROR", message: "timeout" }, { status: 500 });
    }
    const orderId = decodeURIComponent(url.split("/").at(-1));
    return Response.json({ status: "DONE", type: "BILLING", totalAmount: PRO_PRICE_KRW, currency: "KRW", customerKey: config.json.customerKey, paymentKey: "payment-key", orderId });
  };
  const activated = await handleAccountApi(context({
    path: "/api/billing/activate",
    method: "POST",
    env,
    store,
    cookie,
    fetcher,
    body: { authKey: "auth-key", customerKey: config.json.customerKey },
  }));
  assert.equal(activated.status, 200);
  assert.equal(activated.json.recovered, true);
  assert.equal(activated.json.user.plan, "pro");
  assert.equal(charges, 1);
  assert.equal(idempotencyKeys.length, 1);
  assert.match(idempotencyKeys[0], /^idem_[a-f0-9]{36}$/);
  assert.equal((await store.getUser(login.json.user.id)).pendingOrderId, null);
});

test("성공한 최초 주문을 같은 logical request로 다시 호출해도 Toss를 재호출하지 않는다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "중복회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  let chargeCalls = 0;
  const fetcher = async (url, options = {}) => {
    if (url.includes("/authorizations/issue")) return Response.json({ billingKey: "billing-key" });
    if (url.includes("/v1/billing/")) {
      chargeCalls += 1;
      return Response.json({ status: "DONE", type: "BILLING", totalAmount: PRO_PRICE_KRW, currency: "KRW", customerKey: config.json.customerKey, paymentKey: "payment-key", orderId: JSON.parse(options.body || "{}").orderId });
    }
    throw new Error("unexpected payment lookup");
  };
  const body = { authKey: "same-auth-key", customerKey: config.json.customerKey };
  const first = await handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie, fetcher, body }));
  assert.equal(first.status, 200);
  const user = await store.getUser(login.json.user.id);
  user.plan = "free";
  user.subscriptionStatus = "canceled";
  const paidUntil = user.currentPeriodEnd;
  await store.putUser(user);
  const second = await handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie, fetcher, body }));
  assert.equal(second.status, 200);
  assert.equal(second.json.recovered, true);
  assert.equal(chargeCalls, 1);
  assert.equal(user.subscriptionStatus, "canceled");
  assert.equal(user.currentPeriodEnd, paidUntil);
  assert.equal(user.plan, "free");
});

test("최초 승인 금액이 서버 정책과 다르면 Pro를 부여하지 않고 주문을 실패 처리한다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "금액검증회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  const fetcher = async (url, options = {}) => {
    if (url.includes("/authorizations/issue")) return Response.json({ billingKey: "billing-key" });
    const orderId = url.includes("/v1/billing/") ? JSON.parse(options.body || "{}").orderId : decodeURIComponent(url.split("/").at(-1));
    return Response.json({ status: "DONE", type: "BILLING", totalAmount: 1, currency: "KRW", customerKey: config.json.customerKey, paymentKey: "payment-key", orderId });
  };
  await assert.rejects(
    handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie, fetcher, body: { authKey: "bad-amount-auth", customerKey: config.json.customerKey, amount: 1, plan: "pro" } })),
    (error) => error.code === "PAYMENT_AMOUNT_MISMATCH",
  );
  assert.equal((await store.getUser(login.json.user.id)).plan, "free", "실패한 결제로 무료 계정이 승급하지 않는다");
  assert.equal(JSON.stringify(env.BILLING_DB).includes("billing-key"), false);
});

test("billing key customerKey 불일치는 Pro를 부여하지 않는다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "customerKey검증회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  const fetcher = async (url) => {
    if (url.includes("/authorizations/issue")) return Response.json({ billingKey: "billing-key", customerKey: "other-customer" });
    throw new Error("order lookup unavailable");
  };
  await assert.rejects(
    handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie, fetcher, body: { authKey: "mismatched-customer-auth", customerKey: config.json.customerKey } })),
    (error) => error.code === "BILLING_CUSTOMER_MISMATCH" && error.message === "빌링키의 customerKey가 현재 사용자와 일치하지 않습니다.",
  );
  assert.equal((await store.getUser(login.json.user.id)).plan, "free", "실패한 결제로 무료 계정이 승급하지 않는다");
});

test("결과가 불명확한 최초 승인은 같은 원장 주문을 유지하고 새 청구를 만들지 않는다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "불명확회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  let chargeCalls = 0;
  const fetcher = async (url) => {
    if (url.includes("/authorizations/issue")) return Response.json({ billingKey: "billing-key" });
    if (url.includes("/v1/billing/")) {
      chargeCalls += 1;
      throw new Error("timeout");
    }
    throw new Error("order lookup unavailable");
  };
  const body = { authKey: "unknown-auth", customerKey: config.json.customerKey };
  const first = await handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie, fetcher, body }));
  const second = await handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie, fetcher, body }));
  assert.equal(first.status, 409);
  assert.equal(second.status, 409);
  assert.equal(first.json.code, "PAYMENT_RESULT_UNKNOWN");
  assert.equal(second.json.code, "PAYMENT_RESULT_UNKNOWN");
  assert.equal(chargeCalls, 1);
  await assert.rejects(
    handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie, fetcher, body: { ...body, authKey: "new-auth-must-not-recharge" } })),
    (error) => error.code === "PAYMENT_RESULT_UNKNOWN",
  );
  const user = await store.getUser(login.json.user.id);
  const recovered = await handleAccountApi(context({ path: "/api/billing/status", env, store, cookie, fetcher: async (url, options) => {
    assert.equal(options.method, "GET", "상태 확인은 새 청구를 하지 않는다");
    return Response.json(initialPaymentFixture({ orderId: user.pendingOrderId, customerKey: user.customerKey, approvedAt: new Date().toISOString() }));
  } }));
  assert.equal(recovered.json.pending, false);
  assert.equal(recovered.json.user.plan, "pro");
  assert.equal(user.pendingOrderId, null);
  assert.equal(chargeCalls, 1);
});

test("갱신 실패는 같은 주문으로 하루 간격 재시도하고 세 번째 실패 후 중단한다", async () => {
  const now = Date.now();
  const user = {
    id: "google:retry",
    plan: "pro",
    subscriptionStatus: "active",
    currentPeriodEnd: now - 1,
    billingKey: "billing-key",
    customerKey: "customer-key",
  };
  const store = memoryStore([user]);
  const env = testEnv({ TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
  const orderIds = [];
  const idempotencyKeys = [];
  const fetcher = async (url, options) => {
    if (url.includes("/v1/billing/")) {
      orderIds.push(JSON.parse(options.body).orderId);
      idempotencyKeys.push(options.headers["Idempotency-Key"]);
    }
    return Response.json({ code: "TEMPORARY_ERROR", message: "failed" }, { status: url.includes("/payments/orders/") ? 404 : 500 });
  };

  const first = await renewDueSubscriptions({ env, store, now, fetcher });
  assert.equal(first.retrying, 1);
  assert.equal(user.subscriptionStatus, "past_due");
  assert.equal(user.plan, "pro");
  // 유예 창은 첫 실패에 한 번만 열린다. 재시도마다 다시 열리면 실패가 반복되는 계정이 영원히 PRO가 된다.
  assert.equal(user.paymentGraceUntil, now + PAYMENT_FAILURE_GRACE_MS);

  await renewDueSubscriptions({ env, store, now: now + 24 * 60 * 60 * 1000, fetcher });
  assert.equal(user.paymentGraceUntil, now + PAYMENT_FAILURE_GRACE_MS, "재시도는 유예 창을 늘리지 않는다");

  const third = await renewDueSubscriptions({ env, store, now: now + 2 * 24 * 60 * 60 * 1000, fetcher });
  assert.equal(third.failed, 1);
  assert.equal(user.subscriptionStatus, "payment_failed");
  assert.equal(new Set(orderIds).size, 1);
  assert.equal(new Set(idempotencyKeys).size, 1);
  assert.ok(idempotencyKeys[0]);

  /* 재시도를 다 써도 즉시 잠그지 않는다 — 카드 만료 같은 사유로 정상 유저가 잠기는 것을 막는
     3일 유예다. 차단 시점은 저장된 plan이 아니라 유예 창이 정한다. */
  assert.equal(resolveEffectivePlan(user, now + PAYMENT_FAILURE_GRACE_MS - 1), "pro");
  assert.equal(resolveEffectivePlan(user, now + PAYMENT_FAILURE_GRACE_MS), "free");
});

test("결제사 해지를 확인하지 못하면 빌링키와 구독 상태를 보존한다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "해지회원" } }));
  const user = await store.getUser(login.json.user.id);
  Object.assign(user, { plan: "pro", billingKey: "billing-key", subscriptionStatus: "active" });
  await store.putUser(user);
  const result = await handleAccountApi(context({
    path: "/api/billing/cancel",
    method: "POST",
    env,
    store,
    cookie: login.cookies[0],
    fetcher: async () => Response.json({ code: "FAIL", message: "failed" }, { status: 500 }),
  }));
  assert.equal(result.status, 502);
  assert.equal((await store.getUser(user.id)).billingKey, "billing-key");
  assert.equal((await store.getUser(user.id)).subscriptionStatus, "active");
});

test("정기결제는 승인 응답과 복구 조회의 금액·주문·유형을 검증한다", async (t) => {
  for (const invalid of [{ totalAmount: 1 }, { orderId: "wrong-order" }, { type: "NORMAL" }, { status: "PARTIAL_CANCELED" }, { paymentKey: "" }]) {
    await t.test(JSON.stringify(invalid), async () => {
      const now = Date.now();
      const user = { id: "renew-validation", plan: "pro", subscriptionStatus: "active", currentPeriodEnd: now - 1, customerKey: "customer-renew", billingKey: "billing-renew" };
      const env = testEnv({ TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
      const result = await renewDueSubscriptions({ env, store: memoryStore([user]), now, fetcher: async () => Response.json(initialPaymentFixture({
        customerKey: user.customerKey, orderId: user.pendingRenewalOrderId, approvedAt: new Date(now).toISOString(), ...invalid,
      })) });
      assert.equal(result.renewed, 0);
      assert.equal(user.currentPeriodEnd, now - 1);
    });
  }
});

test("정기결제 작업이 겹쳐도 같은 사용자·기간에 같은 주문과 멱등 키를 쓴다", async () => {
  const now = Date.now();
  const user = { id: "renew-overlap", plan: "pro", subscriptionStatus: "active", currentPeriodEnd: now - 1, customerKey: "customer-renew", billingKey: "billing-renew" };
  const env = testEnv({ TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
  const calls = [];
  const fetcher = async (url, options) => {
    const body = JSON.parse(options.body);
    calls.push({ orderId: body.orderId, key: options.headers["Idempotency-Key"] });
    return Response.json(initialPaymentFixture({ customerKey: user.customerKey, orderId: body.orderId, approvedAt: new Date(now).toISOString() }));
  };
  // KV에서 서로 다른 객체를 읽은 두 작업을 재현한다.
  const userStore = { listUsers: async () => [structuredClone(user)], putUser: async () => {} };
  const results = await Promise.all([1, 2].map(() => renewDueSubscriptions({ env, store: userStore, now, fetcher })));
  assert.equal(results.every((result) => result.renewed === 1), true);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], calls[1]);
  assert.ok(calls[0].key);
});

test("Toss의 멱등 요청 처리 중 응답은 실패로 확정하지 않는다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "처리중 회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  const result = await handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie,
    body: { authKey: "auth-processing", customerKey: config.json.customerKey }, fetcher: async (url, options) => {
      if (url.includes("/authorizations/issue")) {
        assert.match(options.headers["Idempotency-Key"], /_issue$/);
        return Response.json({ billingKey: "billing-processing" });
      }
      return Response.json({ code: "IDEMPOTENT_REQUEST_PROCESSING" }, { status: url.includes("/payments/orders/") ? 404 : 409 });
    },
  }));
  assert.equal(result.status, 409);
  assert.equal((await store.getUser(login.json.user.id)).subscriptionStatus, "payment_unknown");
  assert.equal([...env.BILLING_DB.orders.values()][0].status, "unknown");
});

test("실패 후 새 카드로 인증하면 이전 카드의 빌링키로 청구하지 않는다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY, PAYMENTS_ENABLED: "true" });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "카드 변경 회원" } }));
  const cookie = login.cookies[0];
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  const user = await store.getUser(login.json.user.id);
  Object.assign(user, { billingKey: "old-failed-card", subscriptionStatus: "payment_failed" });
  const result = await handleAccountApi(context({ path: "/api/billing/activate", method: "POST", env, store, cookie,
    body: { authKey: "new-card-auth", customerKey: config.json.customerKey }, fetcher: async (url, options) => {
      if (url.includes("/authorizations/issue")) return Response.json({ billingKey: "new-card" });
      assert.ok(url.endsWith("/v1/billing/new-card"));
      return Response.json(initialPaymentFixture({ orderId: JSON.parse(options.body).orderId, customerKey: user.customerKey, approvedAt: new Date().toISOString() }));
    },
  }));
  assert.equal(result.json.user.plan, "pro");
  assert.equal(user.billingKey, "new-card");
});

test("계정 탈퇴는 인증과 정확한 확인 문구를 요구한다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true" });
  const store = memoryStore();
  const unauthenticated = await handleAccountApi(context({ path: "/api/account/delete", method: "POST", env, store, body: { confirmation: "계정 삭제" } }));
  assert.equal(unauthenticated.status, 401);
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "회원" } }));
  const invalid = await handleAccountApi(context({ path: "/api/account/delete", method: "POST", env, store, cookie: login.cookies[0], body: { confirmation: "삭제" } }));
  assert.equal(invalid.status, 400);
  assert.equal((await store.getUser(login.json.user.id)).status, "active");
});

test("Pro 속지는 신규 적용만 구독이 필요하고 기존 날짜의 글과 무늬는 보존한다", async () => {
  const store = memoryStore();
  const env = testEnv({ ALLOW_DEV_LOGIN: "true" });
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store,
    body: { provider: "google", name: "속지 테스트", email: "stationery@example.com" } }));
  const cookie = login.cookies[0].split(";")[0];
  const user = await store.getUser(login.json.user.id);
  let revision = 0;
  async function save(data) {
    const result = await handleAccountApi(context({ path: "/api/account/state", method: "PUT", env, store, cookie,
      body: { userId: user.id, baseRevision: revision, state: { omwExecutionState: JSON.stringify(data) } } }));
    assert.equal(result.status, 200);
    revision = result.json.revision;
    return JSON.parse((await store.getAppState(user.id)).state.omwExecutionState);
  }
  const tape = { id: "tape", sticker: "supply-leaf", x: 40 };
  const picture = { id: "portrait", photo: true, frame: "album" };
  const first = { id: "2027-04-12", diaryDate: "2027-04-12", note: "꽃잎", paper: "rose", stationery: "grid", decorations: [tape, picture] };
  const free = await save({ dailyMemories: [first] });
  assert.equal(free.dailyMemories[0].stationery, undefined);
  assert.equal(free.dailyMemories[0].paper, "rose");
  assert.deepEqual(free.dailyMemories[0].decorations, [{ id: "portrait", photo: true }]);
  await store.putUser({ ...user, plan: "pro", subscriptionStatus: "complimentary" });
  assert.deepEqual((await save({ dailyMemories: [first] })).dailyMemories[0], first);
  await store.putUser({ ...user, plan: "free" });
  const second = { ...first, id: "2027-04-13", diaryDate: "2027-04-13" };
  const changed = [{ ...tape, x: 20 }, tape, { ...tape, id: "copy" }, { ...picture, frame: "instant" }];
  const downgraded = await save({ completionLedger: { m: [{ ...first, note: "다시 쓴 글", stationery: "dots", decorations: changed }, second] } });
  assert.equal(downgraded.completionLedger.m[0].stationery, "grid");
  assert.equal(downgraded.completionLedger.m[0].note, "다시 쓴 글");
  assert.equal(downgraded.completionLedger.m[1].stationery, undefined);
  assert.deepEqual(downgraded.completionLedger.m[0].decorations, [{ ...tape, x: 20 }, picture]);
  assert.deepEqual(downgraded.completionLedger.m[1].decorations, [{ id: "portrait", photo: true }]);
});

test("회원 앱 상태는 허용된 키만 동기화하고 revision 충돌과 탈퇴 삭제를 처리한다", async () => {
  const store = memoryStore();
  const env = testEnv({ ALLOW_DEV_LOGIN: "true" });
  const login = await handleAccountApi(context({
    path: "/api/auth/dev-login",
    method: "POST",
    env,
    store,
    body: { provider: "google", name: "동기화 회원", email: "sync@example.com" },
  }));
  const cookie = login.cookies[0].split(";")[0];

  const saved = await handleAccountApi(context({
    path: "/api/account/state",
    method: "PUT",
    env,
    store,
    cookie,
    body: {
      userId: login.json.user.id,
      baseRevision: 0,
      deviceId: "device-a",
      state: { omwExecutionPlan: '{"goal":"launch"}', omwTrialLead: '{"phone":"010"}', unknown: "discard" },
    },
  }));
  assert.equal(saved.status, 200);
  assert.equal(saved.json.revision, 1);

  const loaded = await handleAccountApi(context({ path: "/api/account/state", env, store, cookie }));
  assert.deepEqual(loaded.json.state, { omwExecutionPlan: '{"goal":"launch"}' });
  assert.equal(loaded.json.revision, 1);

  const conflict = await handleAccountApi(context({
    path: "/api/account/state",
    method: "PUT",
    env,
    store,
    cookie,
    body: { userId: login.json.user.id, baseRevision: 0, state: { omwExecutionPlan: "stale" } },
  }));
  assert.equal(conflict.status, 409);
  assert.equal(conflict.json.revision, 1);

  const changedAccount = await handleAccountApi(context({
    path: "/api/account/state",
    method: "PUT",
    env,
    store,
    cookie,
    body: { userId: "another-user", baseRevision: 1, state: { omwExecutionPlan: "wrong account" } },
  }));
  assert.equal(changedAccount.status, 409);
  assert.equal(changedAccount.json.code, "ACCOUNT_CHANGED");
  assert.equal((await store.getAppState(login.json.user.id)).state.omwExecutionPlan, '{"goal":"launch"}');

  const deleted = await handleAccountApi(context({
    path: "/api/account/delete",
    method: "POST",
    env,
    store,
    cookie,
    body: { confirmation: "계정 삭제" },
  }));
  assert.equal(deleted.status, 202);
  assert.equal(store.appStates.size, 0);
});

test("무료 회원 탈퇴는 모든 인증 연결과 세션을 제거하고 최소 대기 표식만 남긴다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true" });
  const store = memoryStore();
  const putUser = store.putUser.bind(store);
  let lastPutOptions;
  store.putUser = async (user, options) => {
    lastPutOptions = options;
    return putUser(user);
  };
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "탈퇴회원", email: "delete@example.com" } }));
  const usedAt = Date.now() - 1_000;
  const activeUser = await store.getUser(login.json.user.id);
  activeUser.trialUsedAt = usedAt;
  await store.putUser(activeUser);
  const result = await handleAccountApi(context({ path: "/api/account/delete", method: "POST", env, store, cookie: login.cookies[0], body: { confirmation: "계정 삭제" } }));
  assert.equal(result.status, 202);
  assert.equal(store.sessions.size, 0);
  assert.equal(store.identities.size, 0);
  assert.deepEqual(Object.keys(await store.getUser(login.json.user.id)).sort(), ["deletionRequestedAt", "deletionScheduledAt", "id", "status"]);
  assert.equal(store.settings.get(`ai-trial-used:${login.json.user.id}`).usedAt, usedAt);
  assert.equal(lastPutOptions.expiresAt, result.json.deletionScheduledAt);
  assert.match(result.cookies[0], /Max-Age=0/);
});

test("결제 회원 탈퇴는 결제를 먼저 해지하고 법정 기록에서 billingKey를 제외한다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY });
  const store = memoryStore();
  const retained = [];
  const legalStore = { async put(record, retainedUntil) { retained.push({ record, retainedUntil }); } };
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "결제회원", email: "paid@example.com" } }));
  const user = await store.getUser(login.json.user.id);
  Object.assign(user, { billingKey: "billing-secret", customerKey: "customer-1", subscriptionStatus: "active", lastOrderId: "order-1", lastPaymentKey: "payment-1", lastPaymentAt: 100 });
  await store.putUser(user);
  const requests = [];
  const result = await handleAccountApi(context({
    path: "/api/account/delete", method: "POST", env, store, legalStore, cookie: login.cookies[0], body: { confirmation: "계정 삭제" },
    fetcher: async (url, options) => { requests.push({ url, options }); return Response.json({}); },
  }));
  assert.equal(result.status, 202);
  assert.equal(requests[0].options.method, "DELETE");
  assert.equal(retained.length, 1);
  assert.equal(retained[0].record.lastOrderId, "order-1");
  assert.equal("billingKey" in retained[0].record, false);
});

test("결제 해지 실패 시 회원 정보와 로그인은 유지된다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", TOSS_CLIENT_KEY: TEST_TOSS_CLIENT_KEY, TOSS_SECRET_KEY: TEST_TOSS_SECRET_KEY });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "결제회원" } }));
  const user = await store.getUser(login.json.user.id);
  Object.assign(user, { billingKey: "billing-secret", customerKey: "customer-1", subscriptionStatus: "active" });
  await store.putUser(user);
  const result = await handleAccountApi(context({
    path: "/api/account/delete", method: "POST", env, store, legalStore: { async put() {} }, cookie: login.cookies[0], body: { confirmation: "계정 삭제" },
    fetcher: async () => Response.json({ code: "FAIL", message: "failed" }, { status: 500 }),
  }));
  assert.equal(result.status, 502);
  assert.equal((await store.getUser(user.id)).status, "active");
  assert.equal(store.sessions.size, 1);
});

test("billingKey가 있는데 결제사 설정이 없으면 탈퇴하지 않는다", async () => {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true" });
  const store = memoryStore();
  const login = await handleAccountApi(context({ path: "/api/auth/dev-login", method: "POST", env, store, body: { provider: "google", name: "설정누락" } }));
  const user = await store.getUser(login.json.user.id);
  user.billingKey = "billing-secret";
  await store.putUser(user);
  const result = await handleAccountApi(context({
    path: "/api/account/delete", method: "POST", env, store, legalStore: { async put() {} }, cookie: login.cookies[0], body: { confirmation: "계정 삭제" },
  }));
  assert.equal(result.status, 503);
  assert.equal((await store.getUser(user.id)).status, "active");
});

test("7일이 지난 삭제 대기 계정은 영구 삭제되고 재로그인으로 복구되지 않는다", async () => {
  const store = memoryStore();
  const pending = await upsertUserFromProfile(store, testEnv(), "google", { providerUserId: "pending", name: "복구금지" });
  await store.putUser({ id: pending.id, status: "deletion_pending", deletionScheduledAt: 100 });
  await assert.rejects(
    upsertUserFromProfile(store, testEnv(), "google", { providerUserId: "pending", name: "복구금지" }),
    (error) => error.code === "ACCOUNT_DELETION_PENDING",
  );
  const result = await purgeDueAccountDeletions({ store, now: 101 });
  assert.equal(result.purged, 1);
  assert.equal(await store.getUser(pending.id), null);
});

test("AI endpoints reject unauthenticated requests before invoking providers", async () => {
  const kv = { async get() { return null; }, async put() {}, async list() { return { keys: [] }; } };
  const assets = { async fetch() { return new Response("asset"); } };
  for (const path of ["/api/ai/companion-chat", "/api/ai/plan-revision"]) {
    const response = await worker.fetch(new Request(`https://preview.example${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }), { USERS_KV: kv, ASSETS: assets });
    assert.equal(response.status, 401, path);
  }
});

test("API requests from arbitrary origins are rejected", async () => {
  const response = await worker.fetch(new Request("https://preview.example/api/auth/me", {
    headers: { Origin: "https://attacker.example" },
  }), { ASSETS: { async fetch() { return new Response("asset"); } } });
  assert.equal(response.status, 403);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
});

test("Preview와 Production의 동일 Origin API 요청은 정상 처리한다", async () => {
  for (const origin of ["https://on-my-way-pr-auth-test.jungslawyer.workers.dev", "https://onmyway.olivenrich.com"]) {
    const response = await worker.fetch(new Request(`${origin}/api/auth/providers`, {
      headers: { Origin: origin },
    }), { ASSETS: { async fetch() { return new Response("asset"); } } });
    assert.equal(response.status, 200, origin);
  }
});

test("Apple form_post는 Apple origin만 callback으로 허용한다", async () => {
  const kv = { async get() { return null; }, async put() {}, async delete() {}, async list() { return { keys: [], list_complete: true }; } };
  const assets = { async fetch() { return new Response("asset"); } };
  const makeRequest = (origin) => new Request("https://preview.example/api/auth/callback/apple", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/x-www-form-urlencoded" },
    body: "code=x&state=y",
  });
  const apple = await worker.fetch(makeRequest("https://appleid.apple.com"), { USERS_KV: kv, ASSETS: assets });
  assert.equal(apple.status, 302);
  assert.match(apple.headers.get("location"), /auth=invalid_state/);
  const attacker = await worker.fetch(makeRequest("https://attacker.example"), { USERS_KV: kv, ASSETS: assets });
  assert.equal(attacker.status, 403);
});

test("Worker responses include release security headers", async () => {
  const response = await worker.fetch(new Request("https://preview.example/app.html"), {
    ASSETS: { async fetch() { return new Response("<!doctype html>", { headers: { "Content-Type": "text/html" } }); } },
  });
  assert.equal(response.status, 200);
  const cspHeader = response.headers.get("content-security-policy");
  assert.ok(cspHeader);
  const csp = new Map(cspHeader.split(";").map((part) => {
    const [directive, ...sources] = part.trim().split(/\s+/);
    return [directive, sources];
  }));
  const scriptSources = csp.get("script-src");
  assert.ok(scriptSources.includes("'self'"));
  assert.ok(scriptSources.includes("'unsafe-inline'"));
  assert.ok(scriptSources.includes("https://js.tosspayments.com"));
  assert.ok(scriptSources.includes("https://static.cloudflareinsights.com/beacon.min.js"));
  assert.ok(scriptSources.includes("https://static.cloudflareinsights.com/beacon.min.js/"));
  assert.equal(scriptSources.includes("'unsafe-eval'"), false);
  assert.equal(scriptSources.includes("https:"), false);
  assert.equal(scriptSources.includes("*"), false);
  assert.equal(scriptSources.includes("https://static.cloudflareinsights.com"), false);
  assert.equal(scriptSources.includes("https://*.cloudflareinsights.com"), false);
  assert.equal(scriptSources.includes("https://cloudflareinsights.com"), false);
  assert.deepEqual(csp.get("default-src"), ["'self'"]);
  assert.deepEqual(csp.get("frame-ancestors"), ["'none'"]);
  assert.ok(csp.get("connect-src").includes("'self'"));
  assert.ok(csp.get("connect-src").includes("https://*.tosspayments.com"));
  // blob: 이 빠지면 네이티브 셸의 .md 내보내기가 조용히 실패한다 (실기기 2회차, 2026-08-03).
  // 웹에서는 증상이 없어 이 테스트가 없으면 다음 CSP 정리에서 지워진다.
  assert.ok(csp.get("connect-src").includes("blob:"));
  assert.deepEqual(csp.get("frame-src"), ["https://*.tosspayments.com"]);
  assert.ok(!scriptSources.some(source => source.includes("portone")));

  const matchesCloudflareBeaconFixture = (candidate) => {
    const url = new URL(candidate);
    if (url.protocol !== "https:" || url.hostname !== "static.cloudflareinsights.com" || url.port) return false;
    return url.pathname === "/beacon.min.js" || url.pathname.startsWith("/beacon.min.js/");
  };
  for (const allowed of [
    "https://static.cloudflareinsights.com/beacon.min.js",
    "https://static.cloudflareinsights.com/beacon.min.js/v4513226cdae34746b4dedf0b4dfa099e1781791509496",
    "https://static.cloudflareinsights.com/beacon.min.js/future-version",
  ]) {
    assert.equal(matchesCloudflareBeaconFixture(allowed), true, allowed);
  }
  for (const blocked of [
    "https://static.cloudflareinsights.com/other.js",
    "https://static.cloudflareinsights.com/beacon.js",
    "https://evil.cloudflareinsights.com/beacon.min.js/version",
    "https://example.com/beacon.min.js/version",
  ]) {
    assert.equal(matchesCloudflareBeaconFixture(blocked), false, blocked);
  }

  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.match(response.headers.get("cache-control"), /no-store/);
});

/* ---------- 만료 후에도 반드시 열려 있어야 하는 것 (P1 · 법적 요건) ----------
   기록 열람·내보내기, 탈퇴, 결제 화면. 이 셋은 HARD_PAYWALL_ENABLED와 무관하게 열려 있어야 한다.
   차단 게이트는 /api/ai/* 라우트에만 붙어 있으므로 계정·결제 API는 애초에 그 게이트를 지나지 않는다.
   여기서는 "지나지 않는다"를 코드 구조가 아니라 실제 응답으로 확인한다. */

async function expiredMemberContext({ paywall = true } = {}) {
  const env = testEnv({ ALLOW_DEV_LOGIN: "true", HARD_PAYWALL_ENABLED: paywall ? "true" : "false" });
  const store = memoryStore();
  const login = await handleAccountApi(context({
    path: "/api/auth/dev-login",
    method: "POST",
    env,
    store,
    body: { provider: "google", name: "만료회원", email: "expired@example.com" },
  }));
  const user = await store.getUser(login.json.user.id);
  // 체험이 끝난 상태로 만든다.
  Object.assign(user, { plan: "expired", trialExpiresAt: Date.now() - 1 });
  await store.putUser(user);
  return { env, store, cookie: login.cookies[0], user };
}

test("차단이 켜져도 만료 계정은 자기 상태와 기록을 계속 읽을 수 있다", async () => {
  const { env, store, cookie, user } = await expiredMemberContext();
  await store.putAppState(user.id, { records: [{ note: "남긴 기록" }] });

  const me = await handleAccountApi(context({ path: "/api/auth/me", env, store, cookie }));
  assert.equal(me.status, 200);
  assert.equal(me.json.user.plan, "free");

  const state = await handleAccountApi(context({ path: "/api/account/state", env, store, cookie }));
  assert.equal(state.status, 200, "내보내기의 재료인 기록 조회가 막히면 안 된다");
});

test("차단이 켜져도 만료 계정은 결제 화면에 도달할 수 있다", async () => {
  const { env, store, cookie } = await expiredMemberContext();
  const config = await handleAccountApi(context({ path: "/api/billing/config", env, store, cookie }));
  assert.equal(config.status, 200, "결제할 방법이 막히면 차단은 그냥 잠금이 된다");
});

test("차단이 켜져도 만료 계정은 탈퇴할 수 있다", async () => {
  const { env, store, cookie, user } = await expiredMemberContext();
  const deleted = await handleAccountApi(context({
    path: "/api/account/delete",
    method: "POST",
    env,
    store,
    cookie,
    body: { confirmation: "계정 삭제" },
  }));
  assert.equal(deleted.status, 202, "개인정보 자기결정권은 결제 상태와 무관하다");
  assert.equal((await store.getUser(user.id)).status, "deletion_pending");
});

/* 셸은 번들 페이지(https://localhost)에서 로그인을 시작한다. 경로만 넘기면 서버가 자기
   origin으로 돌려보내 앱이 실서버 페이지에 주저앉는다 — 실기기 3회차에서 관측했다.
   그래서 그 origin 하나만 절대 URL로 통과시키는데, 그 예외가 열린 리다이렉트가 되지
   않는다는 것을 여기서 잠근다. 위 "OAuth 시작은 allowlist…" 테스트가 attacker.example을
   이미 막고 있지만, 이 예외는 origin 접두사를 새로 다루므로 우회 형태가 따로 있다. */
test("셸 복귀 URL은 번들 origin만 통과하고 우회 형태는 전부 막힌다", async () => {
  const env = testEnv({ GOOGLE_CLIENT_ID: "google-client", GOOGLE_CLIENT_SECRET: "google-secret" });
  const startedRedirect = async (redirect) => {
    const store = memoryStore();
    await handleAccountApi(context({
      path: `/api/auth/google/start?redirect=${encodeURIComponent(redirect)}`,
      env,
      store,
    }));
    return [...store.oauth.values()][0].redirect;
  };

  // 통과해야 하는 것 — 번들 origin + 허용된 경로
  assert.equal(await startedRedirect("https://localhost/app.html"), "https://localhost/app.html");
  assert.equal(await startedRedirect("https://localhost/delete-account"), "https://localhost/delete-account");
  assert.equal(await startedRedirect("https://localhost/?resumeGoal=1"), "https://localhost/?resumeGoal=1");

  // 막혀야 하는 것 — 전부 기본값으로 떨어진다
  for (const hostile of [
    "https://localhost.evil.example/app.html",  // 접두사만 같은 다른 호스트
    "https://localhost@evil.example/app.html",  // userinfo 로 호스트를 가림
    "https://localhost//evil.example",          // 스킴 상대 URL
    "http://localhost/app.html",                // 평문
    "https://localhost/steal",                  // 허용되지 않은 경로
    "https://attacker.example/steal",
  ]) {
    assert.equal(await startedRedirect(hostile), "/app.html", `막지 못했다: ${hostile}`);
  }
});

/* 셸 복귀는 302가 아니라 바운스 페이지다. [관측] 2026-08-03 실기기: 서버가
   https://localhost/… 로 302하면 Capacitor 로컬 서버가 ERR_CONNECTION_REFUSED로
   거부한다. 같은 URL을 페이지 안에서 JS로 이동하면 뜬다. 그래서 서버 origin에서
   한 장을 내려주고 그것이 location.replace로 넘긴다. 세션 쿠키는 이 응답의
   Set-Cookie로 잼에 앉는다 — 3회차 C-7이 그 쿠키가 cross-site로 실리는 것을 확인했다. */
test("셸 복귀 콜백은 302 대신 바운스 페이지를 내리고 세션 쿠키를 싣는다", async () => {
  const env = testEnv({ GOOGLE_CLIENT_ID: "google-client", GOOGLE_CLIENT_SECRET: "google-secret" });
  const store = memoryStore();
  await handleAccountApi(context({
    path: `/api/auth/google/start?redirect=${encodeURIComponent("https://localhost/app.html")}`,
    env,
    store,
  }));
  const [state, transaction] = [...store.oauth.entries()][0];
  assert.equal(transaction.redirect, "https://localhost/app.html");

  const fetcher = async (url) => {
    if (String(url) === "https://oauth2.googleapis.com/token") return Response.json({ access_token: "shell-token" });
    return Response.json({ sub: "shell-subject", name: "셸 사용자", email: "shell@example.com" });
  };
  const result = await handleAccountApi(context({
    path: `/api/auth/callback/google?code=test-code&state=${encodeURIComponent(state)}`,
    env,
    store,
    cookie: `omw_oauth_state=${state}`,
    fetcher,
  }));

  // 302가 아니다 — 그 302를 Capacitor가 거부하는 것이 이 분기의 존재 이유다.
  assert.equal(result.redirect, undefined);
  assert.equal(result.status, 200);
  // 이동은 페이지 안 JS가 한다. 대상은 safeRedirectPath를 지난 값 그대로여야 한다.
  assert.match(result.html, /location\.replace\("https:\/\/localhost\/app\.html\?auth=success"\)/);
  // 세션은 이 응답에서 잼에 앉는다. 바운스로 바뀌면서 쿠키가 빠지면 로그인 전체가 헛돈다.
  assert.equal(store.sessions.size, 1);
  assert.match(result.cookies[0], /omw_session=/);
  assert.match(result.cookies[0], /HttpOnly/);

  // 웹 경로는 그대로 302다 — 바운스는 셸 복귀에만 붙는다.
  const webStore = memoryStore();
  await handleAccountApi(context({ path: "/api/auth/google/start?redirect=%2Fapp.html", env, store: webStore }));
  const [webState] = [...webStore.oauth.entries()][0];
  const webResult = await handleAccountApi(context({
    path: `/api/auth/callback/google?code=test-code&state=${encodeURIComponent(webState)}`,
    env,
    store: webStore,
    cookie: `omw_oauth_state=${webState}`,
    fetcher,
  }));
  assert.equal(webResult.status, 302);
  assert.equal(webResult.redirect, "/app.html?auth=success");
});
