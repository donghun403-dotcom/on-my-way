const { test, expect } = require("@playwright/test");
const {
  createUsageResponse,
  mockAccountExperience,
  monitorPage,
  prepareApp,
  waitForAppReady,
} = require("./helpers");

const EXPIRED_USER = {
  id: "usr_paywall",
  provider: "google",
  name: "만료 테스트",
  email: "paywall@example.com",
  plan: "expired",
  role: "member",
  trialStartedAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
  trialUsedAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
  trialExpiresAt: Date.now() - 24 * 60 * 60 * 1000,
};

async function prepare(page, { plan = "expired", paywallEnabled = true, storage = {} } = {}) {
  await prepareApp(page, storage);
  const account = await mockAccountExperience(page, {
    user: { ...EXPIRED_USER, plan },
    usage: createUsageResponse({ plan, paywallEnabled, trialEligible: false }),
  });
  await page.goto("/app.html");
  await waitForAppReady(page);
  return account;
}

async function openRecords(page) {
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenRecords").click();
}

for (const paywallEnabled of [true, false]) {
  test("기존 체험이 끝나도 무료 다이어리에 글을 저장한다 (이전 잠금 설정 " + paywallEnabled + ")", async ({ page }) => {
    await prepare(page, { paywallEnabled });
    await expect(page.locator("#trialPaywall")).toHaveCount(0);
    await page.locator("#tab-memory").click();
    await page.locator("#memoryNote").fill("오늘의 무료 기록");
    await page.locator("#memorySaveButton").click();
    await page.reload();
    await waitForAppReady(page);
    await expect(page.locator("#memoryNote")).toHaveValue("오늘의 무료 기록");
  });
}

/* 샘플 북 — 고정 콘텐츠라 AI를 부르지 않고, "샘플"임이 명확해야 한다(표시광고법). */
test("샘플 북은 AI 없이 열리고 내 기록이 아니라는 것을 밝힌다", async ({ page }) => {
  const aiCalls = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/ai/")) aiCalls.push(new URL(request.url()).pathname);
  });
  await prepare(page);
  await openRecords(page);
  await page.locator("#diaryBookDetails > summary").click();
  aiCalls.length = 0;

  await expect(page.locator("#sampleBookDialog")).toBeHidden();
  await page.locator("#diaryBookSampleOpen").click();

  const dialog = page.locator("#sampleBookDialog");
  await expect(dialog).toBeVisible();
  await expect(page.locator(".sample-book-badge")).toHaveText("샘플");
  await expect(dialog).toContainText("내 기록으로 만든 책이 아니에요");
  // 실물감: 실제 북과 같은 조판이라 여러 페이지가 나온다.
  await expect(page.locator("#sampleBookPages .book-page")).toHaveCount(5);
  await expect(page.locator("#sampleBookPages .book-cover-title")).toBeVisible();
  await expect(page.locator("#sampleBookPages .book-letter-sign")).toHaveText("— 올리 드림");
  await expect(page.locator("#sampleBookCta")).toBeVisible();
  expect(aiCalls).toEqual([]);

  await page.locator("#sampleBookClose").click();
  await expect(dialog).toBeHidden();
});

const EXPORT_STORAGE = {
  omwChatLog: JSON.stringify({
    version: 1,
    days: {
      "2026-07-28": [{ role: "user", text: "오늘 다 했어" }, { role: "ollie", text: "톡. 새잎 났어요." }],
    },
  }),
};

test("크레딧 0인 만료 계정도 .md 원본을 내보낼 수 있고 AI·서버를 부르지 않는다", async ({ page }) => {
  // 잔량이 0이라는 것을 못 박는다 — 재화가 없는 계정에서 성공해야 의미가 있다.
  await prepareApp(page, EXPORT_STORAGE);
  await mockAccountExperience(page, {
    user: EXPIRED_USER,
    usage: {
      ...createUsageResponse({ plan: "expired", paywallEnabled: true }),
      balance: 0,
      available: 0,
      daily: { used: 0, reserved: 0, limit: 0, remaining: 0, resetsAt: "2026-07-31T15:00:00.000Z" },
      monthly: { used: 0, reserved: 0, limit: 0, remaining: 0, resetsAt: "2026-07-31T15:00:00.000Z" },
    },
  });
  await page.goto("/app.html");
  await waitForAppReady(page);
  await openRecords(page);
  // 첫 화면을 그리며 생긴 데이터까지 주기 동기화가 저장한 뒤 내보내기 요청을 측정한다.
  await page.waitForFunction(() => !accountSyncInFlight &&
    readAccountSyncMeta(authUiState.user.id).lastState === JSON.stringify(captureServerSyncState()));
  const serverCalls = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/api/")) serverCalls.push(pathname);
  });

  const download = page.waitForEvent("download");
  await page.locator("#exportDiaryRecords").click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^on-my-way-기록-\d{4}-\d{2}-\d{2}\.md$/);
  // 클라이언트 직렬화만 한다 — 어떤 API도 부르지 않는다.
  expect(serverCalls).toEqual([]);

  // 내용: 날짜 · 감정 태그 · 일기 원문 · 대화 턴. 빈 파일이 내려오는 것을 잡는다.
  const body = await page.evaluate(() => window.__omwTest.buildRecordsMarkdown());
  expect(body).toContain("2026-07-28");
  expect(body).toContain("감정:");
  expect(body).toContain("나: 오늘 다 했어");
  expect(body).toContain("올리: 톡. 새잎 났어요.");
});

test("체험 계정도 .md 원본을 내보낼 수 있다", async ({ page }) => {
  await prepareApp(page, EXPORT_STORAGE);
  await mockAccountExperience(page, {
    user: { ...EXPIRED_USER, plan: "trial" },
    usage: createUsageResponse({ plan: "trial", paywallEnabled: true }),
  });
  await page.goto("/app.html");
  await waitForAppReady(page);

  await openRecords(page);
  const download = page.waitForEvent("download");
  await page.locator("#exportDiaryRecords").click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/\.md$/);
  const body = await page.evaluate(() => window.__omwTest.buildRecordsMarkdown());
  expect(body).toContain("2026-07-28");
});

/* 표시광고법 — 가입 게이트는 "무료 체험"만 말하고 끝내지 않는다. */
test("가입 화면은 무료 다이어리와 Pro AI를 구분한다", async ({ page }) => {
  await prepareApp(page);
  await mockAccountExperience(page, { user: null, usage: null });
  await page.goto("/app.html?auth=login");
  await waitForAppReady(page);

  const notice = page.locator("#authSheet .auth-sheet-terms");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("다이어리는 기간 제한 없이 무료");
  await expect(notice).toContainText("다이어리 북은 Pro에 포함");
});
