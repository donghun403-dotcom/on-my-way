export const CREDIT_POLICY_VERSION = "2026-12-07.v1";
export const POLICY_VERSION = CREDIT_POLICY_VERSION;
export const DEFAULT_TIME_ZONE = "Asia/Seoul";

// A saved item belongs to one page. Its owner can still move or remove it after Pro ends.
export function keepOwnedDiaryDecorations(pieces, previous) {
  if (!Array.isArray(pieces)) return pieces;
  const saved = new Map((Array.isArray(previous) ? previous : [])
    .filter((piece) => typeof piece?.id === "string" && piece.id)
    .map((piece) => [piece.id, piece]));
  const result = [];
  let changed = false;
  for (const piece of pieces) {
    const old = saved.get(piece?.id);
    saved.delete(piece?.id);
    if (typeof piece?.sticker === "string" && piece.sticker.startsWith("supply-") && old?.sticker !== piece.sticker) {
      changed = true;
      continue;
    }
    if (piece?.frame && (old?.photo !== true || !piece.photo || piece.frame !== old.frame)) {
      const plain = { ...piece };
      delete plain.frame;
      if (piece.photo === true && old?.photo === true && old.frame) plain.frame = old.frame;
      result.push(plain);
      changed = true;
    } else {
      result.push(piece);
    }
  }
  return changed ? result : pieces;
}

function deepFreeze(value) {
  if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
  for (const child of Object.values(value)) deepFreeze(child);
  return Object.freeze(value);
}

export const PLAN_CONFIG = deepFreeze({
  free: {
    displayName: "무료",
    priceKRW: 0,
    monthlyCredits: 0,
    dailyCreditLimit: 0,
    maxGoals: 1,
    maxActivePlans: 1,
    creditsRollover: false,
    features: { basicRecords: true, diaryStationery: false, fullReschedule: false, recoveryPlan: false, detailedInsights: false },
  },
  pro: {
    displayName: "Pro",
    priceKRW: 3_900,
    monthlyCredits: 250,
    dailyCreditLimit: 30,
    maxGoals: null,
    maxActivePlans: null,
    creditsRollover: false,
    features: {
      basicRecords: true,
      diaryStationery: true,
      fullReschedule: true,
      recoveryPlan: true,
      detailedInsights: true,
    },
  },
});

/* 결제 실패로 바로 잠그지 않는다. 카드 만료 같은 사유로 정상 유저가 잠기는 것을 막으려고
   첫 실패로부터 3일은 PRO 권한을 유지하고 결제 수단 갱신을 안내한다. */
export const PAYMENT_FAILURE_GRACE_MS = 3 * 24 * 60 * 60 * 1_000;

// 계획 생성과 목표 이해 정리는 수동 온보딩으로 대체돼 라우트가 사라졌다.
// 여기 남는 것은 실제로 호출할 수 있는 행동뿐이다 — 매일 축하·위로는 무료라 값이 없다.
export const AI_CREDIT_COSTS = deepFreeze({
  companion_chat: 1,
  revise_plan: 2,
  recovery_plan: 3,
  reschedule_plan: 4,
  /* 다이어리 북 1권 (AI 호출은 머리말 + 편지 2회). 플랜과 무관하게 항상 10이다 —
     무료 엔타이틀먼트를 두면 그 발급은 에너지 원장 밖에서 일어나고, 원장이 AI 비용의
     상한이라는 성질이 깨진다. 북은 앱에서 가장 비싼 단일 동작이라 그 구멍이 가장 크다.
     PRO는 월 250이므로 10은 실질 장벽이 아니고, 회계만 정직해진다. */
  diary_book: 10,
});

export const AI_ACTION_LABELS = deepFreeze({
  companion_chat: "올리와 지금 대화",
  revise_plan: "계획 일부 수정",
  recovery_plan: "회복 계획 생성",
  reschedule_plan: "전체 일정 재조정",
  diary_book: "다이어리 북 만들기",
});

export const PRO_ONLY_AI_ACTIONS = Object.freeze(Object.keys(AI_CREDIT_COSTS));

export function isProOnlyAiAction(action) {
  return PRO_ONLY_AI_ACTIONS.includes(action);
}

/* PRO 전용 기능의 유일한 판정 함수. 인자는 resolveEffectivePlan의 결과여야 한다.
   저장된 user.plan을 그대로 넣으면 해지·결제 실패·체험 만료가 반영되지 않는다. */
export function allowsProOnlyFeature(effectivePlan) {
  return effectivePlan === "pro";
}

export const PRO_ONLY_LOCK_REASON = "PRO로 전환하면 내 기록으로 만들 수 있어요.";

export const PRO_AI_MESSAGE = "AI 기능은 Pro에서 이용할 수 있어요. 무료 다이어리는 계속 쓸 수 있어요.";
export const EFFECTIVE_PLANS = Object.freeze(["free", "pro"]);
export const PLAN_LABELS = Object.freeze({ free: "무료", pro: "Pro" });

export const POLICY_LABELS = deepFreeze({
  credit: "AI 크레딧",
  dailyCredits: "오늘 사용한 AI 크레딧",
  monthlyCredits: "이번 달 사용한 AI 크레딧",
  noRollover: "사용하지 않은 크레딧은 다음 기간으로 이월되지 않아요.",
});

export const AI_ACTION_REQUIRED_FEATURE = deepFreeze({
  recovery_plan: "recoveryPlan",
  reschedule_plan: "fullReschedule",
});

export function getPlanConfig(plan) {
  if (["trial", "trial_pending", "expired"].includes(plan)) return PLAN_CONFIG.free;
  return Object.hasOwn(PLAN_CONFIG, plan) ? PLAN_CONFIG[plan] : null;
}

export function getAiCreditCost(action) {
  return Object.hasOwn(AI_CREDIT_COSTS, action) ? AI_CREDIT_COSTS[action] : null;
}

/* ---------- 체험 종료 경계 ---------- */

function zonedDateParts(timestamp, timeZone) {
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
  if (parts.hour === 24) parts.hour = 0;
  return parts;
}

function zoneOffsetMs(timestamp, timeZone) {
  const parts = zonedDateParts(timestamp, timeZone);
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUtc - Math.floor(timestamp / 1_000) * 1_000;
}

/* 체험 종료 시각 — 가입한 날의 다음 날 23:59:59.999 (KST).
   "가입 + 24시간"이 아니라 달력 경계인 이유: 밤 11시에 가입한 사람이 사실상 한 시간짜리
   체험을 받는 일이 없어야 하고, 종료 시각을 날짜로 말할 수 있어야 가입 화면에 적을 수 있다.
   그래서 체험 길이는 24~48시간 사이에서 가입 시각에 따라 달라진다.

   경계는 DEFAULT_TIME_ZONE(Asia/Seoul) 기준으로 잡는다. KST는 서머타임이 없어 연중
   UTC+9로 고정이므로 오프셋을 한 번만 재서 빼도 경계가 어긋나지 않는다. 서머타임이 있는
   시간대로 바꾸면 이 전제가 깨지고 종료 경계가 한 시간 밀린다. */
export function resolveTrialEndsAt(startedAt, timeZone = DEFAULT_TIME_ZONE) {
  const start = Number(startedAt);
  if (!Number.isFinite(start) || start <= 0) return 0;
  const parts = zonedDateParts(start, timeZone);
  const endsAfterDays = 1; // 과거 체험 레코드의 종료일 복원용
  // 종료일 '다음 날 자정'을 만든 뒤 1ms를 빼서 23:59:59.999로 맞춘다.
  const exclusiveEndUtc = Date.UTC(parts.year, parts.month - 1, parts.day + endsAfterDays + 1);
  return exclusiveEndUtc - zoneOffsetMs(start, timeZone) - 1;
}

// 기존 체험·만료 계정도 무료 다이어리를 사용한다. Pro 기간과 결제 유예는 요청 시점에 판정한다.
export function resolveEffectivePlan(user, now = Date.now()) {
  if (!user) return "free";
  const nowMs = Number.isFinite(Number(now)) ? Number(now) : Date.now();

  if (user.plan === "pro") {
    const status = String(user.subscriptionStatus || "");
    if (status === "past_due" || status === "payment_failed") {
      // 유예 창이 없는 예전 레코드는 유예를 받은 적이 없으므로 즉시 만료로 본다.
      return Number(user.paymentGraceUntil || 0) > nowMs ? "pro" : "free";
    }
    const periodEnd = Number(user.currentPeriodEnd || 0);
    // complimentary(관리자 제공)는 기간이 없다. 0은 "만료 시점 없음"이라는 뜻이다.
    if (periodEnd > 0 && periodEnd <= nowMs) return "free";
    return "pro";
  }

  return "free";
}

/* 이전 클라이언트용 상태 값이다. AI 이용 권한은 유효한 Pro 구독으로 결정한다. */
export function isHardPaywallEnabled(env) {
  return String(env?.HARD_PAYWALL_ENABLED || "").toLowerCase() === "true";
}
