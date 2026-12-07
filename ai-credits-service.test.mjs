import test from "node:test";
import assert from "node:assert/strict";
import {
  AiCreditsError,
  commitAiCredits,
  getAiCreditUsage,
  getCreditPeriod,
  getSeoulCreditPeriod,
  releaseAiCredits,
  reserveAiCredits,
  startAiTrial,
} from "./ai-credits-service.mjs";
import { resolveTrialEndsAt } from "./plan-policy.mjs";

const HOUR = 60 * 60 * 1_000;
const SEOUL_JAN_15_NOON = Date.parse("2026-01-15T03:00:00.000Z");

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function memoryStore(...users) {
  const records = new Map(users.map((user) => [user.id, clone(user)]));
  const settings = new Map();
  const settingOptions = new Map();
  return {
    records,
    settings,
    settingOptions,
    async getUser(id) {
      return clone(records.get(id) || null);
    },
    async putUser(user) {
      records.set(user.id, clone(user));
    },
    async getSetting(name) {
      return clone(settings.get(name) ?? null);
    },
    async putSetting(name, value, options = {}) {
      if (value === null || value === undefined) settings.delete(name);
      else settings.set(name, clone(value));
      settingOptions.set(name, clone(options));
    },
    async deleteSetting(name) {
      settings.delete(name);
      settingOptions.delete(name);
    },
  };
}

/* 영구 무료 티어는 폐지됐다. 체험을 시작하기 전/끝난 뒤의 계정은 모두 expired다.
   이 모듈은 ENERGY_LEDGER 바인딩이 없을 때만 도는 폴백이라, 만료 계정에도 차단을 켜기 전
   값(PAYWALL_OFF_EXPIRED_GRANT = 월 10 · 일 4)을 준다. */
function expiredUser(id = "expired-user") {
  return { id, status: "active", plan: "expired", createdAt: SEOUL_JAN_15_NOON - HOUR };
}

async function expectCode(promise, code) {
  await assert.rejects(
    promise,
    (error) => error instanceof AiCreditsError && error.code === code,
  );
}

test("이전 무료·체험 계정은 남은 기간과 무관하게 모든 AI 작업에서 차감 전에 거절된다", async () => {
  for (const plan of ["free", "trial", "trial_pending", "expired"]) {
    const store = memoryStore({ ...expiredUser(), plan, trialExpiresAt: SEOUL_JAN_15_NOON + HOUR });
    const args = { store, userId: "expired-user", now: SEOUL_JAN_15_NOON };
    const usage = await getAiCreditUsage(args);
    assert.equal(usage.plan, "free");
    assert.equal(usage.monthly.remaining, 0);
    assert.equal(usage.daily.limit, 0);
    assert.equal(usage.trial.eligible, false);
    for (const action of Object.keys(usage.creditCosts)) await expectCode(reserveAiCredits({ ...args, action, requestId: "blocked-"+action }), "PRO_ONLY_ACTION");
    await expectCode(startAiTrial(args), "TRIAL_DISCONTINUED");
  }
});

test("Asia/Seoul day and calendar month boundaries are server-derived", () => {
  const beforeMidnight = getSeoulCreditPeriod(Date.parse("2026-01-31T14:59:59.999Z"));
  const atMidnight = getSeoulCreditPeriod(Date.parse("2026-01-31T15:00:00.000Z"));

  assert.equal(beforeMidnight.dayKey, "2026-01-31");
  assert.equal(beforeMidnight.monthKey, "2026-01");
  assert.equal(beforeMidnight.dailyResetsAt, "2026-01-31T15:00:00.000Z");
  assert.equal(beforeMidnight.monthlyResetsAt, "2026-01-31T15:00:00.000Z");
  assert.equal(atMidnight.dayKey, "2026-02-01");
  assert.equal(atMidnight.monthKey, "2026-02");
  assert.equal(atMidnight.dailyResetsAt, "2026-02-01T15:00:00.000Z");
  assert.equal(atMidnight.monthlyResetsAt, "2026-02-28T15:00:00.000Z");
});

test("an existing valid user timezone controls day and month resets, with Seoul as fallback", async () => {
  const now = Date.parse("2026-07-15T16:00:00.000Z");
  const period = getCreditPeriod(now, "America/New_York");
  assert.equal(period.timeZone, "America/New_York");
  assert.equal(period.dayKey, "2026-07-15");
  assert.equal(period.dailyResetsAt, "2026-07-16T04:00:00.000Z");
  assert.equal(period.monthlyResetsAt, "2026-08-01T04:00:00.000Z");

  const store = memoryStore({ ...expiredUser("ny-user"), timezone: "America/New_York" });
  const usage = await getAiCreditUsage({ store, userId: "ny-user", now });
  assert.equal(usage.timeZone, "America/New_York");
  assert.equal(usage.daily.resetsAt, period.dailyResetsAt);
});

test("Pro reservations can use exactly 30 daily credits but not the thirty-first", async () => {
  const store = memoryStore({ id: "pro-user", status: "active", plan: "pro", createdAt: SEOUL_JAN_15_NOON });
  const actions = [
    "reschedule_plan",
    "reschedule_plan",
    "reschedule_plan",
    "reschedule_plan",
    "reschedule_plan",
    "reschedule_plan",
    "reschedule_plan",
    "revise_plan",
  ];
  for (const [index, action] of actions.entries()) {
    const requestId = `pro-daily-${index}`;
    await reserveAiCredits({ store, userId: "pro-user", action, requestId, now: SEOUL_JAN_15_NOON + index * 2 });
    await commitAiCredits({ store, userId: "pro-user", requestId, now: SEOUL_JAN_15_NOON + index * 2 + 1 });
  }
  const usage = await getAiCreditUsage({ store, userId: "pro-user", now: SEOUL_JAN_15_NOON + 100 });
  assert.equal(usage.daily.used, 30);
  assert.equal(usage.daily.remaining, 0);
  await expectCode(
    reserveAiCredits({
      store,
      userId: "pro-user",
      action: "companion_chat",
      requestId: "pro-daily-overflow",
      now: SEOUL_JAN_15_NOON + 101,
    }),
    "DAILY_AI_CREDIT_LIMIT_EXCEEDED",
  );
});

test("만료·해지·결제실패 구독은 요청 시점에 만료로 판정된다", async () => {
  const store = memoryStore(
    {
      id: "expired-active-pro",
      status: "active",
      plan: "pro",
      subscriptionStatus: "active",
      currentPeriodEnd: SEOUL_JAN_15_NOON - 1,
      createdAt: SEOUL_JAN_15_NOON - HOUR,
    },
    {
      id: "canceled-pro",
      status: "active",
      plan: "pro",
      subscriptionStatus: "canceled",
      currentPeriodEnd: SEOUL_JAN_15_NOON - 1,
      createdAt: SEOUL_JAN_15_NOON - HOUR,
    },
    {
      id: "failed-pro",
      status: "active",
      plan: "pro",
      subscriptionStatus: "payment_failed",
      currentPeriodEnd: SEOUL_JAN_15_NOON + HOUR,
      createdAt: SEOUL_JAN_15_NOON - HOUR,
    },
    {
      id: "canceling-pro",
      status: "active",
      plan: "pro",
      subscriptionStatus: "canceled",
      currentPeriodEnd: SEOUL_JAN_15_NOON + HOUR,
      createdAt: SEOUL_JAN_15_NOON - HOUR,
    },
  );

  assert.equal((await getAiCreditUsage({ store, userId: "expired-active-pro", now: SEOUL_JAN_15_NOON })).plan, "free");
  assert.equal((await getAiCreditUsage({ store, userId: "canceled-pro", now: SEOUL_JAN_15_NOON })).plan, "free");
  assert.equal((await getAiCreditUsage({ store, userId: "failed-pro", now: SEOUL_JAN_15_NOON })).plan, "free");
  assert.equal((await getAiCreditUsage({ store, userId: "canceling-pro", now: SEOUL_JAN_15_NOON })).plan, "pro");
});

test("duplicate requestId reservation and commit never reserve or charge twice", async () => {
  const store = memoryStore({ id: "pro-user", status: "active", plan: "pro", createdAt: SEOUL_JAN_15_NOON });
  const first = await reserveAiCredits({
    store,
    userId: "pro-user",
    action: "reschedule_plan",
    requestId: "same-request",
    now: SEOUL_JAN_15_NOON,
  });
  assert.equal(first.usage.dailyReserved, 4);
  await expectCode(
    reserveAiCredits({
      store,
      userId: "pro-user",
      action: "reschedule_plan",
      requestId: "same-request",
      now: SEOUL_JAN_15_NOON + 1,
    }),
    "AI_REQUEST_IN_PROGRESS",
  );

  const committed = await commitAiCredits({
    store,
    userId: "pro-user",
    requestId: "same-request",
    now: SEOUL_JAN_15_NOON + 2,
  });
  const duplicateCommit = await commitAiCredits({
    store,
    userId: "pro-user",
    requestId: "same-request",
    now: SEOUL_JAN_15_NOON + 3,
  });
  assert.equal(committed.chargedCredits, 4);
  assert.equal(duplicateCommit.chargedCredits, 0);
  assert.equal(duplicateCommit.idempotent, true);
  await expectCode(
    reserveAiCredits({
      store,
      userId: "pro-user",
      action: "reschedule_plan",
      requestId: "same-request",
      now: SEOUL_JAN_15_NOON + 3,
    }),
    "AI_REQUEST_ALREADY_COMMITTED",
  );
  const usage = await getAiCreditUsage({ store, userId: "pro-user", now: SEOUL_JAN_15_NOON + 4 });
  assert.equal(usage.daily.used, 4);
  assert.equal(usage.monthly.used, 4);
  assert.equal(usage.metrics.chargedCredits, 4);
  assert.equal(usage.metrics.successfulCalls, 1);
});

test("different requests for one user are serialized inside the same worker isolate", async () => {
  const store = memoryStore({ ...expiredUser(), plan: "pro" });
  const [first, second] = await Promise.all([
    reserveAiCredits({
      store,
      userId: "expired-user",
      action: "companion_chat",
      requestId: "parallel-1",
      now: SEOUL_JAN_15_NOON,
    }),
    reserveAiCredits({
      store,
      userId: "expired-user",
      action: "companion_chat",
      requestId: "parallel-2",
      now: SEOUL_JAN_15_NOON,
    }),
  ]);

  assert.equal(first.shouldExecute, true);
  assert.equal(second.shouldExecute, true);
  const usage = await getAiCreditUsage({ store, userId: "expired-user", now: SEOUL_JAN_15_NOON + 1 });
  assert.equal(usage.daily.reserved, 2);
  assert.equal(usage.monthly.reserved, 2);
  assert.equal(usage.daily.remaining, 28);
});

test("failed AI calls release the reservation and restore availability exactly once", async () => {
  const store = memoryStore({ ...expiredUser(), plan: "pro" });
  await reserveAiCredits({
    store,
    userId: "expired-user",
    action: "revise_plan",
    requestId: "failed-request",
    now: SEOUL_JAN_15_NOON,
  });
  const released = await releaseAiCredits({
    store,
    userId: "expired-user",
    requestId: "failed-request",
    providerCalled: true,
    errorCode: "AI_TIMEOUT",
    now: SEOUL_JAN_15_NOON + 1,
  });
  assert.equal(released.refundedCredits, 2);
  assert.equal(released.usage.dailyRemaining, 30);

  const duplicateRelease = await releaseAiCredits({
    store,
    userId: "expired-user",
    requestId: "failed-request",
    now: SEOUL_JAN_15_NOON + 2,
  });
  assert.equal(duplicateRelease.refundedCredits, 0);
  assert.equal(duplicateRelease.idempotent, true);

  const usage = await getAiCreditUsage({ store, userId: "expired-user", now: SEOUL_JAN_15_NOON + 3 });
  assert.equal(usage.daily.used, 0);
  assert.equal(usage.daily.reserved, 0);
  assert.equal(usage.monthly.used, 0);
  assert.equal(usage.metrics.failedCalls, 1);
  assert.equal(usage.metrics.releasedCredits, 2);
  assert.equal(usage.metrics.chargedCredits, 0);
});

test("an abandoned reservation is automatically released after the server safety window", async () => {
  const store = memoryStore({ ...expiredUser(), plan: "pro" });
  await reserveAiCredits({
    store,
    userId: "expired-user",
    action: "revise_plan",
    requestId: "abandoned-request",
    now: SEOUL_JAN_15_NOON,
  });
  const usage = await getAiCreditUsage({
    store,
    userId: "expired-user",
    now: SEOUL_JAN_15_NOON + 10 * 60 * 1_000 + 1,
  });
  assert.equal(usage.daily.reserved, 0);
  assert.equal(usage.monthly.reserved, 0);
  assert.equal(usage.metrics.releasedCredits, 2);
  assert.equal(store.records.get("expired-user").aiCredits.requests["abandoned-request"].status, "released");
  await expectCode(
    commitAiCredits({
      store,
      userId: "expired-user",
      requestId: "abandoned-request",
      now: SEOUL_JAN_15_NOON + 10 * 60 * 1_000 + 2,
    }),
    "AI_CREDIT_RESERVATION_RELEASED",
  );
  const afterLateCommit = await getAiCreditUsage({
    store,
    userId: "expired-user",
    now: SEOUL_JAN_15_NOON + 10 * 60 * 1_000 + 3,
  });
  assert.equal(afterLateCommit.daily.used, 0);
  assert.equal(afterLateCommit.daily.reserved, 0);
  assert.equal(afterLateCommit.metrics.chargedCredits, 0);
  assert.equal(afterLateCommit.metrics.successfulCalls, 0);
});

test("a reservation keeps its server-stored cost across later policy normalization", async () => {
  const store = memoryStore({ ...expiredUser(), plan: "pro" });
  await reserveAiCredits({
    store,
    userId: "expired-user",
    action: "companion_chat",
    requestId: "stored-policy-cost",
    now: SEOUL_JAN_15_NOON,
  });
  const stored = store.records.get("expired-user");
  stored.aiCredits.requests["stored-policy-cost"].cost = 2;
  stored.aiCredits.usage.day.reserved = 2;
  stored.aiCredits.usage.day.byAction.companion_chat.reserved = 2;
  stored.aiCredits.usage.month.reserved = 2;
  stored.aiCredits.usage.month.byAction.companion_chat.reserved = 2;
  store.records.set("expired-user", clone(stored));

  const released = await releaseAiCredits({
    store,
    userId: "expired-user",
    requestId: "stored-policy-cost",
    now: SEOUL_JAN_15_NOON + 1,
  });
  assert.equal(released.refundedCredits, 2);
  const usage = await getAiCreditUsage({ store, userId: "expired-user", now: SEOUL_JAN_15_NOON + 2 });
  assert.equal(usage.daily.reserved, 0);
  assert.equal(usage.monthly.reserved, 0);
});

test("day and month usage reset at Seoul calendar boundaries without rollover", async () => {
  const jan31 = Date.parse("2026-01-31T14:59:00.000Z");
  const feb1 = Date.parse("2026-01-31T15:00:00.000Z");
  const store = memoryStore({ id: "pro-user", status: "active", plan: "pro", createdAt: jan31 - HOUR });
  await reserveAiCredits({ store, userId: "pro-user", action: "companion_chat", requestId: "jan", now: jan31 });
  await commitAiCredits({ store, userId: "pro-user", requestId: "jan", now: jan31 + 1 });
  const january = await getAiCreditUsage({ store, userId: "pro-user", now: jan31 + 2 });
  assert.equal(january.daily.used, 1);
  assert.equal(january.monthly.used, 1);

  const february = await getAiCreditUsage({ store, userId: "pro-user", now: feb1 });
  assert.equal(february.daily.used, 0);
  assert.equal(february.monthly.used, 0);
  assert.equal(february.daily.remaining, 30);
  assert.equal(february.monthly.remaining, 250);
});
