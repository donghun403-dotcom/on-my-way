import { describeBindings, paymentsIntended } from "./binding-health.mjs";
import { createCompanionReply, createCrisisReply, detectCrisisSignal, normalizeCheerEventType } from "./ai-companion-chat.mjs";
import { createDiaryBookText } from "./ai-diary-book.mjs";
import { createAiPlanRevision } from "./ai-plan-revision.mjs";
import { PRO_AI_MESSAGE, allowsProOnlyFeature, isHardPaywallEnabled } from "./plan-policy.mjs";
import {
  safeAiDiagnostics,
  safeAiSuccessDiagnostics,
} from "./ai-output-contract.mjs";
import { PLAN_REVISION_MAX_OUTPUT_TOKENS } from "./ai-plan-output-policy.mjs";
// 이용 기록은 유저별 Durable Object가 권위다. KV read-modify-write로는 서로 다른
// 아이솔레이트의 동시 요청을 직렬화할 수 없어 이중 처리을 막지 못한다.
import { googlePlayConfig } from "./entitlement-service.mjs";
import { EnergyLedgerObject } from "./energy-ledger-object.mjs";
import { createEnergyLedgerClient, describeTrial } from "./energy-ledger-client.mjs";
import {
  handleAccountApi,
  handlePortOneWebhook,
  parseCookies,
  createKvStore,
  createLegalRetentionStore,
  currentSessionUser,
  resolveAccountPlan,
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

// 카드사 심사 화면에서만 테스트 결제창을 허용한다. 회원 화면과 분석 스크립트를 공유하지 않는다.
const REVIEW_POLICY = [
  "default-src 'none'", "base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'",
  "script-src 'self' https://cdn.portone.io/v2/browser-sdk.js",
  "style-src 'unsafe-inline'", "img-src 'self' data:",
  "connect-src https://checkout-service.prod.iamport.co https://tx-gateway-service.prod.iamport.co https://payment-bridge.prod.iamport.co https://coretelemetry.prod.iamport.co https://service.iamport.kr",
  "frame-src https://checkout-service.prod.iamport.co https://payment-bridge.prod.iamport.co https://service.iamport.kr https://*.inicis.com",
  "form-action 'self' https://*.inicis.com https://checkout-service.prod.iamport.co",
].join("; ");

// 활성화된 웹 구독 화면에만 심사 페이지와 동일한 결제 호스트를 추가한다.
const PORTONE_POLICY = CONTENT_SECURITY_POLICY.split("; ").map(directive => {
  const name = directive.split(" ")[0];
  if (!["script-src", "connect-src", "frame-src", "form-action"].includes(name)) return directive;
  const extra = REVIEW_POLICY.split("; ").find(item => item.startsWith(name + " "));
  return [...new Set([...directive.split(" "), ...extra.split(" ")])].join(" ");
}).join("; ");

function secureResponse(response, policy = CONTENT_SECURITY_POLICY) {
  const secured = new Response(response.body, response);
  secured.headers.set("Content-Security-Policy", policy);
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
  "pro_cta_clicked",
  "ai_feature_limited",
  "ai_feature_completed",
  "usage_details_opened",
  /* SNS 유입과 첫 기록. 익명 횟수만 남긴다. 전체 방문 수는 Web Analytics가 이미 세므로 visit_other는 두지 않는다.
     ponytail: 방문마다 KV 쓰기 1회. 광고로 SNS 방문이 하루 수백 건이 되면 Analytics Engine으로 옮긴다. */
  ...["instagram", "facebook", "threads", "youtube"].flatMap((source) => [`visit_${source}`, `first_diary_${source}`]),
  "first_diary_other",
  "photo_start",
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
   CAS가 없어 그 구조로는 막을 방법이 없다 — 이용 횟수 기록을 DO로 옮긴 것과 같은 이유다.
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

export async function recordFunnelEvent({ step, photoStart, kv, now = Date.now() }) {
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
  if (photoStart === true) {
    const photoStep = name.startsWith("first_diary_") ? "photo_first_diary"
      : name === "pricing_viewed" || name === "pro_cta_clicked" ? "photo_" + name : null;
    if (photoStep) counts[photoStep] = Number(counts[photoStep] || 0) + 1;
  }
  // 근사 지표라 동시 요청 간 원자적 갱신은 생략
  await kv.put(key, JSON.stringify(counts), { expirationTtl: 60 * 60 * 24 * 90 });
  return { key, counts };
}

const AI_GENERATION_ROUTES = Object.freeze({
  // 목표의 첫 주 추천과 기존 계획 수정은 같은 Pro 권한·기능별 한도을 사용한다.
  "/api/ai/companion-chat": { action: "companion_chat", kind: "companion", maxBytes: 16_384 },
  "/api/ai/plan-revision": { action: "revise_plan", kind: "revision", maxBytes: 20_000 },
  "/api/ai/recovery-plan": { action: "recovery_plan", kind: "revision", maxBytes: 20_000 },
  "/api/ai/reschedule-plan": { action: "reschedule_plan", kind: "revision", maxBytes: 20_000 },
  /* 다이어리 북은 한 달치 요약을 싣고 오므로 대화보다 크다. 조판·PDF는 클라이언트가 하고
     여기서는 머리말·편지 텍스트만 만든다(스펙 4장).
     proOnly: 유효 플랜이 정확히 "pro"가 아니면 들어오지 못한다 — 체험도 막힌다. */
  "/api/ai/diary-book": { action: "diary_book", kind: "diary_book", maxBytes: 12_000 },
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

// 사용량 조회 장애 시 회원의 유효 플랜만 유지하고 AI 요청은 차단한다.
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

async function readBoundedText(request, maxBytes) {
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
  return text;
}

async function readBoundedJson(request, maxBytes) {
  const text = await readBoundedText(request, maxBytes);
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

  let userPlan;
  try {
    userPlan = await resolveAccountPlan(env, user);
  } catch {
    return json({ ok: false, error: "구독 상태를 확인할 수 없어요. 잠시 뒤에 다시 시도해 주세요.", code: "PLAN_UNAVAILABLE" }, 503);
  }
  if (!allowsProOnlyFeature(userPlan)) return json({ ok: false, error: PRO_AI_MESSAGE, code: "PRO_ONLY_ACTION", plan: userPlan }, 403);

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

  // 바인딩 장애 시 사용자별 직렬화가 보장되지 않으므로 모든 AI 요청을 중단한다.
  const ledger = createEnergyLedgerClient(env);
  if (!ledger) {
    console.error("Energy ledger binding missing", {
      correlationId: crypto.randomUUID(),
      errorCategory: "ENERGY_LEDGER_UNAVAILABLE",
      action: route.action,
    });
    return json({
      ok: false,
      error: "지금은 올리를 부를 수 없어요. 조금 뒤에 다시 시도해 주세요. 이번 요청은 이용 횟수에 포함되지 않아요.",
      code: "ENERGY_LEDGER_UNAVAILABLE",
    }, 503);
  }

  const userTrial = describeTrial(user);
  const paywallEnabled = isHardPaywallEnabled(env);

  // 위기 신호에는 모델을 호출하지 않고 고정 응답을 제공한다.
  if (route.kind === "companion" && !isFreeCheer && detectCrisisSignal(input?.message)) {
    const usage = await readLedgerUsage(ledger, user.id, { plan: userPlan, trial: userTrial, paywallEnabled });
    return json({
      ok: true,
      ...publicAiResult(createCrisisReply()),
      requestId,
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
      const claim = await ledger.cheerClaim(user.id, { plan: userPlan, eventType: cheerEventType, paywallEnabled });
      cheerClaimed = claim.claimed === true;
      if (!cheerClaimed) {
        return json({ ok: false, error: "오늘의 응원은 이미 전해드렸어요. 내일 또 만나요!", code: "CHEER_LIMIT_REACHED" }, 429);
      }
    } else {
      reservation = await ledger.reserve(user.id, { plan: userPlan, action: route.action, requestId, trial: userTrial, paywallEnabled });

      // 중복 요청은 모델 호출 전에 거절한다.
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
        allowPersonalization: !isFreeCheer && allowsProOnlyFeature(userPlan),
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
      return json({ ok: true, ...publicAiResult(result), requestId, eventType: cheerEventType });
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
        console.error("AI feature reservation release failed", {
          correlationId: aiCorrelationId,
          errorCategory: releaseError?.code || "AI_FEATURE_RELEASE_FAILED",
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

    // 페이스북은 스킴 없는 주소를 http로 연결하고, 앱 안 브라우저는 https로 올려 주지 않는다.
    if (url.protocol === "http:" && env.APP_ENV === "production") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 308);
    }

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

    if (url.pathname === "/api/billing/portone/webhook") {
      const reply = status => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
      if (request.method !== "POST") return reply(405);
      if (!env.USERS_KV) return reply(503);
      try {
        const raw = await readBoundedText(request, 64 * 1024);
        return reply(await handlePortOneWebhook(accountContext, request.headers, raw));
      } catch (error) {
        return reply([400, 413].includes(error.status) ? error.status : 503);
      }
    }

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
        if (url.pathname.startsWith("/api/billing/")) {
          const status = [400, 402, 409, 503].includes(error.status) ? error.status : 500;
          return json({ error: "결제 정보를 확인하지 못했어요. 구독 상태를 확인해 주세요." }, status);
        }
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
        // 기능별 이용 현황은 조회만 가능하다.
        // 원장이 없으면 폐지된 KV 레코드를 읽지 않고 degraded 상태를 그대로 내보낸다
        // (unavailableUsage 주석 참고). 화면은 횟수를 감추고 플랜 판정만 쓴다.
        return json(await readLedgerUsage(createEnergyLedgerClient(env), user.id, {
          plan: await resolveAccountPlan(env, user),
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
      if (!user) return json({ ok: false, error: "로그인이 필요해요.", code: "AUTH_REQUIRED" }, 401);
      return json({ ok: false, code: "TRIAL_DISCONTINUED", error: PRO_AI_MESSAGE }, 410);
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
        if (env.USERS_KV) await recordFunnelEvent({ step: body.step, photoStart: body.photoStart, kv: env.USERS_KV });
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
    const url = new URL(request.url);
    if (url.pathname === "/pg-review.html") {
      if (paymentsIntended(env)) return secureResponse(new Response("Not found", { status: 404 }));
      if (url.search) return secureResponse(Response.redirect(new URL(url.pathname, url.origin), 303));
      return secureResponse(await handleFetch(request, env), REVIEW_POLICY);
    }
    const checkout = ["/", "/index.html", "/app", "/app.html"].includes(url.pathname)
      && env.BILLING_PROVIDER === "portone" && billingStatus(env).enabled;
    const billingReturn = ["/", "/index.html", "/app", "/app.html"].includes(url.pathname)
      && (url.searchParams.has("billing") || url.searchParams.has("billingKey"));
    // 결제 복귀 쿼리는 정적 파일 요청이나 Web Analytics로 보내지 않는다.
    const resource = billingReturn && request.method === "GET" ? new Request(url.origin + url.pathname, request) : request;
    const response = secureResponse(await handleFetch(resource, env), checkout ? PORTONE_POLICY : CONTENT_SECURITY_POLICY);
    if (billingReturn) {
      response.headers.set("Cache-Control", "no-store");
      return response;
    }
    return withWebAnalytics(response, env);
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
