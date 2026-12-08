const { test, expect } = require("@playwright/test");
const { prepareApp, mockAccountExperience, waitForAppReady, createUsageResponse } = require("./helpers");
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
  await page.locator("#diarySupplyKit summary").click();
  await expect(page.locator("#diarySupplyChoices button:disabled")).toHaveCount(15);
  await expect(page.getByRole("button", { name: "겨울 눈마을 엽서", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "눈꽃", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "기쁨", exact: true })).toBeEnabled();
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

test("Pro 문구 상자의 테이프와 우표, 사진 액자를 날짜별로 배치하고 저장한다", async ({ page }) => {
  await prepareApp(page);
  await mockAccountExperience(page, { user: { id: "usr_supplies", provider: "google", name: "문구", plan: "pro", role: "member" } });
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diarySupplyKit summary").click();
  await expect(page.locator("#diaryTapeChoices button:enabled")).toHaveCount(5);
  await page.getByRole("button", { name: "새잎 테이프" }).click();
  await page.getByRole("button", { name: "벚꽃 우표" }).click();
  await page.locator("#diaryPhotoOptions summary").click();
  await page.locator("#diaryPhotoInput").setInputFiles(require("node:path").join(__dirname, "../../assets/ollie-action.png"));
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.locator("#diaryCloseExtras").click();
  const layers = page.locator("#diaryStickerPreview");
  await layers.getByRole("button", { name: "벚꽃 우표" }).click();
  await page.getByRole("button", { name: "오른쪽으로 돌리기" }).click();
  await layers.getByRole("button", { name: "1번 사진" }).click();
  await page.getByLabel("사진 테두리").selectOption("instant");
  await expect(layers.locator('[data-frame="instant"] img')).toBeVisible();
  await page.getByLabel("사진 테두리").selectOption("album");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.reload();
  await waitForAppReady(page);
  await expect(layers.getByRole("button", { name: "새잎 테이프" })).toBeVisible();
  await expect(layers.getByRole("button", { name: "벚꽃 우표" })).toHaveCSS("--piece-angle", "15deg");
  await expect(layers.locator('[data-frame="album"] img')).toBeVisible();
  await page.locator('[data-diary-day-step="1"]').click();
  await expect(layers.getByRole("button")).toHaveCount(0);
});

test("계절 엽서 네 장과 날씨 스티커 여섯 장을 고르고 배치한 자리에 다시 펼친다", async ({ page }) => {
  await prepareApp(page);
  const account = await mockAccountExperience(page, { user: { id: "usr_postcards", provider: "google", name: "엽서", plan: "pro", role: "member" } });
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diarySupplyKit summary").click();
  const postcards = page.getByRole("group", { name: "계절 엽서" });
  const weather = page.getByRole("group", { name: "날씨 스티커" });
  await expect(postcards.getByRole("button")).toHaveText(["봄 벚꽃길 엽서", "여름 등대 엽서", "가을 단풍길 엽서", "겨울 눈마을 엽서"]);
  await expect(weather.getByRole("button")).toHaveText(["눈꽃", "빗방울", "햇살", "뭉게구름", "무지개", "산들바람"]);
  for (const group of [postcards, weather]) {
    await group.scrollIntoViewIfNeeded();
    await expect.poll(() => group.locator("img").evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth > 0))).toBe(true);
  }
  await postcards.getByRole("button", { name: "겨울 눈마을 엽서" }).click();
  await weather.getByRole("button", { name: "눈꽃" }).click();
  await weather.getByRole("button", { name: "햇살" }).click();
  await page.locator("#diaryCloseExtras").click();
  const layers = page.locator("#diaryStickerPreview");
  const card = layers.getByRole("button", { name: "겨울 눈마을 엽서" });
  await card.press("ArrowLeft");
  await page.getByRole("button", { name: "크기 키우기" }).click();
  await page.getByRole("button", { name: "오른쪽으로 돌리기" }).click();
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.locator('[data-diary-day-step="1"]').click();
  await expect(layers.getByRole("button")).toHaveCount(0);
  await page.locator('[data-diary-day-step="-1"]').click();
  account.user = { ...account.user, plan: "free" };
  account.usage = createUsageResponse({ plan: "free" });
  await page.reload();
  await waitForAppReady(page);
  await expect(card).toHaveCSS("--piece-x", "92%");
  await expect(card).toHaveCSS("--piece-size", "40cqw");
  await expect(card).toHaveCSS("--piece-angle", "15deg");
  await expect(layers.getByRole("button", { name: "눈꽃 스티커" })).toBeVisible();
  await expect(layers.getByRole("button", { name: "햇살 스티커" })).toBeVisible();
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diarySupplyKit summary").click();
  await expect(weather.getByRole("button", { name: "햇살" })).toBeDisabled();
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
