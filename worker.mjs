import { describeBindings, paymentsIntended } from "./binding-health.mjs";
import { createCompanionReply, createCrisisReply, detectCrisisSignal, normalizeCheerEventType } from "./ai-companion-chat.mjs";
import { createDiaryBookText } from "./ai-diary-book.mjs";
import { createAiPlanRevision } from "./ai-plan-revision.mjs";
import { PAYWALL_BLOCKED_PLANS, PERSONALIZED_COMPANION_PLANS, PRO_ONLY_LOCK_REASON, allowsProOnlyFeature, isHardPaywallEnabled } from "./plan-policy.mjs";
import {
  safeAiDiagnostics,
  safeAiSuccessDiagnostics,
} from "./ai-output-contract.mjs";
import { PLAN_REVISION_MAX_OUTPUT_TOKENS } from "./ai-plan-output-policy.mjs";
/* 차감·조회는 여기서 가져오지 않는다. reserve/commit/release/getAiCreditUsage는 전부
   EnergyLedger DO로 갔다 — ai-credits-service의 KV 경로는 아이솔레이트 간 상호배제가
   없어 이중 차감을 막지 못한다. worker-ledger-only.test.mjs가 이 경계를 고정한다.

   남는 하나(startAiTrial)는 재화 회계가 아니라 회원 레코드의 체험 필드를 세우는 일이다.
   withAiCreditUserLock은 무료 치어링 상한이 원장으로 옮겨가면서 마지막 호출자를 잃었다 —
   그 락은 모듈 스코프 Map이라 colo가 다르면 상호배제가 없었고, 상한이 묶는 것이
   provider 호출이라 실제 AI 비용이 새는 자리였다. */
import { startAiTrial } from "./ai-credits-service.mjs";
// 에너지 원장은 유저별 Durable Object가 권위다. KV read-modify-write로는 서로 다른
// 아이솔레이트의 동시 요청을 직렬화할 수 없어 이중 차감을 막지 못한다.
import { googlePlayConfig } from "./entitlement-service.mjs";
import { EnergyLedgerObject } from "./energy-ledger-object.mjs";
import { createEnergyLedgerClient, describeTrial, resolveUserPlan } from "./energy-ledger-client.mjs";
import {
  handleAccountApi,
  parseCookies,
  createKvStore,
  createLegalRetentionStore,
  currentSessionUser,
  billingStatus,
  renewDueSubscriptions,
  purgeDueAccountDeletions,
} from "./auth-service.mjs";

function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function accountResultToResponse(result) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const value of result.cookies || []) headers.append("Set-Cookie", value);
  if (result.redirect) {
    headers.set("Location", result.redirect);
    return new Response(null, { status: result.status || 302, headers });
  }
  if (result.html) {
    headers.set("Content-Type", "text/html; charset=utf-8");
    return new Response(result.html, { status: result.status || 200, headers });
  }
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(result.json ?? {}), { status: result.status || 200, headers });
}

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' https://js.tosspayments.com https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/",
  "style-src 'self' 'unsafe-inline' https://fastly.jsdelivr.net",
  "font-src 'self' data: https://fastly.jsdelivr.net",
  "img-src 'self' data: blob: https:",
  /* blob: 은 네이티브 셸의 기록 내보내기가 요구한다. Android WebView 는 blob 다운로드를
     DownloadListener 없이 흘리므로 셸이 페이지 안에서 blob 을 fetch 해 네이티브로 넘기는데
     (mobile/scripts/patch-download.mjs), 'self' 는 blob 스킴을 덮지 않아 그 fetch 가 막혔다.
     blob URL 은 그 페이지가 스스로 만든 것만 열 수 있어 외부로 나가는 통로가 아니다.
     2026-08-03 실기기 2회차에서 이 한 토큰이 없어 .md 내보내기가 실패하는 것을 확인했다. */
  /* cloudflareinsights.com 은 Web Analytics 비콘의 수집 엔드포인트다. script-src 는 이미 비콘 스크립트를
     허용하고 있었지만 connect-src 가 막혀 있으면 POST 가 떨어져 집계가 0 이 된다 (2026-10-13). */
  "connect-src 'self' blob: https://*.tosspayments.com https://cloudflareinsights.com",
  "frame-src https://*.tosspayments.com",
  "upgrade-insecure-requests",
].join("; ");

function secureResponse(response) {
  const secured = new Response(response.body, response);
  secured.headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);
  secured.headers.set("Referrer-Policy", "no-referrer");
  secured.headers.set("X-Content-Type-Options", "nosniff");
  secured.headers.set("X-Frame-Options", "DENY");
  secured.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(self)");
  secured.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  if (secured.headers.get("Content-Type")?.includes("text/html")) {
    secured.headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
  }
  return secured;
}

/* Cloudflare Web Analytics 비콘. 대시보드의 자동 주입(RUM)은 Worker 가 서빙하는 HTML 에는
   들어가지 않는 것을 2026-10-13 운영 HTML 로 확인했다(onmyway·bloom 모두). 그래서 운영 환경에서만
   워커가 </head> 앞에 대시보드가 준 스니펫을 넣는다. 토큰은 HTML 에 실리는 공개값이다.
   프리뷰·로컬·테스트에는 넣지 않는다 — e2e 가 외부 스크립트 로드에 흔들리지 않게. */
const WEB_ANALYTICS_SNIPPET =
  "<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{\"token\": \"e9d439f999b44a99ba87fa2f488d3cd2\"}'></script>";

async function withWebAnalytics(response, env) {
  if (env?.APP_ENV !== "production") return response;
  if (!(response.headers.get("Content-Type") || "").toLowerCase().includes("text/html")) return response;
  const html = await response.text();
  if (!html.includes("</head>")) return new Response(html, response);
  const injected = new Response(html.replace("</head>", `${WEB_ANALYTICS_SNIPPET}</head>`), response);
  injected.headers.delete("Content-Length"); // 본문 길이가 바뀌었다. 런타임이 다시 계산한다.
  return injected;
}

const FUNNEL_STEPS = new Set([
  "step1_enter",
  "step2_enter",
  "step3_enter",
  "step4_enter",
  "plan_complete",
  "signup_gate_shown",
  "trial_start",
  "pricing_viewed",
  "pricing_plan_selected",
  "trial_started",
  "trial_completed",
  "trial_credit_exhausted",
  "pro_cta_clicked",
  "ai_credit_insufficient",
  "ai_credit_charged",
  "usage_details_opened",
]);

/* Capacitor 셸의 WebView 출처. androidScheme이 https라 앱 안의 페이지는 이 출처로 뜬다. */
const NATIVE_APP_ORIGIN = "https://localhost";

/* 비콘은 credentials를 포함한 요청이라 Allow-Credentials 없이는 사전 요청이 실패한다.
   Allow-Origin에 *를 쓸 수 없는 것도 같은 이유다. */
function nativeFunnelCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": NATIVE_APP_ORIGIN,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "86400",
  };
}

function funnelDateKey(now = Date.now()) {
  // 한국 시간 기준 일자 버킷
  return new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/* 무료 치어링(축하·위로)의 하루 각 1회 상한은 EnergyLedger DO가 잡는다
   (energy-ledger.mjs의 claimCheer / releaseCheer).

   전에는 여기서 KV 유저 레코드의 cheerLog를 read-modify-write하고 모듈 스코프 Map
   락(withAiCreditUserLock)으로 직렬화했다. 그 락은 아이솔레이트 안에서만 유효한데
   Workers는 colo마다 아이솔레이트가 따로 뜨므로 colo 간 상호배제가 없었다. KV에는
   CAS가 없어 그 구조로는 막을 방법이 없다 — 크레딧 차감을 DO로 옮긴 것과 같은 이유다.
   상한이 묶는 것이 provider 호출이라 새는 것은 화면 숫자가 아니라 실제 AI 비용이었다.

   기존 레코드의 user.cheerLog는 이제 아무도 읽지 않는다. 지우는 마이그레이션은 두지
   않는다 — 읽는 코드가 없으면 해가 없고, 유일한 사본을 지우는 일회성 스크립트는
   그 자체가 사고 경로다. */

/* provider별 체험 시작 수. 한 사람이 provider를 갈아 최대 4번 체험을 받을 수 있는데
   (userId가 provider:providerUserId의 HMAC이라 provider가 다르면 다른 계정이다),
   그 우회를 막지 않기로 했으므로 대신 규모를 볼 수 있어야 한다.

   왜 이메일로 병합해 막지 않는가: 정상 신규 유저를 체험에서 배제하는 오탐 비용이 누락
   비용보다 크고, cross-provider 동일인 판정을 위한 이메일 정규화·보관은 새로운 처리 목적이라
   처리방침 개정과 동의 항목이 붙는다.

   그래서 이것은 카운터뿐이다. userId·이메일·providerUserId를 어떤 형태로도 남기지 않는다 —
   남기면 그 자체가 cross-provider 추적이 되어 막지 않기로 한 이유와 모순된다.
   KST 일자별로 provider 이름과 횟수만 센다. 근사 지표라 원자적 갱신은 생략한다. */
export const TRIAL_START_COUNTER_PREFIX = "trial-starts:";
const TRIAL_START_COUNTER_TTL_SECONDS = 60 * 60 * 24 * 400;

export async function recordTrialStartByProvider({ provider, kv, now = Date.now() }) {
  if (!kv || typeof kv.get !== "function" || typeof kv.put !== "function") return null;
  // 알 수 없는 값이 키를 늘리지 않게 모양만 검사한다. 값 자체는 provider 이름이라 개인정보가 아니다.
  const name = String(provider || "").trim().toLowerCase();
  const bucket = /^[a-z0-9_-]{1,32}$/.test(name) ? name : "unknown";
  const key = `${TRIAL_START_COUNTER_PREFIX}${funnelDateKey(now)}`;
  let counts = {};
  try {
    counts = JSON.parse((await kv.get(key)) || "{}") || {};
  } catch {
    counts = {};
  }
  counts[bucket] = Number(counts[bucket] || 0) + 1;
  await kv.put(key, JSON.stringify(counts), { expirationTtl: TRIAL_START_COUNTER_TTL_SECONDS });
  return { key, counts };
}

export async function recordFunnelEvent({ step, kv, now = Date.now() }) {
  const name = String(step || "").replace(/^funnel:/, "");
  if (!FUNNEL_STEPS.has(name)) return null;
  const key = `funnel:${funnelDateKey(now)}`;
  let counts = {};
  try {
    counts = JSON.parse((await kv.get(key)) || "{}") || {};
  } catch (error) {
    counts = {};
  }
  counts[name] = Number(counts[name] || 0) + 1;
  // 근사 지표라 동시 요청 간 원자적 갱신은 생략
  await kv.put(key, JSON.stringify(counts), { expirationTtl: 60 * 60 * 24 * 90 });
  return { key, counts };
}

const AI_GENERATION_ROUTES = Object.freeze({
  // 계획은 유저가 수동 빌더로 직접 만든다. AI는 이미 있는 계획을 다듬고 대화하는 데만 쓴다.
  "/api/ai/companion-chat": { action: "companion_chat", kind: "companion", maxBytes: 16_384 },
  "/api/ai/plan-revision": { action: "revise_plan", kind: "revision", maxBytes: 20_000 },
  "/api/ai/recovery-plan": { action: "recovery_plan", kind: "revision", maxBytes: 20_000 },
  "/api/ai/reschedule-plan": { action: "reschedule_plan", kind: "revision", maxBytes: 20_000 },
  /* 다이어리 북은 한 달치 요약을 싣고 오므로 대화보다 크다. 조판·PDF는 클라이언트가 하고
     여기서는 머리말·편지 텍스트만 만든다(스펙 4장).
     proOnly: 유효 플랜이 정확히 "pro"가 아니면 들어오지 못한다 — 체험도 막힌다. */
  "/api/ai/diary-book": { action: "diary_book", kind: "diary_book", maxBytes: 12_000, proOnly: true },
});

// 게스트 온보딩 라우트는 사라졌지만 /api/health의 services.ai가 이 판정을 쓰고,
// 스테이징 배포 워크플로가 그 값으로 게이트한다. 그래서 판정 자체는 남기되,
// 실제로 쓰이는 의존성만 본다 — 없어진 기능의 바인딩을 요구하면 게이트가
// 아무것도 지키지 않으면서 배포 조건만 하나 더 거는 셈이 된다.
export function getGuestAiReadiness(env = {}) {
  const missingDependencies = [];
  const invalidDependencies = [];
  const requireBinding = (name, value, isValid) => {
    if (value === undefined || value === null || value === "") {
      missingDependencies.push(name);
    } else if (!isValid(value)) {
      invalidDependencies.push(name);
    }
  };

  requireBinding("OPENAI_API_KEY", env.OPENAI_API_KEY, (value) => String(value).trim().length > 0);
  requireBinding("SESSION_SECRET", env.SESSION_SECRET, (value) => String(value).length >= 32);
  requireBinding("USERS_KV", env.USERS_KV, (value) => (
    typeof value?.get === "function" && typeof value?.put === "function"
  ));
  requireBinding("AI_RATE_LIMITER", env.AI_RATE_LIMITER, (value) => typeof value?.limit === "function");
  requireBinding("ENERGY_LEDGER", env.ENERGY_LEDGER, (value) => (
    typeof value?.idFromName === "function" && typeof value?.get === "function"
  ));
  return {
    ready: missingDependencies.length === 0 && invalidDependencies.length === 0,
    missingDependencies,
    invalidDependencies,
  };
}

function aiErrorBody(error, usage = null) {
  const body = {
    ok: false,
    error: error?.message || "AI 요청을 처리하지 못했어요.",
    code: error?.code || "AI_REQUEST_FAILED",
    retryable: Boolean(error?.retryable),
  };
  if (error?.details && !error?.diagnostics) body.details = error.details;
  if (usage) body.usage = usage;
  return body;
}

/* 원장을 읽을 수 없을 때 숫자를 만들어 내지 않는다.

   폐지한 KV 경로(ai-credits-service의 user.aiCredits)를 대신 읽으면 안 되는 이유:
   원장이 권위가 된 뒤로 그 레코드에 쓰는 코드가 없어서 인수 시점 값에 얼어붙어 있고,
   그 뒤 가입자는 아예 비어 있다. 버킷 기준도 다르다 — KV는 체험을 `trial:${startedAt}`로
   스코프하는데 원장은 KST monthKey를 쓴다. 그래서 읽으면 "그럴듯하지만 틀린" 잔량이
   나온다. 틀린 숫자는 없는 숫자보다 나쁘다: 유저가 그것을 믿고 오늘 할 일을 정한다.

   플랜·체험·차단 여부는 남긴다. 이 셋은 원장이 아니라 회원 레코드와 배포 설정에서
   오므로 여전히 정확하고, 비우면 잠금 화면이 판정을 못 해 만료 계정에 열린 화면을
   보여 주게 된다. 가리는 것은 잔량뿐이다. */
function unavailableUsage({ plan, trial, paywallEnabled } = {}) {
  return {
    available: false,
    degraded: true,
    reason: "ENERGY_LEDGER_UNAVAILABLE",
    plan,
    trial,
    paywallEnabled,
  };
}

/* 같은 requestId 재요청의 응답 계약. 폐지한 KV 경로(existingRequestError)와 코드·문구를
   맞춘다 — 클라이언트가 이미 이 코드들로 분기하고 있다. */
const DUPLICATE_REQUEST_CODES = Object.freeze({
  reserved: "AI_REQUEST_IN_PROGRESS",
  committed: "AI_REQUEST_ALREADY_COMMITTED",
  released: "AI_REQUEST_PREVIOUSLY_RELEASED",
});
const DUPLICATE_REQUEST_MESSAGES = Object.freeze({
  reserved: "같은 requestId의 AI 요청을 처리하고 있어요.",
  committed: "같은 requestId의 AI 요청은 이미 완료됐어요.",
  released: "같은 requestId의 이전 AI 요청은 실패 처리됐어요. 새 requestId로 다시 시도해 주세요.",
});

function readLedgerUsage(ledger, userId, context) {
  if (!ledger) return Promise.resolve(unavailableUsage(context));
  return ledger.usage(userId, context).catch(() => unavailableUsage(context));
}

function providerMetadata(result, model) {
  return {
    providerUsage: result?.usage || {},
    providerRequestId: result?.requestId || "",
    model,
  };
}

function publicAiResult(result) {
  if (!result || typeof result !== "object") return { data: result };
  const payload = { ...result };
  delete payload.usage;
  delete payload.requestId;
  delete payload.diagnostics;
  return payload;
}

async function readBoundedJson(request, maxBytes) {
  const reader = request.body?.getReader();
  if (!reader) {
    const error = new Error("요청 형식이 올바르지 않아요.");
    error.status = 400;
    error.code = "INVALID_JSON";
    throw error;
  }
  const decoder = new TextDecoder();
  let byteLength = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      byteLength += value.byteLength;
      if (byteLength > maxBytes) {
        await reader.cancel().catch(() => {});
        const error = new Error("요청 내용이 너무 커요.");
        error.status = 413;
        error.code = "AI_REQUEST_TOO_LARGE";
        throw error;
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } catch {
    if (byteLength > maxBytes) {
      const error = new Error("요청 내용이 너무 커요.");
      error.status = 413;
      error.code = "AI_REQUEST_TOO_LARGE";
      throw error;
    }
    const error = new Error("요청 형식이 올바르지 않아요.");
    error.status = 400;
    error.code = "INVALID_JSON";
    throw error;
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(text);
  } catch {
    const error = new Error("요청 형식이 올바르지 않아요.");
    error.status = 400;
    error.code = "INVALID_JSON";
    throw error;
  }
}

async function handleAiGenerationRequest({ request, env, accountContext, route }) {
  if (request.method !== "POST") return json({ ok: false, error: "POST 요청만 사용할 수 있어요.", code: "METHOD_NOT_ALLOWED" }, 405);

  const user = await currentSessionUser(accountContext);
  if (!user) return json({ ok: false, error: "로그인 후 AI 기능을 이용할 수 있어요.", code: "AUTH_REQUIRED" }, 401);

  if (env.AI_RATE_LIMITER) {
    const actor = `${user.id}:${request.headers.get("cf-connecting-ip") || "unknown"}`;
    const { success } = await env.AI_RATE_LIMITER.limit({ key: `ai:${route.action}:${actor}` });
    if (!success) return json({ ok: false, error: "AI 요청이 잠시 많아요. 1분 뒤 다시 시도해 주세요.", code: "AI_RATE_LIMITED" }, 429);
  }

  const requestId = String(request.headers.get("x-request-id") || "").trim();
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > route.maxBytes) {
    return json({ ok: false, error: "요청 내용이 너무 커요.", code: "AI_REQUEST_TOO_LARGE" }, 413);
  }

  let input;
  try {
    input = await readBoundedJson(request, route.maxBytes);
  } catch (error) {
    return json(aiErrorBody(error), error.status || 400);
  }

  const cheerEventType = route.kind === "companion" ? normalizeCheerEventType(input?.eventType) : "chat";
  const isFreeCheer = cheerEventType !== "chat";

  /* 원장이 차감의 유일한 권위다. 바인딩이 없으면 요청을 받지 않는다.

     전에는 KV read-modify-write로 물러났다. 그 경로의 락(withAiCreditUserLock)은 모듈
     스코프 Map이라 한 아이솔레이트 안에서만 유효하고, Workers는 colo마다 아이솔레이트가
     따로 뜬다. 즉 폴백이 발동하는 순간 DO를 쓴 이유(유저당 단일 실행)가 사라지고
     동시 요청이 이중 차감될 수 있다. 청구 원장에서 조용한 성능 저하는 실패보다 나쁘다.

     바인딩 누락은 배포 시점에 걸러진다(binding-health.mjs + verify-deployed-bindings.mjs).
     여기 503은 그 그물을 빠져나온 경우의 마지막 방어선이다.

     AI를 부르는 모든 경로는 원장을 통과한다 — 무료 치어링도 예외가 아니다.
     전에는 "치어링은 재화를 안 쓰니 원장이 없어도 된다"고 열어 뒀는데, 그러면 원장 장애
     시에 유료 대화는 503으로 막히고 상한 없는 무료 AI만 열려 있는 최악의 조합이 된다.
     치어링이 쓰지 않는 것은 크레딧이지 provider 호출이 아니다. */
  const ledger = createEnergyLedgerClient(env);
  if (!ledger) {
    console.error("Energy ledger binding missing", {
      correlationId: crypto.randomUUID(),
      errorCategory: "ENERGY_LEDGER_UNAVAILABLE",
      action: route.action,
    });
    /* 문구는 올리 목소리다(캐릭터 바이블 7장). 짧고 솔직하게 무엇이 막혔는지 말하고,
       할 수 있는 일을 주고, 위로가 아니라 사실로 끝낸다 — 에너지가 빠지지 않았다는
       사실이 이 순간 유저에게 가장 중요한 정보다. */
    return json({
      ok: false,
      error: "지금은 올리를 부를 수 없어요. 조금 뒤에 다시 시도해 주세요 — 에너지는 하나도 쓰지 않았어요.",
      code: "ENERGY_LEDGER_UNAVAILABLE",
    }, 503);
  }

  const userPlan = resolveUserPlan(user);
  const userTrial = describeTrial(user);
  const paywallEnabled = isHardPaywallEnabled(env);

  /* 하드 페이월. 체험이 끝나고 결제하지 않은 계정은 AI 라우트에 들어오지 못한다.
     예약보다 먼저 거르는 이유는 다이어리 북과 같다 — 어차피 거절할 요청이 원장을 건드리거나
     provider 비용을 만들 이유가 없다.

     플래그가 꺼져 있으면 이 게이트는 통째로 없는 것과 같고, 만료 계정은 폐지 전 Free와 같은
     한도로 계속 쓴다. 실결제가 검증되기 전에 잠기는 사람이 없어야 하기 때문이다.

     기록 열람·내보내기와 탈퇴·결제는 애초에 AI 라우트가 아니라 여기 오지 않는다. */
  /* trial_pending도 여기서 막는다. 오늘 이 값을 갖는 계정은 어제까지 expired였으므로
     막는 것이 동작 유지다. 체험 앵커가 첫 AI 사용으로 옮겨지면 이 게이트는 바뀐다 —
     그때 trial_pending은 "여기를 통과해 체험을 시작해야 하는 상태"가 되기 때문이다.
     지금 열어 두면 체험을 시작할 경로도 없이 크레딧 0으로 provider를 부르게 된다. */
  if (paywallEnabled && PAYWALL_BLOCKED_PLANS.includes(userPlan)) {
    return json({
      ok: false,
      error: "무료 체험이 끝났어요. 계속 이용하려면 Pro를 시작해 주세요.",
      code: "PLAN_EXPIRED",
      plan: userPlan,
    }, 402);
  }

  /* PRO 전용 라우트(다이어리 북). 유효 플랜이 정확히 "pro"가 아니면 여기서 끝난다 —
     체험도 만료도 통과하지 못한다.

     이 게이트는 HARD_PAYWALL_ENABLED와 무관하다. 플래그가 막는 것은 "만료 계정의 잠금"이고,
     그것을 실결제 검증 전에 켜면 나갈 길 없는 유저가 생기기 때문에 꺼 둔다. 북이 PRO 전용인
     것은 잠금이 아니라 기능 경계다 — 이틀치 기록으로 만든 한 권은 품질이 안 나와서 차별점이어야
     할 북의 인상을 미리 깎고, 북은 앱에서 가장 비싼 단일 동작이다. 두 사정 모두 플래그와
     관계가 없으므로 플래그를 보지 않는다.

     판정을 features나 getPlanConfig로 하지 않는 이유: getPlanConfig("trial")은
     PLAN_CONFIG.pro를 돌려주므로 체험 계정이 전부 통과한다.

     예약보다 먼저 거르므로 provider 호출 0회, 원장 무변경이다. */
  if (route.proOnly && !allowsProOnlyFeature(userPlan)) {
    return json({
      ok: false,
      error: `다이어리 북은 Pro 전용이에요. ${PRO_ONLY_LOCK_REASON}`,
      code: "PRO_ONLY_ACTION",
      plan: userPlan,
    }, 403);
  }

  /* 위기 신호는 예약보다 먼저 걸러 낸다. 잡았다가 되돌리는 방식이면 되돌리기가 실패했을 때
     힘든 말을 꺼낸 대가로 에너지가 사라진다. 아예 재화 경로에 들어가지 않는 편이 확실하다.
     AI도 부르지 않으므로 이 답에는 모델이 무슨 말을 할지 모르는 구간이 없다. */
  if (route.kind === "companion" && !isFreeCheer && detectCrisisSignal(input?.message)) {
    const usage = await readLedgerUsage(ledger, user.id, { plan: userPlan, trial: userTrial, paywallEnabled });
    return json({
      ok: true,
      ...publicAiResult(createCrisisReply()),
      requestId,
      chargedCredits: 0,
      ...(usage ? { usage } : {}),
    });
  }

  let reservation = null;
  let providerCalled = false;
  let cheerClaimed = false;
  const model = env.OPENAI_MODEL || "gpt-5.4-mini";
  const aiCorrelationId = crypto.randomUUID();
  let aiStartedAt = 0;
  try {
    if (isFreeCheer) {
      /* 자동 치어링(축하·위로)은 유료 재화를 쓰지 않는 대신 하루 각 1회라는 별도
         상한을 탄다. AI를 부르기 전에 자리를 잡아야 상한 초과 요청이 provider
         비용을 만들지 않는다. 자리잡기 자체가 원장 오류로 실패하는 경우까지 try 안에
         두어, 크레딧 예약이 실패했을 때와 같은 모양(aiErrorBody)으로 응답한다. */
      const claim = await ledger.cheerClaim(user.id, { plan: userPlan, eventType: cheerEventType, paywallEnabled });
      cheerClaimed = claim.claimed === true;
      if (!cheerClaimed) {
        return json({ ok: false, error: "오늘의 무료 응원은 이미 전해드렸어요. 내일 또 만나요!", code: "CHEER_LIMIT_REACHED" }, 429);
      }
    } else {
      reservation = await ledger.reserve(user.id, { plan: userPlan, action: route.action, requestId, trial: userTrial, paywallEnabled });

      /* 같은 requestId가 다시 오면 원장은 차감하지 않고 shouldExecute=false로 돌려준다.
         그 신호를 무시하고 진행하면 재화는 안 빠지지만 provider는 두 번 불린다 — 유저에게는
         공짜, 우리에게는 실제 비용이다. 폐지한 KV 경로는 이 자리에서 409를 던져 그 일이
         없었는데, 원장 경로에는 그 문이 없었다. 응답 계약은 그대로 유지한다. */
      if (reservation?.shouldExecute === false) {
        return json({
          ok: false,
          error: DUPLICATE_REQUEST_MESSAGES[reservation.status] || "같은 requestId의 AI 요청이 이미 있어요.",
          code: DUPLICATE_REQUEST_CODES[reservation.status] || "AI_REQUEST_ALREADY_COMMITTED",
          details: { requestId, action: route.action, status: reservation.status },
          usage: reservation.usage,
        }, 409);
      }
    }

    let result;
    aiStartedAt = Date.now();
    if (route.kind === "companion") {
      result = await createCompanionReply(input, {
        apiKey: env.OPENAI_API_KEY,
        model,
        allowPersonalization: !isFreeCheer && PERSONALIZED_COMPANION_PLANS.includes(reservation.usage.plan),
      });
    } else if (route.kind === "diary_book") {
      result = await createDiaryBookText(input, { apiKey: env.OPENAI_API_KEY, model });
    } else {
      result = await createAiPlanRevision(input, { apiKey: env.OPENAI_API_KEY, model });
    }
    providerCalled = true;
    if (route.kind === "revision") {
      console.info(`AI ${route.action} completed`, safeAiSuccessDiagnostics(result, {
        correlationId: aiCorrelationId,
        environment: env.APP_ENV || "unknown",
        model,
        operation: route.action,
        latencyMs: Date.now() - aiStartedAt,
      }));
    }

    if (isFreeCheer) {
      // 자리는 이미 잡아 뒀다. 답이 나왔으니 그대로 소진 상태로 둔다.
      return json({ ok: true, ...publicAiResult(result), requestId, eventType: cheerEventType, chargedCredits: 0 });
    }

    const committed = await ledger.commit(user.id, {
      plan: userPlan,
      requestId,
      meta: { model },
      trial: userTrial,
      paywallEnabled,
    });
    return json({
      ok: true,
      ...publicAiResult(result),
      requestId,
      chargedCredits: committed.chargedCredits,
      usage: committed.usage,
    });
  } catch (error) {
    console.error(`AI ${route.action} request failed`, safeAiDiagnostics(error, {
      correlationId: aiCorrelationId,
      environment: env.APP_ENV || "unknown",
      model,
      operation: route.action,
      latencyMs: aiStartedAt ? Date.now() - aiStartedAt : 0,
      maxOutputTokens: route.kind === "revision" ? PLAN_REVISION_MAX_OUTPUT_TOKENS : 0,
    }));
    if (cheerClaimed) {
      // AI가 답을 만들지 못했으면 잡아 둔 오늘의 응원을 돌려준다 (다시 시도할 수 있어야 한다).
      try {
        await ledger.cheerRelease(user.id, { plan: userPlan, eventType: cheerEventType, paywallEnabled });
      } catch (releaseError) {
        console.error("Daily cheer release failed", {
          correlationId: aiCorrelationId,
          errorCategory: releaseError?.code || "CHEER_RELEASE_FAILED",
        });
      }
    }
    if (reservation?.shouldExecute) {
      try {
        await ledger.release(user.id, {
          plan: userPlan,
          requestId,
          errorCode: error?.code || "AI_REQUEST_FAILED",
          paywallEnabled,
          trial: userTrial,
        });
      } catch (releaseError) {
        console.error("AI credit reservation release failed", {
          correlationId: aiCorrelationId,
          errorCategory: releaseError?.code || "AI_CREDIT_RELEASE_FAILED",
        });
      }
    }
    const usage = await readLedgerUsage(ledger, user.id, { plan: userPlan, trial: userTrial, paywallEnabled });
    return json(aiErrorBody(error, usage), error?.status || 500);
  }
}

const NON_HTML_ASSET_PATH = /\.(?:mjs|js|css)$/i;

async function fetchStaticAsset(request, env) {
  const response = await env.ASSETS.fetch(request);
  const url = new URL(request.url);
  const contentType = response.headers.get("content-type") || "";
  if (NON_HTML_ASSET_PATH.test(url.pathname) && response.ok && contentType.toLowerCase().includes("text/html")) {
    return new Response("Static asset not found.", {
      status: 404,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return response;
}

async function handleFetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      const origin = request.headers.get("origin");
      const isAppleCallback = url.pathname === "/api/auth/callback/apple" && request.method === "POST";
      const trustedApplePost = isAppleCallback && origin === "https://appleid.apple.com";
      /* 앱 안의 퍼널 비콘만 예외로 연다. 로그인·결제는 CapacitorHttp가 네이티브 HTTP로
         보내 Origin이 붙지 않지만, sendBeacon은 가로채지 못해 WebView 출처가 그대로
         붙고 이 검사에 걸린다. 퍼널은 익명 집계라 CSRF로 뺏길 것이 없으므로 이 경로만
         허용한다 — 인증 라우트를 지키는 검사는 그대로 둔다. */
      const nativeFunnel = origin === NATIVE_APP_ORIGIN && url.pathname === "/api/funnel";
      if (origin && origin !== url.origin && !trustedApplePost && !nativeFunnel) {
        return json({ error: "허용되지 않은 요청 출처입니다." }, 403);
      }
      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: { Allow: "GET, POST, PUT, OPTIONS", ...(nativeFunnel ? nativeFunnelCorsHeaders() : {}) },
        });
      }
    }

    const cookies = parseCookies(request.headers.get("cookie"));
    const accountContext = {
      method: request.method,
      url,
      secure: url.protocol === "https:",
      getCookie: (name) => cookies[name],
      readJson: () => request.json().catch(() => ({})),
      readForm: async () => Object.fromEntries((await request.formData()).entries()),
      env,
      store: createKvStore(env.USERS_KV),
      // 전용 binding이 구성되면 물리적으로 분리하고, 그 전에는 USERS_KV의 legal: namespace로 논리 분리한다.
      legalStore: createLegalRetentionStore(env.LEGAL_RETENTION_KV || env.USERS_KV),
    };

    if (url.pathname === "/api/health" && request.method === "GET") {
      const billing = billingStatus(env);
      const guestAi = getGuestAiReadiness(env);
      return json({
        ok: Boolean(env.USERS_KV),
        environment: String(env.APP_ENV || "unknown"),
        services: {
          accountStorage: Boolean(env.USERS_KV),
          ai: guestAi.ready,
          payments: billing.enabled,
          /* 스토어 결제 검증이 설 수 있는가. 변수와 시크릿이 둘 다 있어도 시크릿 안의
             JSON이 깨져 있으면 false가 된다 — 실제로 그래서 결제가 조용히 503으로
             막혔고, 기기에서 결제를 끝내 보기 전까지 아무도 몰랐다. 여기서 물어볼 수
             있으면 배포 직후에 안다. 참/거짓만 낸다. */
          storeBilling: googlePlayConfig(env).configured,
        },
        /* 배포 검증이 읽는 자리. 있고 없고만 낸다 — 값·ID·시크릿은 싣지 않는다.
           세 배포 경로(preview 워크플로 / staging-config.mjs / deploy-production.cjs)가
           설정 파일이 아니라 이 응답을 보고 판정한다. 주입 경로가 셋인데 검증도 셋이면
           각자 표류하기 때문이다. */
        bindings: describeBindings(env),
        // 결제 의도. BILLING_DB 요구가 이 값에 걸려 있다(binding-health.mjs).
        paymentsEnabled: paymentsIntended(env),
      }, env.USERS_KV ? 200 : 503);
    }

    if (url.pathname === "/admin.html" || url.pathname === "/admin") {
      if (!env.USERS_KV) return json({ error: "USERS_KV 바인딩이 필요합니다." }, 503);
      try {
        const user = await currentSessionUser(accountContext);
        if (user?.role !== "admin") {
          const location = user ? "/app.html?admin=denied" : "/app.html?auth=login&redirect=admin";
          return Response.redirect(new URL(location, url.origin), 302);
        }
        if (url.pathname === "/admin") return Response.redirect(new URL("/admin.html", url.origin), 302);
      } catch (error) {
        console.error("Admin access check failed", error);
        return json({ error: "관리자 접근을 확인하지 못했습니다." }, 500);
      }
    }

    if (url.pathname.startsWith("/api/auth/") || url.pathname.startsWith("/api/account/") || url.pathname.startsWith("/api/billing/") || url.pathname.startsWith("/api/admin/")) {
      if (!env.USERS_KV && url.pathname !== "/api/auth/providers") return json({ error: "회원 저장소 설정이 필요합니다." }, 503);
      try {
        if (url.pathname === "/api/admin/login" && request.method === "POST" && env.AI_RATE_LIMITER) {
          const actor = request.headers.get("cf-connecting-ip") || "anonymous";
          const { success } = await env.AI_RATE_LIMITER.limit({ key: `admin-login:${actor}` });
          if (!success) return json({ error: "로그인 시도가 잠시 많습니다. 1분 후 다시 시도해 주세요." }, 429);
        }
        const result = await handleAccountApi(accountContext);
        if (result) return accountResultToResponse(result);
        return json({ error: "요청을 처리할 수 없어요." }, 404);
      } catch (error) {
        console.error("Account API failed", error);
        return json({ error: "요청 처리 중 문제가 생겼어요." }, 500);
      }
    }

    if (url.pathname === "/api/ai/usage") {
      if (request.method !== "GET") return json({ ok: false, error: "GET 요청만 사용할 수 있어요.", code: "METHOD_NOT_ALLOWED" }, 405);
      if (!env.USERS_KV) return json({ ok: false, error: "회원 저장소 설정이 필요합니다.", code: "ACCOUNT_STORAGE_UNAVAILABLE" }, 503);
      const user = await currentSessionUser(accountContext);
      if (!user) return json({ ok: false, error: "로그인 후 사용량을 확인할 수 있어요.", code: "AUTH_REQUIRED" }, 401);
      try {
        // 조회 전용. 클라이언트가 만질 수 있는 에너지 표면은 이것뿐이다.
        // 원장이 없으면 폐지된 KV 레코드를 읽지 않고 degraded 상태를 그대로 내보낸다
        // (unavailableUsage 주석 참고). 화면은 잔량을 감추고 플랜 판정만 쓴다.
        return json(await readLedgerUsage(createEnergyLedgerClient(env), user.id, {
          plan: resolveUserPlan(user),
          trial: describeTrial(user),
          paywallEnabled: isHardPaywallEnabled(env),
        }));
      } catch (error) {
        return json(aiErrorBody(error), error?.status || 500);
      }
    }

    if (url.pathname === "/api/ai/trial/start") {
      if (request.method !== "POST") return json({ ok: false, error: "POST 요청만 사용할 수 있어요.", code: "METHOD_NOT_ALLOWED" }, 405);
      if (!env.USERS_KV) return json({ ok: false, error: "회원 저장소 설정이 필요합니다.", code: "ACCOUNT_STORAGE_UNAVAILABLE" }, 503);
      const user = await currentSessionUser(accountContext);
      if (!user) return json({ ok: false, error: "로그인 후 무료 체험을 시작할 수 있어요.", code: "AUTH_REQUIRED" }, 401);
      try {
        const result = await startAiTrial({ store: accountContext.store, userId: user.id });
        const refreshedUser = await accountContext.store.getUser(user.id);
        /* 실제로 체험이 새로 시작된 건만 센다 — 멱등 재호출까지 세면 provider별 수가 부풀어
           우회 규모를 과대평가한다. 계측이 실패해도 체험은 이미 시작됐으므로 삼킨다. */
        if (result?.started && env.USERS_KV) {
          await recordTrialStartByProvider({ provider: user.provider, kv: env.USERS_KV })
            .catch((error) => console.error("Trial start counter failed", { errorCategory: error?.code || "TRIAL_COUNTER_FAILED" }));
        }
        /* 체험 크레딧 지급. 회차 키(trialStartedAt)를 원장에 남기는 전용 연산을 쓴다 —
           같은 회차로 몇 번을 불러도 재지급되지 않고, 지급이 실패했으면 같은 회차로 다시
           불러 안전하게 복구된다. blunt한 reset은 부를 때마다 다시 지급하므로 여기 쓰면
           안 된다(그래서 /api/ai/trial/start 반복 호출로 크레딧을 무한히 채울 수 있었다).

           지급 자체가 필요한 이유: 가입 직후 만료 플랜으로 당월 지급이 이미 찍혀
           lastGrantMonthKey가 세팅돼 있으면 lazy grant가 다시 돌지 않는다.

           started 가드는 원장 쪽 멱등성과 별개로 남긴다. 이중 방어다 — 한쪽이 무너져도
           다른 쪽이 재지급을 막는다. 실패 시 재시도는 원장 멱등성이 안전하게 만든다. */
        const trialLedger = createEnergyLedgerClient(env);
        const trialGrantKey = String(refreshedUser?.trialStartedAt || "");
        if (trialLedger && refreshedUser && result?.started && trialGrantKey) {
          await trialLedger
            .trialGrant(user.id, {
              plan: resolveUserPlan(refreshedUser),
              trialKey: trialGrantKey,
              trial: describeTrial(refreshedUser),
              paywallEnabled: isHardPaywallEnabled(env),
            })
            .catch((error) => console.error("Trial ledger grant failed", { errorCategory: error?.code || "TRIAL_GRANT_FAILED" }));
        }
        return json({ ...result, user: refreshedUser ? {
          id: refreshedUser.id,
          name: refreshedUser.name,
          email: refreshedUser.email || "",
          provider: refreshedUser.provider,
          role: refreshedUser.role || "user",
          status: refreshedUser.status || "active",
          plan: refreshedUser.plan || "expired",
          trialStartedAt: refreshedUser.trialStartedAt || null,
          trialExpiresAt: refreshedUser.trialExpiresAt || null,
          trialUsedAt: refreshedUser.trialUsedAt || null,
          trialEndedAt: refreshedUser.trialEndedAt || null,
          goalPlanGeneratedAt: refreshedUser.goalPlanGeneratedAt || null,
        } : null });
      } catch (error) {
        const usage = await readLedgerUsage(createEnergyLedgerClient(env), user.id, {
          plan: resolveUserPlan(user),
          trial: describeTrial(user),
          paywallEnabled: isHardPaywallEnabled(env),
        });
        return json(aiErrorBody(error, usage), error?.status || 500);
      }
    }

    const aiGenerationRoute = AI_GENERATION_ROUTES[url.pathname];
    if (aiGenerationRoute) {
      if (!env.USERS_KV) return json({ ok: false, error: "회원 저장소 설정이 필요합니다.", code: "ACCOUNT_STORAGE_UNAVAILABLE" }, 503);
      return handleAiGenerationRequest({ request, env, accountContext, route: aiGenerationRoute });
    }

    if (url.pathname === "/api/funnel") {
      if (request.method !== "POST") return json({ error: "POST 요청만 사용할 수 있어요." }, 405);
      try {
        const body = await request.json().catch(() => ({}));
        if (env.USERS_KV) await recordFunnelEvent({ step: body.step, kv: env.USERS_KV });
      } catch (error) {
        console.error("Funnel event failed", error);
      }
      return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "요청한 API 경로를 찾을 수 없어요." }, 404);
    }

    const staticEntries = new Map([
      ["/", "/index.html"],
      ["/app", "/app.html"],
      ["/privacy", "/privacy.html"],
      ["/terms", "/terms.html"],
      ["/support", "/support.html"],
      ["/delete-account", "/delete-account.html"],
    ]);
    if ((request.method === "GET" || request.method === "HEAD") && staticEntries.has(url.pathname)) {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = staticEntries.get(url.pathname);
      return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    }

    return fetchStaticAsset(request, env);
}

export { EnergyLedgerObject };

export default {
  async fetch(request, env) {
    return withWebAnalytics(secureResponse(await handleFetch(request, env)), env);
  },
  async scheduled(_controller, env, ctx) {
    if (!env.USERS_KV) return;
    const userStore = createKvStore(env.USERS_KV);
    ctx.waitUntil(
      Promise.all([
        renewDueSubscriptions({ env, store: userStore }).then((result) => console.log("Subscription renewal completed", result)),
        purgeDueAccountDeletions({ store: userStore }).then((result) => console.log("Account deletion purge completed", result)),
      ]),
    );
  },
};
