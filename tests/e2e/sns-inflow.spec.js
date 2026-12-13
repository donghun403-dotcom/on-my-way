const { test, expect } = require("@playwright/test");
const { mockAccountExperience, waitForAppReady, waitForBootstrap } = require("./helpers");

const INSTAGRAM_UA = "Mozilla/5.0 (Linux; Android 15; SM-S921N; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/138.0.0.0 Mobile Safari/537.36 Instagram 385.0.0.47.74 Android";

// 비콘 본문은 브라우저마다 읽을 수 없어, 앱이 이미 가진 fetch 대체 경로로 보내게 한다.
async function collectFunnelSteps(page) {
  await mockAccountExperience(page);
  await page.addInitScript(() => Object.defineProperty(navigator, "sendBeacon", { value: () => false }));
  const steps = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/funnel") steps.push(request.postDataJSON().step);
  });
  return steps;
}

async function saveDiary(page, note) {
  await page.locator("#memoryNote").fill(note);
  await page.locator("#memoryForm button[type=submit]").click();
  await expect(page.locator("#memorySaveHint")).toHaveText("저장 완료");
}

test.describe("인스타그램 앱 안 브라우저", () => {
  test.use({ userAgent: INSTAGRAM_UA });

  test("방문은 한 번, 첫 기록도 한 번만 인스타그램으로 센다", async ({ page }) => {
    const steps = await collectFunnelSteps(page);
    await page.goto("/");
    await waitForBootstrap(page);
    expect(steps).not.toContain("step1_enter");
    await page.locator("#heroPrimaryCta").click();
    await waitForAppReady(page);
    await saveDiary(page, "첫 기록");
    await saveDiary(page, "고쳐 쓴 기록");
    expect(steps.filter((step) => /^(visit|first_diary)_/.test(step))).toEqual(["visit_instagram", "first_diary_instagram"]);
  });
});

test("페이스북 링크로 온 방문을 센다", async ({ page }) => {
  const steps = await collectFunnelSteps(page);
  await page.goto("/", { referer: "https://l.facebook.com/" });
  await waitForBootstrap(page);
  await expect.poll(() => steps).toContain("visit_facebook");
});

test("SNS가 아닌 방문은 세지 않고 첫 기록만 남긴다", async ({ page }) => {
  const steps = await collectFunnelSteps(page);
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await saveDiary(page, "바로 들어와 쓴 기록");
  expect(steps.filter((step) => /^(visit|first_diary)_/.test(step))).toEqual(["first_diary_other"]);
});

test("첫 화면이 릴스에서 말한 기분 스티커를 바로 보여 준다", async ({ page }) => {
  await mockAccountExperience(page);
  await page.goto("/");
  await waitForBootstrap(page);
  await expect(page.locator(".home-cover-copy")).toContainText("기분 스티커 하나만 붙여요");
  await expect(page.locator(".home-mood-stickers img").first()).toBeInViewport();
  await expect(page.locator("#heroPrimaryCta")).toBeInViewport();
});

test("홈 스티커를 오늘 초안에 한 번만 붙이고 직접 저장한다", async ({ page }) => {
  const steps = await collectFunnelSteps(page);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await waitForBootstrap(page);
  await page.getByRole("link", { name: "설렘 스티커 붙이기" }).click();
  await waitForAppReady(page);
  const sticker = page.locator('#diaryStickerPreview [data-diary-piece]');
  await expect(sticker).toHaveCount(1);
  await expect(sticker.locator("img")).toHaveAttribute("src", /love\.webp$/);
  await expect(page).not.toHaveURL(/sticker=/);
  await expect(page.locator("#memorySaveHint")).toContainText("저장하지 않은");
  expect(steps).not.toContain("first_diary_other");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toHaveText("저장 완료");
  await page.reload();
  await waitForAppReady(page);
  await expect(sticker).toHaveCount(1);
  expect(steps.filter((step) => step === "first_diary_other")).toHaveLength(1);
  await page.goto("/app.html?tab=memory#sticker=postcard-winter");
  await waitForAppReady(page);
  await expect(sticker).toHaveCount(1);
});
