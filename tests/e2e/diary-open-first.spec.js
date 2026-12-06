const { test, expect } = require("@playwright/test");
const { prepareApp, mockAccountExperience, waitForAppReady, readAppReadyToken, waitForNewAppReady, monitorPage, expectNoHorizontalOverflow } = require("./helpers");
test.use({ timezoneId: "Asia/Seoul" });
const today = "2026-12-05";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${today}T03:00:00Z`));
  await prepareApp(page, { omwExecutionPlan: {} });
});

test("처음 방문에서 목표나 가입 없이 다이어리를 펼치고 한 줄을 저장한다", async ({ page }, testInfo) => {
  const diagnostics = monitorPage(page);
  await mockAccountExperience(page);
  await page.goto("/index.html");
  await page.locator("#heroPrimaryCta").click();
  await waitForAppReady(page);
  await expect(page.locator("#authSheet")).toBeHidden();
  await expect(page.locator("#memoryNote")).toBeInViewport();
  await expect(page.locator("#memorySaveButton")).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#diaryExtras")).not.toHaveAttribute("open", "");
  await expect(page.locator("#diaryGoalDetails")).toBeHidden();
  await expect(page.locator("#calendarDayDetailList li")).toHaveCount(0);
  await expect(page.locator("#ollieEnergyMeter")).toBeHidden();
  await page.locator("#tab-plan").click();
  await expect(page.locator("#view-plan .diary-plan-empty")).toBeVisible();
  await expect(page.locator("#planOverviewGoal")).toBeHidden();
  await page.locator("#tab-memory").click();
  await page.locator("#memoryNote").fill("새 다이어리를 펼친 날. 가볍게 시작해보자.");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  expect(await page.evaluate(() => readExecutionPlan().goal)).toBeUndefined();
  expect(await page.evaluate(() => getExecutionState().dailyMemories[0].mood)).toBe("none");
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#memoryNote")).toHaveValue("새 다이어리를 펼친 날. 가볍게 시작해보자.");
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: testInfo.outputPath("first-page.png") });
  diagnostics.expectClean();
});

test("목표 없이 날짜에 할 일을 적고 수정·체크하며 나중에 만든 계획과 기록을 함께 유지한다", async ({ page }) => {
  await mockAccountExperience(page);
  await page.goto("/app.html");
  await waitForAppReady(page);
  await page.locator("#memoryNote").fill("오늘은 산책이 좋았다.");
  await page.locator("#memorySaveButton").click();
  await page.locator("#diaryTaskText").fill("친구 만나기");
  await page.locator("#diaryTaskTime").fill("14:00");
  await page.locator("#diaryTaskForm button").click();
  const row = page.locator("#calendarDayDetailList li").filter({ hasText: "친구 만나기" });
  await row.getByRole("button", { name: "수정", exact: true }).click();
  await page.locator("#diaryTaskTime").fill("15:00");
  await page.locator("#diaryTaskForm button").click();
  await expect(row).toContainText("15:00");
  await row.locator("input").check();
  await page.locator("#diaryOpenCalendar").click();
  await expect(page.locator(`[data-date='${today}'] .diary-calendar-count`)).toHaveText("일정 1");
  await page.locator("#diaryOpenGoal").click();
  await page.locator("#diaryGoalInput").fill("나를 위한 시간을 갖기");
  await page.locator("#diaryGoalForm button").click();
  await page.reload();
  await waitForAppReady(page);
  await expect(row.locator("input")).toBeChecked();
  await page.locator("#diaryOpenCalendar").click();
  await page.locator("#scheduleCalendar [data-date='2026-12-06']").click();
  await page.locator("#diaryTaskText").fill("내일의 산책");
  await page.locator("#diaryTaskForm button").click();
  const nextDayTask = page.getByRole("checkbox", { name: /내일의 산책/ });
  await nextDayTask.locator("..").click();
  await expect(nextDayTask).toBeChecked();
  await expect(page.locator("#calendarDayDetailList .is-complete")).toContainText("내일의 산책");
  await page.locator("#diaryWriteSelected").click();
  await expect(page.locator("#memoryNote")).toHaveValue("");
  await page.evaluate(() => {
    const plan = { goal: "매일 걷기", planId: "later-plan", period: 7, planStartDate: "2026-12-05", firstAction: "공원 걷기", createdAt: new Date().toISOString() };
    writeExecutionPlan(plan);
    resetExecutionStateForActivatedPlan(plan);
    renderExecutionPage(getPlanBundle());
  });
  await page.locator("#diaryOpenToday").click();
  await expect(row.locator("input")).toBeChecked();
  await expect(page.locator("#memoryNote")).toHaveValue("오늘은 산책이 좋았다.");
  expect(await page.evaluate(() => getExecutionState().diaryGoal)).toBe("나를 위한 시간을 갖기");
  expect(await page.evaluate(() => buildRecordsMarkdown())).toContain("[x] 15:00 친구 만나기");
  await page.locator("#diaryOpenGoal").click();
  await page.locator("#diaryPlanBuildLink").click();
  await expect(page.locator("#designGoal")).toHaveValue("나를 위한 시간을 갖기");
});

test("기분 스티커는 날짜별 초안과 저장 기록에 남고 달력과 지난 기록에서도 보인다", async ({ page }, testInfo) => {
  await mockAccountExperience(page);
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  const sticker = page.getByRole("img", { name: "기쁨 스티커", exact: true });
  await page.locator("#memoryNote").fill("오늘은 오래 웃었다.");
  await page.locator("#diaryOpenExtras").click();
  const extras = page.getByRole("dialog", { name: "페이지 꾸미기" });
  await expect(extras).toBeVisible();
  await expect(extras.locator("#diaryStickerChoices button")).toHaveCount(6);
  await expect(extras.locator("[data-diary-sticker='comfort']")).toBeHidden();
  await extras.locator("#diaryMoreStickers > summary").click();
  await expect(extras.locator("[data-diary-sticker='comfort']")).toBeVisible();
  await extras.locator("#diaryMoreStickers > summary").click();
  const joy = extras.getByRole("button", { name: "기쁨", exact: true });
  await joy.click();
  await expect(extras.locator("#diaryStickerStatus")).toContainText("기쁨 스티커를 붙였어요");
  await expect.poll(() => joy.locator("img").evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: testInfo.outputPath("sticker-picker.png") });
  await page.keyboard.press("Escape");
  await expect(extras).toBeHidden();
  await expect(page.locator("#diaryStickerPreview").getByRole("img", { name: "기쁨 스티커" })).toBeVisible();

  await page.getByRole("button", { name: "이전 날짜", exact: true }).click();
  await expect(page.locator("#memoryNote")).toHaveValue("");
  await expect(page.locator("#diaryStickerPreview")).toBeHidden();
  await page.getByRole("button", { name: "다음 날짜", exact: true }).click();
  await expect(page.locator("#memoryNote")).toHaveValue("오늘은 오래 웃었다.");
  await expect(sticker).toBeVisible();
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(sticker).toBeVisible();
  await page.locator("#diaryOpenCalendar").click();
  const date = page.locator(`#scheduleCalendar [data-date='${today}']`);
  await expect(date).toHaveAccessibleName(/기쁨 스티커/);
  await expect(date.locator("img")).toBeVisible();
  await page.locator("#diaryOpenRecords").click();
  await expect(page.locator("#dayPageBody").getByRole("img", { name: "기쁨 스티커" })).toBeVisible();
  await page.locator("#diaryOpenWriting").click();
  await page.locator("#diaryStickerPreview").getByRole("button", { name: "기쁨 스티커" }).click();
  await page.getByRole("button", { name: "선택한 꾸미기 제거" }).click();
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#diaryStickerPreview")).toBeHidden();
  await expect(page.locator("#memoryNote")).toHaveValue("오늘은 오래 웃었다.");
});

test("스티커 여러 장과 사진을 움직여도 날짜별 배치가 새로고침 뒤 돌아온다", async ({ page, browserName, isMobile }, testInfo) => {
  await mockAccountExperience(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem("paper-old-sticker")) return;
    localStorage.setItem("omwExecutionState", JSON.stringify({
      dailyMemories: [{ id: "2026-12-05", diaryDate: "2026-12-05", note: "기존 기록", sticker: "🌱" }],
    }));
    sessionStorage.setItem("paper-old-sticker", "true");
  });
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  const paper = page.locator("#diaryStickerPreview");
  const oldSticker = paper.getByRole("button", { name: "작은 시작 스티커" });
  await expect(oldSticker).toBeVisible();
  await page.locator("#diaryOpenExtras").click();
  await page.getByRole("button", { name: "기쁨", exact: true }).click();
  await page.getByRole("button", { name: "평온함", exact: true }).click();
  await page.locator("#diaryPhotoOptions > summary").click();
  await page.locator("#diaryPhotoInput").setInputFiles(require("node:path").join(__dirname, "../../assets/ollie-action.png"));
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.locator("#diaryCloseExtras").click();
  const joy = paper.getByRole("button", { name: "기쁨 스티커" });
  const photograph = paper.getByRole("button", { name: "1번 사진" });
  await expect(paper.locator("button")).toHaveCount(4);
  await expect.poll(() => photograph.locator("img").evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  const position = (target) => target.evaluate((node) => [node.style.getPropertyValue("--piece-x"), node.style.getPropertyValue("--piece-y")]);
  const move = async (target, dx, dy) => {
    await target.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await target.boundingBox();
    const start = { x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
    if (isMobile && browserName === "chromium") {
      const session = await page.context().newCDPSession(page);
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: start.x + dx, y: start.y + dy }] });
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await session.detach();
    } else {
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.mouse.move(start.x + dx, start.y + dy, { steps: 4 });
      await page.mouse.up();
    }
  };
  const originalJoy = await position(joy);
  await move(joy, -24, -80);
  expect(await position(joy)).not.toEqual(originalJoy);
  await expect(page.locator("#tab-memory")).toHaveAttribute("aria-selected", "true");
  const originalPhoto = await position(photograph);
  await move(photograph, 84, -49);
  expect(await position(photograph)).not.toEqual(originalPhoto);
  await expect(page.locator("#tab-memory")).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "크기 키우기" }).click();
  await page.getByRole("button", { name: "오른쪽으로 돌리기" }).click();
  const photoPosition = await position(photograph);
  await joy.press("ArrowUp");
  const joyPosition = await position(joy);
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.getByRole("button", { name: "이전 날짜", exact: true }).click();
  await expect(paper).toBeHidden();
  await page.getByRole("button", { name: "다음 날짜", exact: true }).click();
  await expect(paper.locator("button")).toHaveCount(4);
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(photograph).toBeVisible();
  expect(await position(joy)).toEqual(joyPosition);
  expect(await position(photograph)).toEqual(photoPosition);
  await expect(photograph).toHaveCSS("--piece-angle", "15deg");
  await expect(photograph).toHaveCSS("--piece-size", "28cqw");
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: testInfo.outputPath("arranged-page.png"), scale: "css" });
  await photograph.click();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "선택한 꾸미기 제거" }).click();
  await expect(photograph).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "선택한 꾸미기 제거" }).click();
  await expect(photograph).toHaveCount(0);
  await expect(paper.locator("button")).toHaveCount(3);
  await expect(page.locator("#memoryNote")).toHaveValue("기존 기록");
});

test("두 손가락으로 스티커와 사진의 크기와 각도를 바로 바꾸고 저장한다", async ({ page, browserName, hasTouch }) => {
  test.skip(browserName !== "chromium" || !hasTouch, "Chromium의 두 손가락 입력을 사용한다.");
  await mockAccountExperience(page);
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.locator("#diaryOpenExtras").click();
  await page.getByRole("button", { name: "기쁨", exact: true }).click();
  await page.locator("#diaryPhotoOptions > summary").click();
  await page.locator("#diaryPhotoInput").setInputFiles(require("node:path").join(__dirname, "../../assets/ollie-action.png"));
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.locator("#diaryCloseExtras").click();
  const overlay = page.locator("#diaryStickerPreview");
  const sticker = overlay.getByRole("button", { name: "기쁨 스티커" });
  const photo = overlay.getByRole("button", { name: "1번 사진" });
  await expect(overlay.locator("button")).toHaveCount(2);
  const style = (piece, property) => piece.evaluate((node, name) => node.style.getPropertyValue(name), property);
  const session = await page.context().newCDPSession(page);
  const pinch = async (piece, { ratio, turn, cancel = false }) => {
    await piece.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    const { x, y, width, height } = await piece.boundingBox();
    const first = { id: 1, x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
    // 두 번째 손가락은 작은 스티커 옆의 종이에서 시작할 수 있다.
    const distance = Math.ceil(height / 2) + 6;
    const second = { id: 2, x: first.x, y: first.y - distance };
    const startSize = Number.parseFloat(await style(piece, "--piece-size"));
    const startAngle = Number.parseFloat(await style(piece, "--piece-angle"));
    const graphicWidth = () => piece.locator("img").evaluate((img) => img.offsetWidth);
    const initialGraphicWidth = await graphicWidth();
    const initialZoom = await page.evaluate(() => visualViewport.scale);
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [first] });
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [first, second] });
    const radians = turn * Math.PI / 180;
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [first, {
        id: 2,
        x: Math.round(first.x + Math.sin(radians) * distance * ratio),
        y: Math.round(first.y - Math.cos(radians) * distance * ratio),
      }],
    });
    await expect.poll(async () => Math.abs(Number.parseFloat(await style(piece, "--piece-size")) - startSize * ratio)).toBeLessThan(1);
    await expect.poll(async () => Math.abs(Number.parseFloat(await style(piece, "--piece-angle")) - startAngle - turn)).toBeLessThan(3);
    expect(Math.sign(await graphicWidth() - initialGraphicWidth)).toBe(Math.sign(ratio - 1));
    expect((await piece.boundingBox()).width).toBeGreaterThanOrEqual(44);
    await session.send("Input.dispatchTouchEvent", { type: cancel ? "touchCancel" : "touchEnd", touchPoints: [] });
    await expect(piece).not.toHaveClass(/is-dragging/);
    expect(await page.evaluate(() => visualViewport.scale)).toBe(initialZoom);
  };

  await pinch(sticker, { ratio: 1.6, turn: -30 });
  await pinch(photo, { ratio: 0.55, turn: 42 });
  const stickerSize = await style(sticker, "--piece-size");
  const stickerAngle = await style(sticker, "--piece-angle");
  const photoSize = await style(photo, "--piece-size");
  const photoAngle = await style(photo, "--piece-angle");
  await pinch(sticker, { ratio: 0.8, turn: 24, cancel: true });
  await expect(sticker).toHaveCSS("--piece-angle", stickerAngle);
  await expect(sticker).toHaveCSS("--piece-size", stickerSize);
  await photo.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  const box = await photo.boundingBox();
  const point = { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
  const oldX = await style(photo, "--piece-x");
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ ...point, x: point.x + 45 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(photo).not.toHaveCSS("--piece-x", oldX);
  await expect(photo).toHaveCSS("--piece-angle", photoAngle);
  await expect(photo).toHaveCSS("--piece-size", photoSize);
  await session.detach();
  await expect(page.locator("#tab-memory")).toHaveAttribute("aria-selected", "true");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(sticker).toHaveCSS("--piece-size", stickerSize);
  await expect(sticker).toHaveCSS("--piece-angle", stickerAngle);
  await expect(photo).toHaveCSS("--piece-size", photoSize);
  await expect(photo).toHaveCSS("--piece-angle", photoAngle);
});

test("기록 가져오기가 실패하면 계정과 게스트 원본을 보존하고 재시도한다", async ({ page }) => {
  const account = await mockAccountExperience(page);
  await page.goto("/app.html");
  await waitForAppReady(page);
  await page.locator("#memoryNote").fill("잃어버리면 안 되는 첫 기록");
  await page.locator("#memorySaveButton").click();
  account.user = { id: "retry-diary", provider: "kakao", name: "기록 사용자", email: "retry@example.com", role: "member", plan: "expired" };
  account.accountState = { omwExecutionState: JSON.stringify({ dailyMemories: [{ id: today, diaryDate: today, note: "원래 기록", mood: "proud" }] }) };
  account.revision = 3;
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#planChoiceSheet")).toBeVisible();
  const failSave = (route) => route.request().method() === "PUT" ? route.fulfill({ status: 503, json: { error: "검사용 저장 실패" } }) : route.fallback();
  await page.route("**/api/account/state", failSave);
  await page.locator("[data-plan-choice='guest']").click();
  await expect(page.locator("[data-plan-choice='guest'] [data-plan-choice-label]")).toHaveText("다시 시도");
  expect(await page.evaluate(() => getExecutionState().dailyMemories.map((m) => m.note))).toEqual(["원래 기록"]);
  expect(await page.evaluate(() => snapshotHasDiary(readAccountSnapshot(readPendingPlanChoice().guestScope)))).toBe(true);
  await page.unroute("**/api/account/state", failSave);
  const token = await readAppReadyToken(page);
  await page.locator("[data-plan-choice='guest']").click();
  await waitForNewAppReady(page, token);
  expect(await page.evaluate(() => getExecutionState().dailyMemories.map((m) => m.note))).toEqual(expect.arrayContaining(["원래 기록", "잃어버리면 안 되는 첫 기록"]));
});

test("목표 없이 쓴 다이어리와 사진은 로그인 후 기존 계정 기록을 보존하며 가져온다", async ({ page }) => {
  const account = await mockAccountExperience(page);
  await page.goto("/app.html");
  await waitForAppReady(page);
  await page.locator("#memoryNote").fill("로그인 전에 쓴 첫 기록");
  await page.locator("#memorySaveButton").click();
  await page.locator("#diaryTaskText").fill("내 첫 할 일");
  await page.locator("#diaryTaskForm button").click();
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryPhotoOptions > summary").click();
  await page.locator("#diaryPhotoInput").setInputFiles(require("node:path").join(__dirname, "../../assets/ollie-action.png"));
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.locator("#diaryCloseExtras").click();
  const guestScope = await page.evaluate(() => diaryScope());
  account.user = { id: "diary-member", name: "기록 사용자", provider: "kakao", email: "diary@example.com", role: "member", plan: "expired" };
  account.accountState = { omwExecutionPlan: JSON.stringify({ goal: "원래 계정 목표", planId: "original", period: 7 }), omwExecutionState: JSON.stringify({ dailyMemories: [{ id: today, diaryDate: today, note: "기존 계정 기록", mood: "proud", autoCreated: false }] }) };
  account.revision = 2;
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#planChoiceSheet")).toContainText("기록을 내 계정에 가져올까요?");
  const token = await readAppReadyToken(page);
  await page.locator("[data-plan-choice='guest']").click();
  await waitForNewAppReady(page, token);
  const state = await page.evaluate(() => ({ goal: readExecutionPlan().goal, notes: getExecutionState().dailyMemories.map((m) => m.note), tasks: getExecutionState().diaryTasksByDate }));
  expect(state.goal).toBe("원래 계정 목표");
  expect(state.notes).toEqual(expect.arrayContaining(["기존 계정 기록", "로그인 전에 쓴 첫 기록"]));
  expect(state.tasks[today][0].text).toBe("내 첫 할 일");
  expect(await page.evaluate(async () => (await DiaryPhotos.read(diaryScope(), "2026-12-05")).length)).toBe(1);
  expect(await page.evaluate(async (scope) => (await DiaryPhotos.read(scope, "2026-12-05")).length, guestScope)).toBe(1);
});

test("사진만 남겨도 로그인 때 가져오기를 제안하고 사진 한도 충돌 시 양쪽 원본을 유지한다", async ({ page }) => {
  const account = await mockAccountExperience(page);
  await page.goto("/app.html");
  await waitForAppReady(page);
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryPhotoOptions > summary").click();
  await page.locator("#diaryPhotoInput").setInputFiles(require("node:path").join(__dirname, "../../assets/ollie-action.png"));
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.locator("#diaryCloseExtras").click();
  const guestScope = await page.evaluate(() => diaryScope());
  expect(await page.evaluate(() => getExecutionState().diaryHasPhotos)).toBe(true);
  await page.evaluate(async () => {
    const [photo] = await DiaryPhotos.read(diaryScope(), "2026-12-05");
    await new Promise((resolve, reject) => {
      const request = indexedDB.open("onmyway-diary-photos", 1);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("days", "readwrite");
        tx.objectStore("days").put({ scope: "user:photo-member", date: "2026-12-05", photos: [1, 2, 3].map((id) => ({ ...photo, id: `account-photo-${id}` })) });
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
      request.onerror = () => reject(request.error);
    });
  });
  account.user = { id: "photo-member", provider: "kakao", name: "사진 사용자", plan: "expired", role: "member" };
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#planChoiceSheet")).toContainText("기록을 내 계정에 가져올까요?");
  await page.locator("[data-plan-choice='guest']").click();
  await expect(page.locator("#planChoiceMessage")).toContainText("사진이 3장을 넘어요");
  expect(await page.evaluate(async () => (await DiaryPhotos.read(diaryScope(), "2026-12-05")).length)).toBe(3);
  expect(await page.evaluate(async (scope) => (await DiaryPhotos.read(scope, "2026-12-05")).length, guestScope)).toBe(1);
  await page.evaluate(() => DiaryPhotos.removeDay(diaryScope(), "2026-12-05"));
  const token = await readAppReadyToken(page);
  await page.locator("[data-plan-choice='guest']").click();
  await waitForNewAppReady(page, token);
  expect(await page.evaluate(async () => (await DiaryPhotos.read(diaryScope(), "2026-12-05")).length)).toBe(1);
});

test("목표가 없어도 오늘 할 일에서 집중하고 기존 오늘 바로가기로 돌아올 수 있다", async ({ page }) => {
  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await expect(page.getByRole("tab", { selected: true })).toHaveAttribute("id", "tab-memory");
  await expect(page.locator("#calendarDayDetailTitle")).toBeInViewport();
  await expect(page.locator("#diaryFocusAction")).toBeHidden();
  await page.locator("#diaryTaskText").fill("책 5분 읽기");
  await page.locator("#diaryTaskForm button").click();
  await expect(page.locator("#focusTaskTitle")).toHaveText("책 5분 읽기");
  await page.locator("#startFocusButton").click();
  await expect(page.locator("#focusModeTitle")).toHaveText("책 5분 읽기");
  await page.locator("#finishFocusButton").click();
  await expect(page.locator("[data-diary-quick-task]")).toBeChecked();
  await expect(page.locator("#diaryTaskProgress")).toHaveJSProperty("value", 1);
  await expect(page.locator("#diaryFocusAction")).toBeHidden();
  await page.getByRole("button", { name: "다음 날짜", exact: true }).click();
  await expect(page.locator("#calendarDayDetail")).toHaveAttribute("data-date", "2026-12-06");
  await expect(page.locator("#diaryTaskProgress")).toBeHidden();
  await page.locator("#diaryJumpToday").click();
  await expect(page.locator("#calendarDayDetailTitle")).toBeFocused();
  await expect(page.locator("[data-diary-quick-task]")).toBeChecked();
  await page.evaluate(() => sessionStorage.setItem("onmyway.activeView", "today"));
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#tab-memory")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#calendarDayDetailTitle")).toBeInViewport();
  expect(await page.evaluate(() => sessionStorage.getItem("onmyway.activeView"))).toBe("memory");
  await expect(page.locator("[data-diary-quick-task]")).toBeChecked();
});
