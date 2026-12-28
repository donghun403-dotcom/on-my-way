// worker → EnergyLedger DO 통합 테스트.
//
// energy-ledger.test.mjs가 원장 로직을 보는 반면 여기서는 실제 라우트가 DO를 거쳐
// 집계·원복·조회하는지, 그리고 동시 요청이 이중 집계되지 않는지를 본다.
import test from "node:test";
import assert from "node:assert/strict";
import { createSessionToken } from "./auth-service.mjs";
import worker from "./worker.mjs";
import { EnergyLedgerObject } from "./energy-ledger-object.mjs";
import { AI_FEATURE_LIMITS, PAYMENT_FAILURE_GRACE_MS } from "./plan-policy.mjs";

import { createEntitlementStore, createMemoryEntitlementDb } from "./entitlement-service.mjs";

const TEST_SECRET = "worker-energy-ledger-test-secret-that-is-long-enough";

function memoryKv() {
  const values = new Map();
  return {
    values,
    async get(key, type) {
      const value = values.get(key);
      if (value === undefined) return null;
      if (type === "json" || type?.type === "json") return JSON.parse(value);
      return value;
    },
    async put(key, value) { values.set(key, String(value)); },
    async delete(key) { values.delete(key); },
    async list({ prefix = "" } = {}) {
      return { keys: [...values.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true, cursor: "" };
    },
  };
}

/* 실제 DO를 흉내 낸다. 중요한 성질 두 가지를 지킨다:
   ① id마다 인스턴스가 하나다   ② 그 인스턴스의 요청은 직렬로 처리된다.
   이 두 가지가 이중 집계을 막는 근거이므로 스텁도 반드시 이렇게 동작해야 한다. */
function durableObjectNamespace() {
  const instances = new Map();
  const queues = new Map();

  function instanceFor(name) {
    if (!instances.has(name)) {
      const values = new Map();
      const storage = {
        async get(key) { const v = values.get(key); return v === undefined ? undefined : structuredClone(v); },
        async put(key, value) { values.set(key, structuredClone(value)); },
        async delete(key) { values.delete(key); },
        async list({ prefix = "" } = {}) {
          const out = new Map();
          for (const [k, v] of [...values.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
            if (k.startsWith(prefix)) out.set(k, structuredClone(v));
          }
          return out;
        },
        // 트랜잭션: 콜백이 던지면 변경을 되돌린다.
        async transaction(callback) {
          const snapshot = new Map([...values.entries()].map(([k, v]) => [k, structuredClone(v)]));
          try {
            return await callback(storage);
          } catch (error) {
            values.clear();
            for (const [k, v] of snapshot) values.set(k, v);
            throw error;
          }
        },
      };
      instances.set(name, new EnergyLedgerObject({ storage }, {}));
    }
    return instances.get(name);
  }

  return {
    idFromName(name) { return name; },
    get(name) {
      return {
        // 실제 DO stub과 같은 시그니처: fetch(url, init) 또는 fetch(Request).
        async fetch(input, init) {
          const request = input instanceof Request ? input : new Request(input, init);
          // 인스턴스당 단일 실행: 앞선 요청이 끝나야 다음이 시작된다.
          const previous = queues.get(name) || Promise.resolve();
          const current = previous.catch(() => {}).then(() => instanceFor(name).fetch(request));
          queues.set(name, current.catch(() => {}));
          return current;
        },
      };
    },
  };
}

async function harness({ plan = "pro", userId = "energy-user", aiHandler, paywall = false, user: userOverrides } = {}) {
  const kv = memoryKv();
  const now = Date.now();
  const sessionId = `session-${userId}`;
  const user = {
    id: userId,
    provider: "google",
    name: "테스트 회원",
    email: `${userId}@example.test`,
    role: "member",
    status: "active",
    plan,
    createdAt: now - 1_000,
    ...userOverrides,
  };
  const session = { id: sessionId, userId, createdAt: now, expiresAt: now + 60 * 60 * 1_000, revokedAt: null };
  await kv.put(`user:${userId}`, JSON.stringify(user));
  await kv.put(`session:${sessionId}`, JSON.stringify(session));
  const token = await createSessionToken(
    { sid: sessionId, sub: userId, role: "member", iat: now, exp: session.expiresAt },
    TEST_SECRET,
  );

  const env = {
    USERS_KV: kv,
    SESSION_SECRET: TEST_SECRET,
    OPENAI_API_KEY: "fixture-key",
    OPENAI_MODEL: "gpt-5.4-mini",
    APP_ENV: "test",
    PAYMENTS_ENABLED: "false",
    // 차단 동작 전체가 이 플래그 뒤에 있다. 기본값은 꺼짐이다.
    HARD_PAYWALL_ENABLED: paywall ? "true" : "false",
    AI_RATE_LIMITER: { async limit() { return { success: true }; } },
    ENERGY_LEDGER: durableObjectNamespace(),
  };

  const originalFetch = globalThis.fetch;
  globalThis.fetch = aiHandler || (async () => new Response(JSON.stringify({
    output: [{ content: [{ type: "output_text", text: JSON.stringify({ headline: "좋아요", reply: "오늘도 한 걸음!" }) }] }],
    usage: { input_tokens: 10, output_tokens: 10, total_tokens: 20 },
  }), { status: 200, headers: { "content-type": "application/json" } }));

  return {
    env,
    restore() { globalThis.fetch = originalFetch; },
    chat(requestId, message = "안녕") {
      return worker.fetch(new Request("https://app.example/api/ai/companion-chat", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: `omw_session=${token}`,
          "x-request-id": requestId,
        },
        body: JSON.stringify({ message, context: { goal: "테스트" } }),
      }), env);
    },
    book(requestId, monthKey = "2026-07") {
      return worker.fetch(new Request("https://app.example/api/ai/diary-book", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: `omw_session=${token}`,
          "x-request-id": requestId,
        },
        body: JSON.stringify({ monthKey, goal: "테스트 목표", summary: { entryCount: 3, averageCompletion: 50 } }),
      }), env);
    },
    usage() {
      return worker.fetch(new Request("https://app.example/api/ai/usage", {
        headers: { cookie: `omw_session=${token}` },
      }), env);
    },
    // 임의의 라우트를 같은 세션으로 부른다. 차단 게이트가 라우트별로 어떻게 도는지 보려고 쓴다.
    call(path, { method = "POST", body = {}, requestId = "req" } = {}) {
      return worker.fetch(new Request(`https://app.example${path}`, {
        method,
        headers: { "content-type": "application/json", cookie: `omw_session=${token}`, "x-request-id": requestId },
        ...(method === "GET" ? {} : { body: JSON.stringify(body) }),
      }), env);
    },
  };
}

/* 다이어리 북은 머리말과 편지 두 번을 부른다. 두 응답 모두 같은 mock으로 돌려준다 —
   스키마 이름으로 갈라 주지 않아도 두 필드가 다 있으면 각자 필요한 것만 읽는다. */
function bookAiHandler({ failLetter = false } = {}) {
  let calls = 0;
  const handler = async (url, options = {}) => {
    calls += 1;
    const body = JSON.parse(options?.body || "{}");
    const isLetter = body.text?.format?.name === "diary_book_letter";
    if (isLetter && failLetter) return new Response("letter boom", { status: 500 });
    const payload = isLetter ? { letter: "그 달의 편지예요." } : { title: "작게 시작한 달", foreword: "둥실, 이 달의 이야기예요." };
    return new Response(JSON.stringify({ output_text: JSON.stringify(payload), usage: { input_tokens: 10, output_tokens: 10 } }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };
  handler.callCount = () => calls;
  return handler;
}

test("DO가 기능별 이용 상태를 제공한다", async () => {
  const app = await harness({ plan: "pro" });
  try {
    const body = await (await app.usage()).json();
    assert.equal(body.ok, true);
    assert.equal(body.features.companion_chat.monthly.used, 0);
    assert.equal(body.features.companion_chat.monthly.limit, AI_FEATURE_LIMITS.companion_chat.monthly);
    assert.equal(body.features.diary_book.allowed, true);
    assert.ok(!("available" in body || "balance" in body || "creditCosts" in body));
  } finally {
    app.restore();
  }
});

test("AI 호출 성공이 원장에서 집계되고 응답에 최신 사용량이 실린다", async () => {
  const app = await harness({ plan: "pro" });
  try {
    const response = await app.chat("req-success");
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.chargedCredits, undefined);
    assert.equal(body.usage.features.companion_chat.monthly.used, 1);

    const after = await (await app.usage()).json();
    assert.equal(after.features.companion_chat.monthly.used, body.usage.features.companion_chat.monthly.used, "조회 사용량과 응답 사용량이 일치해야 한다");
  } finally {
    app.restore();
  }
});

test("AI 실패 시 원장이 원복되어 사용량이 그대로다", async () => {
  const app = await harness({
    plan: "pro",
    aiHandler: async () => new Response("upstream boom", { status: 500 }),
  });
  try {
    const response = await app.chat("req-fail");
    assert.notEqual(response.status, 200);

    const after = await (await app.usage()).json();
    assert.equal(after.features.companion_chat.monthly.used, 0);
    assert.equal(after.features.companion_chat.daily.used, 0);
  } finally {
    app.restore();
  }
});

/* 스펙 6장: 위기 신호에는 고정 응답을 주고 에너지를 집계하지 않는다.
   힘든 말을 꺼낸 대가로 사용량이 줄면 안 되고, 그 답을 모델에 맡겨서도 안 된다. */
test("위기 신호는 AI를 부르지 않고 에너지도 집계하지 않는다", async () => {
  let providerCalls = 0;
  const app = await harness({
    plan: "pro",
    aiHandler: async () => {
      providerCalls += 1;
      return new Response(JSON.stringify({
        output: [{ content: [{ type: "output_text", text: JSON.stringify({ headline: "h", reply: "r" }) }] }],
        usage: {},
      }), { status: 200, headers: { "content-type": "application/json" } });
    },
  });
  try {
    const response = await app.chat("req-crisis", "요즘 그냥 죽고 싶어");
    const body = await response.json();

    assert.equal(response.status, 200, "위기 응답도 정상 응답으로 내려간다");
    assert.equal(body.chargedCredits, undefined);
    assert.equal(body.safety, "crisis");
    assert.match(body.reply, /109/, "전문가 도움을 안내한다");
    assert.equal(providerCalls, 0, "고정 응답이므로 provider를 부르지 않는다");

    const after = await (await app.usage()).json();
    assert.equal(after.features.companion_chat.monthly.used, 0);
    assert.equal(after.features.companion_chat.daily.reserved, 0, "예약 자체를 잡지 않는다");
    assert.equal(after.features.companion_chat.daily.used, 0);
  } finally {
    app.restore();
  }
});

test("동시 요청이 이중 집계되지 않는다", async () => {
  // 같은 유저가 서로 다른 requestId로 동시에 8건을 던진다.
  // DO가 직렬화하므로 집계 총합은 정확히 성공 건수여야 한다.
  const concurrency = 8;
  const app = await harness({ plan: "pro" });
  try {
    const responses = await Promise.all(
      Array.from({ length: concurrency }, (_, index) => app.chat(`race-${index}`)),
    );
    const succeeded = responses.filter((response) => response.status === 200).length;

    const after = await (await app.usage()).json();
    const spent = after.features.companion_chat.monthly.used;
    assert.equal(
      spent,
      succeeded,
      "집계 총액이 성공 건수와 정확히 일치해야 한다 (이중 집계·누락 없음)",
    );
    assert.equal(after.features.companion_chat.daily.reserved, 0, "모든 예약이 확정되거나 풀려야 한다");
    assert.ok(after.features.companion_chat.daily.used <= AI_FEATURE_LIMITS.companion_chat.daily, "사용량이 음수가 되면 안 된다");
  } finally {
    app.restore();
  }
});

test("같은 requestId를 동시에 던져도 한 번만 집계된다", async () => {
  const app = await harness({ plan: "pro" });
  try {
    await Promise.all([app.chat("same-id"), app.chat("same-id"), app.chat("same-id")]);
    const after = await (await app.usage()).json();
    const spent = after.features.companion_chat.monthly.used;
    assert.ok(
      spent === 1,
      `같은 requestId는 최대 1회만 집계되어야 하는데 ${spent} 집계됨`,
    );
  } finally {
    app.restore();
  }
});

test("대화 한도에 도달하면 AI를 부르지 않고 거절한다", async () => {
  let providerCalls = 0;
  const app = await harness({
    plan: "pro",
    aiHandler: async () => {
      providerCalls += 1;
      return new Response(JSON.stringify({
        output: [{ content: [{ type: "output_text", text: JSON.stringify({ headline: "h", reply: "r" }) }] }],
        usage: {},
      }), { status: 200, headers: { "content-type": "application/json" } });
    },
  });
  try {
    const limit = AI_FEATURE_LIMITS.companion_chat.daily;
    const attempts = limit + 4;
    for (let index = 0; index < attempts; index += 1) {
      await app.chat(`drain-${index}`);
    }
    const after = await (await app.usage()).json();
    assert.ok(after.features.companion_chat.daily.used <= AI_FEATURE_LIMITS.companion_chat.daily);
    assert.ok(
      providerCalls === limit,
      `한도를 넘은 요청은 provider를 부르면 안 되는데 ${providerCalls}회 호출됨`,
    );
  } finally {
    app.restore();
  }
});

/* ---------- 다이어리 북 — PRO 전용 · 항상 에너지 10 ---------- */

test("다이어리 북은 한 권을 완성할 때마다 한 번씩 집계한다", async () => {
  const app = await harness({ plan: "pro", aiHandler: bookAiHandler() });
  try {
    const body = await (await app.book("book-1")).json();
    assert.equal(body.ok, true);
    assert.equal(body.chargedCredits, undefined);
    assert.equal(body.entitlement, undefined, "무료 자격은 폐지됐다");
    assert.equal(body.title, "작게 시작한 달");
    assert.equal(body.letter, "그 달의 편지예요.");
    assert.equal(body.usage.features.diary_book.monthly.used, 1);

    const second = await (await app.book("book-2")).json();
    assert.equal(second.chargedCredits, undefined);
    assert.equal(second.usage.features.diary_book.monthly.used, 2);

    const after = await (await app.usage()).json();
    assert.equal(after.features.diary_book.monthly.used, second.usage.features.diary_book.monthly.used, "조회 사용량과 응답 사용량이 일치해야 한다");
    assert.equal(after.diaryBook.cost, undefined);
    assert.equal(after.diaryBook.allowed, true);
  } finally {
    app.restore();
  }
});

/* 보고 항목 4: 북 실패 시 이용 횟수가 바뀌지 않음을 원장 사용량으로 확인한다. */
test("북 생성이 실패하면 에너지 10이 소비되지 않는다", async () => {
  const app = await harness({ plan: "pro", aiHandler: bookAiHandler({ failLetter: true }) });
  try {
    const before = await (await app.usage()).json();
    assert.equal(before.features.diary_book.monthly.used, 0);

    const response = await app.book("book-boom");
    assert.notEqual(response.status, 200);

    const after = await (await app.usage()).json();
    assert.equal(after.features.diary_book.monthly.used, 0);
    assert.equal(after.features.diary_book.daily.reserved, 0, "예약이 남아 있으면 안 된다");
    assert.equal(after.features.diary_book.daily.used, 0);
  } finally {
    app.restore();
  }
});

/* ---------- PRO 전용 게이트 (§E) ----------
   trial과 expired 모두 서버에서 거절되고, provider 호출 0회·원장 무변경이어야 한다.
   이 게이트는 HARD_PAYWALL_ENABLED와 무관하다 — 아래 harness는 플래그를 켜지 않는다. */

test("기존 체험 계정은 무료로 처리되어 북 생성과 AI 이용이 차단된다", async () => {
  const handler = bookAiHandler();
  // 판정은 저장된 라벨이 아니라 살아 있는 trialExpiresAt을 본다.
  const startedAt = Date.now();
  const app = await harness({
    plan: "trial",
    userId: "trial-book-user",
    aiHandler: handler,
    user: { trialStartedAt: startedAt, trialUsedAt: startedAt, trialExpiresAt: startedAt + 60 * 60 * 1_000 },
  });
  try {
    const before = await (await app.usage()).json();
    assert.equal(before.features.diary_book.monthly.used, 0);
    assert.equal(before.diaryBook.allowed, false);
    assert.equal(before.diaryBook.proOnly, true);

    const response = await app.book("trial-book");
    assert.equal(response.status, 403);
    const body = await response.json();
    assert.equal(body.code, "PRO_ONLY_ACTION");
    assert.equal(body.plan, "free");
    assert.equal(handler.callCount(), 0, "provider를 부르면 안 된다");

    const after = await (await app.usage()).json();
    assert.equal(after.features.diary_book.monthly.used, 0);
    assert.equal(after.features.diary_book.allowed, false);
    assert.equal(after.features.diary_book.daily.reserved, 0);
    assert.equal(after.features.diary_book.daily.used, 0);
  } finally {
    app.restore();
  }
});

test("만료 계정은 차단이 꺼져 있어도 북 라우트에서 403이고 AI를 부르지 않는다", async () => {
  const handler = bookAiHandler();
  const app = await harness({ plan: "expired", userId: "expired-book-user", aiHandler: handler });
  try {
    const response = await app.book("book-expired");
    assert.equal(response.status, 403);
    assert.equal((await response.json()).code, "PRO_ONLY_ACTION");
    assert.equal(handler.callCount(), 0, "provider 비용을 만들지 않는다");

    const after = await (await app.usage()).json();
    assert.equal(after.features.diary_book.monthly.used, 0);
    assert.equal(after.features.diary_book.daily.reserved, 0);
  } finally {
    app.restore();
  }
});

test("달 표기가 틀린 요청은 AI를 부르지 않고 에너지도 그대로 둔다", async () => {
  const handler = bookAiHandler();
  const app = await harness({ plan: "pro", userId: "bad-month-user", aiHandler: handler });
  try {
    const response = await app.book("book-bad", "2026-13");
    assert.equal(response.status, 400);
    assert.equal((await response.json()).code, "INVALID_DIARY_BOOK_MONTH");
    assert.equal(handler.callCount(), 0, "형식 오류는 provider에 닿지 않는다");

    const after = await (await app.usage()).json();
    assert.equal(after.features.diary_book.monthly.used, 0);
    assert.equal(after.features.diary_book.daily.reserved, 0);
  } finally {
    app.restore();
  }
});

/* ---------- 하드 페이월 (P1) ----------
   차단 동작 전체가 HARD_PAYWALL_ENABLED 뒤에 있다. 기본값은 꺼짐이고, 꺼져 있으면
   만료 계정도 폐지 전 Free와 같은 한도로 계속 쓴다 — 실결제가 검증되기 전에 잠기는
   사람이 없어야 하기 때문이다. */

const AI_ROUTES = [
  ["/api/ai/companion-chat", { message: "안녕", context: { goal: "테스트" } }],
  ["/api/ai/plan-revision", { goal: "목표", currentPlanText: "계획", revisionRequest: "줄여 주세요" }],
  ["/api/ai/recovery-plan", { goal: "목표", currentPlanText: "계획", revisionRequest: "회복" }],
  ["/api/ai/reschedule-plan", { goal: "목표", currentPlanText: "계획", revisionRequest: "재조정" }],
  ["/api/ai/diary-book", { monthKey: "2026-07", goal: "목표", summary: { entryCount: 3 } }],
];

test("웹의 같은 회원만 검증된 Play Pro를 쓰며 해지·환불이 이후 AI 요청에 반영된다", async () => {
  const app = await harness({ plan: "free", userId: "web-member" });
  app.env.GOOGLE_PLAY_PACKAGE_NAME = "com.olivenrich.onmyway";
  app.env.BILLING_DB = createMemoryEntitlementDb();
  const store = createEntitlementStore(app.env.BILLING_DB);
  const row = { entitlement_id: "verified", store: "google", store_subscription_id: "fixture-sub", product_id: "pro_monthly", user_id: "web-member", state: "active" };
  try {
    await store.insertEntitlement({ ...row, entitlement_id: "other", store_subscription_id: "other-sub", user_id: "another-member" });
    await store.insertEntitlement({ ...row, entitlement_id: "other-product", store_subscription_id: "other-product-sub", product_id: "other" });
    assert.equal((await app.chat("unrelated")).status, 403);
    await store.insertEntitlement(row);
    for (const path of ["/api/auth/me", "/api/billing/status"]) {
      const status = await app.call(path, { method: "GET" });
      const { user } = await status.json();
      assert.equal(user.plan, "pro");
      assert.equal(user.billingProvider, "google_play");
    }
    const cancel = await app.call("/api/billing/cancel");
    assert.equal(cancel.status, 409);
    assert.equal((await cancel.json()).code, "MANAGE_IN_GOOGLE_PLAY");
    const session = await app.call("/api/auth/me", { method: "GET" });
    assert.equal((await session.json()).user.subscriptionStatus, null);
    const page = { id: "2026-12-13", stationery: "grid", decorations: [{ id: "leaf", sticker: "supply-leaf" }] };
    const save = await app.call("/api/account/state", {
      method: "PUT",
      body: { userId: row.user_id, baseRevision: 0, state: { omwExecutionState: JSON.stringify({ dailyMemories: [page] }) } },
    });
    assert.equal(save.status, 200);
    const synced = await app.call("/api/account/state", { method: "GET" });
    assert.deepEqual(JSON.parse((await synced.json()).state.omwExecutionState).dailyMemories, [page]);
    assert.equal((await (await app.usage()).json()).features.companion_chat.monthly.limit, 250);
    assert.equal((await app.chat("paid")).status, 200);
    await store.updateEntitlement(row.entitlement_id, { state: "canceled", expires_at: Date.now() + 60_000 });
    assert.equal((await (await app.usage()).json()).plan, "pro");
    await store.updateEntitlement(row.entitlement_id, { expires_at: Date.now() - 1000 });
    assert.equal((await (await app.usage()).json()).plan, "free");
    await store.updateEntitlement(row.entitlement_id, { state: "grace" });
    assert.equal((await (await app.usage()).json()).plan, "pro");
    await store.updateEntitlement(row.entitlement_id, { state: "revoked" });
    assert.equal((await app.chat("refunded")).status, 403);
    assert.equal((await (await app.call("/api/auth/me", { method: "GET" })).json()).user.plan, "free");
  } finally { app.restore(); }
});

test("모든 비구독 계정은 플래그와 무관하게 AI 호출·자동 응원 전에 거절된다", async () => {
  for (const plan of ["free", "expired", "trial", "trial_pending"]) {
    for (const paywall of [true, false]) {
      let calls = 0;
      const app = await harness({ plan, paywall, user: {trialExpiresAt: Date.now() + 86400000}, aiHandler: async () => { calls++; throw Error("unexpected provider call"); } });
      try {
        for (const [path, body] of [...AI_ROUTES, ["/api/ai/companion-chat", { eventType:"celebrate" }]]) {
          const response = await app.call(path, { body, requestId: "free-denied" });
          assert.equal(response.status, 403);
          assert.equal((await response.json()).code, "PRO_ONLY_ACTION");
        }
        assert.equal(calls, 0);
        const usage = await (await app.usage()).json();
        assert.equal(usage.plan, "free");
        assert.equal(usage.features.companion_chat.allowed, false);
        assert.equal(usage.features.diary_book.daily.reserved, 0);
      } finally { app.restore(); }
    }
  }
});

test("해지된 PRO는 기간이 끝나면 크론을 기다리지 않고 라우트에서 막힌다", async () => {
  const app = await harness({
    plan: "pro",
    userId: "canceled-pro-user",
    paywall: true,
    user: { subscriptionStatus: "canceled", currentPeriodEnd: Date.now() - 1 },
  });
  try {
    const response = await app.chat("canceled-chat");
    assert.equal(response.status, 403);
    assert.equal((await response.json()).code, "PRO_ONLY_ACTION");
  } finally {
    app.restore();
  }
});

test("결제 실패는 3일 유예 동안 통과하고 유예가 끝나면 막힌다", async () => {
  const now = Date.now();
  const inGrace = await harness({
    plan: "pro",
    userId: "past-due-in-grace",
    paywall: true,
    user: { subscriptionStatus: "past_due", currentPeriodEnd: now - 1, paymentGraceUntil: now + PAYMENT_FAILURE_GRACE_MS },
  });
  try {
    assert.equal((await inGrace.chat("grace-chat")).status, 200, "유예 중에는 PRO 권한이 유지된다");
  } finally {
    inGrace.restore();
  }

  const afterGrace = await harness({
    plan: "pro",
    userId: "past-due-after-grace",
    paywall: true,
    user: { subscriptionStatus: "past_due", currentPeriodEnd: now - 1, paymentGraceUntil: now - 1 },
  });
  try {
    const response = await afterGrace.chat("after-grace-chat");
    assert.equal(response.status, 403);
    assert.equal((await response.json()).code, "PRO_ONLY_ACTION");
  } finally {
    afterGrace.restore();
  }
});

/* 체험 종료 편지는 폐지됐다. 라우트가 살아 있으면 만료 계정이 차단을 지나 AI를 부를 수
   있는 유일한 구멍이 되므로, 사라졌다는 것을 라우트 수준에서 고정한다. */
test("체험 종료 편지 라우트는 남아 있지 않다", async () => {
  let providerCalls = 0;
  const app = await harness({
    plan: "expired",
    userId: "no-letter-user",
    paywall: true,
    aiHandler: async () => {
      providerCalls += 1;
      return new Response(JSON.stringify({ output_text: "{}", usage: {} }), { status: 200, headers: { "content-type": "application/json" } });
    },
  });
  try {
    const response = await app.call("/api/ai/trial-letter", { body: { goal: "목표", summary: { dayCount: 1 } }, requestId: "letter-gone" });
    assert.equal(response.status, 404, "폐지된 라우트는 존재하지 않아야 한다");
    assert.equal(providerCalls, 0);
  } finally {
    app.restore();
  }
});

/* ---------- 만료 계정에 항상 열려 있어야 하는 것 (§G, 법적 요건) ----------
   차단이 켜져 있고 에너지가 0인 계정에서도 탈퇴와 결제 화면은 닿을 수 있어야 한다.
   .md 내보내기는 서버를 거치지 않으므로(클라이언트 직렬화) e2e에서 확인한다. */
test("차단이 켜진 만료 계정도 탈퇴와 결제 경로에 닿는다", async () => {
  const app = await harness({ plan: "expired", userId: "locked-out-user", paywall: true });
  try {
    const usage = await (await app.usage()).json();
    assert.equal(usage.features.companion_chat.allowed, false);

    // 결제 상태 조회 — 잠긴 계정이 낼 방법을 찾을 수 있어야 한다.
    const billing = await app.call("/api/account/billing", { method: "GET" });
    assert.notEqual(billing.status, 402, "결제 경로가 잠기면 나갈 길이 없다");
    assert.notEqual(billing.status, 403);

    // 탈퇴 요청 — 개인정보 자기결정권이라 플랜으로 막을 수 없다.
    const remove = await app.call("/api/account/delete", { body: { confirm: "삭제" } });
    assert.notEqual(remove.status, 402, "탈퇴가 결제 뒤에 있으면 안 된다");
    assert.notEqual(remove.status, 403);
  } finally {
    app.restore();
  }
});
