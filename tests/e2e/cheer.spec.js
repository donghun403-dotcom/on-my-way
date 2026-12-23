const { test, expect } = require("@playwright/test");
const {
  createUsageResponse,
  mockAccountExperience,
  monitorPage,
  prepareApp,
  readStored,
  waitForAppReady,
} = require("./helpers");

/* 오늘 계획을 한 번에 완료해 축하 치어링을 발화시킨다. */
async function completeToday(page) {
  await page.locator("#todayTools > summary").click();
  await page.locator("#completeTodayButton").click();
}

// 일반 대화가 월 한도에 도달해도 별도 응원은 정상 작동한다.
test("월 대화 한도에 도달해도 오늘 전부 완료하면 올리가 AI로 축하한다", async ({ page }) => {
  const cheerRequests = [];
  await prepareApp(page);
  await mockAccountExperience(page, {
    user: { id: "usr_cheer", provider: "google", name: "치어링테스터", email: "cheer@example.com", plan: "pro", role: "member" },
    usage: createUsageResponse({ plan: "pro", dailyUsed: 0, monthlyUsed: 250 }),
  });
  // 무료 치어링은 재화를 쓰지 않으므로 서버도 usage를 돌려주지 않는다 (돌려주면 잔량이 흔들린다).
  await page.route("**/api/ai/companion-chat", (route) => {
    cheerRequests.push(route.request().postDataJSON());
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, headline: "E2E 최고예요!", reply: "오늘 전부 해냈어요. 이 흐름 올리가 기억할게요!" }),
    });
  });
  const diagnostics = monitorPage(page);

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await expect(page.locator("#currentPass")).toHaveText("Pro");

  await completeToday(page);

  // 축하 요청이 celebrate 이벤트로 전송되고 코치 카드가 AI 축하로 바뀐다
  await expect(page.locator("#dailyCoachKicker")).toContainText("OLLIE CHEER", { timeout: 10_000 });
  await expect(page.locator("#dailyCoachTitle")).toHaveText("E2E 최고예요!");
  expect(cheerRequests).toHaveLength(1);
  expect(cheerRequests[0].eventType).toBe("celebrate");
  expect(cheerRequests[0].context.todayCompletion).toBe(100);

  // 응원 이후에도 Pro 상태가 유지된다
  await expect(page.locator("#currentPass")).toHaveText("Pro");

  const cheerState = await readStored(page, "omwCheerState");
  expect(cheerState.celebrate.source).toBe("ai");
  expect(cheerState.celebrate.headline).toBe("E2E 최고예요!");

  // 새로고침해도 오늘의 축하가 유지되고, API를 다시 호출하지 않는다
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#dailyCoachKicker")).toContainText("OLLIE CHEER");
  await expect(page.locator("#dailyCoachTitle")).toHaveText("E2E 최고예요!");
  expect(cheerRequests).toHaveLength(1);
  diagnostics.expectClean();
});

/* 서버가 하루 각 1회를 강제하므로 두 번째 요청은 429 CHEER_LIMIT_REACHED로 돌아온다.
   유저 화면에서는 아무 일도 일어나지 않아야 한다 — 상한 안내가 새어나오지 않고
   로컬 문구로 조용히 대체된다. */
test("서버 상한에 걸린 치어링은 오류 없이 로컬 문구로 대체된다", async ({ page }) => {
  const cheerRequests = [];
  await prepareApp(page);
  await mockAccountExperience(page, {
    user: { id: "usr_cheer_limited", provider: "google", name: "상한테스터", email: "limited@example.com", plan: "pro", role: "member" },
    usage: createUsageResponse({ plan: "pro", dailyUsed: 0, monthlyUsed: 0 }),
  });
  await page.route("**/api/ai/companion-chat", (route) => {
    cheerRequests.push(route.request().postDataJSON());
    return route.fulfill({
      status: 429,
      contentType: "application/json",
      body: JSON.stringify({ ok: false, error: "오늘의 무료 응원은 이미 전해드렸어요. 내일 또 만나요!", code: "CHEER_LIMIT_REACHED" }),
    });
  });
  const diagnostics = monitorPage(page, {
    allowedResponseUrls: ["/api/ai/companion-chat"],
    allowedConsoleMessages: ["status of 429"],
  });

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await completeToday(page);

  await expect(page.locator("#dailyCoachKicker")).toContainText("OLLIE CHEER", { timeout: 10_000 });
  expect(cheerRequests).toHaveLength(1);
  expect(cheerRequests[0].eventType).toBe("celebrate");

  const cheerState = await readStored(page, "omwCheerState");
  expect(cheerState.celebrate.source).toBe("local");
  expect(String(cheerState.celebrate.reply).length).toBeGreaterThan(5);
  // 상한 안내는 서버 사정이라 유저에게 보여줄 이유가 없다.
  await expect(page.locator(".app-toast")).not.toContainText("무료 응원은 이미");
  await expect(page.locator("#currentPass")).toHaveText("Pro");
  diagnostics.expectClean();
});

test("게스트는 API 호출 없이 로컬 축하 문구를 받는다", async ({ page }) => {
  const cheerRequests = [];
  await prepareApp(page);
  await page.route("**/api/ai/companion-chat", (route) => {
    cheerRequests.push(route.request().url());
    return route.fulfill({ status: 401, contentType: "application/json", body: '{"ok":false,"error":"login required"}' });
  });
  const diagnostics = monitorPage(page);

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await completeToday(page);

  await expect(page.locator("#dailyCoachKicker")).toContainText("OLLIE CHEER", { timeout: 10_000 });
  const cheerState = await readStored(page, "omwCheerState");
  expect(cheerState.celebrate.source).toBe("local");
  expect(String(cheerState.celebrate.reply).length).toBeGreaterThan(5);
  // 게스트에게는 AI를 시도조차 하지 않는다 (서버가 401을 줄 요청을 만들지 않는다)
  expect(cheerRequests).toHaveLength(0);
  await expect(page.locator("#currentPass")).toHaveText("이용권");
  diagnostics.expectClean();
});
