// worker → EnergyLedger DO 호출 어댑터.
//
// DO는 fetch 인터페이스만 노출하므로 매 호출마다 URL·직렬화를 다루게 된다.
// 그 지저분함을 여기 가둬서 worker 쪽은 reserve/commit/release만 부르면 되게 한다.

import { resolveEffectivePlan } from "./plan-policy.mjs";

const INTERNAL_ORIGIN = "https://energy-ledger.internal";

export class EnergyLedgerUnavailableError extends Error {
  constructor() {
    super("이용 상태를 확인할 수 없어요.");
    this.name = "EnergyLedgerUnavailableError";
    this.code = "ENERGY_LEDGER_UNAVAILABLE";
    this.status = 503;
  }
}

function ledgerError(payload, status) {
  const error = new Error(payload?.error || "이용 상태를 확인할 수 없어요.");
  error.code = payload?.code || "ENERGY_LEDGER_FAILED";
  error.status = Number(status) || 500;
  if (payload?.details) error.details = payload.details;
  return error;
}

/* 플랜 판정은 plan-policy.mjs의 resolveEffectivePlan 한 곳에서만 한다. 이 이름을 남겨 두는
   이유는 worker가 이미 이 이름으로 부르고 있어서다 — 판정 로직은 여기 없다.
   서버 레코드만 보고 판정한다. 클라이언트가 보내는 값은 신뢰하지 않는다. */
export function resolveUserPlan(user, now = Date.now()) {
  return resolveEffectivePlan(user, now);
}

// 체험 자격·기간은 회원 레코드의 사실이므로 원장이 아니라 여기서 만든다.
export function describeTrial(user) {
  const iso = value => Number.isFinite(new Date(Number(value)).getTime()) && Number(value) > 0 ? new Date(Number(value)).toISOString() : null;
  return {
    eligible: false, active: false,
    startedAt: iso(user?.trialStartedAt),
    endsAt: iso(user?.trialExpiresAt),
  };
}

export function createEnergyLedgerClient(env) {
  const binding = env?.ENERGY_LEDGER;
  if (!binding || typeof binding.idFromName !== "function" || typeof binding.get !== "function") return null;

  async function call(userId, operation, body = {}) {
    const id = String(userId || "").trim();
    if (!id) throw new EnergyLedgerUnavailableError();
    // id를 유저별로 고정해야 "유저당 단일 인스턴스"가 성립한다.
    const stub = binding.get(binding.idFromName(`user:${id}`));
    const response = await stub.fetch(`${INTERNAL_ORIGIN}${operation}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (!response.ok || payload?.ok === false) throw ledgerError(payload, response.status);
    return payload;
  }

  return {
    reserve: (userId, { plan, action, requestId, now, trial, paywallEnabled }) =>
      call(userId, "/reserve", { plan, action, requestId, now, trial, paywallEnabled }),
    commit: (userId, { plan, requestId, now, meta, trial, paywallEnabled }) =>
      call(userId, "/commit", { plan, requestId, now, meta, trial, paywallEnabled }),
    release: (userId, { plan, requestId, now, errorCode, trial, paywallEnabled }) =>
      call(userId, "/release", { plan, requestId, now, errorCode, trial, paywallEnabled }),
    usage: (userId, { plan, now, trial, paywallEnabled } = {}) => call(userId, "/usage", { plan, now, trial, paywallEnabled }),
    cheerClaim: (userId, { plan, eventType, now, paywallEnabled }) =>
      call(userId, "/cheer-claim", { plan, eventType, now, paywallEnabled }),
    cheerRelease: (userId, { plan, eventType, now, paywallEnabled }) =>
      call(userId, "/cheer-release", { plan, eventType, now, paywallEnabled }),
    reset: (userId, { plan, now, reason, paywallEnabled } = {}) => call(userId, "/reset", { plan, now, reason, paywallEnabled }),
    transactions: (userId, { limit } = {}) => call(userId, "/transactions", { limit }),
  };
}
