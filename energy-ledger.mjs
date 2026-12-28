// Keep the installed Durable Object and its user IDs. Version one is read once for
// recent request IDs and today's cheers. Leave its state and audit records intact.
import {
  AI_ACTION_LABELS, AI_FEATURE_LIMITS, DEFAULT_TIME_ZONE, PLAN_LABELS, POLICY_VERSION,
  PRO_AI_MESSAGE, PRO_ONLY_LOCK_REASON, allowsProOnlyFeature, isProOnlyAiAction,
} from "./plan-policy.mjs";

export const ENERGY_LEDGER_SCHEMA_VERSION = 2;
export const STATE_KEY = "feature-usage:v2";
const SEQ_KEY = "seq";
const TXN_PREFIX = "txn:";
export const RESERVATION_TTL_MS = 10 * 60 * 1_000;

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;
export const CHEER_SLOTS = Object.freeze(["celebrate", "comfort"]);

export class EnergyLedgerError extends Error {
  constructor(code, message, status = 400, details = undefined) {
    super(message);
    this.name = "EnergyLedgerError";
    this.code = code;
    this.status = status;
    if (details !== undefined) this.details = details;
  }
}

/* ---------- 시간대(KST) 경계 ---------- */

function pad2(value) {
  return String(value).padStart(2, "0");
}

function validTimeZone(value) {
  const zone = String(value || "").trim();
  if (!zone) return DEFAULT_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return zone;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

function zonedParts(timestamp, timeZone) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = {};
  for (const part of formatter.formatToParts(new Date(timestamp))) {
    if (part.type !== "literal") parts[part.type] = Number(part.value);
  }
  // Intl은 자정을 24로 주는 구현이 있다.
  if (parts.hour === 24) parts.hour = 0;
  return parts;
}

function timeZoneOffsetMs(timestamp, timeZone) {
  const parts = zonedParts(timestamp, timeZone);
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUtc - Math.floor(timestamp / 1_000) * 1_000;
}

function zonedMidnightToUtc(year, monthIndex, day, timeZone) {
  const guess = Date.UTC(year, monthIndex, day, 0, 0, 0);
  const offset = timeZoneOffsetMs(guess, timeZone);
  return guess - offset;
}

// 그 시각이 속한 KST 하루/한 달의 키와 다음 경계를 돌려준다.
export function getLedgerPeriod(now = Date.now(), requestedTimeZone = DEFAULT_TIME_ZONE) {
  const timeZone = validTimeZone(requestedTimeZone);
  const nowMs = Number(now);
  const parts = zonedParts(nowMs, timeZone);
  const dayKey = `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`;
  const monthKey = `${parts.year}-${pad2(parts.month)}`;
  const dailyResetsAtMs = zonedMidnightToUtc(parts.year, parts.month - 1, parts.day + 1, timeZone);
  const monthlyResetsAtMs = zonedMidnightToUtc(parts.year, parts.month, 1, timeZone);
  return { timeZone, dayKey, monthKey, dailyResetsAtMs, monthlyResetsAtMs };
}

/* ---------- 상태 정규화 ---------- */

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function nonNegativeInteger(value, fallback = 0) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : fallback;
}

function finiteTimestamp(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function normalizeDailyCheer(value) {
  const source = isRecord(value) ? value : {};
  const result = { key: String(source.key || "") };
  for (const slot of CHEER_SLOTS) result[slot] = finiteTimestamp(source[slot]);
  return result;
}


export function emptyLedgerState(now = Date.now(), timeZone = DEFAULT_TIME_ZONE) {
  return {
    schemaVersion: ENERGY_LEDGER_SCHEMA_VERSION,
    policyVersion: POLICY_VERSION,
    timeZone: validTimeZone(timeZone),
    daily: { key: "", counts: {} },
    monthly: { key: "", counts: {} },
    dailyCheer: normalizeDailyCheer(),
    requests: {},
    createdAt: now,
    updatedAt: now,
    revision: 0,
  };
}

export function normalizeLedgerState(source, now = Date.now(), timeZone) {
  const state = emptyLedgerState(now, timeZone ?? source?.timeZone);
  if (!isRecord(source)) return state;
  state.dailyCheer = normalizeDailyCheer(source.dailyCheer);
  const current = source.schemaVersion === ENERGY_LEDGER_SCHEMA_VERSION;
  if (current) {
    state.revision = nonNegativeInteger(source.revision);
    state.createdAt = finiteTimestamp(source.createdAt) || now;
    state.updatedAt = finiteTimestamp(source.updatedAt) || now;
    for (const kind of ["daily", "monthly"]) {
      const period = source[kind];
      state[kind].key = String(period?.key || "");
      for (const action of Object.keys(AI_FEATURE_LIMITS)) {
        state[kind].counts[action] = nonNegativeInteger(period?.counts?.[action]);
      }
    }
  }
  // Preserve replay protection across upgrades. Never infer feature counts from
  // aggregate historical amounts. Object.fromEntries handles "__proto__" safely.
  state.requests = Object.fromEntries(Object.entries(source.requests || {}).flatMap(([id, item]) => {
    if (!REQUEST_ID_PATTERN.test(id) || !isRecord(item) || !isProOnlyAiAction(item.action)) return [];
    const createdAt = finiteTimestamp(item.createdAt);
    const pending = item.status === "reserved" && createdAt + RESERVATION_TTL_MS > now;
    const start = pending && (!item.day || !item.month) ? getLedgerPeriod(createdAt, state.timeZone) : null;
    const status = pending ? "reserved" : item.status === "committed" ? "committed" : "released";
    return [[id, {
      action: item.action, status, createdAt, updatedAt: finiteTimestamp(item.updatedAt),
      ...(pending ? { day: item.day || start?.dayKey, month: item.month || start?.monthKey } : {}),
    }]];
  }));
  return state;
}

function txnKey(seq) {
  return `${TXN_PREFIX}${String(seq).padStart(12, "0")}`;
}

async function recordUse(storage, requestId, action, at, meta) {
  const seq = nonNegativeInteger(await storage.get(SEQ_KEY)) + 1;
  const record = { seq, type: "feature_use", reason: action, at, meta: { ...meta, requestId } };
  await storage.put(txnKey(seq), record);
  await storage.put(SEQ_KEY, seq);
}

export async function listTransactions(storage, { limit = 50 } = {}) {
  const entries = await storage.list({ prefix: TXN_PREFIX });
  const rows = [];
  for (const [, value] of entries) rows.push(value);
  rows.sort((a, b) => Number(b.seq) - Number(a.seq));
  return rows.slice(0, Math.max(1, Math.min(500, Number(limit) || 50)));
}

function pruneRequests(state, keep = 200) {
  const entries = Object.entries(state.requests);
  if (entries.length <= keep) return;
  const finished = entries
    .filter(([, request]) => request.status !== "reserved")
    .sort((a, b) => a[1].updatedAt - b[1].updatedAt);
  const removeCount = entries.length - keep;
  for (let index = 0; index < Math.min(removeCount, finished.length); index += 1) {
    delete state.requests[finished[index][0]];
  }
}

function assertCheerSlot(eventType) {
  const slot = String(eventType || "").trim();
  if (!CHEER_SLOTS.includes(slot)) {
    throw new EnergyLedgerError("INVALID_CHEER_EVENT", "지원하지 않는 응원 종류예요.", 400);
  }
  return slot;
}

function assertRequestId(requestId) {
  const id = String(requestId || "").trim();
  if (!REQUEST_ID_PATTERN.test(id)) {
    throw new EnergyLedgerError("INVALID_REQUEST_ID", "요청 식별자가 올바르지 않아요.", 400);
  }
  return id;
}

async function loadState(storage, { now, timeZone }) {
  const raw = await storage.get(STATE_KEY) ?? await storage.get("state");
  const state = normalizeLedgerState(raw, now, timeZone);
  const period = getLedgerPeriod(now, state.timeZone);
  if (state.daily.key !== period.dayKey) state.daily = { key: period.dayKey, counts: {} };
  if (state.monthly.key !== period.monthKey) state.monthly = { key: period.monthKey, counts: {} };
  if (state.dailyCheer.key !== period.dayKey) state.dailyCheer = { key: period.dayKey, celebrate: 0, comfort: 0 };
  return { state, period };
}

async function saveState(storage, state, now) {
  pruneRequests(state);
  state.revision++;
  state.updatedAt = now;
  await storage.put(STATE_KEY, state);
}

function counter(bucket, action, limit, reserved) {
  const used = bucket.counts[action] || 0;
  return { used, reserved, limit, blocked: used + reserved >= limit };
}

export function buildUsageView(state, { plan, period, trial, paywallEnabled = true }) {
  const pro = allowsProOnlyFeature(plan);
  const features = {};
  for (const [action, limits] of Object.entries(AI_FEATURE_LIMITS)) {
    const pending = Object.values(state.requests).filter(item => item.action === action && item.status === "reserved");
    const daily = counter(state.daily, action, pro ? limits.daily : 0, pending.filter(item => item.day === period.dayKey).length);
    const monthly = counter(state.monthly, action, pro ? limits.monthly : 0, pending.filter(item => item.month === period.monthKey).length);
    features[action] = { daily, monthly, allowed: pro && !daily.blocked && !monthly.blocked };
  }
  return {
    ok: true, schemaVersion: state.schemaVersion, policyVersion: POLICY_VERSION, timeZone: state.timeZone,
    plan, planLabel: PLAN_LABELS[plan] || plan, features,
    dailyResetsAt: new Date(period.dailyResetsAtMs).toISOString(),
    monthlyResetsAt: new Date(period.monthlyResetsAtMs).toISOString(),
    trial: { active: false, eligible: false, startedAt: trial?.startedAt ?? null, endsAt: trial?.endsAt ?? null },
    diaryBook: { proOnly: true, allowed: pro, lockReason: pro ? "" : PRO_ONLY_LOCK_REASON },
    paywallEnabled: Boolean(paywallEnabled),
  };
}

export async function reserveEnergy(storage, options) {
  const { plan, action, requestId, now = Date.now() } = options;
  if (!isProOnlyAiAction(action)) throw new EnergyLedgerError("INVALID_AI_ACTION", "지원하지 않는 기능이에요.", 400);
  if (!allowsProOnlyFeature(plan)) throw new EnergyLedgerError("PRO_ONLY_ACTION", PRO_AI_MESSAGE, 403);
  const id = assertRequestId(requestId);
  const { state, period } = await loadState(storage, { ...options, now });
  const usage = buildUsageView(state, { ...options, period });
  if (Object.hasOwn(state.requests, id)) {
    const previous = state.requests[id];
    if (previous.action !== action) throw new EnergyLedgerError("REQUEST_ID_CONFLICT", "다른 요청에서 사용한 식별자예요.", 409);
    return { ok: true, shouldExecute: false, idempotent: true, requestId: id, action, status: previous.status, usage };
  }
  const feature = usage.features[action];
  if (!feature.allowed) {
    const monthly = feature.monthly.used >= feature.monthly.limit;
    if (!monthly && feature.daily.used < feature.daily.limit) {
      throw new EnergyLedgerError("FEATURE_REQUEST_PENDING", "처리 중인 요청이 있어요. 잠시 후 다시 시도해 주세요.", 429, { action });
    }
    throw new EnergyLedgerError(monthly ? "MONTHLY_FEATURE_LIMIT" : "DAILY_FEATURE_LIMIT",
      AI_ACTION_LABELS[action] + (monthly ? " 기능은 다음 달 1일부터 다시 이용할 수 있어요." : " 기능은 내일부터 다시 이용할 수 있어요."), 429,
      { action, resetsAt: monthly ? usage.monthlyResetsAt : usage.dailyResetsAt });
  }
  state.requests = { ...state.requests, [id]: {
    action, status: "reserved", createdAt: now, updatedAt: now, day: period.dayKey, month: period.monthKey,
  } };
  await saveState(storage, state, now);
  return { ok: true, requestId: id, action, status: "reserved", shouldExecute: true, idempotent: false,
    usage: buildUsageView(state, { ...options, period }) };
}

async function finish(storage, options, status) {
  const { requestId, now = Date.now(), meta } = options;
  const id = assertRequestId(requestId);
  const { state, period } = await loadState(storage, { ...options, now });
  if (!Object.hasOwn(state.requests, id)) throw new EnergyLedgerError("RESERVATION_NOT_FOUND", "요청을 찾지 못했어요.", 409);
  const item = state.requests[id];
  const idempotent = item.status !== "reserved";
  if (idempotent && item.status !== status) throw new EnergyLedgerError("REQUEST_ALREADY_FINISHED", "이미 종료된 요청이에요.", 409);
  if (!idempotent) {
    const { action } = item;
    if (status === "committed") {
      // Attribute requests to their start date, including calls that straddle midnight.
      if (item.day === period.dayKey) state.daily.counts[action] = (state.daily.counts[action] || 0) + 1;
      if (item.month === period.monthKey) state.monthly.counts[action] = (state.monthly.counts[action] || 0) + 1;
      await recordUse(storage, id, action, now, meta);
    }
    item.status = status;
    item.updatedAt = now;
    await saveState(storage, state, now);
  }
  return { ok: true, requestId: id, action: item.action, status, idempotent, usage: buildUsageView(state, { ...options, period }) };
}

export const commitEnergy = (storage, options) => finish(storage, options, "committed");
export const releaseEnergy = (storage, options) => finish(storage, options, "released");

export async function getEnergyUsage(storage, options = {}) {
  const { now = Date.now() } = options;
  const { state, period } = await loadState(storage, { ...options, now });
  await saveState(storage, state, now);
  return buildUsageView(state, { ...options, period });
}

// Plan changes do not renew usage or erase request IDs and in-flight reservations.
export const RESET_DISPOSITION = Object.freeze({
  schemaVersion: "preserved", policyVersion: "preserved", timeZone: "preserved",
  daily: "preserved", monthly: "preserved", dailyCheer: "preserved", requests: "preserved",
  createdAt: "preserved", updatedAt: "rebuilt", revision: "rebuilt",
});
export const resetLedgerForPlan = getEnergyUsage;

export async function claimCheer(storage, { plan, eventType, now = Date.now(), timeZone, paywallEnabled = true } = {}) {
  const slot = assertCheerSlot(eventType);
  if (!allowsProOnlyFeature(plan)) throw new EnergyLedgerError("PRO_ONLY_ACTION", PRO_AI_MESSAGE, 403);
  const { state, period } = await loadState(storage, { plan, now, timeZone, paywallEnabled });
  const resetsAt = new Date(period.dailyResetsAtMs).toISOString();

  if (state.dailyCheer[slot]) {
    await saveState(storage, state, now);
    return { ok: true, claimed: false, eventType: slot, claimedAt: state.dailyCheer[slot], resetsAt };
  }

  state.dailyCheer[slot] = now;
  await saveState(storage, state, now);
  return { ok: true, claimed: true, eventType: slot, claimedAt: now, resetsAt };
}

/* 잡아 둔 자리를 되돌린다. AI가 답을 만들지 못했으면 오늘 다시 시도할 수 있어야 한다.
   이미 비어 있으면 아무 일도 하지 않고 사실만 알린다(멱등). */
export async function releaseCheer(storage, { plan, eventType, now = Date.now(), timeZone, paywallEnabled = true } = {}) {
  const slot = assertCheerSlot(eventType);
  const { state } = await loadState(storage, { plan, now, timeZone, paywallEnabled });

  if (!state.dailyCheer[slot]) {
    await saveState(storage, state, now);
    return { ok: true, released: false, eventType: slot };
  }

  state.dailyCheer[slot] = 0;
  await saveState(storage, state, now);
  return { ok: true, released: true, eventType: slot };
}
