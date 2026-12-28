import { adminActorSource, createAdminAuditStore } from "./admin-audit.mjs";
import { ensureAiTrialAbuseMarker, withAiCreditUserLock } from "./ai-credits-service.mjs";
import { PAYMENT_FAILURE_GRACE_MS, PLAN_CONFIG, keepOwnedDiaryDecorations, resolveEffectivePlan } from "./plan-policy.mjs";
import { createBillingLedger, fingerprint } from "./billing-ledger.mjs";
import {
  chargePortOne, deletePortOneBillingKey, lookupPortOnePayment, openPortOneKey,
  portOneConfig, sealPortOneKey, verifiedPortOneEvent, verifyPortOneBillingKey,
} from "./portone-billing.mjs";
import {
  createEntitlementStore,
  googlePlayConfig,
  hasEntitlementAccess,
  parseRtdnEnvelope,
  processGoogleRtdn,
  publicEntitlement,
  verifyGooglePurchase,
} from "./entitlement-service.mjs";

// On My Way 회원/인증 서비스 코어.
// Cloudflare Worker(worker.mjs)와 로컬 서버(serve-local.cjs)가 같은 로직을 공유한다.
// 네 소셜 Provider의 Authorization Code 흐름, 내부 identity, 폐기 가능한 앱 세션을 관리한다.

const SESSION_COOKIE = "omw_session";
const STATE_COOKIE = "omw_oauth_state";
const SESSION_DAYS = 30;
const SESSION_ISSUER = "on-my-way";
const SESSION_AUDIENCE = "on-my-way-app";
const OAUTH_TRANSACTION_TTL_MS = 10 * 60 * 1000;
/* 관리 화면 한 페이지의 회원 수. 요청 하나에 붙는 왕복이 이 값에 묶인다 —
   KV 읽기 1 + 회원당 KV 읽기 1 + 회원당 사용량(DO) 1. 회원이 몇이든 상한이 같다. */
const ADMIN_PAGE_SIZE = 50;
const ACCOUNT_DELETION_GRACE_MS = 7 * 24 * 60 * 60 * 1000;
const LEGAL_PAYMENT_RETENTION_MS = 5 * 365 * 24 * 60 * 60 * 1000;
const PAYMENT_RETRY_INTERVAL_MS = 24 * 60 * 60 * 1000;
const MAX_PAYMENT_RETRIES = 3;
const MAX_APP_STATE_BYTES = 250_000;
/* 서버가 받아 주는 동기화 키. 클라이언트의 SERVER_SYNC_STORAGE_KEYS와 짝이다.
   omwPersonalityProfile은 2026-08-04에 성향 기능과 함께 뺐다 — 여기 남겨 두면 폐지한
   키가 계속 서버에 저장될 수 있다. 이미 저장된 값은 클라이언트가 그 키를 더 이상
   올리지 않으므로 다음 동기화에 덮여 사라진다. */
const SYNCED_APP_STATE_KEYS = new Set([
  "omwExecutionPlan",
  "omwExecutionState",
  "omwCompanionState",
  "omwCompanionEvents",
  "omwExecutionTheme",
]);

const textEncoder = new TextEncoder();

function base64UrlEncode(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function hmacSign(payload, secret) {
  const key = await crypto.subtle.importKey("raw", textEncoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payload));
  return base64UrlEncode(new Uint8Array(signature));
}

async function hmacVerify(payload, signature, secret) {
  const key = await crypto.subtle.importKey("raw", textEncoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, base64UrlDecode(signature), textEncoder.encode(payload));
}

export async function createSessionToken(payload, secret) {
  const body = base64UrlEncode(textEncoder.encode(JSON.stringify({ iss: SESSION_ISSUER, aud: SESSION_AUDIENCE, ...payload })));
  const signature = await hmacSign(body, secret);
  return `v1.${body}.${signature}`;
}

export async function verifySessionToken(token, secret) {
  try {
    const [version, body, signature] = String(token || "").split(".");
    if (version !== "v1" || !body || !signature) return null;
    if (!(await hmacVerify(body, signature, secret))) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(body)));
    if (!payload?.sid || !payload.sub || payload.iss !== SESSION_ISSUER || payload.aud !== SESSION_AUDIENCE || Number(payload.exp || 0) < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

async function sha256Base64Url(value) {
  return base64UrlEncode(new Uint8Array(await crypto.subtle.digest("SHA-256", textEncoder.encode(String(value)))));
}

function decodeJwtPart(value) {
  return JSON.parse(new TextDecoder().decode(base64UrlDecode(value)));
}

function parseJwt(value) {
  const [headerPart, payloadPart, signaturePart] = String(value || "").split(".");
  if (!headerPart || !payloadPart || !signaturePart) throw new Error("잘못된 identity token입니다.");
  return {
    headerPart,
    payloadPart,
    signaturePart,
    header: decodeJwtPart(headerPart),
    payload: decodeJwtPart(payloadPart),
  };
}

function randomId(length = 24) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes).slice(0, length);
}

function normalizeSyncedAppState(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const state = {};
  for (const [key, value] of Object.entries(input)) {
    if (!SYNCED_APP_STATE_KEYS.has(key) || typeof value !== "string") continue;
    state[key] = value;
  }
  if (textEncoder.encode(JSON.stringify(state)).byteLength > MAX_APP_STATE_BYTES) return null;
  return state;
}

// Both diary formats can contain a page that was decorated before the subscription ended.
function keepSavedStationery(snapshot, previous) {
  const raw = snapshot.omwExecutionState;
  if (!raw) return;
  let next;
  let prior;
  try { next = JSON.parse(raw); } catch { return; }
  try { prior = JSON.parse(previous?.omwExecutionState || "{}"); } catch { prior = {}; }
  function pages(state) {
    return [state?.dailyMemories, state?.completionLedger?.m].filter(Array.isArray).flat();
  }
  const key = (page) => JSON.stringify([page.id, page.diaryDate || page.id]);
  const saved = new Map(pages(prior).filter((page) => page?.id).map((page) => [key(page), page]));
  let changed = false;
  for (const page of pages(next)) {
    if (!page || typeof page !== "object") continue;
    const existing = saved.get(key(page));
    if (Object.hasOwn(page, "stationery") && existing?.stationery !== page.stationery) {
      if (existing?.stationery) page.stationery = existing.stationery;
      else delete page.stationery;
      changed = true;
    }
    const pieces = keepOwnedDiaryDecorations(page.decorations, existing?.decorations);
    if (pieces !== page.decorations) {
      page.decorations = pieces;
      changed = true;
    }
    if (typeof page.sticker === "string" && page.sticker.startsWith("supply-") && page.sticker !== existing?.sticker) {
      delete page.sticker;
      changed = true;
    }
  }
  if (changed) snapshot.omwExecutionState = JSON.stringify(next);
}

function constantTimeEqual(left, right) {
  const leftBytes = textEncoder.encode(String(left || ""));
  const rightBytes = textEncoder.encode(String(right || ""));
  let difference = leftBytes.length ^ rightBytes.length;
  const length = Math.max(leftBytes.length, rightBytes.length);
  for (let index = 0; index < length; index += 1) difference |= (leftBytes[index] || 0) ^ (rightBytes[index] || 0);
  return difference === 0;
}

async function deriveAdminPasswordHash(ctx, password, salt) {
  // Workers Free의 10ms CPU 한도 안에서 처리되도록, KV에는 salt와 해시만 저장하고
  // Worker Secret인 SESSION_SECRET을 서버 측 pepper로 사용한다.
  return hmacSign(`${salt}:${String(password || "")}`, sessionSecret(ctx.env));
}

async function adminPasswordSetting(ctx) {
  return typeof store(ctx).getSetting === "function" ? store(ctx).getSetting("admin_password") : null;
}

async function verifyAdminPassword(ctx, supplied) {
  const setting = await adminPasswordSetting(ctx);
  if (setting?.salt && setting?.hash) {
    return constantTimeEqual(await deriveAdminPasswordHash(ctx, supplied, setting.salt), setting.hash);
  }
  const temporaryPassword = String(ctx.env.ADMIN_PASSWORD || "");
  return temporaryPassword ? constantTimeEqual(supplied, temporaryPassword) : false;
}

const PROVIDERS = {
  kakao: {
    label: "카카오",
    authorizeUrl: "https://kauth.kakao.com/oauth/authorize",
    tokenUrl: "https://kauth.kakao.com/oauth/token",
    profileUrl: "https://kapi.kakao.com/v2/user/me",
    scope: "",
    normalizeProfile(data) {
      return {
        providerUserId: String(data.id),
        name: data.kakao_account?.profile?.nickname || "카카오 회원",
        email: data.kakao_account?.email || "",
        avatar: data.kakao_account?.profile?.thumbnail_image_url || "",
      };
    },
  },
  naver: {
    label: "네이버",
    authorizeUrl: "https://nid.naver.com/oauth2.0/authorize",
    tokenUrl: "https://nid.naver.com/oauth2.0/token",
    profileUrl: "https://openapi.naver.com/v1/nid/me",
    scope: "",
    normalizeProfile(data) {
      const body = data.response || {};
      return {
        providerUserId: String(body.id),
        name: body.nickname || body.name || "네이버 회원",
        email: body.email || "",
        avatar: body.profile_image || "",
      };
    },
  },
  google: {
    label: "구글",
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    profileUrl: "https://openidconnect.googleapis.com/v1/userinfo",
    scope: "openid email profile",
    normalizeProfile(data) {
      return {
        providerUserId: String(data.sub),
        name: data.name || "구글 회원",
        email: data.email || "",
        avatar: data.picture || "",
      };
    },
  },
  apple: {
    label: "Apple",
    authorizeUrl: "https://appleid.apple.com/auth/authorize",
    tokenUrl: "https://appleid.apple.com/auth/token",
    scope: "name email",
  },
};

function providerConfig(env, provider) {
  const upper = provider.toUpperCase();
  const clientId = String(env[`${upper}_CLIENT_ID`] || "");
  const clientSecret = String(env[`${upper}_CLIENT_SECRET`] || "");
  if (provider === "kakao") return { clientId, clientSecret, configured: Boolean(clientId) };
  if (provider === "apple") {
    const teamId = String(env.APPLE_TEAM_ID || "");
    const keyId = String(env.APPLE_KEY_ID || "");
    const privateKey = String(env.APPLE_PRIVATE_KEY || "");
    return { clientId, clientSecret: "", teamId, keyId, privateKey, configured: Boolean(clientId && teamId && keyId && privateKey) };
  }
  return { clientId, clientSecret, configured: Boolean(clientId && clientSecret) };
}

function providerVisible(env, provider) {
  if (provider !== "apple") return true;
  return String(env.APPLE_LOGIN_VISIBLE || "").toLowerCase() === "true";
}

function sessionSecret(env) {
  const secret = String(env.SESSION_SECRET || "");
  if (secret) {
    if (!devLoginAllowed(env) && secret.length < 32) throw new Error("SESSION_SECRET은 32자 이상이어야 합니다.");
    return secret;
  }
  if (devLoginAllowed(env)) return "omw-local-development-session-secret";
  throw new Error("SESSION_SECRET 환경 변수가 필요합니다.");
}

function adminEmails(env) {
  return String(env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function cookie(name, value, { maxAgeSeconds, path = "/", httpOnly = true, secure }) {
  const parts = [`${name}=${value}`, `Path=${path}`, "SameSite=Lax"];
  if (httpOnly) parts.push("HttpOnly");
  if (secure) parts.push("Secure");
  if (Number.isFinite(maxAgeSeconds)) parts.push(`Max-Age=${maxAgeSeconds}`);
  return parts.join("; ");
}

/* 네이티브 셸의 번들 origin. Android에서 `androidScheme: "https"`에 hostname을 주지
   않으면 Capacitor의 기본값이 `https://localhost`다.

   왜 이 하나가 필요한가: 셸은 번들 페이지에서 로그인을 시작하는데, 경로만 넘기면 서버가
   자기 origin으로 돌려보내 앱이 **실서버 페이지에 주저앉는다**(실기기 3회차 관측).
   그러면 번들 앱인 의미가 없어진다.

   일회용 코드 교환이나 커스텀 스킴이 필요하지 않은 이유는 3회차 C-7이다 — 세션 쿠키는
   이미 네이티브 잼에 들어와 있고 cross-site 요청에도 실린다. 부족한 것은 **돌아올 곳**
   하나뿐이다.

   ponytail: iOS는 `capacitor://localhost`라 여기 값이 하나 더 는다. iOS 셸을 만들 때
   추가한다 — 지금 넣으면 검증되지 않은 분기만 생긴다. */
const NATIVE_SHELL_ORIGIN = "https://localhost";

function isShellReturn(target) {
  return String(target || "").startsWith(`${NATIVE_SHELL_ORIGIN}/`);
}

/* 셸 복귀는 302로 보내지 않는다.

   **[관측] 2026-08-03 실기기**: 서버가 `https://localhost/…`로 302하면 WebView가
   `net::ERR_CONNECTION_REFUSED`로 죽는다. Capacitor 로컬 서버는 **외부 origin에서
   넘어온 리다이렉트를 받아 주지 않는다.** 같은 URL이라도 페이지 안에서 JS로 이동하면
   정상적으로 뜬다 — 세 가지를 대조해 그 차이만 남겼다(302 거부 / 직접 이동 통과 /
   JS 이동 통과).

   그래서 서버 origin에서 한 장을 내려주고 그것이 넘긴다. 딥링크(커스텀 스킴 + 인텐트
   필터 + 일회용 코드)까지 가지 않는 이유는 이 한 장으로 충분하기 때문이다. 세션 쿠키는
   이 응답의 `Set-Cookie`로 이미 네이티브 잼에 앉고, 3회차 C-7이 그 쿠키가 cross-site
   요청에도 실린다는 것을 확인했다 — 토큰을 다시 실어 나를 이유가 없다.

   `target`은 `safeRedirectPath`를 이미 지난 값이다. 그 함수가 origin과 경로를 둘 다
   허용목록으로 막으므로 여기서 임의의 주소로 튀지 않는다. */
function shellReturnPage(target) {
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8" /><title>로그인 완료</title></head>
<body style="margin:0;display:grid;place-items:center;min-height:100vh;font:16px/1.7 system-ui,sans-serif;color:#3a4763">
<p>로그인이 끝났어요. 앱으로 돌아가는 중…</p>
<noscript><a href="${target.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}">여기를 눌러 앱으로 돌아가세요</a></noscript>
<script>location.replace(${JSON.stringify(target)});</script>
</body></html>
`;
}

function safeRedirectPath(value) {
  const raw = String(value || "/app.html");
  /* 셸 origin으로 시작하는 절대 URL만 그 origin을 유지한다. 상수와 정확히 비교하고
     바로 뒤에 `/`를 요구하므로 `https://localhost.evil.com/…`은 걸리지 않는다.
     경로 검사는 아래에서 그대로 한 번 더 지난다 — 즉 열린 리다이렉트가 되지 않는다. */
  const isShellReturn = raw.startsWith(`${NATIVE_SHELL_ORIGIN}/`);
  const candidate = isShellReturn ? raw.slice(NATIVE_SHELL_ORIGIN.length) : raw;
  const origin = isShellReturn ? NATIVE_SHELL_ORIGIN : "";
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return "/app.html";
  try {
    const parsed = new URL(candidate, "https://app.invalid");
    if (!["/", "/app.html", "/admin.html", "/delete-account"].includes(parsed.pathname)) return "/app.html";
    return `${origin}${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/app.html";
  }
}

export async function resolveAccountPlan(env, user) {
  const plan = resolveEffectivePlan(user);
  if (!user || plan === "pro" || !env.GOOGLE_PLAY_PACKAGE_NAME) return plan;
  const rows = await entitlementStore(env).subscriptionStates(user.id, "pro_monthly");
  return rows.some((row) => hasEntitlementAccess({ state: row.state, expiresAt: row.expires_at })) ? "pro" : "free";
}

async function publicSessionUser(env, user) {
  if (!user) return null;
  const profile = publicUser(user);
  const plan = await resolveAccountPlan(env, user);
  // 웹 이용권 없이 Play 구매로만 Pro가 된 경우에는 Google에서 구독을 관리한다.
  if (!user.billingKey && profile.plan === "free" && plan === "pro") profile.billingProvider = "google_play";
  return { ...profile, plan };
}

function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    provider: user.provider,
    name: user.name,
    email: user.email,
    avatar: user.avatar || "",
    role: user.role || "member",
    // 저장된 plan이 아니라 판정 결과를 내보낸다 — 크론이 늦게 돌아도 화면이 밀리지 않아야 한다.
    plan: resolveEffectivePlan(user),
    trialStartedAt: user.trialStartedAt || null,
    trialExpiresAt: user.trialExpiresAt || null,
    trialUsedAt: user.trialUsedAt || null,
    trialEndedAt: user.trialEndedAt || null,
    proSince: user.proSince || null,
    subscriptionStatus: user.subscriptionStatus || null,
    currentPeriodEnd: user.currentPeriodEnd || null,
    // 결제 수단 갱신 배너가 "언제까지"를 말할 근거.
    paymentGraceUntil: user.paymentGraceUntil || null,
    goalPlanGeneratedAt: user.goalPlanGeneratedAt || null,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

async function internalUserId(env, provider, providerUserId) {
  const digest = await hmacSign(`${provider}:${providerUserId}`, String(env.IDENTITY_SECRET || sessionSecret(env)));
  return `usr_${digest.slice(0, 32)}`;
}

export async function upsertUserFromProfile(userStore, env, provider, profile) {
  const providerUserId = String(profile.providerUserId || "").trim();
  if (!PROVIDERS[provider] || !providerUserId || providerUserId === "undefined" || providerUserId === "null") {
    throw new Error("Provider 사용자 식별자를 확인하지 못했습니다.");
  }

  const existingIdentity = typeof userStore.getIdentity === "function" ? await userStore.getIdentity(provider, providerUserId) : null;
  const id = existingIdentity?.userId || (await internalUserId(env, provider, providerUserId));
  return withAiCreditUserLock(id, async () => {
  const now = Date.now();
  const legacy = existingIdentity ? null : await userStore.getUser(`${provider}:${providerUserId}`);
  const existing = await userStore.getUser(id);
  if (existing?.status === "deletion_pending") {
    const error = new Error("탈퇴 처리 중인 계정입니다. 지원팀에 문의해 주세요.");
    error.status = 409;
    error.code = "ACCOUNT_DELETION_PENDING";
    throw error;
  }
  const isAdminEmail = profile.email && adminEmails(env).includes(profile.email.toLowerCase());

  const user = existing || (legacy ? { ...legacy, id } : {
    id,
    provider,
    status: "active",
    role: isAdminEmail ? "admin" : "member",
    roleSource: isAdminEmail ? "admin_email" : "default",
    plan: "free",
    trialStartedAt: null,
    trialExpiresAt: null,
    trialUsedAt: null,
    trialEndedAt: null,
    createdAt: now,
  });

  user.name = profile.name || user.name || "회원";
  user.email = profile.email || user.email || "";
  user.avatar = profile.avatar || user.avatar || "";
  if (provider === "apple" && profile.providerRefreshToken) user.appleRefreshToken = String(profile.providerRefreshToken);
  user.lastLoginAt = now;
  if (isAdminEmail) {
    user.role = "admin";
    user.roleSource = "admin_email";
  } else if (user.roleSource === "admin_email") {
    user.role = "member";
    user.roleSource = "default";
  }

  user.updatedAt = now;
  await userStore.putUser(user);
  if (typeof userStore.putIdentity === "function") {
    await userStore.putIdentity({
      id: `${provider}:${providerUserId}`,
      userId: id,
      provider,
      providerUserId,
      providerEmail: profile.email || "",
      displayName: profile.name || "",
      profileImageUrl: profile.avatar || "",
      createdAt: existingIdentity?.createdAt || now,
      updatedAt: now,
    });
  }
  return user;
  });
}

async function issueSession(ctx, user) {
  const sessionId = randomId(40);
  const now = Date.now();
  const expiresAt = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  if (typeof store(ctx).putSession === "function") {
    await store(ctx).putSession({ id: sessionId, userId: user.id, createdAt: now, expiresAt, revokedAt: null });
  }
  const token = await createSessionToken(
    { sid: sessionId, sub: user.id, role: user.role || "member", iat: now, exp: expiresAt },
    sessionSecret(ctx.env),
  );
  return cookie(SESSION_COOKIE, token, { maxAgeSeconds: SESSION_DAYS * 24 * 60 * 60, secure: ctx.secure });
}

export async function currentSessionUser(ctx) {
  const token = ctx.getCookie(SESSION_COOKIE);
  if (!token) return null;
  const payload = await verifySessionToken(token, sessionSecret(ctx.env));
  if (!payload) return null;

  if (payload.sid && typeof store(ctx).getSession === "function") {
    const session = await store(ctx).getSession(payload.sid);
    if (!session || session.revokedAt || session.userId !== payload.sub || Number(session.expiresAt || 0) < Date.now()) return null;
  }

  if (payload.sub === "admin:password") {
    return { id: "admin:password", provider: "password", name: "관리자", email: "", role: "admin", plan: "pro", createdAt: 0, lastLoginAt: Date.now() };
  }

  const user = await store(ctx).getUser(payload.sub);
  return user && (user.status || "active") === "active" ? user : null;
}

async function revokeCurrentSession(ctx) {
  const token = ctx.getCookie(SESSION_COOKIE);
  if (!token) return;
  const payload = await verifySessionToken(token, sessionSecret(ctx.env));
  if (payload?.sid && typeof store(ctx).deleteSession === "function") await store(ctx).deleteSession(payload.sid);
}

function store(ctx) {
  return ctx.store;
}

function devLoginAllowed(env) {
  const environment = String(env.APP_ENV || "production").toLowerCase();
  return ["local", "test"].includes(environment) && String(env.ALLOW_DEV_LOGIN || "").toLowerCase() === "true";
}

function demoBillingAllowed(env) {
  return String(env.ALLOW_DEMO_BILLING || "").toLowerCase() === "true";
}

function classifyTossKey(value, expectedPart) {
  const normalized = String(value || "").trim();
  if (!normalized) return null;
  const match = normalized.match(/^(test|live)_(ck|sk)_[A-Za-z0-9_-]+$/);
  return match?.[2] === expectedPart ? match[1] : "invalid";
}

function tossBillingConfig(env) {
  const clientKey = String(env.TOSS_CLIENT_KEY || "");
  const secretKey = String(env.TOSS_SECRET_KEY || "");
  const clientEnvironment = classifyTossKey(clientKey, "ck");
  const secretEnvironment = classifyTossKey(secretKey, "sk");
  let state = "unconfigured";
  if (clientKey || secretKey) {
    if (!clientKey || !secretKey) {
      state = "partial";
    } else if (
      clientEnvironment === secretEnvironment
      && ["test", "live"].includes(clientEnvironment)
      && !(["preview", "staging"].includes(String(env.APP_ENV || "").toLowerCase()) && clientEnvironment !== "test")
      && !(String(env.APP_ENV || "").toLowerCase() === "production" && clientEnvironment !== "live")
    ) {
      state = `${clientEnvironment}_configured`;
    } else {
      state = "mixed_invalid";
    }
  }
  const configured = state === "test_configured" || state === "live_configured";
  const enabled = configured && String(env.PAYMENTS_ENABLED || "").toLowerCase() === "true";
  return {
    clientKey,
    configured,
    enabled,
    environment: configured ? clientEnvironment : "disabled",
    state,
  };
}

function billingConfig(env, provider = env.BILLING_PROVIDER || "toss") {
  if (provider === "portone") return portOneConfig(env);
  if (provider === "toss") return tossBillingConfig(env);
  return { configured: false, enabled: false, environment: "disabled" };
}

function userBillingProvider(user) {
  return user.billingProvider || "toss";
}

async function revokeBillingKey(env, user, fetcher = fetch) {
  if (userBillingProvider(user) === "portone") return deletePortOneBillingKey(env, await openPortOneKey(env, user), fetcher);
  return tossBillingRequest(env, `/v1/billing/${encodeURIComponent(user.billingKey)}`, { method: "DELETE", fetcher });
}

// 이 서명은 같은 회원의 카드 등록에만 쓰이며 다른 계정이나 채널로 옮길 수 없다.
async function portOneIssueId(env, user, nonce) {
  const signature = await hmacSign(`card:${env.PORTONE_STORE_ID}:${env.PORTONE_CHANNEL_KEY}:${PLAN_CONFIG.pro.priceKRW}:${user.id}:${user.customerKey}:${nonce}`, sessionSecret(env));
  return `${nonce}_${signature.slice(0, 16)}`;
}

export function billingStatus(env) {
  const config = billingConfig(env);
  return { configured: config.configured, enabled: config.enabled, environment: config.environment };
}

function billingLedger(env) {
  return createBillingLedger(env.BILLING_DB);
}

function entitlementStore(env) {
  return createEntitlementStore(env.BILLING_DB);
}

/* 관리자 조작을 이력으로 남긴다. 실패해도 조작 자체는 성공으로 둔다 — 기록이 없는
   것보다 회원의 잘못된 plan을 못 고치는 쪽이 나쁘다. 대신 오류를 로그에 남기고,
   프로덕션 로그가 켜져 있으므로 나중에 조회할 수 있다. */
async function recordAdminAction(ctx, admin, entry) {
  const audit = createAdminAuditStore(ctx.env?.BILLING_DB);
  if (!audit) return;
  try {
    await audit.insertAction({
      action_id: `adm_${randomId(24)}`,
      actor_id: String(admin?.id || ""),
      actor_source: adminActorSource(admin?.id),
      target_user_id: null,
      previous_value: null,
      new_value: null,
      created_at: Date.now(),
      ...entry,
    });
  } catch (error) {
    console.error("Admin action audit failed", { action: entry.action, code: error?.code, message: error?.message });
  }
}

/* 길이가 달라도 끝까지 비교해 소요 시간이 내용에 따라 달라지지 않게 한다.
   RTDN push 토큰처럼 URL로 오는 공유 비밀 비교에 쓴다. */
function timingSafeEqualText(candidate, expected) {
  const a = String(candidate);
  const b = String(expected);
  const length = Math.max(a.length, b.length);
  let mismatch = a.length === b.length ? 0 : 1;
  for (let index = 0; index < length; index++) {
    mismatch |= (a.charCodeAt(index) || 0) ^ (b.charCodeAt(index) || 0);
  }
  return mismatch === 0;
}

const KST_OFFSET = 9 * 3600_000;

function addBillingMonth(value, offset = 0) {
  const date = new Date((Number(value) || Date.now()) + offset);
  const billingDay = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 1);
  const lastDayOfBillingMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(billingDay, lastDayOfBillingMonth));
  return date.getTime() - offset;
}

async function tossBillingRequest(env, path, { method = "POST", body, idempotencyKey = "", fetcher = fetch } = {}) {
  const config = tossBillingConfig(env);
  if (!config.configured) throw new Error("자동결제 환경 변수가 설정되지 않았습니다.");
  const secretKey = String(env.TOSS_SECRET_KEY || "");
  let response;
  try {
    response = await fetcher(`https://api.tosspayments.com${path}`, {
    method,
    headers: {
      Authorization: `Basic ${btoa(`${secretKey}:`)}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    error.status = error.status || 502;
    error.code = error.code || "BILLING_NETWORK_ERROR";
    error.ambiguous = true;
    throw error;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "결제사 요청을 처리하지 못했습니다.");
    error.status = response.status >= 500 ? 502 : 400;
    error.code = data.code || "BILLING_ERROR";
    error.ambiguous = response.status >= 500 || response.status === 408 || response.status === 429 || data.code === "IDEMPOTENT_REQUEST_PROCESSING";
    throw error;
  }
  return data;
}

async function ensureCustomerKey(ctx, user) {
  if (!user.customerKey) {
    user.customerKey = `omw_${randomId(30)}`;
    await store(ctx).putUser(user);
  }
  return user.customerKey;
}

async function chargeSubscription(env, user, { orderId, idempotencyKey, fetcher = fetch, customer }) {
  if (userBillingProvider(user) === "portone") {
    return chargePortOne(env, { orderId, customer, billingKey: await openPortOneKey(env, user), customerKey: user.customerKey, amount: PLAN_CONFIG.pro.priceKRW }, idempotencyKey, fetcher);
  }
  return tossBillingRequest(env, `/v1/billing/${encodeURIComponent(user.billingKey)}`, {
    fetcher,
    idempotencyKey,
    body: {
      customerKey: user.customerKey,
      amount: PLAN_CONFIG.pro.priceKRW,
      orderId,
      orderName: "On My Way PRO 월정액",
      customerEmail: user.email || undefined,
      customerName: user.name || undefined,
    },
  });
}

function paymentValidationError(code, message) {
  const error = new Error(message);
  error.code = code;
  error.status = 502;
  error.ambiguous = false;
  return error;
}

export function validateInitialPayment(payment, { orderId, customerKey, amount }) {
  if (!payment || payment.status !== "DONE") throw paymentValidationError("PAYMENT_NOT_SUCCEEDED", "최초 결제가 완료 상태가 아닙니다.");
  if (payment.type !== "BILLING") throw paymentValidationError("PAYMENT_TYPE_MISMATCH", "자동결제 응답 유형이 올바르지 않습니다.");
  if (Number(payment.totalAmount) !== amount) throw paymentValidationError("PAYMENT_AMOUNT_MISMATCH", "결제 금액이 상품 정책과 일치하지 않습니다.");
  if (String(payment.orderId || "") !== orderId) throw paymentValidationError("PAYMENT_ORDER_MISMATCH", "결제 주문이 현재 요청과 일치하지 않습니다.");
  if (Object.hasOwn(payment, "customerKey") && payment.customerKey !== customerKey) throw paymentValidationError("PAYMENT_CUSTOMER_MISMATCH", "결제 고객 식별자가 현재 사용자와 일치하지 않습니다.");
  if (!String(payment.paymentKey || "")) throw paymentValidationError("PAYMENT_KEY_MISSING", "결제 식별자를 확인하지 못했습니다.");
  if (Object.hasOwn(payment, "currency") && payment.currency !== "KRW") throw paymentValidationError("PAYMENT_CURRENCY_MISMATCH", "결제 통화가 상품 정책과 일치하지 않습니다.");
  return payment;
}

async function recoverInitialPayment(env, order, user, fetcher = fetch) {
  try {
    if (order.orderId.startsWith("omw_p1_")) {
      if (userBillingProvider(user) !== "portone") return { status: "unknown" };
      return await lookupPortOnePayment(env, { ...order, billingKey: await openPortOneKey(env, user) }, fetcher);
    }
    const payment = await tossBillingRequest(env, `/v1/payments/orders/${encodeURIComponent(order.orderId)}`, { method: "GET", fetcher });
    if (payment?.status === "DONE") return { status: "succeeded", payment: validateInitialPayment(payment, { orderId: order.orderId, customerKey: order.customerKey, amount: order.amount }) };
    if (["CANCELED", "ABORTED", "EXPIRED", "FAILED"].includes(payment?.status)) return { status: "failed", code: "PAYMENT_NOT_SUCCEEDED" };
  } catch (error) {
    return { status: "unknown", error };
  }
  return { status: "unknown" };
}

export function applySuccessfulPayment(user, payment, now) {
  // 같은 승인 응답을 다시 받아도 해지를 취소하거나 이용 기간을 다시 늘리지 않는다.
  if (payment?.orderId && user.lastOrderId === payment.orderId) return;
  const approvedAt = Date.parse(String(payment?.approvedAt || ""));
  const billingStartedAt = Number.isFinite(approvedAt) ? approvedAt : now;
  if (Number(user.lastPaymentAt || 0) > billingStartedAt) return;
  const wasTrial = user.plan === "trial";
  user.plan = "pro";
  if (wasTrial) {
    user.trialEndedAt = billingStartedAt;
    user.trialUsedAt = user.trialUsedAt || billingStartedAt;
  }
  user.proSince = user.proSince || billingStartedAt;
  user.subscriptionStatus = "active";
  user.currentPeriodEnd = addBillingMonth(billingStartedAt, userBillingProvider(user) === "portone" ? KST_OFFSET : 0);
  user.lastPaymentKey = payment.paymentKey || null;
  user.lastOrderId = payment.orderId || null;
  user.lastPaymentAt = billingStartedAt;
  user.paymentFailure = null;
  user.paymentRetryCount = 0;
  user.nextPaymentRetryAt = null;
  // 결제가 되면 유예 창은 닫는다. 남겨 두면 다음 실패 때 이미 지난 창을 물려받는다.
  user.paymentGraceUntil = null;
  user.pendingOrderId = null;
  user.pendingRenewalOrderId = null;
}

export async function reconcileExternallyApprovedPayment({ ledger, userStore, orderId, payment, now = Date.now() }) {
  if (!ledger || !userStore) throw new TypeError("ledger and userStore are required");
  const order = await ledger.getPaymentOrder(orderId);
  if (!order) throw new Error("billing order not found");
  const validated = validateInitialPayment(payment, {
    orderId: order.orderId,
    customerKey: order.customerKey,
    amount: order.amount,
  });
  const user = await userStore.getUser(order.userId);
  if (!user) throw new Error("billing user not found");
  if (!String(user.billingKey || "")) {
    const error = new Error("billing key is missing for external approval reconciliation");
    error.code = "BILLING_KEY_MISSING";
    throw error;
  }
  if (user.customerKey !== order.customerKey) {
    const error = new Error("customerKey does not match the billing order");
    error.code = "BILLING_CUSTOMER_MISMATCH";
    throw error;
  }
  const approvedAt = Date.parse(String(validated.approvedAt || ""));
  const completedAt = Number.isFinite(approvedAt) ? approvedAt : now;
  const reconciled = await ledger.reconcileExternallyApprovedOrder({
    orderId: order.orderId,
    paymentKey: validated.paymentKey,
    approvedAt: completedAt,
    now,
  });
  applySuccessfulPayment(user, validated, now);
  await userStore.putUser(user);
  return { order: reconciled.order, user, reconciled: reconciled.reconciled, alreadySucceeded: reconciled.alreadySucceeded };
}

function devLoginPage(provider, redirect) {
  const meta = PROVIDERS[provider];
  const colors = { kakao: "#fee500", naver: "#03c75a", google: "#f3f5f9" };
  const textColors = { kakao: "#38290a", naver: "#ffffff", google: "#3a4763" };
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${meta.label} 로그인 (데모)</title>
<style>
  body { display:grid; min-height:100vh; margin:0; place-items:center; background:linear-gradient(160deg,#f3f6fb,#eef4f0); font-family:'Pretendard','Apple SD Gothic Neo',sans-serif; }
  .card { width:min(92vw,360px); padding:30px 26px; background:#fff; border-radius:22px; box-shadow:0 24px 60px rgba(70,84,120,.16); }
  .badge { display:inline-block; padding:7px 12px; border-radius:999px; background:${colors[provider]}; color:${textColors[provider]}; font-size:12px; font-weight:800; }
  h1 { margin:14px 0 6px; color:#2e3850; font-size:19px; }
  p { margin:0 0 18px; color:#7d879c; font-size:12px; line-height:1.6; }
  label { display:block; margin-bottom:12px; color:#5b6579; font-size:11px; font-weight:700; }
  input { box-sizing:border-box; width:100%; margin-top:5px; padding:11px 12px; border:1px solid #dbe1ec; border-radius:11px; font:inherit; font-size:13px; }
  button { width:100%; margin-top:6px; padding:13px; border:0; border-radius:12px; background:#5c7f72; color:#fff; font:inherit; font-size:14px; font-weight:800; cursor:pointer; }
  small { display:block; margin-top:12px; color:#a2abbd; font-size:10px; line-height:1.5; }
</style></head>
<body><form class="card" id="devLoginForm">
  <span class="badge">${meta.label} 로그인 데모</span>
  <h1>${meta.label} 계정으로 계속하기</h1>
  <p>아직 ${meta.label} 개발자 키가 연결되지 않아 데모 로그인으로 진행돼요. 키를 연결하면 이 화면 대신 실제 ${meta.label} 로그인이 열립니다.</p>
  <label>이름(닉네임)<input id="devName" type="text" maxlength="20" placeholder="예: 올리친구" required /></label>
  <label>이메일 (선택)<input id="devEmail" type="email" maxlength="60" placeholder="예: me@example.com" /></label>
  <button type="submit">동의하고 계속하기</button>
  <small>입력한 정보는 이 서비스의 회원 정보로만 저장됩니다.</small>
</form>
<script>
document.querySelector('#devLoginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const response = await fetch('/api/auth/dev-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: ${JSON.stringify(provider)},
      name: document.querySelector('#devName').value.trim(),
      email: document.querySelector('#devEmail').value.trim(),
    }),
  });
  if (response.ok) location.href = ${JSON.stringify(safeRedirectPath(redirect))};
  else alert('로그인에 실패했어요. 다시 시도해 주세요.');
});
</script></body></html>`;
}

function pemToBytes(value) {
  const base64 = String(value || "")
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  if (!base64) throw new Error("Apple private key 설정이 필요합니다.");
  const binary = atob(base64);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function createAppleClientSecret(config, now = Date.now()) {
  const issuedAt = Math.floor(now / 1000);
  const headerPart = base64UrlEncode(textEncoder.encode(JSON.stringify({ alg: "ES256", kid: config.keyId, typ: "JWT" })));
  const payloadPart = base64UrlEncode(textEncoder.encode(JSON.stringify({
    iss: config.teamId,
    iat: issuedAt,
    exp: issuedAt + 5 * 60,
    aud: "https://appleid.apple.com",
    sub: config.clientId,
  })));
  const privateKey = await crypto.subtle.importKey(
    "pkcs8",
    pemToBytes(config.privateKey),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, privateKey, textEncoder.encode(`${headerPart}.${payloadPart}`));
  return `${headerPart}.${payloadPart}.${base64UrlEncode(new Uint8Array(signature))}`;
}

async function revokeAppleAuthorization(env, refreshToken, fetcher = fetch) {
  const config = providerConfig(env, "apple");
  if (!config.configured || !refreshToken) throw new Error("Apple 연결 해제 설정이 필요합니다.");
  const params = new URLSearchParams({
    client_id: config.clientId,
    client_secret: await createAppleClientSecret(config),
    token: refreshToken,
    token_type_hint: "refresh_token",
  });
  const response = await fetcher("https://appleid.apple.com/auth/revoke", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  if (!response.ok) throw new Error("Apple 연결 해제에 실패했습니다.");
}

export async function verifyAppleIdentityToken(idToken, { clientId, nonce, fetcher = fetch, now = Date.now() }) {
  const parsed = parseJwt(idToken);
  if (parsed.header.alg !== "RS256" || !parsed.header.kid) throw new Error("Apple identity token header가 올바르지 않습니다.");
  const response = await fetcher("https://appleid.apple.com/auth/keys", { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("Apple 공개키를 가져오지 못했습니다.");
  const jwks = await response.json();
  const jwk = Array.isArray(jwks.keys) ? jwks.keys.find((candidate) => candidate.kid === parsed.header.kid && candidate.kty === "RSA") : null;
  if (!jwk) throw new Error("Apple identity token 공개키를 찾지 못했습니다.");
  const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const validSignature = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    publicKey,
    base64UrlDecode(parsed.signaturePart),
    textEncoder.encode(`${parsed.headerPart}.${parsed.payloadPart}`),
  );
  const audience = Array.isArray(parsed.payload.aud) ? parsed.payload.aud : [parsed.payload.aud];
  if (!validSignature) throw new Error("Apple identity token 서명이 올바르지 않습니다.");
  if (parsed.payload.iss !== "https://appleid.apple.com") throw new Error("Apple identity token issuer가 올바르지 않습니다.");
  if (!audience.includes(clientId)) throw new Error("Apple identity token audience가 올바르지 않습니다.");
  if (Number(parsed.payload.exp || 0) * 1000 < now) throw new Error("Apple identity token이 만료되었습니다.");
  if (!nonce || parsed.payload.nonce !== nonce) throw new Error("Apple identity token nonce가 올바르지 않습니다.");
  if (!parsed.payload.sub) throw new Error("Apple 사용자 식별자가 없습니다.");
  return parsed.payload;
}

async function exchangeOAuthCode(env, provider, code, redirectUri, transaction, firstPartyProfile = {}, fetcher = fetch) {
  const meta = PROVIDERS[provider];
  const config = providerConfig(env, provider);
  const { clientId, clientSecret } = config;
  const params = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: clientId,
    redirect_uri: redirectUri,
    code,
  });
  if (provider === "apple") params.set("client_secret", await createAppleClientSecret(config));
  else if (clientSecret) params.set("client_secret", clientSecret);
  if (provider === "naver") params.set("state", transaction.state);
  if (transaction.codeVerifier) params.set("code_verifier", transaction.codeVerifier);

  let tokenUrl = meta.tokenUrl;
  let tokenOptions = { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: params.toString() };
  if (provider === "naver") {
    tokenUrl = `${meta.tokenUrl}?${params}`;
    tokenOptions = { method: "GET", headers: { Accept: "application/json" } };
  }
  const tokenResponse = await fetcher(tokenUrl, tokenOptions);
  const tokenData = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || (!tokenData.access_token && !tokenData.id_token)) throw new Error(`${meta.label} 토큰 발급에 실패했어요.`);

  if (provider === "apple") {
    if (!tokenData.id_token || !tokenData.refresh_token) throw new Error("Apple 계정 검증 정보를 확인하지 못했어요.");
    const claims = await verifyAppleIdentityToken(tokenData.id_token, { clientId, nonce: transaction.nonce, fetcher });
    return {
      providerUserId: String(claims.sub),
      name: firstPartyProfile.name || "",
      email: claims.email || firstPartyProfile.email || "",
      avatar: "",
      providerRefreshToken: String(tokenData.refresh_token),
    };
  }

  const profileResponse = await fetcher(meta.profileUrl, {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const profileData = await profileResponse.json().catch(() => ({}));
  if (!profileResponse.ok) throw new Error(`${meta.label} 프로필을 가져오지 못했어요.`);
  return meta.normalizeProfile(profileData);
}

function authErrorRedirect(code, provider = "") {
  const params = new URLSearchParams({ auth: code });
  if (provider) params.set("provider", provider);
  return `/app.html?${params}`;
}

async function readOAuthCallback(ctx, provider) {
  if (provider === "apple" && ctx.method === "POST" && typeof ctx.readForm === "function") return ctx.readForm();
  return Object.fromEntries(ctx.url.searchParams.entries());
}

async function consumeOAuthTransaction(ctx, provider, state) {
  if (!state || state !== (ctx.getCookie(STATE_COOKIE) || "")) return null;
  if (typeof store(ctx).getOAuthTransaction !== "function") return null;
  const transaction = await store(ctx).getOAuthTransaction(state);
  if (!transaction || transaction.provider !== provider || Number(transaction.expiresAt || 0) < Date.now() || transaction.usedAt) return null;
  if (typeof store(ctx).deleteOAuthTransaction === "function") await store(ctx).deleteOAuthTransaction(state);
  return transaction;
}

// ctx: {
//   method, url(URL), getCookie(name), readJson(), env(객체), store({getUser, putUser, listUsers, deleteUser}), secure(bool)
// }
// 반환: { status, json?, html?, redirect?, cookies?: [] } 또는 null(미처리 경로)
export async function handleAccountApi(ctx) {
  const { method, url } = ctx;
  const path = url.pathname;

  if (path === "/api/auth/providers" && method === "GET") {
    return {
      status: 200,
      json: {
        providers: Object.keys(PROVIDERS).map((id) => ({
          id,
          label: PROVIDERS[id].label,
          configured: providerConfig(ctx.env, id).configured,
          visible: providerVisible(ctx.env, id),
        })),
        devLoginEnabled: devLoginAllowed(ctx.env),
      },
    };
  }

  const providerStartMatch = path.match(/^\/api\/auth\/(kakao|naver|google|apple)\/start$/);
  if ((path === "/api/auth/start" || providerStartMatch) && method === "GET") {
    const provider = providerStartMatch?.[1] || String(url.searchParams.get("provider") || "");
    const redirect = safeRedirectPath(url.searchParams.get("redirect"));
    if (!PROVIDERS[provider]) return { status: 400, json: { error: "지원하지 않는 로그인 방식이에요." } };
    if (!providerVisible(ctx.env, provider)) {
      return {
        status: 403,
        json: {
          error: "Apple 로그인은 iOS 출시 준비 단계에서 제공할 예정이에요.",
          code: "PROVIDER_DEFERRED",
        },
      };
    }

    const config = providerConfig(ctx.env, provider);
    if (!config.configured) {
      if (!devLoginAllowed(ctx.env)) return { status: 503, json: { error: `${PROVIDERS[provider].label} 로그인이 아직 준비 중이에요.` } };
      return { status: 200, html: devLoginPage(provider, redirect) };
    }

    const state = randomId(40);
    const codeVerifier = provider === "google" ? randomId(64) : "";
    const nonce = provider === "apple" ? randomId(40) : "";
    const transaction = {
      state,
      provider,
      redirect,
      codeVerifier,
      nonce,
      createdAt: Date.now(),
      expiresAt: Date.now() + OAUTH_TRANSACTION_TTL_MS,
    };
    if (typeof store(ctx).putOAuthTransaction !== "function") return { status: 503, json: { error: "로그인 상태 저장소가 아직 준비되지 않았습니다." } };
    await store(ctx).putOAuthTransaction(transaction);
    const redirectUri = `${url.origin}/api/auth/callback/${provider}`;
    const authorize = new URL(PROVIDERS[provider].authorizeUrl);
    authorize.searchParams.set("client_id", config.clientId);
    authorize.searchParams.set("redirect_uri", redirectUri);
    authorize.searchParams.set("response_type", "code");
    authorize.searchParams.set("state", state);
    if (PROVIDERS[provider].scope) authorize.searchParams.set("scope", PROVIDERS[provider].scope);
    if (codeVerifier) {
      authorize.searchParams.set("code_challenge", await sha256Base64Url(codeVerifier));
      authorize.searchParams.set("code_challenge_method", "S256");
    }
    if (nonce) authorize.searchParams.set("nonce", nonce);
    if (provider === "apple") authorize.searchParams.set("response_mode", "form_post");

    return {
      status: 302,
      redirect: authorize.toString(),
      cookies: [cookie(STATE_COOKIE, state, { maxAgeSeconds: 600, secure: ctx.secure })],
    };
  }

  const callbackMatch = path.match(/^\/api\/auth\/callback\/(kakao|naver|google|apple)$/);
  if (callbackMatch && (method === "GET" || (callbackMatch[1] === "apple" && method === "POST"))) {
    const provider = callbackMatch[1];
    const callback = await readOAuthCallback(ctx, provider);
    const code = String(callback.code || "");
    const state = String(callback.state || "");
    const clearStateCookie = cookie(STATE_COOKIE, "", { maxAgeSeconds: 0, secure: ctx.secure });
    const transaction = await consumeOAuthTransaction(ctx, provider, state);
    if (!transaction) {
      return { status: 302, redirect: authErrorRedirect("invalid_state", provider), cookies: [clearStateCookie] };
    }
    if (callback.error) {
      const cancelled = callback.error === "access_denied" || callback.error === "user_cancelled_authorize";
      return { status: 302, redirect: authErrorRedirect(cancelled ? "cancelled" : "provider_error", provider), cookies: [clearStateCookie] };
    }
    if (!code) return { status: 302, redirect: authErrorRedirect("invalid_state", provider), cookies: [clearStateCookie] };

    const redirect = safeRedirectPath(transaction.redirect);
    let firstPartyProfile = {};
    if (provider === "apple" && callback.user) {
      try {
        const appleUser = JSON.parse(String(callback.user));
        firstPartyProfile = {
          name: [appleUser.name?.firstName, appleUser.name?.lastName].filter(Boolean).join(" ").trim(),
          email: String(appleUser.email || ""),
        };
      } catch {}
    }

    try {
      const redirectUri = `${url.origin}/api/auth/callback/${provider}`;
      const profile = await exchangeOAuthCode(ctx.env, provider, code, redirectUri, transaction, firstPartyProfile, ctx.fetcher || fetch);
      const user = await upsertUserFromProfile(store(ctx), ctx.env, provider, profile);
      const destination = `${redirect}${redirect.includes("?") ? "&" : "?"}auth=success`;
      const cookies = [await issueSession(ctx, user), clearStateCookie];
      /* 셸 복귀만 바운스 페이지로 간다 — 302는 Capacitor 로컬 서버가 거부한다(위 주석).
         웹 경로는 지금까지처럼 302다. */
      if (isShellReturn(redirect)) return { status: 200, html: shellReturnPage(destination), cookies };
      return { status: 302, redirect: destination, cookies };
    } catch (error) {
      if (error?.code === "ACCOUNT_DELETION_PENDING") {
        return { status: 302, redirect: authErrorRedirect("deletion_pending", provider), cookies: [clearStateCookie] };
      }
      console.error(`${provider} OAuth callback failed`, { name: error?.name, message: error?.message });
      return { status: 302, redirect: authErrorRedirect("callback_error", provider), cookies: [clearStateCookie] };
    }
  }

  if (path === "/api/auth/dev-login" && method === "POST") {
    if (!devLoginAllowed(ctx.env)) return { status: 403, json: { error: "데모 로그인이 비활성화되어 있어요." } };
    const body = await ctx.readJson();
    const provider = String(body.provider || "");
    if (!PROVIDERS[provider]) return { status: 400, json: { error: "지원하지 않는 로그인 방식이에요." } };
    const name = String(body.name || "").trim().slice(0, 20);
    const email = String(body.email || "").trim().slice(0, 60).toLowerCase();
    if (!name) return { status: 400, json: { error: "이름을 입력해 주세요." } };

    // 같은 이름+이메일 조합이면 같은 데모 계정으로 다시 로그인되게 안정적인 ID를 만든다.
    const providerUserId = `dev-${base64UrlEncode(textEncoder.encode(`${name}|${email}`)).slice(0, 24)}`;
    const user = await upsertUserFromProfile(store(ctx), ctx.env, provider, { providerUserId, name, email, avatar: "" });
    return { status: 200, json: { user: publicUser(user) }, cookies: [await issueSession(ctx, user)] };
  }

  if ((path === "/api/auth/me" || path === "/api/auth/session") && method === "GET") {
    const user = await currentSessionUser(ctx);
    return { status: 200, json: { user: await publicSessionUser(ctx.env, user) } };
  }

  if (path === "/api/auth/logout" && method === "POST") {
    await revokeCurrentSession(ctx);
    return { status: 200, json: { ok: true }, cookies: [cookie(SESSION_COOKIE, "", { maxAgeSeconds: 0, secure: ctx.secure })] };
  }

  if (path === "/api/account/state" && method === "GET") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 동기화할 수 있어요." } };
    const record = typeof store(ctx).getAppState === "function" ? await store(ctx).getAppState(user.id) : null;
    return {
      status: 200,
      json: {
        state: record?.state || {},
        revision: Number(record?.revision || 0),
        updatedAt: Number(record?.updatedAt || 0),
      },
    };
  }

  if (path === "/api/account/state" && method === "PUT") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 동기화할 수 있어요." } };
    if (typeof store(ctx).getAppState !== "function" || typeof store(ctx).putAppState !== "function") {
      return { status: 503, json: { error: "동기화 저장소가 준비되지 않았어요." } };
    }
    const body = await ctx.readJson();
    if (String(body.userId || "") !== user.id) {
      return { status: 409, json: { error: "로그인 계정이 변경되어 동기화를 중단했습니다.", code: "ACCOUNT_CHANGED" } };
    }
    const state = normalizeSyncedAppState(body.state);
    if (!state) return { status: 413, json: { error: "동기화 데이터가 너무 크거나 올바르지 않아요." } };
    const existing = await store(ctx).getAppState(user.id);
    const serverRevision = Number(existing?.revision || 0);
    const baseRevision = Math.max(0, Number(body.baseRevision || 0));
    if (baseRevision !== serverRevision) {
      return {
        status: 409,
        json: {
          error: "다른 기기에서 데이터가 변경되었어요.",
          state: existing?.state || {},
          revision: serverRevision,
          updatedAt: Number(existing?.updatedAt || 0),
        },
      };
    }
    if (state.omwExecutionState && !PLAN_CONFIG[await resolveAccountPlan(ctx.env, user)].features.diaryStationery) {
      keepSavedStationery(state, existing?.state);
    }
    const record = {
      userId: user.id,
      state,
      revision: serverRevision + 1,
      updatedAt: Date.now(),
      deviceId: String(body.deviceId || "").slice(0, 80),
    };
    await store(ctx).putAppState(user.id, record);
    return { status: 200, json: { revision: record.revision, updatedAt: record.updatedAt } };
  }

  if (path === "/api/account/delete" && method === "POST") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 계정을 삭제할 수 있어요." } };
    if (user.role === "admin" || user.id === "admin:password") {
      return { status: 403, json: { error: "관리자 계정은 관리자 권한을 해제한 뒤 삭제해 주세요." } };
    }
    const body = await ctx.readJson();
    if (String(body.confirmation || "").trim() !== "계정 삭제") {
      return { status: 400, json: { error: "확인란에 ‘계정 삭제’를 정확히 입력해 주세요." } };
    }
    const userStore = store(ctx);
    if (typeof userStore.deleteIdentitiesByUserId !== "function" || typeof userStore.deleteSessionsByUserId !== "function") {
      return { status: 503, json: { error: "계정 삭제 저장소가 준비되지 않았습니다." } };
    }

    if (portOnePending(user)) return pendingPaymentResponse();
    const hasPaymentRecord = Boolean(user.billingKey || user.lastPaymentKey || user.lastOrderId || user.lastPaymentAt);
    if (hasPaymentRecord && !ctx.legalStore) {
      return { status: 503, json: { error: "법정 보관 저장소가 준비되지 않아 지금은 탈퇴를 처리할 수 없습니다." } };
    }

    if (user.billingKey && !billingConfig(ctx.env, userBillingProvider(user)).configured) {
      return { status: 503, json: { error: "정기결제 해지 설정을 확인할 수 없어 탈퇴를 중단했습니다. 고객지원에 문의해 주세요." } };
    }
    if (user.billingKey) {
      try {
        await revokeBillingKey(ctx.env, user, ctx.fetcher || fetch);
      } catch (error) {
        console.error("Billing cancellation before account deletion failed", { code: error?.code, message: error?.message });
        return { status: 502, json: { error: "정기결제 해지를 확인하지 못해 탈퇴를 중단했습니다. 잠시 후 다시 시도해 주세요." } };
      }
    }
    if (user.provider === "apple") {
      if (!user.appleRefreshToken) {
        return { status: 503, json: { error: "Apple 연결 해제 정보를 확인할 수 없어 탈퇴를 중단했습니다. 고객지원에 문의해 주세요." } };
      }
      try {
        await revokeAppleAuthorization(ctx.env, user.appleRefreshToken, ctx.fetcher || fetch);
      } catch (error) {
        console.error("Apple authorization revocation before account deletion failed", { name: error?.name, message: error?.message });
        return { status: 502, json: { error: "Apple 연결 해제를 확인하지 못해 탈퇴를 중단했습니다. 잠시 후 다시 시도해 주세요." } };
      }
    }

    const now = Date.now();
    if (hasPaymentRecord) {
      const retainedUntil = now + LEGAL_PAYMENT_RETENTION_MS;
      await ctx.legalStore.put({
        id: `payment_${randomId(28)}`,
        subjectRef: (await hmacSign(`legal-retention:${user.id}`, String(ctx.env.IDENTITY_SECRET || sessionSecret(ctx.env)))).slice(0, 32),
        email: user.email || "",
        recordType: "payment_and_contract",
        subscriptionStatus: user.subscriptionStatus || null,
        proSince: user.proSince || null,
        currentPeriodEnd: user.currentPeriodEnd || null,
        lastPaymentKey: user.lastPaymentKey || null,
        lastOrderId: user.lastOrderId || null,
        lastPaymentAt: user.lastPaymentAt || null,
        deletionRequestedAt: now,
        retainedUntil,
      }, retainedUntil);
    }

    const deletionScheduledAt = now + ACCOUNT_DELETION_GRACE_MS;
    const deleted = await withAiCreditUserLock(user.id, async () => {
      const latestUser = await userStore.getUser(user.id);
      if (!latestUser || (latestUser.status && latestUser.status !== "active")) return false;
      await ensureAiTrialAbuseMarker({
        store: userStore,
        userId: latestUser.id,
        usedAt: latestUser.aiCredits?.trial?.usedAt || latestUser.trialUsedAt,
        now,
      });
      await userStore.deleteIdentitiesByUserId(user.id);
      await userStore.deleteSessionsByUserId(user.id);
      if (typeof userStore.deleteAppState === "function") await userStore.deleteAppState(user.id);
      await userStore.putUser({
        id: user.id,
        status: "deletion_pending",
        deletionRequestedAt: now,
        deletionScheduledAt,
      }, { expiresAt: deletionScheduledAt });
      return true;
    });
    if (!deleted) return { status: 409, json: { error: "계정 상태가 변경되어 탈퇴 요청을 다시 확인해야 합니다." } };
    return {
      status: 202,
      json: { ok: true, deletionScheduledAt },
      cookies: [cookie(SESSION_COOKIE, "", { maxAgeSeconds: 0, secure: ctx.secure })],
    };
  }

  if (path === "/api/admin/login" && method === "POST") {
    const setting = await adminPasswordSetting(ctx);
    if (!setting && !ctx.env.ADMIN_PASSWORD) return { status: 503, json: { error: "관리자 로그인이 아직 설정되지 않았습니다." } };
    const body = await ctx.readJson();
    const supplied = String(body.password || "");
    if (!(await verifyAdminPassword(ctx, supplied))) return { status: 401, json: { error: "관리자 비밀번호가 올바르지 않습니다." } };
    const adminUser = { id: "admin:password", role: "admin" };
    return {
      status: 200,
      json: { user: { id: adminUser.id, name: "관리자", role: "admin", plan: "pro", provider: "password" } },
      cookies: [await issueSession(ctx, adminUser)],
    };
  }

  if (path === "/api/admin/password" && method === "POST") {
    const admin = await currentSessionUser(ctx);
    if (admin?.role !== "admin") return { status: 403, json: { error: "관리자만 비밀번호를 변경할 수 있습니다." } };
    if (typeof store(ctx).putSetting !== "function") return { status: 503, json: { error: "비밀번호 저장소가 준비되지 않았습니다." } };
    const body = await ctx.readJson();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    if (!(await verifyAdminPassword(ctx, currentPassword))) return { status: 401, json: { error: "현재 비밀번호가 올바르지 않습니다." } };
    if (newPassword.length < 16 || newPassword.length > 128) return { status: 400, json: { error: "새 비밀번호는 16자 이상 128자 이하로 설정해 주세요." } };
    if (!/[a-z]/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
      return { status: 400, json: { error: "영문 대문자·소문자, 숫자, 특수문자를 각각 1개 이상 포함해 주세요." } };
    }
    const salt = randomId(32);
    await store(ctx).putSetting("admin_password", {
      algorithm: "HMAC-SHA256-PEPPERED",
      salt,
      hash: await deriveAdminPasswordHash(ctx, newPassword, salt),
      updatedAt: Date.now(),
    });
    /* 값은 남기지 않는다 — 바뀌었다는 사실과 시각만으로 감사에 충분하다. */
    await recordAdminAction(ctx, admin, { action: "admin_password_change" });
    return { status: 200, json: { ok: true } };
  }

  /* ---------- 스토어 결제 (Google Play) ----------
     토스와 진실의 소유자가 반대다(docs/entitlement-schema-draft.md §0) — 결제를
     스토어가 시작·갱신하고 우리는 통보를 검증해 사본을 맞춘다. 두 라우트 모두
     GOOGLE_* 구성이 없으면 503으로 닫혀 있어, 콘솔 승인 전의 배포에서는 아무
     동작도 하지 않는다. 웹은 검증된 스토어 상태를 조회해 같은 계정의 Pro 권한을 결정한다. */

  if (path === "/api/billing/google/rtdn" && method === "POST") {
    /* Pub/Sub push 인증: 엔드포인트 URL에 심은 공유 토큰을 상수 시간으로 비교한다.
       [확인 필요] 콘솔 연결 라운드에서 OIDC 푸시 인증으로 올리는 것을 검토한다. */
    const pushToken = String(ctx.env.GOOGLE_RTDN_PUSH_TOKEN || "");
    if (!pushToken) return { status: 503, json: { error: "스토어 알림 수신이 아직 구성되지 않았습니다." } };
    if (!timingSafeEqualText(String(ctx.url.searchParams.get("token") || ""), pushToken)) {
      return { status: 401, json: { error: "인증되지 않은 알림입니다." } };
    }
    let envelope;
    try {
      envelope = parseRtdnEnvelope(await ctx.readJson());
    } catch {
      return { status: 400, json: { error: "알림 형식이 올바르지 않습니다." } };
    }
    const expectedPackage = String(ctx.env.GOOGLE_PLAY_PACKAGE_NAME || "");
    if (expectedPackage && envelope.packageName && envelope.packageName !== expectedPackage) {
      return { status: 400, json: { error: "다른 앱의 알림입니다." } };
    }
    /* 어떤 결과든 200 — Pub/Sub는 200이 아니면 같은 알림을 계속 재전송한다.
       중복·미지원 유형·verify 전 도착(deferred)은 전부 정상 경로다.
       저장 실패(BILLING_DB 미바인딩 등)만 5xx로 돌려 재전송을 유도한다 —
       기록하지 못한 알림을 200으로 삼키면 그 통보는 영영 사라진다. */
    try {
      const result = await processGoogleRtdn(entitlementStore(ctx.env), envelope, Date.now());
      return { status: 200, json: { ok: true, outcome: result.outcome } };
    } catch (error) {
      return { status: Number(error.status) || 500, json: { error: "알림을 저장하지 못했습니다." } };
    }
  }

  if (path === "/api/billing/google/verify" && method === "POST") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 이용할 수 있어요." } };
    const config = googlePlayConfig(ctx.env);
    if (!config.configured) return { status: 503, json: { error: "스토어 결제 검증이 아직 구성되지 않았습니다." } };
    const body = await ctx.readJson();
    const purchaseToken = String(body.purchaseToken || "").trim();
    if (!purchaseToken || purchaseToken.length > 4096) {
      return { status: 400, json: { error: "purchaseToken이 필요합니다." } };
    }
    try {
      const result = await verifyGooglePurchase({
        config,
        store: entitlementStore(ctx.env),
        fetcher: ctx.fetcher || fetch,
        userId: user.id,
        purchaseToken,
        now: Date.now(),
      });
      return { status: 200, json: { ok: true, entitlement: publicEntitlement(result.entitlement), access: result.access } };
    } catch (error) {
      const status = Number(error.status) || 502;
      return { status, json: { error: error.publicMessage || "구매 검증에 실패했습니다.", code: error.code || "VERIFY_FAILED" } };
    }
  }

  if (path === "/api/billing/subscribe" && method === "POST") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 이용할 수 있어요." } };
    if (!demoBillingAllowed(ctx.env)) return { status: 409, json: { error: "결제창에서 카드 등록을 먼저 완료해 주세요." } };
    const now = Date.now();
    if (user.plan === "trial") user.trialEndedAt = now;
    user.plan = "pro";
    user.proSince = user.proSince || now;
    user.subscriptionStatus = "active";
    user.currentPeriodEnd = addBillingMonth(now);
    await store(ctx).putUser(user);
    return { status: 200, json: { user: publicUser(user) } };
  }

  if (path === "/api/billing/config" && method === "GET") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 이용할 수 있어요." } };
    const config = billingConfig(ctx.env);
    const customerKey = await ensureCustomerKey(ctx, user);
    return {
      status: 200,
      json: {
        configured: config.configured,
        enabled: config.enabled,
        environment: config.environment,
        clientKey: config.enabled ? config.clientKey || null : null,
        ...(config.enabled && config.provider === "portone" ? {
          provider: "portone", storeId: config.storeId, channelKey: config.channelKey,
          issueId: await portOneIssueId(ctx.env, user, randomId(10)),
          nextPaymentDate: new Date(addBillingMonth(Date.now(), KST_OFFSET) + KST_OFFSET).toISOString().slice(0, 10),
        } : {}),
        customerKey,
        demo: demoBillingAllowed(ctx.env),
      },
    };
  }

  if (path === "/api/billing/status" && method === "GET") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 이용할 수 있어요." } };
    if (portOnePending(user)) {
      await settlePortOneOrder(ctx, user, user.pendingRenewalOrderId || user.pendingOrderId);
      return { status: 200, json: { user: await publicSessionUser(ctx.env, user), pending: portOnePending(user) } };
    }
    if (!billingConfig(ctx.env).enabled && !user.pendingOrderId) return { status: 200, json: { user: await publicSessionUser(ctx.env, user), pending: false } };
    const ledger = billingLedger(ctx.env);
    const order = user.pendingOrderId
      ? await ledger.getPaymentOrder(user.pendingOrderId)
      : await ledger.getOpenInitialOrder(user.id);
    if (!order || order.userId !== user.id || order.customerKey !== user.customerKey) {
      return { status: 200, json: { user: await publicSessionUser(ctx.env, user), pending: false } };
    }
    const result = order.status === "succeeded"
      ? { status: "succeeded", payment: { status: "DONE", type: "BILLING", totalAmount: order.amount, orderId: order.orderId, paymentKey: order.paymentKey, approvedAt: new Date(order.completedAt).toISOString() } }
      : ["pending", "unknown"].includes(order.status)
        ? await recoverInitialPayment(ctx.env, order, user, ctx.fetcher || fetch)
        : { status: order.status };
    if (result.status === "succeeded") {
      const approvedAt = Date.parse(String(result.payment.approvedAt || ""));
      const completedAt = Number.isFinite(approvedAt) ? approvedAt : order.completedAt || Date.now();
      await ledger.markOrderSucceeded({ orderId: order.orderId, paymentKey: result.payment.paymentKey, now: completedAt, metadata: { recovered: true } });
      applySuccessfulPayment(user, result.payment, completedAt);
      user.pendingOrderId = null;
      await store(ctx).putUser(user);
    } else if (result.status === "failed") {
      await ledger.markOrderFailed({ orderId: order.orderId, failureCode: result.code || "PAYMENT_NOT_SUCCEEDED", now: Date.now() });
      user.pendingOrderId = null;
      user.subscriptionStatus = "payment_failed";
      await store(ctx).putUser(user);
    }
    return { status: 200, json: { user: await publicSessionUser(ctx.env, user), pending: !["succeeded", "failed", "cancelled"].includes(result.status) } };
  }

  if (path === "/api/billing/activate" && method === "POST") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 이용할 수 있어요." } };
    const body = await ctx.readJson();
    const config = billingConfig(ctx.env);
    const portOne = config.provider === "portone";
    const authKey = String((portOne ? body.billingKey : body.authKey) || "");
    const serverCustomerKey = user.customerKey;
    const customerKey = portOne ? serverCustomerKey : String(body.customerKey || "");
    const issueId = String(body.issueId || "");
    if (!authKey || !customerKey || customerKey !== user.customerKey) return { status: 400, json: { error: "자동결제 인증 정보가 올바르지 않습니다." } };
    if (!config.enabled) return { status: 503, json: { error: "결제 운영 승인이 완료되지 않았습니다." } };
    if (portOne && (authKey.length > 256 || /[\s/?#]/.test(authKey) || /^\.{1,2}$/.test(authKey) || !/^[A-Za-z0-9_-]{10}_[A-Za-z0-9_-]{16}$/.test(issueId)
      || !timingSafeEqualText(issueId, await portOneIssueId(ctx.env, user, issueId.slice(0, 10))))) {
      return { status: 400, json: { error: "이 계정에서 시작한 카드 등록인지 확인할 수 없습니다." } };
    }
    if (user.billingKey && user.subscriptionStatus === "past_due" && (portOne || userBillingProvider(user) === "portone")) {
      return { status: 409, json: { error: "기존 구독의 갱신을 처리하고 있습니다. 새 구독을 시작하기 전에 기존 구독을 확인해 주세요." } };
    }
    if (user.subscriptionStatus === "active" && user.billingKey) return { status: 200, json: { user: publicUser(user), alreadyActive: true } };
    if (!user.billingKey && await resolveAccountPlan(ctx.env, user) === "pro") return { status: 200, json: { user: { ...publicUser(user), plan: "pro" }, alreadyActive: true } };
    if (user.pendingRenewalOrderId) return { status: 409, json: { error: "정기결제 결과를 확인하고 있습니다. 새 구독을 시작하기 전에 고객지원에 문의해 주세요.", code: "PAYMENT_RESULT_UNKNOWN" } };
    const ledger = billingLedger(ctx.env);
    const amount = PLAN_CONFIG.pro.priceKRW;
    const account = await ledger.getOrCreateBillingAccount({ userId: user.id, customerKey: serverCustomerKey, now: Date.now() });
    const order = await ledger.createOrReusePaymentOrder({
      userId: user.id,
      customerKey: account.customerKey,
      purpose: "initial_subscription",
      amount,
      currency: "KRW",
      logicalRequestKey: portOne ? `portone:${authKey}` : authKey,
      provider: portOne ? "portone" : "toss",
      now: Date.now(),
    });
    const fetcher = ctx.fetcher || fetch;

    const applyLedgerSuccess = async (payment, recovered = false) => {
      const validated = validateInitialPayment(payment, { orderId: order.orderId, customerKey: account.customerKey, amount });
      const approvedAt = Date.parse(String(validated.approvedAt || ""));
      const completedAt = Number.isFinite(approvedAt) ? approvedAt : order.completedAt || Date.now();
      await ledger.markOrderSucceeded({ orderId: order.orderId, paymentKey: validated.paymentKey, now: completedAt, metadata: { recovered } });
      applySuccessfulPayment(user, validated, completedAt);
      await store(ctx).putUser(user);
      return { status: 200, json: { user: publicUser(user), ...(recovered ? { recovered: true } : {}) } };
    };

    if (order.status === "succeeded") {
      if (portOne && user.pendingOrderId !== order.orderId) {
        return { status: 409, json: { error: "이미 처리한 카드 등록입니다. 새로 시작해 주세요." } };
      }
      return applyLedgerSuccess({ status: "DONE", type: "BILLING", totalAmount: order.amount, currency: order.currency, orderId: order.orderId, customerKey: order.customerKey, paymentKey: order.paymentKey, approvedAt: new Date(order.completedAt).toISOString() }, true);
    }
    if (order.status === "failed") {
      return { status: 409, json: { error: "이미 실패한 결제 주문입니다. 결제창을 다시 시작해 주세요.", code: "PAYMENT_ORDER_FAILED", orderId: order.orderId } };
    }
    if (order.status === "pending" || order.status === "unknown") {
      const recovered = await recoverInitialPayment(ctx.env, order, user, fetcher);
      if (recovered.status === "succeeded") return applyLedgerSuccess(recovered.payment, true);
      if (recovered.status === "failed") {
        await ledger.markOrderFailed({ orderId: order.orderId, failureCode: recovered.code, failureMessage: "결제사 조회 결과가 완료 상태가 아닙니다.", now: Date.now() });
        if (portOne && user.pendingOrderId === order.orderId) {
          user.pendingOrderId = null;
          user.subscriptionStatus = "payment_failed";
          await store(ctx).putUser(user);
        }
        return { status: 402, json: { error: "최초 결제가 완료되지 않았습니다.", code: recovered.code, orderId: order.orderId } };
      }
      return { status: 409, json: { error: "결제 결과를 확인하는 중입니다. 잠시 후 같은 요청을 다시 시도해 주세요.", code: "PAYMENT_RESULT_UNKNOWN", orderId: order.orderId } };
    }

    if (!await ledger.claimPaymentOrder({ orderId: order.orderId, now: Date.now() })) {
      return { status: 409, json: { error: "결제 결과를 확인하는 중입니다. 잠시 후 다시 확인해 주세요.", code: "PAYMENT_RESULT_UNKNOWN", orderId: order.orderId } };
    }
    user.pendingOrderId = order.orderId;
    user.subscriptionStatus = "pending";
    // 포트원에서는 검증된 카드와 주문을 함께 저장해야 미확인 주문을 대조할 수 있다.
    if (!portOne) await store(ctx).putUser(user);

    let chargeStarted = false;
    try {
      // 새 인증은 사용자가 이번에 선택한 카드다. 이전 실패의 빌링키를 재사용하지 않는다.
      const issued = portOne
        ? await verifyPortOneBillingKey(ctx.env, { billingKey: authKey, customerKey: account.customerKey, issueId, fetcher })
        : await tossBillingRequest(ctx.env, "/v1/billing/authorizations/issue", {
          body: { authKey, customerKey: account.customerKey },
          idempotencyKey: `${order.idempotencyKey}_issue`,
          fetcher,
        });
      if (!issued.billingKey) throw paymentValidationError("BILLING_KEY_MISSING", "빌링키를 발급받지 못했습니다.");
      if (issued.customerKey && issued.customerKey !== account.customerKey) throw paymentValidationError("BILLING_CUSTOMER_MISMATCH", "빌링키의 customerKey가 현재 사용자와 일치하지 않습니다.");
      user.billingKey = portOne ? await sealPortOneKey(ctx.env, user, issued.billingKey) : issued.billingKey;
      user.billingProvider = portOne ? "portone" : "toss";
      await ledger.recordBillingKeyFingerprint({ userId: user.id, billingKeyFingerprint: await fingerprint(issued.billingKey), now: Date.now() });
      await store(ctx).putUser(user);

      chargeStarted = true;
      const payment = await chargeSubscription(ctx.env, user, {
        orderId: order.orderId, idempotencyKey: order.idempotencyKey, fetcher, customer: issued.customer,
      });
      return await applyLedgerSuccess(payment);
    } catch (error) {
      // 발급 검증 전에는 청구가 발생하지 않는다. 청구가 시작된 뒤에는 원거래를 확인해야 한다.
      const ambiguous = portOne ? chargeStarted : error.ambiguous;
      const recovered = portOne && !chargeStarted
        ? { status: "failed" } : await recoverInitialPayment(ctx.env, order, user, fetcher);
      if (recovered.status === "succeeded") return applyLedgerSuccess(recovered.payment, true);
      const now = Date.now();
      if (recovered.status === "failed" || !ambiguous) {
        await ledger.markOrderFailed({ orderId: order.orderId, failureCode: error.code || recovered.code || "BILLING_ERROR", failureMessage: portOne ? "카드 등록 또는 결제 확인 실패" : error.message, now });
        if (portOne) user.pendingOrderId = null;
        user.subscriptionStatus = "payment_failed";
      } else {
        await ledger.markOrderUnknown({ orderId: order.orderId, failureCode: error.code || "BILLING_RESULT_UNKNOWN", failureMessage: "결제 결과를 확인하지 못했습니다.", now });
        user.subscriptionStatus = "payment_unknown";
      }
      user.paymentFailure = { code: error.code || "BILLING_ERROR", at: now };
      await store(ctx).putUser(user);
      if (recovered.status === "failed" || !ambiguous) throw error;
      return { status: 409, json: { error: "결제 결과를 확인하는 중입니다. 잠시 후 같은 요청을 다시 시도해 주세요.", code: "PAYMENT_RESULT_UNKNOWN", orderId: order.orderId } };
    }
  }

  if (path === "/api/billing/cancel" && method === "POST") {
    const user = await currentSessionUser(ctx);
    if (!user) return { status: 401, json: { error: "로그인 후 이용할 수 있어요." } };
    if (portOnePending(user) || ["pending", "payment_unknown"].includes(user.subscriptionStatus)) {
      return { status: 409, json: { error: "결제 결과를 먼저 확인해야 합니다. 새로고침 후 다시 시도하거나 고객지원에 문의해 주세요.", code: "PAYMENT_RESULT_UNKNOWN" } };
    }
    if (!user.billingKey && (await publicSessionUser(ctx.env, user)).billingProvider === "google_play") {
      return { status: 409, json: { error: "Google Play에서 시작한 구독은 Google Play 정기 결제에서 해지해 주세요.", code: "MANAGE_IN_GOOGLE_PLAY" } };
    }
    if (user.billingKey && !billingConfig(ctx.env, userBillingProvider(user)).configured) {
      return { status: 503, json: { error: "결제사 해지 설정을 확인할 수 없어 구독 상태를 유지했습니다." } };
    }
    if (user.billingKey) {
      try {
        await revokeBillingKey(ctx.env, user, ctx.fetcher || fetch);
      } catch {
        return { status: 502, json: { error: "결제사에서 해지를 확인하지 못해 구독 상태를 유지했습니다. 잠시 후 다시 시도해 주세요." } };
      }
    }
    user.billingKey = null;
    user.subscriptionStatus = "canceled";
    /* 해지해도 이미 낸 기간까지는 PRO다. 남은 기간이 없을 때만 즉시 만료로 내린다.
       판정 자체는 resolveEffectivePlan이 currentPeriodEnd를 보고 하므로, 여기서 저장하는
       plan은 힌트다 — 크론이 늦게 돌아도 권한이 남지 않는 이유가 그것이다. */
    if (!user.currentPeriodEnd || Number(user.currentPeriodEnd) <= Date.now()) user.plan = "expired";
    await store(ctx).putUser(user);
    return { status: 200, json: { user: publicUser(user) } };
  }

  /* 관리 화면 상단 지표. 서버가 실제로 가진 것만 센다 — 회원 레코드와 KV 퍼널 카운터.
     ponytail: 전 회원을 읽으므로 요청당 KV 읽기가 회원 수에 비례한다. 수천 명을 넘기면
     크론이 하루 한 번 집계해 settings에 넣고 여기서는 그것만 읽는다. */
  if (path === "/api/admin/stats" && method === "GET") {
    const admin = await currentSessionUser(ctx);
    if (admin?.role !== "admin") return { status: 403, json: { error: "관리자만 볼 수 있어요." } };
    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;
    const users = await store(ctx).listUsers();
    const plans = { pro: 0, free: 0 };
    const providers = {};
    let joined7 = 0, joined30 = 0, active7 = 0, trialEver = 0;
    for (const user of users) {
      const plan = resolveEffectivePlan(user, now);
      plans[plan] = (plans[plan] || 0) + 1;
      providers[user.provider || "unknown"] = (providers[user.provider || "unknown"] || 0) + 1;
      if (now - Number(user.createdAt || 0) < 7 * DAY) joined7 += 1;
      if (now - Number(user.createdAt || 0) < 30 * DAY) joined30 += 1;
      if (now - Number(user.lastLoginAt || 0) < 7 * DAY) active7 += 1;
      if (user.trialStartedAt) trialEver += 1;
    }
    // 퍼널 카운터는 KST 일자 키(funnel:YYYY-MM-DD)로 90일 보관된다. 최근 30일을 합친다.
    const funnel = {};
    const kv = ctx.env?.USERS_KV;
    if (kv) {
      const days = Array.from({ length: 30 }, (_, i) => new Date(now + 9 * 3600 * 1000 - i * DAY).toISOString().slice(0, 10));
      const buckets = await Promise.all(days.map((day) => kv.get(`funnel:${day}`, "json").catch(() => null)));
      for (const counts of buckets) for (const [step, n] of Object.entries(counts || {})) funnel[step] = (funnel[step] || 0) + Number(n || 0);
    }
    return { status: 200, json: { total: users.length, plans, providers, joined7, joined30, active7, trialEver, funnel, generatedAt: now } };
  }

  if (path === "/api/admin/users" && method === "GET") {
    const user = await currentSessionUser(ctx);
    if (user?.role !== "admin") return { status: 403, json: { error: "관리자만 볼 수 있어요." } };
    /* 한 페이지씩 읽는다. 전 회원을 한 번에 읽으면 요청 하나에 붙는 왕복이 회원 수에
       비례해 늘어, 회원이 늘었을 때 서비스보다 관리 화면이 먼저 죽는다. */
    const requested = Number(ctx.url.searchParams.get("limit") || 0);
    const limit = Math.min(Math.max(requested || ADMIN_PAGE_SIZE, 1), ADMIN_PAGE_SIZE);
    const page = await store(ctx).listUsersPage({ cursor: ctx.url.searchParams.get("cursor") || undefined, limit });
    const publicUsers = page.users.map(publicUser);
    return { status: 200, json: { users: publicUsers, cursor: page.cursor ?? null, total: page.total } };
  }

  if (path === "/api/admin/users/update" && method === "POST") {
    const admin = await currentSessionUser(ctx);
    if (admin?.role !== "admin") return { status: 403, json: { error: "관리자만 수정할 수 있어요." } };
    const body = await ctx.readJson();
    const target = await store(ctx).getUser(String(body.id || ""));
    if (!target) return { status: 404, json: { error: "회원을 찾을 수 없어요." } };
    /* 바뀌기 전 값을 여기서 붙잡는다. 아래에서 target을 제자리 수정하므로
       putUser 뒤에는 이전 값을 알 수 없다. */
    if (body.plan && portOnePending(target)) return pendingPaymentResponse();
    const previousPlan = target.plan;
    const previousRole = target.role;

    if (body.plan === "pro" && target.plan !== "pro") {
      target.plan = "pro";
      target.proSince = Date.now();
      target.subscriptionStatus = target.billingKey ? "active" : "complimentary";
    } else if (body.plan === "expired") {
      if (target.billingKey && !billingConfig(ctx.env, userBillingProvider(target)).configured) {
        return { status: 503, json: { error: "결제사 해지 설정을 확인할 수 없어 회원 구독을 유지했습니다." } };
      }
      if (target.billingKey) {
        try {
          await revokeBillingKey(ctx.env, target, ctx.fetcher || fetch);
        } catch {
          return { status: 502, json: { error: "결제사 해지를 확인하지 못해 회원 구독을 유지했습니다." } };
        }
      }
      target.plan = "expired";
      target.proSince = null;
      target.billingKey = null;
      target.subscriptionStatus = "canceled";
      target.currentPeriodEnd = Date.now();
      target.paymentGraceUntil = null;
    }
    if (body.role === "admin" || body.role === "member") {
      target.role = body.role;
      target.roleSource = body.role === "admin" ? "manual" : "default";
    }

    await store(ctx).putUser(target);

    /* 저장이 끝난 뒤에만 남긴다. 위의 해지 분기는 502·503으로 되돌아갈 수 있고,
       그때는 아무것도 바뀌지 않았으므로 이력도 없어야 한다.
       바뀐 항목마다 한 줄이다 — "누가 관리자가 됐나"를 plan 변경과 섞지 않는다. */
    if (target.plan !== previousPlan) {
      await recordAdminAction(ctx, admin, {
        action: "user_plan_change",
        target_user_id: target.id,
        previous_value: previousPlan,
        new_value: target.plan,
      });
    }
    if (target.role !== previousRole) {
      await recordAdminAction(ctx, admin, {
        action: "user_role_change",
        target_user_id: target.id,
        previous_value: previousRole,
        new_value: target.role,
      });
    }
    return { status: 200, json: { user: publicUser(target) } };
  }

  return null;
}

function portOnePending(user) {
  return [user.pendingOrderId, user.pendingRenewalOrderId].some(id => id?.startsWith("omw_p1_"));
}

function pendingPaymentResponse() {
  return { status: 409, json: { code: "PAYMENT_RESULT_UNKNOWN", error: "결제 결과를 확인한 뒤 다시 시도해 주세요." } };
}

// 갱신은 청구 전에 D1에 주문을 선점한다. 응답이 유실되면 멱등 키 만료 후에도 조회만 한다.
async function renewPortOne(ctx, user, now) {
  const ledger = billingLedger(ctx.env);
  const order = await ledger.createOrReusePaymentOrder({
    userId: user.id, customerKey: user.customerKey, purpose: "renewal", provider: "portone",
    amount: PLAN_CONFIG.pro.priceKRW, now,
    logicalRequestKey: `portone:${user.currentPeriodEnd}:${user.paymentRetryCount || 0}`,
  });
  // 카드 조회만 실패한 경우 승인 대기로 전환하지 않는다. 다음 실행에서 조회를 재시도할 수 있다.
  let card;
  if (order.status === "created") {
    card = await verifyPortOneBillingKey(ctx.env, {
      billingKey: await openPortOneKey(ctx.env, user), customerKey: user.customerKey, renewal: true, fetcher: ctx.fetcher,
    });
    if (!await ledger.claimPaymentOrder({ orderId: order.orderId, now })) return "unknown";
  }
  user.pendingRenewalOrderId = order.orderId;
  await ctx.store.putUser(user);
  if (order.status !== "created") return settlePortOneOrder(ctx, user, order.orderId, now);
  let payment;
  try {
    payment = await chargeSubscription(ctx.env, user, {
      orderId: order.orderId, idempotencyKey: order.idempotencyKey, fetcher: ctx.fetcher, customer: card.customer,
    });
  } catch {
    return settlePortOneOrder(ctx, user, order.orderId, now);
  }
  return settlePortOneOrder(ctx, user, order.orderId, now, payment);
}

async function settlePortOneOrder(ctx, user, orderId, now = Date.now(), verifiedPayment = null) {
  const ledger = billingLedger(ctx.env);
  const order = await ledger.getPaymentOrder(orderId);
  if (!order || !orderId.startsWith("omw_p1_") || userBillingProvider(user) !== "portone"
    || order.userId !== user.id || order.customerKey !== user.customerKey || order.currency !== "KRW"
    || order.amount !== PLAN_CONFIG.pro.priceKRW || !user.billingKey) return "unknown";
  const renewal = order.purpose === "renewal";
  const pending = renewal ? "pendingRenewalOrderId" : "pendingOrderId";
  if (user[pending] !== orderId) return "unknown";
  const result = verifiedPayment ? { status: "succeeded", payment: verifiedPayment }
    : order.status === "failed" ? { status: "failed", code: order.failureCode }
    : await recoverInitialPayment(ctx.env, order, user, ctx.fetcher);
  if (result.status === "succeeded") {
    const payment = validateInitialPayment(result.payment, order);
    await ledger.markOrderSucceeded({ orderId, paymentKey: payment.paymentKey, now: Date.parse(payment.approvedAt), metadata: { recovered: !verifiedPayment } });
    applySuccessfulPayment(user, payment, now);
  } else if (result.status === "failed") {
    await ledger.markOrderFailed({ orderId, failureCode: result.code, now });
    user[pending] = null;
    user.paymentFailure = { code: result.code, at: now };
    user.subscriptionStatus = "payment_failed";
    if (renewal && result.code !== "CANCELLED") {
      user.paymentGraceUntil ||= now + PAYMENT_FAILURE_GRACE_MS;
      user.paymentRetryCount = (user.paymentRetryCount || 0) + 1;
      if (user.paymentRetryCount < MAX_PAYMENT_RETRIES) {
        user.subscriptionStatus = "past_due";
        user.nextPaymentRetryAt = now + PAYMENT_RETRY_INTERVAL_MS;
      } else user.nextPaymentRetryAt = null;
    }
  } else {
    if (order.status === "pending") await ledger.markOrderUnknown({ orderId, failureCode: "PORTONE_PAYMENT_UNCONFIRMED", now });
    return "unknown";
  }
  await ctx.store.putUser(user);
  return result.status;
}

export async function handlePortOneWebhook(ctx, headers, raw) {
  const { env } = ctx;
  if (!portOneConfig(env).configured || !env.BILLING_DB || !env.PORTONE_WEBHOOK_SECRET) return 503;
  const event = await verifiedPortOneEvent(env, headers, raw);
  if (!event) return 401;
  const id = event.data.paymentId;
  if (!["Transaction.Paid", "Transaction.Failed", "Transaction.Cancelled", "Transaction.PartialCancelled"].includes(event.type)
    || typeof id !== "string" || !id.startsWith("omw_p1_")) return 204;
  const ledger = billingLedger(env);
  const order = await ledger.getPaymentOrder(id);
  if (!order) return 204;
  // 환불은 결제 승인과 분리한다. 운영자가 원거래와 취소 내역을 대조하기 위한 기록만 남긴다.
  if (event.type.endsWith("Cancelled") && order.status === "succeeded") {
    await ledger.appendBillingEvent({ orderId: id, eventType: "review_" + event.type, deduplicationKey: headers.get("webhook-id"), now: Date.now() });
    return 204;
  }
  if (["failed", "cancelled"].includes(order.status)) return 204;
  const user = await ctx.store.getUser(order.userId);
  if (!user || ![user.pendingOrderId, user.pendingRenewalOrderId].includes(id)) {
    return order.status === "succeeded" ? 204 : 503;
  }
  // 서명된 메시지도 권한 부여의 근거로 직접 사용하지 않고 서버에서 거래를 다시 조회한다.
  return await settlePortOneOrder(ctx, user, id) === "unknown" ? 503 : 204;
}

export async function renewDueSubscriptions({ env, store: userStore, now = Date.now(), fetcher = fetch }) {
  const users = await userStore.listUsers();
  let processed = 0;
  let renewed = 0;
  let failed = 0;
  let retrying = 0;
  for (const user of users) {
    // 해지한 구독의 기간이 끝났다. 여기서 저장 값을 맞춰 두지만, 권한 판정은 이미
    // resolveEffectivePlan이 currentPeriodEnd로 하고 있으므로 크론이 늦어도 새지 않는다.
    if (user.subscriptionStatus === "canceled" && user.plan === "pro" && Number(user.currentPeriodEnd || 0) <= now) {
      user.plan = "expired";
      await userStore.putUser(user);
      processed += 1;
      continue;
    }
    if (portOnePending(user) && user.billingKey && env.BILLING_DB) {
      const renewal = Boolean(user.pendingRenewalOrderId);
      processed += 1;
      try {
        const result = await settlePortOneOrder({ env, store: userStore, fetcher }, user, user.pendingRenewalOrderId || user.pendingOrderId, now);
        if (result === "succeeded") { if (renewal) renewed += 1; }
        else if (result === "failed" && user.subscriptionStatus === "payment_failed") failed += 1;
        else retrying += 1;
      } catch { retrying += 1; }
      continue;
    }
    if (!billingConfig(env, userBillingProvider(user)).enabled) continue;
    if (!["active", "past_due"].includes(user.subscriptionStatus) || !user.billingKey) continue;
    if (user.subscriptionStatus === "active" && Number(user.currentPeriodEnd || 0) > now) continue;
    if (user.subscriptionStatus === "past_due" && Number(user.nextPaymentRetryAt || 0) > now) continue;
    processed += 1;
    if (userBillingProvider(user) === "portone") {
      try {
        const result = await renewPortOne({ env, store: userStore, fetcher }, user, now);
        if (result === "succeeded") renewed += 1;
        else if (result === "failed" && user.subscriptionStatus === "payment_failed") failed += 1;
        else retrying += 1;
      } catch {
        // 주문 또는 저장소 오류는 카드 거절로 처리하지 않는다.
        retrying += 1;
      }
      continue;
    }
    // KV의 읽기가 겹쳐도 같은 기간은 같은 주문과 멱등 키로 청구한다.
    user.pendingRenewalOrderId = user.pendingRenewalOrderId || `omw_renew_${(await fingerprint(`${user.id}:${user.customerKey}:${user.currentPeriodEnd}`)).slice(0, 40)}`;
    const order = { orderId: user.pendingRenewalOrderId, customerKey: user.customerKey, amount: PLAN_CONFIG.pro.priceKRW };
    await userStore.putUser(user);
    try {
      const payment = validateInitialPayment(await chargeSubscription(env, user, {
        orderId: order.orderId, idempotencyKey: `renew_${order.orderId}`, fetcher,
      }), order);
      applySuccessfulPayment(user, payment, now);
      renewed += 1;
    } catch (error) {
      const recovered = await recoverInitialPayment(env, order, user, fetcher);
      if (recovered.status === "succeeded") {
        applySuccessfulPayment(user, recovered.payment, now);
        renewed += 1;
      } else {
        const retryCount = Number(user.paymentRetryCount || 0) + 1;
        user.paymentRetryCount = retryCount;
        user.paymentFailure = { code: error.code || "BILLING_ERROR", at: now };
        /* 유예 창은 첫 실패에 한 번만 연다. 재시도마다 다시 열면 실패가 반복되는 계정이
           영원히 PRO로 남는다. 창이 닫히는 시점은 resolveEffectivePlan이 본다. */
        user.paymentGraceUntil = Number(user.paymentGraceUntil || 0) || now + PAYMENT_FAILURE_GRACE_MS;
        if (retryCount >= MAX_PAYMENT_RETRIES) {
          /* 재시도를 다 써도 plan은 "pro"로 남긴다 — 유예가 남아 있으면 아직 PRO이기 때문이다.
             차단 시점은 저장 값이 아니라 paymentGraceUntil이 정한다. */
          user.subscriptionStatus = "payment_failed";
          user.plan = "pro";
          user.nextPaymentRetryAt = null;
          failed += 1;
        } else {
          user.subscriptionStatus = "past_due";
          user.plan = "pro";
          user.nextPaymentRetryAt = now + PAYMENT_RETRY_INTERVAL_MS;
          retrying += 1;
        }
      }
    }
    await userStore.putUser(user);
  }
  return { processed, renewed, failed, retrying };
}

export async function purgeDueAccountDeletions({ store: userStore, now = Date.now() }) {
  const users = await userStore.listUsers();
  let purged = 0;
  for (const user of users) {
    if (user.status !== "deletion_pending" || Number(user.deletionScheduledAt || 0) > now) continue;
    if (typeof userStore.deleteIdentitiesByUserId === "function") await userStore.deleteIdentitiesByUserId(user.id);
    if (typeof userStore.deleteSessionsByUserId === "function") await userStore.deleteSessionsByUserId(user.id);
    if (typeof userStore.deleteAppState === "function") await userStore.deleteAppState(user.id);
    if (typeof userStore.deleteUser === "function") await userStore.deleteUser(user.id);
    purged += 1;
  }
  return { purged };
}

export function parseCookies(header) {
  const cookies = {};
  String(header || "")
    .split(";")
    .forEach((part) => {
      const index = part.indexOf("=");
      if (index > 0) cookies[part.slice(0, index).trim()] = part.slice(index + 1).trim();
    });
  return cookies;
}

// Cloudflare KV 저장소 (없으면 인메모리 폴백 — 배포 전 KV 바인딩 권장)
const memoryUsers = new Map();
const memorySettings = new Map();
const memoryIdentities = new Map();
const memorySessions = new Map();
const memoryOAuthTransactions = new Map();
const memoryAppStates = new Map();

function identityStorageKey(provider, providerUserId) {
  return `identity:${provider}:${encodeURIComponent(providerUserId)}`;
}

export function createKvStore(kv) {
  if (!kv) {
    return {
      async getUser(id) {
        return memoryUsers.get(id) || null;
      },
      async putUser(user) {
        memoryUsers.set(user.id, user);
      },
      async listUsers() {
        return [...memoryUsers.values()];
      },
      async listUsersPage({ cursor, limit = ADMIN_PAGE_SIZE } = {}) {
        /* KV가 키 이름 순으로 주는 것을 흉내 낸다 — 화면이 보게 될 순서와 같아야
           테스트가 실제 동작을 검증한다. */
        const ids = [...memoryUsers.keys()].sort();
        const start = cursor ? ids.indexOf(cursor) : 0;
        const from = start < 0 ? ids.length : start;
        const slice = ids.slice(from, from + limit);
        const next = from + limit < ids.length ? ids[from + limit] : null;
        return { users: slice.map((id) => memoryUsers.get(id)).filter(Boolean), cursor: next, total: ids.length };
      },
      async deleteUser(id) {
        memoryUsers.delete(id);
      },
      async getAppState(userId) {
        return memoryAppStates.get(userId) || null;
      },
      async putAppState(userId, record) {
        memoryAppStates.set(userId, record);
      },
      async deleteAppState(userId) {
        memoryAppStates.delete(userId);
      },
      async getIdentity(provider, providerUserId) {
        return memoryIdentities.get(identityStorageKey(provider, providerUserId)) || null;
      },
      async putIdentity(identity) {
        memoryIdentities.set(identityStorageKey(identity.provider, identity.providerUserId), identity);
      },
      async deleteIdentitiesByUserId(userId) {
        for (const [key, identity] of memoryIdentities) if (identity.userId === userId) memoryIdentities.delete(key);
      },
      async getSession(id) {
        return memorySessions.get(id) || null;
      },
      async putSession(session) {
        memorySessions.set(session.id, session);
      },
      async deleteSession(id) {
        memorySessions.delete(id);
      },
      async deleteSessionsByUserId(userId) {
        for (const [key, session] of memorySessions) if (session.userId === userId) memorySessions.delete(key);
      },
      async getOAuthTransaction(state) {
        return memoryOAuthTransactions.get(state) || null;
      },
      async putOAuthTransaction(transaction) {
        memoryOAuthTransactions.set(transaction.state, transaction);
      },
      async deleteOAuthTransaction(state) {
        memoryOAuthTransactions.delete(state);
      },
      async getSetting(name) {
        return memorySettings.get(name) || null;
      },
      async putSetting(name, value) {
        if (value === null || value === undefined) memorySettings.delete(name);
        else memorySettings.set(name, value);
      },
      async deleteSetting(name) {
        memorySettings.delete(name);
      },
    };
  }
  return {
    async getUser(id) {
      return kv.get(`user:${id}`, "json");
    },
    async putUser(user, options = {}) {
      const expiresAt = Number(options.expiresAt);
      if (Number.isFinite(expiresAt)) {
        await kv.put(`user:${user.id}`, JSON.stringify(user), { expiration: Math.floor(expiresAt / 1000) });
      } else {
        await kv.put(`user:${user.id}`, JSON.stringify(user));
      }
    },
    /* 전 회원을 값까지 읽는다. 크론(구독 갱신·삭제 실행)처럼 모두를 훑어야 하는
       경로만 쓴다 — 요청 하나에 회원 수만큼 KV 읽기가 붙으므로 관리 화면은
       listUsersPage를 쓴다. */
    async listUsers() {
      const users = [];
      let cursor;
      do {
        const page = await kv.list({ prefix: "user:", cursor });
        for (const key of page.keys) {
          const user = await kv.get(key.name, "json");
          if (user) users.push(user);
        }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
      return users;
    },
    /* 관리 화면용. 값 읽기를 한 페이지로 묶어 요청당 왕복 수를 회원 수와 무관하게
       만든다.

       순서는 KV가 주는 키 이름 순이다 — 가입 순이 아니다. 사용자 ID가 usr_<HMAC>라
       키에 시간 정보가 없고, 가입순으로 정렬하려면 전 회원의 값을 읽어야 해서
       페이지네이션을 하는 이유가 사라진다. 화면은 가입일 열을 그대로 보여 준다.

       total은 키 이름만 세므로(값을 읽지 않는다) 회원이 늘어도 싸다. */
    async listUsersPage({ cursor, limit = ADMIN_PAGE_SIZE } = {}) {
      const page = await kv.list({ prefix: "user:", limit, cursor: cursor || undefined });
      const users = [];
      for (const key of page.keys) {
        const user = await kv.get(key.name, "json");
        if (user) users.push(user);
      }
      let total = 0;
      let countCursor;
      do {
        const names = await kv.list({ prefix: "user:", cursor: countCursor });
        total += names.keys.length;
        countCursor = names.list_complete ? undefined : names.cursor;
      } while (countCursor);
      return { users, cursor: page.list_complete ? null : page.cursor, total };
    },
    async deleteUser(id) {
      await kv.delete(`user:${id}`);
    },
    async getAppState(userId) {
      return kv.get(`appstate:${userId}`, "json");
    },
    async putAppState(userId, record) {
      await kv.put(`appstate:${userId}`, JSON.stringify(record));
    },
    async deleteAppState(userId) {
      await kv.delete(`appstate:${userId}`);
    },
    async getIdentity(provider, providerUserId) {
      return kv.get(identityStorageKey(provider, providerUserId), "json");
    },
    async putIdentity(identity) {
      await kv.put(identityStorageKey(identity.provider, identity.providerUserId), JSON.stringify(identity));
    },
    async deleteIdentitiesByUserId(userId) {
      let cursor;
      do {
        const page = await kv.list({ prefix: "identity:", cursor });
        for (const key of page.keys) {
          const identity = await kv.get(key.name, "json");
          if (identity?.userId === userId) await kv.delete(key.name);
        }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
    },
    async getSession(id) {
      return kv.get(`session:${id}`, "json");
    },
    async putSession(session) {
      const ttl = Math.max(60, Math.ceil((Number(session.expiresAt) - Date.now()) / 1000));
      await kv.put(`session:${session.id}`, JSON.stringify(session), { expirationTtl: ttl });
    },
    async deleteSession(id) {
      await kv.delete(`session:${id}`);
    },
    async deleteSessionsByUserId(userId) {
      let cursor;
      do {
        const page = await kv.list({ prefix: "session:", cursor });
        for (const key of page.keys) {
          const session = await kv.get(key.name, "json");
          if (session?.userId === userId) await kv.delete(key.name);
        }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
    },
    async getOAuthTransaction(state) {
      return kv.get(`oauth:${state}`, "json");
    },
    async putOAuthTransaction(transaction) {
      await kv.put(`oauth:${transaction.state}`, JSON.stringify(transaction), { expirationTtl: 600 });
    },
    async deleteOAuthTransaction(state) {
      await kv.delete(`oauth:${state}`);
    },
    async getSetting(name) {
      return kv.get(`setting:${name}`, "json");
    },
    async putSetting(name, value, options = {}) {
      const key = `setting:${name}`;
      if (value === null || value === undefined) {
        await kv.delete(key);
        return;
      }
      const expiresAt = Number(options.expiresAt);
      if (Number.isFinite(expiresAt)) {
        await kv.put(key, JSON.stringify(value), { expiration: Math.floor(expiresAt / 1000) });
      } else {
        await kv.put(key, JSON.stringify(value));
      }
    },
    async deleteSetting(name) {
      await kv.delete(`setting:${name}`);
    },
  };
}

export function createLegalRetentionStore(kv) {
  if (!kv) return null;
  return {
    async put(record, retainedUntil) {
      const ttl = Math.max(60, Math.ceil((Number(retainedUntil) - Date.now()) / 1000));
      await kv.put(`legal:${record.id}`, JSON.stringify(record), { expirationTtl: ttl });
    },
  };
}
