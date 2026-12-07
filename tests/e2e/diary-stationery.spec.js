const { test, expect } = require("@playwright/test");
const { prepareApp, mockAccountExperience, waitForAppReady } = require("./helpers");
test.use({ timezoneId: "Asia/Seoul" });

test("계절을 넘겨도 무료 기록과 네 가지 종이 색을 그대로 쓴다", async ({ page }) => {
  await prepareApp(page);
  await mockAccountExperience(page);
  await page.clock.setFixedTime(new Date("2027-02-28T12:00:00+09:00"));
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  const sheet = page.locator("#diaryWriteCard");
  await expect(sheet).toHaveAttribute("data-season", "winter");
  await page.locator('[data-diary-day-step="1"]').click();
  await expect(sheet).toHaveAttribute("data-season", "spring");
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryStationery summary").click();
  await expect(page.getByLabel("작은 모눈", { exact: true })).toBeDisabled();
  await page.locator("#memoryPaper").selectOption("rose");
  await page.locator("#diaryCloseExtras").click();
  await page.locator("#memoryNote").fill("꽃봉오리를 보았다.");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await expect(sheet).toHaveAttribute("data-paper", "rose");
  await expect(sheet).toHaveAttribute("data-stationery", "ruled");
});

test("Pro 속지는 날짜마다 저장되고 다시 열어도 내 글과 함께 남는다", async ({ page }) => {
  await prepareApp(page);
  await mockAccountExperience(page, { user: { id: "usr_paper", provider: "google", name: "속지", plan: "pro", role: "member" } });
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryStationery summary").click();
  await page.getByText("작은 모눈", { exact: true }).click();
  await page.locator("#diaryCloseExtras").click();
  await page.locator("#memoryNote").fill("모눈 한 칸씩 기록했다.");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.locator('[data-diary-day-step="1"]').click();
  await expect(page.locator("#diaryWriteCard")).toHaveAttribute("data-stationery", "ruled");
  await page.locator('[data-diary-day-step="-1"]').click();
  await expect(page.locator("#diaryWriteCard")).toHaveAttribute("data-stationery", "grid");
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#diaryWriteCard")).toHaveAttribute("data-stationery", "grid");
  await expect(page.locator("#memoryNote")).toHaveValue("모눈 한 칸씩 기록했다.");
});

test("공개 홈에서 네 계절의 예시를 보고 빈 다이어리를 연다", async ({ page }) => {
  await prepareApp(page);
  await mockAccountExperience(page);
  await page.goto("/");
  const examples = page.locator(".season-example");
  await expect(examples).toHaveCount(4);
  for (const season of ["spring", "summer", "autumn", "winter"]) {
    await expect(page.locator('.season-example[data-season="' + season + '"] .is-done')).toBeVisible();
  }
  await page.locator("#heroPrimaryCta").click();
  await waitForAppReady(page);
  await expect(page.locator("#memoryNote")).toHaveValue("");
  expect(await page.evaluate(() => getExecutionState().dailyMemories.length)).toBe(0);
});
