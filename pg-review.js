import { PLAN_CONFIG, AI_ACTION_LABELS, featureLimitText } from "./plan-policy.mjs";

// 심사용 공용 MID에 연결한 브라우저 공개 식별자만 사용한다.
// 결제 승인·회원 정보·구독 원장과 연결하지 않고 SDK 반환값도 보관하지 않는다.
const review = document.querySelector("#review");
const status = document.querySelector("#result");
const price = PLAN_CONFIG.pro.priceKRW;
if (location.search) {
  history.replaceState(null, "", location.pathname);
  status.textContent = "테스트 창에서 돌아왔습니다. 구독은 시작되지 않았습니다.";
}
document.querySelector("#price").textContent = price.toLocaleString("ko-KR") + "원";
for (const [action, label] of Object.entries(AI_ACTION_LABELS)) {
  const item = document.createElement("li");
  item.textContent = label + " · " + featureLimitText(action);
  document.querySelector("#featureLimits").append(item);
}
review.disabled = false;

function loadSdk() {
  if (window.PortOne?.requestIssueBillingKey) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const sdk = document.createElement("script");
    sdk.src = "https://cdn.portone.io/v2/browser-sdk.js";
    sdk.onload = resolve;
    sdk.onerror = reject;
    document.head.append(sdk);
  });
}

review.addEventListener("click", async () => {
  if (review.disabled) return;
  review.disabled = true;
  status.textContent = "KG이니시스 테스트 창을 여는 중입니다.";
  try {
    await loadSdk();
    const response = await window.PortOne.requestIssueBillingKey({
      storeId: "store-2111a422-0e47-42fd-9c87-8461825f7ee7",
      channelKey: "channel-key-c65fc79a-6c6a-4d1a-a3a7-91ef943481da",
      billingKeyMethod: "CARD",
      issueId: "test-" + crypto.randomUUID().replaceAll("-", ""),
      issueName: "On My Way Pro 월간 이용권 (심사 테스트)",
      displayAmount: price,
      currency: "KRW",
      offerPeriod: { interval: "1m" },
      customer: { fullName: "올리버", phoneNumber: "01000000000", email: "oliver@example.com" },
      redirectUrl: location.origin + location.pathname,
    });
    status.textContent = response?.code
      ? "카드 등록이 취소되었거나 테스트 창을 열지 못했습니다. 다시 시도해 주세요."
      : "테스트가 종료되었습니다. 실제 결제와 구독은 진행되지 않습니다.";
  } catch {
    status.textContent = "테스트 창을 열지 못했습니다. 연결 상태를 확인한 뒤 다시 시도해 주세요.";
  } finally {
    review.disabled = false;
  }
});
