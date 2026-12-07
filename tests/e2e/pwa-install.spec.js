const { test, expect } = require("@playwright/test");

test("웹 설치는 사용자 클릭 때만 요청하고, 취소 후에도 다시 열 수 있다", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "앱 설치", exact: true });
  await expect(button).toBeVisible();
  async function offer(outcome) {
    await page.evaluate((result) => {
      const event = new Event("beforeinstallprompt", { cancelable: true });
      event.prompt = async () => { window.promptCalls = (window.promptCalls || 0) + 1; };
      event.userChoice = Promise.resolve({ outcome: result });
      window.dispatchEvent(event);
    }, outcome);
  }
  await offer("dismissed");
  expect(await page.evaluate(() => window.promptCalls || 0)).toBe(0);
  await button.click();
  await expect(button).toBeEnabled();
  expect(await page.evaluate(() => window.promptCalls)).toBe(1);
  await offer("accepted");
  await button.click();
  await expect(button).toBeHidden();
  expect(await page.evaluate(() => window.promptCalls)).toBe(2);
});

test("다이어리 메뉴에서 iOS 인앱 브라우저용 홈 화면 추가 안내를 연다", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "userAgent", { get: () => "iPhone Instagram" });
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    });
  });
  await page.goto("/app.html?tab=memory");
  await page.locator("#menuToggle").click();
  const button = page.getByRole("button", { name: "앱 설치", exact: true });
  await button.click();
  const dialog = page.getByRole("dialog", { name: "올리 다이어리 앱 설치" });
  await expect(dialog).toContainText("외부 브라우저로 열기");
  await expect(dialog).toContainText("Safari");
  await expect(dialog).toContainText("홈 화면에 추가");
  await dialog.getByRole("button", { name: "닫기" }).click();
  await expect(dialog).toBeHidden();
  await expect(button).toBeVisible();
  const extraWorker = await page.evaluate(async () => {
    if ("onbeforeinstallprompt" in window || !navigator.serviceWorker) return false;
    return Boolean(await navigator.serviceWorker.getRegistration());
  });
  expect(extraWorker).toBe(false);
});

test("홈과 다이어리의 설치 정보가 같고 설치된 앱에서는 버튼을 숨긴다", async ({ page, request }) => {
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query) => original(query === "(display-mode: standalone)" ? "all" : query);
  });
  for (const path of ["/", "/app.html?tab=memory"]) {
    await page.goto(path);
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
    await expect(page.locator("[data-pwa-install]")).toHaveAttribute("hidden", "");
  }
  const response = await request.get("/manifest.webmanifest");
  expect(response.headers()["content-type"]).toContain("manifest+json");
  const manifest = await response.json();
  expect(manifest.start_url).toBe("/app.html?tab=memory");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.filter((icon) => icon.purpose === "maskable").map((icon) => icon.sizes)).toEqual(["192x192", "512x512"]);
  const apple = page.locator('link[rel="apple-touch-icon"]');
  await expect(apple).toHaveAttribute("sizes", "180x180");
  const appleImage = await request.get(await apple.getAttribute("href"));
  const appleBytes = await appleImage.body();
  expect([appleBytes.readUInt32BE(16), appleBytes.readUInt32BE(20)]).toEqual([180, 180]);
  for (const icon of manifest.icons) {
    const image = await request.get(icon.src);
    expect(image.headers()["content-type"]).toContain("image/png");
    const png = await image.body();
    expect(png.readUInt32BE(16) + "x" + png.readUInt32BE(20)).toBe(icon.sizes);
  }
});
