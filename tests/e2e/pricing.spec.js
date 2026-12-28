const { test, expect } = require("@playwright/test");
const {
  FEATURE_LIMITS,
  createUsageResponse,
  expectNoHorizontalOverflow,
  formatPriceSymbol,
  formatPriceWon,
  mockAccountExperience,
  monitorPage,
  readProPriceKRW,
  waitForBootstrap,
  waitForAppReady,
} = require("./helpers");

test("KG이니시스 결제창에 동의한 구매자 정보와 월 구독 금액을 전달한다", async ({ page }) => {
  const user = { id: "portone-test", name: "테스트", email: "payer@example.com", provider: "google", plan: "free", role: "member" };
  await mockAccountExperience(page, { user, paymentsEnabled: true });
  await page.addInitScript(() => {
    window.PortOne = { requestIssueBillingKey: async (options) => {
      window.__portOneRequest = options;
      return { billingKey: "issued-fixture" };
    } };
  });
  const config = { enabled: true, configured: true, provider: "portone", environment: "test",
    nextPaymentDate: "2027-01-28", customerKey: "buyer", issueId: "server-issued", storeId: "store-test", channelKey: "channel-test" };
  await page.route("**/api/billing/config", route => route.fulfill({ json: config }));
  const activations = [];
  await page.route("**/api/billing/activate", route => {
    activations.push(route.request().postDataJSON());
    return route.fulfill({ json: { user: { ...user, plan: "pro" } } });
  });
  await page.goto("/index.html#pricing");
  await waitForBootstrap(page);
  await expect(page.locator("#pricingProCtaStatus")).not.toContainText("토스페이먼츠");
  await page.locator("#pricingProCta").click();
  await page.locator("#billingContinueTrialButton").click();
  await expect(page.locator("#billingConfirmDialog")).toBeHidden();
  await page.locator("#pricingProCta").click();
  await expect(page.locator("#billingNextDate")).toContainText("2027-01-28");
  await page.getByLabel("휴대폰 번호").fill("010");
  await page.locator("#billingConfirmButton").click();
  await expect(page.locator("#billingConfirmDialog")).toBeVisible();
  expect(activations).toHaveLength(0);
  await page.getByLabel("휴대폰 번호").fill("010-0000-0000");
  await page.locator("#billingConfirmButton").click();
  await expect.poll(() => activations.length).toBe(1);
  const request = await page.evaluate(() => window.__portOneRequest);
  expect(request).toMatchObject({ issueId: config.issueId, displayAmount: 3900, currency: "KRW", billingKeyMethod: "CARD", offerPeriod: { interval: "1m" },
    channelKey: config.channelKey, customer: { customerId: config.customerKey, fullName: user.name, phoneNumber: "01000000000", email: user.email } });
  expect(new URL(request.redirectUrl).searchParams.get("issueId")).toBe(config.issueId);
  expect(activations[0]).toEqual({ billingKey: "issued-fixture", issueId: config.issueId });
  await page.goto("/app.html?billing=portone&issueId=return-id&billingKey=return-card&txType=ISSUE_BILLING_KEY");
  await waitForAppReady(page);
  await expect.poll(() => activations.length).toBe(2);
  expect(activations[1]).toEqual({ billingKey: "return-card", issueId: "return-id" });
  expect(page.url()).not.toMatch(/return-card|return-id|txType/);
  await page.goto("/app.html?billing=portone&issueId=cancel-id&billingKey=cancel-card&code=CANCELLED&pgMessage=declined");
  await waitForAppReady(page);
  expect(page.url()).not.toMatch(/billingKey|issueId|pgMessage|CANCELLED/);
  expect(activations).toHaveLength(2);
});

async function expectWebProCtaLocked(page, proCta) {
  await expect(proCta).toHaveText("웹 결제 준비 중");
  await expect(proCta).toBeDisabled();
  await expect(proCta).toHaveAttribute("aria-disabled", "true");
}

async function clickProCtaWhereInert(page, proCta) {
  await proCta.evaluate((button) => button.click());
}

async function expectWebPaymentStateCopy(page) {
  const state = page.locator("#pricingPaymentState");
  await expect(state).toContainText("웹 결제를 준비 중이에요");
  await expect(page.locator("body")).not.toContainText("안드로이드 앱에서만 구독");
}

// 화면에 보이는 금액 표기. 정책과 어긋나면 여기서 잡힌다.
const VISIBLE_PRICE = /₩\s*\d{1,3},\d{3}|\d{1,3},\d{3}\s*원/g;

test("비로그인 가격표는 무료·Pro 이용 조건을 표시하고 결제로 오인시키지 않는다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await mockAccountExperience(page);
  await page.goto("/index.html#pricing");
  await waitForBootstrap(page);

  const pricing = page.locator("#pricing");
  const freeCard = page.locator("#pricingFreeCard");
  const proCard = page.locator("#pricingProCard");
  await expect(pricing).toBeVisible();
  await expect(page.locator("#pricingPolicyStatus")).toContainText("무료와 Pro 이용 안내");
  await expect.poll(() => page.evaluate(() => document.querySelector("#pricingTitle").getBoundingClientRect().top >= document.querySelector(".site-header").getBoundingClientRect().bottom)).toBe(true);
  const proPrice = await readProPriceKRW(page);
  await expect(page.locator("#pricingFreePrice")).toHaveText("₩0");
  await expect(page.locator("#pricingProPrice")).toHaveText(formatPriceSymbol(proPrice));
  await expect(freeCard).toContainText("기간 제한 없음");
  await expect(freeCard).toContainText("글·손글씨·사진·스티커");
  await expect(freeCard).toContainText("미포함");
  await expect(proCard).toContainText("Pro 월간 이용권");
  await expect(proCard).toContainText("매월 자동 결제");
  await expect(proCard).toContainText("해지하면 다음 결제부터 중단");
  await expect(pricing).not.toContainText(/크레딧|에너지|잔량|차감|이월|충전/i);
  const limits = pricing.locator("[data-feature-limit]");
  await expect(limits).toHaveCount(5);
  for (const [action, [day, month]] of Object.entries(FEATURE_LIMITS)) {
    const unit = action === "diary_book" ? "권" : "회";
    await expect(pricing.locator('[data-feature-limit="' + action + '"]')).toHaveText("하루 " + day + unit + " · 월 " + month + unit);
  }
  await expect(pricing.getByText("매일 축하·위로")).toBeVisible();

  const aiRow = pricing.locator(".pricing-comparison-row", { hasText: "올리 AI 대화" });
  await expect(aiRow.locator("dd")).toHaveText(["미포함", "제공"]);
  await expect(pricing.locator(".pricing-comparison-row", { hasText: "원본 내보내기" }).locator("dd")).toHaveText(["제공", "제공"]);
  expect(await pricing.innerText()).not.toMatch(/무료 체험|체험 종료|AI 무제한|인쇄|PDF/);

  const pricingCopy = await pricing.innerText();
  // 라우트가 사라진 기능을 가격표가 계속 광고하지 않는지 함께 고정한다.
  expect(pricingCopy).not.toMatch(/300\s*(?:에너지|크레딧)|올리 에너지|AI 무제한|무제한 AI|추가 에너지|주간 최적화|목표 전체 재설계|새 목표 계획 생성|오늘의 한 걸음 생성/);
  // 가격표에 보이는 금액은 전부 정책 값이어야 한다. 다른 숫자가 남아 있으면 여기서 걸린다.
  expect(pricingCopy.match(VISIBLE_PRICE) || []).toEqual([formatPriceSymbol(proPrice)]);
  await expectWebPaymentStateCopy(page);
  await expect(page.locator("#pricingPlayLink")).toBeHidden();
  await expectWebProCtaLocked(page, page.locator("#pricingProCta"));
  await expectNoHorizontalOverflow(page);
  await page.locator("#pricingFreeCta").click();
  await waitForAppReady(page);
  await expect(page.locator("#memoryNote")).toBeVisible();
  diagnostics.expectClean();
});

test("웹 결제를 준비하는 동안 Play 연동이 확인될 때만 앱을 안내한다", async ({ page }) => {
  const account = await mockAccountExperience(page);
  await page.route("**/api/health", (route) => route.fulfill({ json: { ok: true, services: { payments: false, storeBilling: true } } }));
  await page.goto("/#pricing");
  await waitForBootstrap(page);
  const play = page.locator("#pricingPlayLink");
  await expect(play).toBeVisible();
  await expect(play).toHaveAttribute("href", "https://play.google.com/store/apps/details?id=com.olivenrich.onmyway");
  await expect(page.locator("#pricingProCtaStatus")).toContainText("같은 계정");
  await expect(page.locator("#pricingProCta")).toBeHidden();
  account.user = { id: "paid", provider: "google", name: "올리버", plan: "pro", role: "member" };
  account.usage = createUsageResponse({ plan: "pro" });
  await page.reload();
  await waitForBootstrap(page);
  await expect(page.locator("#pricingProCta")).toHaveText("현재 이용 중");
  await expect(play).toBeHidden();
});

test("가격표에서 계절별 문구와 샘플 북을 결제나 AI 호출 없이 미리 본다", async ({ page }) => {
  await mockAccountExperience(page);
  const calls = [];
  page.on("request", (r) => {
    if (/\/api\/(ai|billing)\//.test(r.url()) && r.method() === "POST") calls.push(r.url());
  });
  await page.goto("/#pricing");
  await waitForBootstrap(page);
  for (const name of ["winter", "spring", "summer", "autumn"]) {
    const pick = page.locator(`[data-season-preview="${name}"]`);
    await pick.click();
    await expect(pick).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#seasonPostcard")).toHaveAttribute("src", `assets/diary-stationery/postcard-${name}.webp`);
    await page.locator(".season-print img").evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
  }
  await page.locator("#pricingProCard .diary-preview-link").click();
  await waitForAppReady(page);
  await expect(page.locator("#sampleBookDialog")).toBeVisible();
  await expect(page.locator("#sampleBookNote")).toContainText("올리버");
  await expect(page.locator("#sampleBookCta")).toHaveText("Pro 혜택 보기");
  await expect(page).not.toHaveURL(/sample-book/);
  expect(calls).toEqual([]);
});

test("Pro 선택 후 로그인하면 가격표로 돌아와 다시 선택할 때까지 결제를 시작하지 않는다", async ({ page }) => {
  const account = await mockAccountExperience(page, { paymentsEnabled: true });
  const billing = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/billing/") && r.method() === "POST") billing.push(r.url());
  });
  await page.route("**/api/auth/google/start**", (route) => {
    const redirect = new URL(route.request().url()).searchParams.get("redirect");
    account.user = { id: "pricing-login", provider: "google", name: "올리버", plan: "free", role: "member" };
    account.usage = createUsageResponse({ plan: "free" });
    // WebKit은 route.fulfill을 통한 302 응답을 지원하지 않는다.
    return route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(redirect + "&auth=success")})</script>` });
  });
  await page.goto("/#pricing");
  await waitForBootstrap(page);
  await page.locator("#pricingProCta").click();
  await page.locator('#authSheet [data-auth-provider="google"]').click();
  await expect(page.locator("#pricingProCta")).toHaveText("Pro 시작하기");
  await expect(page.locator("#pricingTitle")).toBeVisible();
  await expect(page).toHaveURL(/\/#pricing$/);
  await expect(page.locator("#billingConfirmButton")).toBeHidden();
  expect(billing).toEqual([]);
});

test("무료 사용자는 AI 한도 0와 결제 비활성 CTA를 본다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await mockAccountExperience(page, {
    user: { id: "usr_pricing", provider: "google", name: "가격표 테스트", email: "pricing@example.com", plan: "expired", role: "member" },
    usage: createUsageResponse({ plan: "free" }),
    paymentsEnabled: false,
  });
  const paymentRequests = [];
  const tossSdkRequests = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (/\/api\/(?:billing|subscription|payments?)/.test(url.pathname)) paymentRequests.push(request.url());
    if (url.hostname === "js.tosspayments.com") tossSdkRequests.push(request.url());
  });
  await page.goto("/index.html#pricing");
  await waitForBootstrap(page);

  const usagePanel = page.locator("#pricingUsagePanel");
  await expect(usagePanel).toBeVisible();
  await expect(page.locator("#pricingUsagePlan")).toHaveText("무료");
  await expect(page.locator("#pricingFreeCard")).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#pricingFreeCta")).toHaveAttribute("href", "app.html?tab=memory");
  await expect(usagePanel).toContainText("무료 다이어리를 이용하고 있어요.");
  await expect(usagePanel.locator('[role="progressbar"]')).toHaveCount(0);

  const proCta = page.locator("#pricingProCta");
  await expectWebProCtaLocked(page, proCta);
  await clickProCtaWhereInert(page, proCta);
  expect(paymentRequests).toEqual([]);
  expect(tossSdkRequests).toEqual([]);
  await expectWebPaymentStateCopy(page);
  diagnostics.expectClean();
});

test("무료 회원은 별도 체험 신청 없이 Pro 결제에 진입한다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await page.addInitScript(() => {
    window.__billingAuthCalls = [];
    window.TossPayments = (clientKey) => ({
      payment: ({ customerKey }) => ({
        requestBillingAuth: async (options) => {
          window.__billingAuthCalls.push({
            clientKey,
            customerKey,
            method: options.method,
            successUrl: options.successUrl,
            failUrl: options.failUrl,
          });
        },
      }),
    });
  });
  await mockAccountExperience(page, {
    user: { id: "usr_trial_conversion", provider: "google", name: "무료 체험 회원", email: "trial@example.com", plan: "expired", role: "member" },
    usage: createUsageResponse({ plan: "expired", trialEligible: true }),
    paymentsEnabled: true,
  });
  await page.route("**/api/billing/config", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      configured: true,
      enabled: true,
      environment: "test",
      clientKey: "test_ck_BROWSER_FIXTURE",
      customerKey: "omw_BROWSER_FIXTURE",
      demo: false,
    }),
  }));
  let trialStartRequests = 0;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/ai/trial/start") trialStartRequests += 1;
  });

  await page.goto("/index.html#pricing");
  await waitForBootstrap(page);

  const proCta = page.locator("#pricingProCta");
  await expect(page.locator("#pricingUsagePlan")).toHaveText("무료");
  await expect(proCta).toHaveText("Pro 시작하기");
  await expect(proCta).toBeEnabled();
  await proCta.click();

  const billingDialog = page.locator("#billingConfirmDialog");
  await expect(billingDialog).toBeVisible();
  await expect(page.locator("#billingTestNotice")).toBeVisible();
  const proPrice = await readProPriceKRW(page);
  await expect(page.locator("#billingConfirmButton")).toHaveText(`${formatPriceWon(proPrice)} 결제하고 Pro 시작`);
  await expect(page.locator("#billingConfirmTitle")).toHaveText(`월 ${formatPriceWon(proPrice)}으로 Pro를 시작할까요?`);
  // 결제 동의 화면의 금액은 서버가 청구할 금액과 같은 정책에서 나와야 한다.
  expect((await billingDialog.innerText()).match(VISIBLE_PRICE) || []).toEqual([
    formatPriceWon(proPrice),
    formatPriceWon(proPrice),
  ]);
  await expect(page.locator("#billingContinueTrialButton")).toHaveText("나중에 하기");
  await page.locator("#billingContinueTrialButton").click();
  await expect(billingDialog).not.toBeVisible();
  expect(await page.evaluate(() => window.__billingAuthCalls)).toEqual([]);

  await proCta.evaluate((button) => {
    button.click();
    button.click();
  });
  await expect(billingDialog).toBeVisible();
  await page.locator("#billingConfirmButton").click();
  await expect(billingDialog).not.toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__billingAuthCalls.length)).toBe(1);

  const billingCalls = await page.evaluate(() => window.__billingAuthCalls);
  expect(trialStartRequests).toBe(0);
  expect(billingCalls).toHaveLength(1);
  expect(billingCalls[0]).toMatchObject({ method: "CARD" });
  expect(new URL(billingCalls[0].successUrl).searchParams.get("billing")).toBe("success");
  expect(new URL(billingCalls[0].failUrl).searchParams.get("billing")).toBe("fail");
  diagnostics.expectClean();
});

/* 결제 인증은 Toss 결제 페이지로 최상위 이동을 한다. 웹은 문서가 파괴되며 잠금도 같이 사라지지만,
   Capacitor 셸은 그 URL을 시스템 브라우저로 넘기고 WebView 문서를 그대로 살려둔다. 그러면
   requestBillingAuth 약속이 끝내 안 끝나 startSubscription의 finally가 돌지 않고, 잠금과
   billingStartPromise가 함께 남는다. 끝나지 않는 약속이 곧 그 상태다. */
test("외부 브라우저로 넘어간 뒤 앱으로 돌아오면 결제 CTA 잠금이 풀리고 다시 시도할 수 있다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await page.addInitScript(() => {
    window.TossPayments = () => ({
      payment: () => ({ requestBillingAuth: () => new Promise(() => {}) }),
    });
  });
  await mockAccountExperience(page, {
    user: { id: "usr_billing_return", provider: "google", name: "결제 복귀 회원", email: "billing-return@example.com", plan: "expired", role: "member" },
    usage: createUsageResponse({ plan: "expired", trialEligible: false }),
    paymentsEnabled: true,
  });
  let configRequests = 0;
  await page.route("**/api/billing/config", (route) => {
    configRequests += 1;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        configured: true,
        enabled: true,
        environment: "test",
        clientKey: "test_ck_BROWSER_FIXTURE",
        customerKey: "omw_BROWSER_FIXTURE",
        demo: false,
      }),
    });
  });

  await page.goto("/index.html#pricing");
  await waitForBootstrap(page);

  const proCta = page.locator("#pricingProCta");
  const bottomProCta = page.locator("#pricingBottomProCta");
  await expect(proCta).toHaveText("Pro 시작하기");
  await expect(proCta).toBeEnabled();
  await proCta.click();
  await expect.poll(() => configRequests).toBe(1);
  await page.locator("#billingConfirmButton").click();

  // 떠나 있는 동안은 잠긴 채로 둔다 — 연속 클릭이 결제를 두 번 시작하면 안 된다.
  await expect(proCta).toBeDisabled();
  await expect(bottomProCta).toBeDisabled();

  // 앱 복귀. 문서가 살아있으므로 셸에서는 visibilitychange만 들어온다.
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(proCta).toBeEnabled();
  await expect(bottomProCta).toBeEnabled();

  // 잠금만 풀고 billingStartPromise가 남으면 startSubscription이 첫 줄에서 돌아나가 재시도가 죽는다.
  await proCta.click();
  await expect.poll(() => configRequests).toBe(2);
  await page.locator("#billingConfirmButton").click();
  diagnostics.expectClean();
});

test("기존 체험 계정도 무료로 표시하며 웹 결제가 비활성이면 Pro 결제 CTA를 비활성화한다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await mockAccountExperience(page, {
    user: { id: "usr_trial_disabled", provider: "google", name: "체험 유지 회원", email: "trial-disabled@example.com", plan: "trial", role: "member" },
    usage: createUsageResponse({ plan: "trial", trialEligible: false, trialActive: true }),
    paymentsEnabled: false,
  });
  const accountRequests = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/billing/") || path === "/api/ai/trial/start") accountRequests.push(path);
  });

  await page.goto("/index.html#pricing");
  await waitForBootstrap(page);

  const proCta = page.locator("#pricingProCta");
  await expect(page.locator("#pricingUsagePlan")).toHaveText("무료");
  await expect(page.locator("#pricingTrialUsage")).toHaveCount(0);
  await expectWebProCtaLocked(page, proCta);
  await clickProCtaWhereInert(page, proCta);
  expect(accountRequests).toEqual([]);
  diagnostics.expectClean();
});

test("무료 회원이 결제 인증을 취소하면 무료 상태를 유지하고 승인 API를 호출하지 않는다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  const usage = createUsageResponse({ plan: "trial", trialEligible: false, trialActive: true });
  await mockAccountExperience(page, {
    user: {
      id: "usr_trial_cancel",
      provider: "google",
      name: "결제 취소 회원",
      email: "trial-cancel@example.com",
      plan: "trial",
      role: "member",
    },
    usage,
    paymentsEnabled: true,
  });
  const activationRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/billing/activate") activationRequests.push(request.url());
  });

  await page.goto("/app.html?billing=fail");
  await waitForBootstrap(page);

  await expect(page.locator("#drawerPlanBadge")).toHaveText("무료");
  await expect(page.locator("#trialStatusBanner")).toHaveCount(0);
  await expect(page).not.toHaveURL(/[?&]billing=/);
  expect(activationRequests).toEqual([]);
  diagnostics.expectClean();
});

test("무료 회원의 결제가 성공하면 최신 서버 사용량을 읽고 즉시 Pro 상태로 전환한다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  const trialUsage = createUsageResponse({ plan: "trial", trialEligible: false, trialActive: true });
  const account = await mockAccountExperience(page, {
    user: {
      id: "usr_trial_success",
      provider: "google",
      name: "결제 성공 회원",
      email: "trial-success@example.com",
      plan: "trial",
      role: "member",
    },
    usage: trialUsage,
    paymentsEnabled: true,
  });
  let activationRequests = 0;
  await page.route("**/api/billing/activate", (route) => {
    activationRequests += 1;
    account.user = {
      ...account.user,
      plan: "pro",
      subscriptionStatus: "active",
      trialEndedAt: Date.now(),
      proSince: Date.now(),
    };
    account.usage = createUsageResponse({ plan: "pro", trialEligible: false });
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ user: account.user }),
    });
  });

  await page.goto("/app.html?billing=success&authKey=browser-fixture&customerKey=browser-fixture");
  await waitForBootstrap(page);

  await expect(page.locator("#drawerPlanBadge")).toHaveText("Pro");
  await expect(page.locator("#trialStatusBanner")).toBeHidden();
  await expect(page).not.toHaveURL(/[?&]billing=/);
  expect(activationRequests).toBe(1);
  diagnostics.expectClean();
});

test("유료 Pro 회원은 현재 이용 중 상태로 중복 결제를 막는다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await mockAccountExperience(page, {
    user: { id: "usr_paid_pro", provider: "google", name: "유료 Pro 회원", email: "pro@example.com", plan: "pro", subscriptionStatus: "active", role: "member" },
    usage: createUsageResponse({ plan: "pro", trialEligible: false }),
    paymentsEnabled: true,
  });
  const billingRequests = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/billing/") && path !== "/api/billing/status") billingRequests.push(request.url());
  });

  const usageLoaded = page.waitForResponse((response) =>
    response.request().method() === "GET" && new URL(response.url()).pathname === "/api/ai/usage" && response.status() === 200,
  );
  await page.goto("/index.html#pricing");
  await Promise.all([
    waitForBootstrap(page),
    usageLoaded.then((response) => response.finished()),
  ]);

  const proCta = page.locator("#pricingProCta");
  await expect(page.locator("#pricingUsagePlan")).toHaveText("Pro");
  await expect(page.locator("#pricingProCard")).toHaveAttribute("aria-current", "true");
  await expect(proCta).toHaveText("현재 이용 중");
  await expect(proCta).toBeDisabled();
  await proCta.evaluate((button) => button.click());
  expect(billingRequests).toEqual([]);
  diagnostics.expectClean();
});

test("앱 화면의 PRO 금액은 모두 정책 값 하나를 따른다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await mockAccountExperience(page, {
    user: { id: "usr_price_copy", provider: "google", name: "가격 문구 회원", email: "price-copy@example.com", plan: "expired", role: "member" },
    usage: createUsageResponse({ plan: "expired", trialEligible: false }),
    paymentsEnabled: false,
  });
  await page.goto("/app.html");
  await waitForAppReady(page);

  const proPrice = await readProPriceKRW(page);
  await page.locator("#menuToggle").click();
  await page.locator("#drawerMyPage").click();
  await expect(page.locator("#myPageSheet")).toBeVisible();
  // 정책이 붙기 전 자리표시자("월 요금 확인 중")가 그대로 남지 않는지까지 본다.
  await expect(page.locator("#myPageSubscribe em")).toHaveText(`월 ${formatPriceSymbol(proPrice)}`);

  const visible = (await page.locator("body").innerText()).match(VISIBLE_PRICE) || [];
  const wrong = visible.filter((token) => token !== formatPriceSymbol(proPrice) && token !== formatPriceWon(proPrice));
  expect(wrong).toEqual([]);
  diagnostics.expectClean();
});

test("FAQ는 명확한 레이블과 네이티브 키보드 토글을 제공한다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await mockAccountExperience(page);
  await page.goto("/index.html#pricing");
  await waitForBootstrap(page);

  const faq = page.locator(".pricing-faq");
  await expect(faq).toHaveAttribute("aria-labelledby", "pricingFaqTitle");
  await expect(faq.locator("details")).toHaveCount(6);
  /* 무료 내보내기와 유료 북이 다른 것임을 FAQ에서도 밝힌다 — 둘을 같은 것으로 읽으면
     "이미 무료인데 왜 돈을 내나"라는 오해가 생긴다. */
  await expect(faq).toContainText("내보내기와 올리의 북은 어떻게 다른가요?");
  const firstDetails = faq.locator("details").first();
  const firstSummary = firstDetails.locator("summary");
  await expect(firstSummary).toHaveAccessibleName(/Pro 월간 이용권에는 무엇이 포함되나요\?/);
  await firstSummary.focus();
  await expect(firstSummary).toBeFocused();
  await expect(firstDetails).not.toHaveAttribute("open", "");
  await page.keyboard.press("Enter");
  await expect(firstDetails).toHaveAttribute("open", "");
  await page.keyboard.press("Space");
  await expect(firstDetails).not.toHaveAttribute("open", "");
  diagnostics.expectClean();
});

/* 원장을 읽지 못하면 서버는 숫자 대신 degraded 상태를 보낸다(worker.mjs의 unavailableUsage).
   폐지한 KV 레코드를 대신 읽으면 "그럴듯하지만 틀린" 잔량이 나오기 때문이다.
   화면은 그때 숫자를 만들어 내지 말고 못 읽는다는 사실을 말해야 한다 —
   0으로 두면 잔량이 없다고 거짓말하고, "확인 중"으로 두면 영영 로딩처럼 보인다. */
test("원장을 읽지 못하면 잔량 자리에 숫자 대신 확인 불가를 보여 준다", async ({ page }) => {
  await mockAccountExperience(page, {
    user: {
      id: "usr_degraded",
      provider: "google",
      name: "원장 장애",
      email: "degraded@example.com",
      plan: "pro",
      role: "member",
    },
    // 서버가 실제로 내보내는 모양: 잔량 없음, 플랜 판정은 그대로.
    usage: {
      available: false,
      degraded: true,
      reason: "ENERGY_LEDGER_UNAVAILABLE",
      plan: "pro",
      planLabel: "Pro",
      paywallEnabled: false,
    },
  });
  await page.goto("/app.html");
  await waitForAppReady(page);

  await expect(page.locator("#currentPass")).toHaveText("확인 불가");
  // 잔량처럼 읽히는 "N / M" 표기가 남아 있으면 안 된다.
  await expect(page.locator("#currentPass")).not.toHaveText(/\d+\s*\/\s*\d+/);
  // 만료가 아니므로 잠금 화면은 뜨지 않는다 — 판정은 degraded에도 실려 온다.
  await expect(page.locator("#trialPaywall")).toBeHidden();
});

test("심사 화면은 비로그인 월간 이용권 안내와 카드 등록 테스트만 제공한다", async ({ page }) => {
  await page.route("**/api/**", route => route.abort());
  await page.addInitScript(() => {
    window.PortOne = {
      requestIssueBillingKey: async ({ issueName, displayAmount, billingKeyMethod, offerPeriod }) => {
        window.testOffer = { issueName, displayAmount, billingKeyMethod, offerPeriod };
        return { code: "CANCELLED" };
      },
    };
  });
  await page.goto("/pg-review.html");
  await expect(page.locator("h1")).toContainText("On My Way Pro 월간 이용권");
  await expect(page.locator("#price")).toHaveText(formatPriceWon(await readProPriceKRW(page)));
  await expect(page.locator("main")).not.toContainText(/크레딧|충전|차감|에너지|이월/);
  await page.locator("summary").click();
  await expect(page.locator("#featureLimits li")).toHaveCount(6);
  await expect(page.locator("#featureLimits")).toContainText("하루 3권 · 월 25권");
  await page.locator("#review").click();
  await expect(page.locator("#result")).toContainText("취소");
  expect(await page.evaluate(() => window.testOffer)).toEqual({
    issueName: "On My Way Pro 월간 이용권 (심사 테스트)", displayAmount: await readProPriceKRW(page),
    billingKeyMethod: "CARD", offerPeriod: { interval: "1m" },
  });
  await expectNoHorizontalOverflow(page);
});
