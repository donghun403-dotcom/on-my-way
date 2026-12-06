const { test, expect } = require("@playwright/test");
const { monitorPage, prepareApp } = require("./helpers");

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-07-13T12:00:00Z"));
  await prepareApp(page);
});

test("빈 상태와 완료 기록이 저장 상태와 일치한다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await page.goto("/app.html");
  await page.locator("#tab-memory").click();
  await expect(page.locator("#memoryCount")).toHaveText("0장");

  await page.locator("#tab-memory").click();
  await page.locator("#todayTools > summary").click();
  await page.locator("#completeTodayButton").click();
  const { checks, completedLogLength } = await page.evaluate(() => {
    const bundle = getPlanBundle();
    const state = getExecutionState();
    return {
      checks: bundle.state.checkedByDay[String(bundle.state.selectedDay)] || [],
      completedLogLength: state.completedLog.length,
    };
  });
  expect(checks.length).toBeGreaterThan(0);
  expect(checks.every(Boolean)).toBeTruthy();
  expect(completedLogLength).toBe(checks.length);

  await page.locator("#tab-memory").click();
  await expect(page.locator("#calendarDayDetailMeta")).toHaveText(`일정 ${checks.length}개 · ${checks.length}개 완료`);
  await page.reload();
  await page.locator("#tab-memory").click();
  await expect(page.locator("#calendarDayDetailMeta")).toHaveText(`일정 ${checks.length}개 · ${checks.length}개 완료`);
  diagnostics.expectClean();
});
