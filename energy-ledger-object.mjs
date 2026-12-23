// 사용자별 기능 이용 횟수와 중복 요청을 단일 트랜잭션에서 처리한다.
import {
  EnergyLedgerError,
  claimCheer,
  commitEnergy,
  getEnergyUsage,
  listTransactions,
  releaseCheer,
  releaseEnergy,
  reserveEnergy,
  resetLedgerForPlan,
} from "./energy-ledger.mjs";

function response(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function readJson(request) {
  try {
    const value = await request.json();
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

function errorBody(error) {
  if (error instanceof EnergyLedgerError) {
    const body = { ok: false, code: error.code, error: error.message };
    if (error.details) body.details = error.details;
    return { body, status: error.status };
  }
  return {
    body: { ok: false, code: "ENERGY_LEDGER_FAILED", error: "이용 상태를 확인할 수 없어요." },
    status: 500,
  };
}

export class EnergyLedgerObject {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    if (request.method !== "POST") return response({ ok: false, code: "METHOD_NOT_ALLOWED" }, 405);

    const url = new URL(request.url);
    const body = await readJson(request);
    const now = Number.isFinite(Number(body.now)) ? Number(body.now) : Date.now();
    const plan = String(body.plan || "expired");
    const timeZone = body.timeZone ? String(body.timeZone) : undefined;
    // 체험 상태는 회원 레코드의 사실이라 worker가 넘겨준다.
    const trial = body.trial && typeof body.trial === "object" ? body.trial : undefined;
    const paywallEnabled = body.paywallEnabled !== false;

    try {
      const result = await this.ctx.storage.transaction(async (txn) => {
        const storage = wrapStorage(txn);
        switch (url.pathname) {
          case "/reserve":
            return reserveEnergy(storage, { plan, action: String(body.action || ""), requestId: body.requestId, now, timeZone, trial, paywallEnabled });
          case "/commit":
            return commitEnergy(storage, { plan, requestId: body.requestId, now, timeZone, meta: body.meta, trial, paywallEnabled });
          case "/release":
            return releaseEnergy(storage, { plan, requestId: body.requestId, now, timeZone, errorCode: body.errorCode, trial, paywallEnabled });
          case "/usage":
            return getEnergyUsage(storage, { plan, now, timeZone, trial, paywallEnabled });
          case "/cheer-claim":
            return claimCheer(storage, { plan, eventType: body.eventType, now, timeZone, paywallEnabled });
          case "/cheer-release":
            return releaseCheer(storage, { plan, eventType: body.eventType, now, timeZone, paywallEnabled });
          case "/reset":
            return resetLedgerForPlan(storage, { plan, now, timeZone, reason: String(body.reason || "migration"), paywallEnabled });
          case "/transactions":
            return { ok: true, transactions: await listTransactions(storage, { limit: body.limit }) };
          default:
            throw new EnergyLedgerError("UNKNOWN_LEDGER_OPERATION", "지원하지 않는 원장 연산이에요.", 404);
        }
      });
      return response(result);
    } catch (error) {
      const { body: errorPayload, status } = errorBody(error);
      if (status >= 500) {
        console.error("Energy ledger operation failed", {
          operation: url.pathname,
          errorCategory: error?.code || error?.name || "UNKNOWN",
        });
      }
      return response(errorPayload, status);
    }
  }
}

// DO 트랜잭션 객체를 energy-ledger.mjs가 기대하는 최소 인터페이스로 감싼다.
// list()는 Map을 돌려주므로 그대로 넘긴다.
function wrapStorage(txn) {
  return {
    get: (key) => txn.get(key),
    put: (key, value) => txn.put(key, value),
    delete: (key) => txn.delete(key),
    list: (options) => txn.list(options),
  };
}
