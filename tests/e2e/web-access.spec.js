const { test, expect } = require("@playwright/test");
const { createUsageResponse, mockAccountExperience, prepareApp, waitForAppReady, waitForBootstrap } = require("./helpers");

const USER = { id: "usr_web", provider: "google", name: "웹 회원", email: "web@example.com", plan: "expired", role: "member" };

test("홈페이지 일반 로그인은 웹 실행 화면으로 돌아온다", async ({ page }) => {
  await mockAccountExperience(page);
  let loginRedirect;
  await page.route("**/api/auth/google/start?**", (route) => {
    loginRedirect = new URL(route.request().url()).searchParams.get("redirect");
    return route.fulfill({ contentType: "text/html", body: "<p>로그인 연결 확인</p>" });
  });
  await page.goto("/index.html");
  await waitForBootstrap(page);
  if (await page.locator(".menu-button").isVisible()) await page.locator(".menu-button").click();
  await page.locator("#navLoginLink").click();
  await page.locator('[data-auth-provider="google"]').click();
  await expect.poll(() => loginRedirect).toBe("/app.html");
});

test("첫 화면의 주 행동은 설치 없이 웹에서 시작한다", async ({ page }) => {
  await mockAccountExperience(page);
  await page.clock.setFixedTime(new Date("2026-12-15T12:00:00+09:00"));
  await page.goto("/index.html");
  await waitForBootstrap(page);
  const decemberArt = "assets/diary-months/2026-12.webp";
  await expect(page.locator("#homeDiaryArt")).toHaveAttribute("src", decemberArt);
  const cta = page.locator("#heroPrimaryCta");
  await expect(cta).toHaveText("내 다이어리 펼치기");
  await expect(cta).toHaveClass("hero-trial-button");
  await expect(cta).toHaveAttribute("href", "app.html?tab=memory");
  await cta.click();
  await waitForAppReady(page);
  await expect(page.locator("#memoryNote")).toBeVisible();
  await expect(page.locator("#diaryDayArt")).toHaveAttribute("src", decemberArt);
  await expect(page).toHaveURL(/\/app\.html$/);
});

test("기존 계획이 있으면 홈페이지에서 웹 실행 화면으로 돌아간다", async ({ page }) => {
  await prepareApp(page);
  await mockAccountExperience(page, { user: { ...USER, plan: "pro" }, usage: createUsageResponse({ plan: "pro" }) });
  await page.goto("/index.html");
  await waitForBootstrap(page);
  await expect(page.locator("#heroPrimaryCta")).toHaveText("내 다이어리 열기");
  await expect(page.locator("#heroPrimaryCta")).toHaveAttribute("href", "app.html?tab=memory");
  await page.locator("#heroPrimaryCta").click();
  await waitForAppReady(page);
  await expect(page).toHaveURL(/\/app\.html$/);
  await expect(page.locator("#memoryNote")).toBeVisible();
});

test("웹 체험 중 앱 설치를 요구하지 않는다", async ({ page }) => {
  await prepareApp(page);
  await mockAccountExperience(page, { user: { ...USER, plan: "trial" }, usage: createUsageResponse({ plan: "trial" }) });
  await page.goto("/app.html");
  await waitForAppReady(page);
  await expect(page.locator("#storeHandoffBanner")).toHaveCount(0);
  await expect(page.locator("#diaryBookLockedCta")).toHaveAttribute("href", "index.html#pricing");
  await expect(page.locator("body")).not.toContainText("안드로이드 앱에서만 구독");
});

test("웹 결제가 열리면 잠금 화면에서 카드 결제를 시작한다", async ({ page }) => {
  await prepareApp(page);
  await page.addInitScript(() => {
    window.__webBillingCalls = [];
    window.TossPayments = () => ({ payment: () => ({ requestBillingAuth: async (options) => window.__webBillingCalls.push(options) }) });
  });
  await mockAccountExperience(page, {
    user: USER, usage: createUsageResponse({ plan: "expired", paywallEnabled: true }), paymentsEnabled: true,
  });
  await page.route("**/api/billing/config", (route) => route.fulfill({ json: {
    configured: true, enabled: true, clientKey: "test_ck_web_fixture", customerKey: "web_customer_fixture", demo: false,
  } }));
  await page.goto("/app.html");
  await waitForAppReady(page);
  await page.locator("#trialPaywallAction").click();
  await expect(page.locator("#billingConfirmDialog")).toContainText("자동 결제");
  await expect(page.locator("#billingConfirmDialog")).toContainText("언제든 해지");
  expect(await page.evaluate(() => window.__webBillingCalls.length)).toBe(0);
  await page.locator("#billingContinueTrialButton").click();
  expect(await page.evaluate(() => window.__webBillingCalls.length)).toBe(0);
  await page.locator("#trialPaywallAction").click();
  await page.locator("#billingConfirmButton").click();
  await expect.poll(() => page.evaluate(() => window.__webBillingCalls.length)).toBe(1);
  expect(await page.evaluate(() => window.__webBillingCalls[0].method)).toBe("CARD");
  await expect(page).toHaveURL(/\/app\.html$/);
});

test("설정이 있어도 결제 비활성 응답이면 카드 SDK와 승인을 시작하지 않는다", async ({ page }) => {
  await prepareApp(page);
  await mockAccountExperience(page, { user: USER, usage: createUsageResponse({ plan: "expired" }), paymentsEnabled: true });
  const paymentRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("js.tosspayments.com") || request.url().includes("/api/billing/activate")) paymentRequests.push(request.url());
  });
  await page.route("**/api/billing/config", (route) => route.fulfill({ json: {
    configured: true, enabled: false, clientKey: null, customerKey: "web_customer_fixture", demo: false,
  } }));
  await page.goto("/index.html#pricing");
  await waitForBootstrap(page);
  await page.locator("#pricingProCta").click();
  await expect(page.locator(".app-toast")).toContainText("웹 결제를 준비 중");
  expect(paymentRequests).toEqual([]);
});

test("설치된 앱은 기존 Google Play 구매 흐름을 유지한다", async ({ page }) => {
  await prepareApp(page);
  await page.addInitScript(() => { window.OmwBilling = { purchase() {}, restore() {} }; });
  await mockAccountExperience(page, { user: USER, usage: createUsageResponse({ plan: "expired" }) });
  await page.goto("/index.html");
  await waitForBootstrap(page);
  await expect(page.locator("#heroStoreCta")).toBeHidden();
  await expect(page.locator("#pricingPaymentState")).toContainText("Google Play로 구독");
});

test("결과 미확인 주문은 새 결제를 막고 새로고침으로 승인 결과를 복구한다", async ({ page }) => {
  await prepareApp(page);
  await page.addInitScript(() => {
    window.__webBillingCalls = [];
    window.TossPayments = () => ({ payment: () => ({ requestBillingAuth: async () => window.__webBillingCalls.push("charge") }) });
  });
  const account = await mockAccountExperience(page, { user: USER, usage: createUsageResponse({ plan: "expired", paywallEnabled: true }), paymentsEnabled: true });
  let pending = true;
  const activations = [];
  page.on("request", (request) => { if (request.url().includes("/api/billing/activate")) activations.push(request.url()); });
  await page.route("**/api/billing/status", (route) => route.fulfill({ json: { user: account.user, pending } }));
  await page.route("**/api/billing/config", (route) => route.fulfill({ json: {
    configured: true, enabled: true, clientKey: "test_ck_web_fixture", customerKey: "web_customer_fixture", demo: false,
  } }));
  await page.goto("/app.html");
  await waitForAppReady(page);
  await page.locator("#trialPaywallAction").click();
  await expect(page.locator(".app-toast")).toContainText("이전 결제 결과");
  await expect(page.locator("#billingConfirmDialog")).not.toBeVisible();
  expect(await page.evaluate(() => window.__webBillingCalls)).toEqual([]);

  pending = false;
  account.user = { ...USER, plan: "pro", subscriptionStatus: "active" };
  account.usage = createUsageResponse({ plan: "pro", paywallEnabled: true });
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#drawerPlanBadge")).toHaveText("Pro");
  expect(activations).toEqual([]);
});
