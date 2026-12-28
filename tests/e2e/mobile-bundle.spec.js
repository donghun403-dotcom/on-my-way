const { test, expect } = require("@playwright/test");
const { mkdtemp, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { mockAccountExperience, waitForAppReady, waitForBootstrap } = require("./helpers");

// Serve only the files actually copied by prepare.mjs, with native API origins.
// A request to the real production backend must never escape these tests.
async function openBundle(page, bridge) {
  const root = await mkdtemp(join(tmpdir(), "omw-webview-"));
  const { writeBundle } = await import("../../mobile/scripts/prepare.mjs");
  await writeBundle(root);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== "https://localhost" || url.pathname.startsWith("/api/")) {
      errors.push(url.origin + url.pathname);
      return route.abort();
    }
    const path = url.pathname.includes(".") ? url.pathname : "/index.html";
    return route.fulfill({ path: join(root, path) });
  });
  await mockAccountExperience(page, { paymentsEnabled: true });
  await page.addInitScript(enabled => {
    window.Capacitor = { isNativePlatform: () => true };
    if (enabled) window.OmwBilling = { restore() {}, purchase() {} };
  }, bridge);
  await page.clock.setFixedTime(new Date("2026-12-19T03:00:00Z"));
  await page.goto("https://localhost/");
  await waitForBootstrap(page);
  return { errors, root };
}

test("Android 번들에서 모네 표지, 사진 추가, 저장 후 복원, 계정 안내가 동작한다", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-chromium");
  const { root, errors } = await openBundle(page, true);
  try {
    await expect(page.locator("#homeDiaryArt")).toHaveAttribute("src", /diary-gallery\/2026-12\.webp/);
    await expect.poll(() => page.locator("#homeDiaryArt").evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator("#pricingPaymentState")).toContainText("Google Play");
    await expect(page.locator("#pgReviewLink, #heroStoreCta, #pricingPlayLink")).toHaveCount(0);
    await expect(page.locator("[data-pwa-install]")).toBeHidden();
    await page.getByRole("link", { name: "사진으로 시작하기" }).click();
    await waitForAppReady(page);
    await page.locator("#diaryPhotoInput").setInputFiles(join(root, "assets/diary-week-walk.webp"));
    await expect(page.locator("#diaryPhotoStatus")).toContainText("1/3장");
    await page.locator("#diaryCloseExtras").click();
    await page.locator("#memoryNote").fill("겨울 산책");
    await page.locator("#memorySaveButton").click();
    await expect(page.locator("#memorySaveHint")).toHaveText("저장 완료");
    await page.reload();
    await waitForAppReady(page);
    await expect(page.locator("#memoryNote")).toHaveValue("겨울 산책");
    await expect(page.locator(".diary-placement-photo")).toHaveCount(1);
    await page.goto("https://localhost/delete-account?auth=success");
    await expect(page).toHaveURL("https://localhost/delete-account.html?auth=success");
    await expect(page.locator("#loginAction")).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Android 결제 연결에 실패해도 웹 결제나 심사 창을 열지 않는다", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-chromium");
  const { root, errors } = await openBundle(page, false);
  try {
    await expect(page.locator("#pricingProCta")).toBeDisabled();
    await expect(page.locator("#pgReviewLink")).toHaveCount(0);
    expect(errors).toEqual([]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
