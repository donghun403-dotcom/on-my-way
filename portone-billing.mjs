const PRODUCT_NAME = "On My Way Pro 월 구독";
const uuid = "[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";

export function portOneConfig(env) {
  const storeId = String(env.PORTONE_STORE_ID || "");
  const channelKey = String(env.PORTONE_CHANNEL_KEY || "");
  const environment = env.PORTONE_CHANNEL_MODE;
  const configured = new RegExp("^store-" + uuid + "$", "i").test(storeId)
    && new RegExp("^channel-key-" + uuid + "$", "i").test(channelKey)
    && Boolean(env.PORTONE_API_SECRET)
    && environment === (env.APP_ENV === "production" ? "live" : "test");
  return {
    provider: "portone", storeId, channelKey, configured,
    environment: configured ? environment : "disabled",
    enabled: configured && String(env.PAYMENTS_ENABLED).toLowerCase() === "true",
  };
}

function paymentError(code, ambiguous = false) {
  return Object.assign(new Error(ambiguous ? "결제 결과를 조회해야 합니다." : "카드 등록 또는 결제 정보를 확인하지 못했어요."), {
    code, ambiguous, status: ambiguous ? 502 : 400,
  });
}

async function request(env, path, { fetcher, method = "GET", body, idempotencyKey }) {
  if (!portOneConfig(env).configured) throw paymentError("PORTONE_NOT_CONFIGURED");
  const url = new URL(path, "https://api.portone.io");
  if (method !== "POST") url.searchParams.set("storeId", env.PORTONE_STORE_ID);
  let response;
  try {
    response = await fetcher(url.href, {
      method,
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
    const code = /^[A-Z_]{1,80}$/.test(data?.type || "") ? data.type : "PORTONE_REQUEST_FAILED";
    throw paymentError(code, response.status >= 500 || [408, 409, 429].includes(response.status));
  }
  if (!data) throw paymentError("PORTONE_INCOMPLETE_RESPONSE", true);
  return data;
}

function matchesChannel(env, channel) {
  return channel?.key === env.PORTONE_CHANNEL_KEY && channel.pgProvider === "INICIS_V2"
    && channel.type === (env.PORTONE_CHANNEL_MODE === "live" ? "LIVE" : "TEST");
}

export async function verifyPortOneBillingKey(env, { billingKey, customerKey, issueId, fetcher }) {
  const info = await request(env, "/billing-keys/" + encodeURIComponent(billingKey), { fetcher });
  if (info.status !== "ISSUED" || info.billingKey !== billingKey || info.storeId !== env.PORTONE_STORE_ID
    || info.customer?.id !== customerKey || info.issueId !== issueId
    || !info.channels?.some(channel => matchesChannel(env, channel))) {
    throw paymentError("PORTONE_BILLING_KEY_MISMATCH");
  }
  return info.billingKey;
}

export async function lookupPortOnePayment(env, order, fetcher) {
  const payment = await request(env, "/payments/" + encodeURIComponent(order.orderId), { fetcher });
  if (payment.id !== order.orderId || payment.storeId !== env.PORTONE_STORE_ID || !matchesChannel(env, payment.channel)) {
    throw paymentError("PORTONE_PAYMENT_MISMATCH", true);
  }
  if (["FAILED", "CANCELLED"].includes(payment.status)) return { status: "failed", code: "PAYMENT_NOT_SUCCEEDED" };
  if (payment.status !== "PAID") return { status: "unknown" };
  if (!order.billingKey || payment.billingKey !== order.billingKey || payment.customer?.id !== order.customerKey
    || payment.currency !== "KRW" || payment.amount?.total !== order.amount || !payment.transactionId
    || !Number.isFinite(Date.parse(payment.paidAt))) throw paymentError("PORTONE_PAYMENT_MISMATCH", true);
  return { status: "succeeded", payment: {
    status: "DONE", type: "BILLING", totalAmount: payment.amount.total, currency: payment.currency,
    customerKey: payment.customer.id, orderId: payment.id, paymentKey: payment.transactionId, approvedAt: payment.paidAt,
  } };
}

export async function chargePortOne(env, order, idempotencyKey, fetcher) {
  await request(env, "/payments/" + encodeURIComponent(order.orderId) + "/billing-key", {
    fetcher, method: "POST", idempotencyKey,
    body: { storeId: env.PORTONE_STORE_ID, channelKey: env.PORTONE_CHANNEL_KEY, billingKey: order.billingKey,
      orderName: PRODUCT_NAME, customer: { id: order.customerKey }, amount: { total: order.amount }, currency: "KRW" },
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
