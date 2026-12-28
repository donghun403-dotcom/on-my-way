const PRODUCT_NAME = "On My Way Pro 월간 이용권";
const uuid = "[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";

export function portOneConfig(env) {
  const storeId = String(env.PORTONE_STORE_ID || "");
  const channelKey = String(env.PORTONE_CHANNEL_KEY || "");
  const environment = env.PORTONE_CHANNEL_MODE;
  const configured = new RegExp("^store-" + uuid + "$", "i").test(storeId)
    && new RegExp("^channel-key-" + uuid + "$", "i").test(channelKey)
    && typeof env.PORTONE_API_SECRET === "string" && Boolean(env.PORTONE_API_SECRET.trim())
    && decodeSecret(env.PORTONE_KEY_ENCRYPTION_SECRET)?.length === 32
    && ((env.APP_ENV === "production" && environment === "live")
      || (["staging", "test", "local"].includes(env.APP_ENV) && environment === "test"));
  return {
    provider: "portone", storeId, channelKey, configured,
    environment: configured ? environment : "disabled",
    enabled: configured && env.BILLING_PROVIDER === "portone" && Boolean(env.BILLING_DB)
      && Boolean(decodeSecret(env.PORTONE_WEBHOOK_SECRET, "whsec_")?.length >= 16)
      && String(env.PAYMENTS_ENABLED).toLowerCase() === "true",
  };
}

function paymentError(code, ambiguous = false) {
  return Object.assign(new Error(ambiguous ? "결제 결과를 조회해야 합니다." : "카드 등록 또는 결제 정보를 확인하지 못했어요."), {
    code, ambiguous, status: ambiguous ? 502 : 400,
  });
}

const utf8 = new TextEncoder();

function decodeSecret(value, prefix = "") {
  if (typeof value !== "string") return null;
  try {
    const raw = atob(value.startsWith(prefix) ? value.slice(prefix.length) : value);
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  } catch {
    return null;
  }
}

// 저장소에는 사용자와 상점에 묶인 암호문만 남긴다. 세션 서명 키와 별도의 키를 쓴다.
async function vault(env, user, iv, operation, data) {
  const key = await crypto.subtle.importKey("raw", decodeSecret(env.PORTONE_KEY_ENCRYPTION_SECRET), "AES-GCM", false, [operation]);
  const additionalData = utf8.encode(JSON.stringify([env.PORTONE_STORE_ID, env.PORTONE_CHANNEL_KEY, user.id, user.customerKey]));
  return crypto.subtle[operation]({ name: "AES-GCM", iv, additionalData }, key, data);
}

export async function sealPortOneKey(env, user, billingKey) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await vault(env, user, iv, "encrypt", utf8.encode(billingKey));
  return "p1." + btoa(String.fromCharCode(...iv, ...new Uint8Array(encrypted)));
}

export async function openPortOneKey(env, user) {
  try {
    if (!user.billingKey?.startsWith("p1.")) throw new Error();
    const bytes = decodeSecret(user.billingKey.slice(3));
    const raw = await vault(env, user, bytes.slice(0, 12), "decrypt", bytes.slice(12));
    return new TextDecoder().decode(raw);
  } catch {
    throw paymentError("PORTONE_KEY_UNAVAILABLE", true);
  }
}

// Standard Webhooks 원문 검증. 재전송 여부는 별도로 결제 원장의 주문 상태로 판정한다.
export async function verifiedPortOneEvent(env, headers, raw, now = Date.now()) {
  const secret = decodeSecret(env.PORTONE_WEBHOOK_SECRET, "whsec_");
  const id = headers.get("webhook-id");
  const time = headers.get("webhook-timestamp");
  if (!id || !/^\d{1,12}$/.test(time || "") || Math.abs(now / 1000 - Number(time)) > 300
    || !secret || secret.length < 16) return null;
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const signed = utf8.encode(id + "." + time + "." + raw);
  for (const entry of (headers.get("webhook-signature") || "").split(" ")) {
    if (!entry.startsWith("v1,")) continue;
    const signature = decodeSecret(entry.slice(3));
    if (!signature || !await crypto.subtle.verify("HMAC", key, signature, signed)) continue;
    try {
      const event = JSON.parse(raw);
      return event?.data?.storeId === env.PORTONE_STORE_ID ? event : null;
    } catch {
      return null;
    }
  }
  return null;
}

async function request(env, path, { fetcher, method = "GET", body, idempotencyKey }) {
  if (!portOneConfig(env).configured) throw paymentError("PORTONE_NOT_CONFIGURED");
  const url = new URL(path, "https://api.portone.io");
  if (method !== "POST") url.searchParams.set("storeId", env.PORTONE_STORE_ID);
  let response;
  try {
    response = await fetcher(url.href, {
      method, redirect: "error", signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: "PortOne " + env.PORTONE_API_SECRET,
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": JSON.stringify(idempotencyKey) } : {}),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw paymentError("PORTONE_UNREACHABLE", true);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const code = typeof data?.type === "string" && /^[A-Z_]{1,80}$/.test(data.type) ? data.type : "PORTONE_REQUEST_FAILED";
    throw paymentError(code, method === "POST" || response.status >= 500 || [408, 409, 429].includes(response.status));
  }
  if (!data) throw paymentError("PORTONE_INCOMPLETE_RESPONSE", true);
  return data;
}

function matchesChannel(env, channel) {
  return channel?.key === env.PORTONE_CHANNEL_KEY && channel.pgProvider === "INICIS_V2"
    && channel.type === (env.PORTONE_CHANNEL_MODE === "live" ? "LIVE" : "TEST");
}

export async function verifyPortOneBillingKey(env, { billingKey, customerKey, issueId, renewal = false, fetcher }) {
  const info = await request(env, "/billing-keys/" + encodeURIComponent(billingKey), { fetcher });
  if (info.status !== "ISSUED" || info.billingKey !== billingKey || info.storeId !== env.PORTONE_STORE_ID
    || !customerKey || info.customer?.id !== customerKey
    || !Array.isArray(info.channels) || !info.channels.some(channel => matchesChannel(env, channel))
    || !Array.isArray(info.methods) || !info.methods.some(method => method.type === "BillingKeyPaymentMethodCard")
    || !Number.isFinite(Date.parse(info.issuedAt))
    || (!renewal && (!issueId || info.issueId !== issueId || Math.abs(Date.now() - Date.parse(info.issuedAt)) > 30 * 60_000))) {
    throw paymentError("PORTONE_BILLING_KEY_MISMATCH");
  }
  // 이니시스는 최초·갱신 청구에도 이름, 연락처, 이메일을 요구한다.
  // 카드 발급 내역에서 매번 읽고, 원장이나 회원 레코드에 사본을 두지 않는다.
  const full = info.customer.name?.trim();
  const phoneNumber = info.customer.phoneNumber?.replace(/[- ]/g, "");
  const email = info.customer.email?.trim();
  if (!full || utf8.encode(full).length > 30 || !/^01[016789][0-9]{7,8}$/.test(phoneNumber || "")
    || !/^[a-zA-Z0-9.]+@[a-zA-Z0-9.]+[.][a-zA-Z]+$/.test(email || "")) {
    throw paymentError("PORTONE_CUSTOMER_INCOMPLETE");
  }
  return { billingKey, customer: { id: customerKey, name: { full }, phoneNumber, email } };
}

export async function lookupPortOnePayment(env, order, fetcher) {
  const payment = await request(env, "/payments/" + encodeURIComponent(order.orderId), { fetcher });
  if (payment.id !== order.orderId || payment.storeId !== env.PORTONE_STORE_ID || !matchesChannel(env, payment.channel)) {
    throw paymentError("PORTONE_PAYMENT_MISMATCH", true);
  }
  if (["FAILED", "CANCELLED"].includes(payment.status)) return { status: "failed", code: payment.status };
  if (payment.status !== "PAID") return { status: "unknown" };
  if (!order.billingKey || payment.billingKey !== order.billingKey || payment.customer?.id !== order.customerKey
    || payment.currency !== "KRW" || payment.amount?.total !== order.amount || !payment.transactionId
    || payment.method?.type !== "PaymentMethodCard" || (payment.amount.cancelled ?? 0) !== 0
    || !Number.isFinite(Date.parse(payment.paidAt))) throw paymentError("PORTONE_PAYMENT_MISMATCH", true);
  return { status: "succeeded", payment: {
    status: "DONE", type: "BILLING", totalAmount: payment.amount.total, currency: payment.currency,
    customerKey: payment.customer.id, orderId: payment.id, paymentKey: payment.transactionId, approvedAt: payment.paidAt,
  } };
}

export async function chargePortOne(env, order, idempotencyKey, fetcher) {
  if (!portOneConfig(env).enabled) throw paymentError("PORTONE_DISABLED");
  if (!order.customer?.name?.full || !order.customer.phoneNumber || !order.customer.email
    || order.customer.id !== order.customerKey) throw paymentError("PORTONE_CUSTOMER_INCOMPLETE");
  await request(env, "/payments/" + encodeURIComponent(order.orderId) + "/billing-key", {
    fetcher, method: "POST", idempotencyKey,
    body: { storeId: env.PORTONE_STORE_ID, channelKey: env.PORTONE_CHANNEL_KEY, billingKey: order.billingKey,
      orderName: PRODUCT_NAME, productCount: 1, customer: order.customer, amount: { total: order.amount }, currency: "KRW" },
  });
  // 빌링키 결제 응답은 접수 정보만 주므로 별도 조회에서 금액과 구매자, 카드, 채널을 검증한다.
  try {
    const result = await lookupPortOnePayment(env, order, fetcher);
    if (result.status === "succeeded") return result.payment;
    if (result.status === "failed") throw paymentError("PAYMENT_NOT_SUCCEEDED");
  } catch (error) {
    if (error.code === "PAYMENT_NOT_SUCCEEDED") throw error;
  }
  throw paymentError("PORTONE_PAYMENT_UNCONFIRMED", true);
}

export async function deletePortOneBillingKey(env, billingKey, fetcher) {
  try {
    await request(env, "/billing-keys/" + encodeURIComponent(billingKey), { method: "DELETE", fetcher });
  } catch (error) {
    if (error.code !== "BILLING_KEY_ALREADY_DELETED") throw error;
  }
}
