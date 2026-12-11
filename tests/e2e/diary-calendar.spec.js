const { test, expect, devices } = require("@playwright/test");
const { prepareApp, waitForAppReady, monitorPage, expectNoHorizontalOverflow } = require("./helpers");

test.use({ timezoneId: "Asia/Seoul" });
const today = "2026-12-05";
const png = require("node:fs").readFileSync(require("node:path").join(__dirname, "../../assets/ollie-action.png"));
const photo = { name: "diary.png", mimeType: "image/png", buffer: png };

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${today}T03:00:00Z`));
  await prepareApp(page, {
    omwExecutionPlan: {
      goal: "매일 걷기", period: 7, planStartDate: today,
      firstAction: "공원에서 10분 걷기", routineTime: "아침",
      planSource: "local-template", createdAt: `${today}T01:00:00Z`,
    },
  });
});

test.describe("iPad 원작 링크", () => {
  const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices["iPad Pro 11"];
  test.use({ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch });

  test("표지·하루·월간 삽화와 라벨을 탭하면 현재 탭에서 해당 원작으로 이동한다", async ({ page, context, browserName }) => {
    test.skip(browserName !== "webkit", "iPad WebKit 터치 검사");
    const december = "https://www.clevelandart.org/art/1960.81";
    const february = "https://www.nga.gov/artworks/46658-waterloo-bridge-gray-day";
    for (const url of [december, february]) {
      await context.route(url, (route) => route.fulfill({ contentType: "text/html", body: "<title>Museum artwork</title>" }));
    }

    async function tapArtwork(selector, url) {
      const surface = page.locator(selector);
      await surface.scrollIntoViewIfNeeded();
      const box = await surface.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page).toHaveURL(url);
      expect(context.pages()).toHaveLength(1);
      await page.goBack();
    }

    await page.goto("/");
    await tapArtwork("#homeDiaryArt", december);
    await tapArtwork(".home-cover-plate [data-art-original]", december);
    await page.locator("#heroPrimaryCta").tap();
    await waitForAppReady(page);
    await tapArtwork("#diaryDayArt", december);
    await page.locator("#diaryOpenCalendar").tap();
    await tapArtwork(".diary-month-art .diary-art-arrow", december);
    await page.locator("#diaryOpenCalendar").tap();
    await page.locator("#nextCalendarMonth").tap();
    await page.locator("#nextCalendarMonth").tap();
    await expect(page.locator(".diary-month-art a")).toHaveAttribute("href", february);
    await tapArtwork("#diaryMonthArt", february);
  });
});

test("첫 화면은 다이어리이며 명시한 탭과 마지막 탭은 유지한다", async ({ page }, testInfo) => {
  const diagnostics = monitorPage(page);
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(page.locator("#tab-memory")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".execution-tabbar .tab").first()).toHaveAttribute("id", "tab-memory");
  await expect(page.locator("#diaryCalendarPanel")).toBeHidden();
  await expect(page.locator("#recordsPanel")).toBeHidden();
  await expect(page.locator("#calendarDayDetail input[type=checkbox]").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const dailyArt = page.locator("#diaryWriteCard .diary-plate");
  await expect(dailyArt).toBeVisible();
  await expect.poll(() => dailyArt.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await page.screenshot({ path: testInfo.outputPath("diary-calendar.png"), fullPage: false });
  await page.locator("#diaryOpenCalendar").click();
  const artPage = page.locator(".diary-month-art");
  const monthPage = page.locator("#diaryCalendarPanel");
  await expect(artPage.getByRole("img")).toBeVisible();
  await expect(monthPage.getByRole("heading")).toHaveText("2026년 12월");
  const artBox = await artPage.boundingBox();
  const monthBox = await monthPage.boundingBox();
  if (page.viewportSize().width >= 760) expect(artBox.x + artBox.width).toBeLessThanOrEqual(monthBox.x + 1);
  else expect(artBox.y + artBox.height).toBeLessThanOrEqual(monthBox.y + 1);
  await page.screenshot({ path: testInfo.outputPath("illustrated-month.png") });
  const todayCell = page.locator(`#scheduleCalendar [data-date='${today}']`);
  await expect(todayCell.locator(".diary-calendar-goal")).toHaveText(/^목표 0\/[1-9]\d*$/);
  await expect(todayCell).not.toContainText("공원");
  await expect(page.locator("#memoryForm")).toBeHidden();
  await page.locator("#tab-plan").click();
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(page.locator("#tab-plan")).toHaveAttribute("aria-selected", "true");
  await page.goto("/app.html?tab=memory", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(page.locator("#tab-memory")).toHaveAttribute("aria-selected", "true");
  await page.locator("#tab-memory").press("ArrowRight");
  await expect(page.locator("#tab-plan")).toHaveAttribute("aria-selected", "true");
  await page.goto("/app.html?tab=memory#recordsPanel");
  await waitForAppReady(page);
  await expect(page.locator("#tab-plan")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#recordsPanel")).toBeVisible();
  diagnostics.expectClean();
});

test("달마다 다른 삽화를 펼치고 하루 페이지에는 선택한 날짜의 그림을 표시한다", async ({ page }) => {
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  const daily = page.locator("#diaryDayArt");
  const monthly = page.locator("#diaryMonthArt");
  const gallery = "assets/diary-gallery";
  const firstDetail = `${gallery}/2026-12-detail.webp`;
  const label = page.locator(".diary-month-art figcaption");
  await expect(daily).toHaveAttribute("src", firstDetail);
  await expect(daily).toHaveAttribute("alt", "");
  const motif = page.locator(".diary-day-detail");
  await expect(motif).toBeVisible();
  const detailBox = await motif.boundingBox();
  expect(detailBox.width).toBeLessThanOrEqual(100);
  expect(detailBox.y + detailBox.height).toBeLessThanOrEqual((await page.locator("#diaryPaperSurface").boundingBox()).y);
  await page.locator("#diaryOpenCalendar").click();
  await expect(monthly).toHaveAttribute("src", `${gallery}/2026-12.webp`);
  await expect(monthly).toHaveAttribute("alt", /올리와 리치.*수련/);
  await expect(label).toContainText("수련 (아가판투스)");
  await expect(label.getByRole("link")).toHaveAttribute("href", "https://www.clevelandart.org/art/1960.81");
  const originalLinks = new Set([await label.getByRole("link").getAttribute("href")]);
  await page.locator("#previousCalendarMonth").click();
  await expect(monthly).toHaveAttribute("src", `${gallery}/2027-11.webp`);
  await expect(label).toContainText("지베르니의 센강");
  await page.locator("#currentCalendarMonth").click();
  for (let month = 1; month <= 12; month++) {
    await page.locator("#nextCalendarMonth").click();
    const key = `2027-${String(month).padStart(2, "0")}`;
    await expect(monthly).toHaveAttribute("src", `${gallery}/${key}.webp`);
    await monthly.evaluate((image) => image.decode());
    const original = label.locator("img");
    await expect(original).toHaveAttribute("src", `${gallery}/${key}-original.webp`);
    await original.evaluate((image) => image.decode());
    const work = await label.locator("[data-art-title]").innerText();
    await expect(monthly).toHaveAttribute("alt", `올리와 리치가 미술관에서 올리 그림체로 다시 그린 모네의 〈${work}〉을 바라보는 모습`);
    await expect(label.getByRole("link")).toHaveAttribute("href", /^https:\/\/www\.(clevelandart\.org\/art|nga\.gov\/artworks)\//);
    originalLinks.add(await label.getByRole("link").getAttribute("href"));
    await expect(daily).toHaveAttribute("src", firstDetail);
  }
  expect(originalLinks.size).toBe(13);
  await page.locator("#scheduleCalendar [data-date='2027-12-01']").click();
  await page.locator("#diaryWriteSelected").click();
  await expect(daily).toHaveAttribute("src", `${gallery}/2027-12-detail.webp`);
  await expect(motif).toHaveAttribute("href", "https://www.nga.gov/artworks/61376-interior-after-dinner");
  await daily.evaluate((image) => image.decode());
  await expect(monthly).toHaveAttribute("alt", /저녁 식사 후의 실내/);
  await page.getByRole("button", { name: "이전 날짜", exact: true }).click();
  await expect(daily).toHaveAttribute("src", `${gallery}/2027-11-detail.webp`);
});

test("일정 체크는 기존 완료 이력과 연결되고 글·감정·꾸미기 초안을 보존한다", async ({ page }, testInfo) => {
  const diagnostics = monitorPage(page);
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.locator("#memoryNote").fill("산책을 마치니 기분이 가벼워졌다.");
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryMoodOptions > summary").click();
  await page.locator("[data-memory-mood='proud']").click();
  await page.locator("#memoryPaper").selectOption("mint");
  await page.locator("#diaryMoreStickers > summary").click();
  await page.locator("[data-diary-sticker='🌱']").click();
  await page.locator("#diaryCloseExtras").click();
  const check = page.locator("#executionChecklist .execution-check").first();
  await check.check();
  const count = await page.evaluate(() => getExecutionState().completedLog.length);
  expect(count).toBe(1);
  await expect(page.locator("#memoryNote")).toHaveValue("산책을 마치니 기분이 가벼워졌다.");
  await check.uncheck();
  await check.check();
  expect(await page.evaluate(() => getExecutionState().completedLog.length)).toBe(count);
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(check).toBeChecked();
  await expect(page.locator("#memoryNote")).toHaveValue("산책을 마치니 기분이 가벼워졌다.");
  await expect(page.locator("#memoryPaper")).toHaveValue("mint");
  await expect(page.locator("#diaryStickerPreview").getByRole("img", { name: "작은 시작 스티커" })).toBeVisible();
  await expect(page.locator("#diaryWriteCard")).toHaveCSS("background-color", "rgb(239, 250, 245)");
  await page.locator("#diaryWriteCard").screenshot({ path: testInfo.outputPath("diary-entry.png") });
  await page.locator("#tab-memory").click();
  await expect(page.locator(".execution-check").first()).toBeChecked();
  diagnostics.expectClean();
});

test("날짜별 글·초안과 계획 일정의 체크 상태를 따로 유지한다", async ({ page }) => {
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.locator("#memoryNote").fill("오늘의 초안");
  await page.locator("#diaryOpenCalendar").click();
  await page.locator("#scheduleCalendar button[data-date='2026-12-04']").click();
  await expect(page.locator("#diaryScheduleEmpty")).toBeVisible();
  await expect(page.locator("#view-today")).toBeHidden();
  await expect(page.locator("#diaryFocusAction")).toBeHidden();
  await page.locator("#diaryWriteSelected").click();
  await expect(page.locator("#memoryNote")).toHaveValue("");
  await page.locator("#memoryNote").fill("일정이 없던 어제의 기록");
  await page.locator("#memorySaveButton").click();
  const memory = await page.evaluate(() => getExecutionState().dailyMemories.find((item) => item.diaryDate === "2026-12-04"));
  expect(memory.note).toBe("일정이 없던 어제의 기록");
  expect(memory.day).toBe(0);
  await page.locator("#diaryOpenToday").click();
  await expect(page.locator("#memoryNote")).toHaveValue("오늘의 초안");
  await page.locator("#diaryOpenCalendar").click();
  await page.locator("#scheduleCalendar button[data-date='2026-12-06']").click();
  const task = page.locator("[data-diary-task]").first();
  await task.locator("..").click();
  await expect(task).toBeChecked();
  await expect(page.locator("#calendarDayDetailMeta")).toContainText("1개 완료");
  await page.locator("#currentCalendarMonth").click();
  await expect(page.locator("#executionChecklist .execution-check").first()).not.toBeChecked();
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.getByRole("button", { name: "다음 날짜", exact: true }).click();
  await expect(task).toBeChecked();
  await task.locator("..").click();
  await expect(task).not.toBeChecked();
});

test("달력은 일정 있는 날을 구분하고 선택한 날짜의 일정만 화면에 보여준다", async ({ page }, testInfo) => {
  const diagnostics = monitorPage(page);
  await page.addInitScript(() => {
    const plan = JSON.parse(localStorage.getItem("omwExecutionPlan"));
    const tasks = [
      [{ title: "어제 산책", time: "08:00" }],
      [{ title: "오늘 독서", time: "09:00" }, { title: "오늘 운동", time: "18:30" }],
      [],
      [{ title: "월요일 장보기", time: "10:00" }],
    ];
    plan.planStartDate = "2026-12-04";
    plan.scheduleOccurrences = tasks.map((items, index) => ({
      dayNumber: index + 1, date: `2026-12-0${index + 4}`, isRestDay: !items.length,
      items: items.map((item, taskIndex) => ({ ...item, id: `task-${index}-${taskIndex}`, type: "ACTION" })),
    }));
    localStorage.setItem("omwExecutionPlan", JSON.stringify(plan));
  });
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  const date = (key) => page.locator(`#scheduleCalendar [data-date='${key}']`);
  const list = page.locator("#diaryGoalTaskList");
  await page.locator("#diaryOpenCalendar").click();
  await date("2026-12-04").click();
  await expect(list.locator("li")).toHaveCount(1);
  await expect(list).toContainText("어제 산책");
  await expect(list).not.toContainText("오늘 독서");
  await expect(page.locator("#calendarDayDetailTitle")).toBeInViewport();
  await expect(list.locator("li").first()).toBeInViewport();
  await expect(page.locator("#calendarDayDetail")).toHaveAttribute("data-date", "2026-12-04");
  await expect(date(today).locator(".diary-calendar-goal")).toHaveText("목표 0/2");
  await expect(date("2026-12-06")).not.toHaveClass(/has-schedule/);
  await expect(date("2026-12-06")).not.toHaveClass(/done/);
  await expect(date("2026-12-06")).toHaveCSS("--day-progress", "0%");
  await expect(date("2026-12-06").locator(".diary-calendar-goal, .diary-calendar-personal")).toHaveCount(0);
  await expect(page.locator("#calendarSummary")).toContainText("일정 있는 날 3일");
  await list.locator("input").check();
  await expect(date("2026-12-04")).toHaveClass(/done/);
  await expect(date("2026-12-04").locator(".diary-calendar-goal")).toHaveText("목표 1/1");
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  const goalDone = page.locator("#goalTaskList").getByRole("checkbox", { name: /어제 산책/ });
  await expect(goalDone).toBeChecked();
  await goalDone.uncheck();
  await page.locator("#tab-memory").click();
  await expect(list.getByRole("checkbox", { name: /어제 산책/ })).not.toBeChecked();
  await page.locator("#diaryOpenCalendar").click();
  await date(today).click();
  const planned = page.locator("#calendarDayDetail #executionChecklist");
  await expect(list.locator("li")).toHaveCount(0);
  await expect(planned.getByRole("checkbox")).toHaveCount(2);
  await expect(planned.getByRole("checkbox", { name: "오늘 독서" })).not.toBeChecked();
  await expect(planned.getByRole("checkbox", { name: "오늘 운동" })).not.toBeChecked();
  await expect(planned.locator("[data-task-time]").first()).toHaveValue("09:00");
  await expect(planned.locator("[data-task-time]").last()).toHaveValue("18:30");
  await page.locator("#calendarDayDetail").screenshot({ path: testInfo.outputPath("selected-date.png") });
  await date("2026-12-06").click();
  await expect(list.locator("li")).toHaveCount(0);
  await expect(page.locator("#diaryScheduleEmpty")).toBeInViewport();
  await date("2026-12-07").click();
  await expect(list).toContainText("월요일 장보기");
  await list.locator("input").check();
  await expect(list.locator("input")).toBeChecked();
  await expect(date("2026-12-07")).toHaveClass(/done/);
  await page.locator(".schedule-calendar-card").screenshot({ path: testInfo.outputPath("month-schedules.png") });
  await page.locator("#nextCalendarMonth").click();
  await expect(page.locator("#calendarMonthTitle")).toHaveText("2027년 1월");
  await date("2027-01-01").click();
  await expect(page.locator("#calendarDayDetail")).toHaveAttribute("data-date", "2027-01-01");
  await expect(page.locator("#diaryScheduleEmpty")).toBeInViewport();
  await expect(list.locator("li")).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
  diagnostics.expectClean();
});

test("월간 달력은 개인 약속을 먼저 보여주고 목표 할 일만 진행 수로 묶는다", async ({ page }) => {
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  const goalCount = await page.evaluate((date) => {
    const { bundle, dayPlan } = getDiaryContext();
    const { state } = bundle;
    state.diaryTasksByDate[date] = [
      { id: "goal", goalIdentity: state.planIdentity, text: "영어 복습", done: true },
      { id: "anytime", text: "꽃집 들르기" },
      { id: "dinner", text: "가족 저녁", time: "19:00" },
      { id: "lunch", text: "친구와 점심", time: "12:00" },
    ];
    state.goalTaskPeriods.push({ id: "daily", goalIdentity: state.planIdentity, text: "매일 읽기",
      start: date, end: "2026-12-06", days: {} });
    savePlanBundleState(state);
    return dayPlan.tasks.length + 2;
  }, today);
  await page.reload();
  await waitForAppReady(page);
  await page.locator("#diaryOpenCalendar").click();
  const cell = page.locator(`#scheduleCalendar [data-date='${today}']`);
  const previews = cell.locator(".diary-calendar-personal");
  const goals = cell.locator(".diary-calendar-goal");
  await expect(previews).toHaveText(["12:00 친구와 점심", "19:00 가족 저녁"]);
  await expect(previews.first().locator("time")).toBeVisible();
  await expect(previews.first()).toBeVisible();
  await expect(cell.locator(".diary-calendar-more")).toHaveText("+1건");
  await expect(goals).toHaveText(`목표 1/${goalCount}`);
  await expect(cell).not.toContainText(/영어 복습|매일 읽기|공원/);
  await expect(cell).toHaveAccessibleName(/개인 일정 3개.*12:00 친구와 점심.*꽃집 들르기.*목표 할 일/);
  await cell.click();
  const list = page.locator("#calendarDayDetailList");
  await expect(list).toContainText("꽃집 들르기");
  await list.getByRole("checkbox", { name: /친구와 점심/ }).check();
  await expect(previews.first()).toHaveCSS("text-decoration-line", "line-through");
  await expect(goals).toHaveText(`목표 1/${goalCount}`);
  await page.locator("#diaryGoalTaskList").getByRole("checkbox", { name: /매일 읽기/ }).check();
  await expect(goals).toHaveText(`목표 2/${goalCount}`);
  const tomorrow = page.locator("#scheduleCalendar [data-date='2026-12-06']");
  await expect(tomorrow.locator(".diary-calendar-goal")).toHaveText(/^목표 0\//);
  await expect(tomorrow.locator(".diary-calendar-personal")).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});

test("선택한 일정의 스톱워치는 일시정지와 재접속을 거쳐 날짜별로 시간을 기록한다", async ({ page }) => {
  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await page.evaluate((date) => {
    const bundle = getPlanBundle();
    bundle.state.goalTaskPeriods.push({ id: "every-day", goalIdentity: bundle.state.planIdentity,
      text: "영어 회화", time: "", start: date, end: "2026-12-07", days: {} });
    savePlanBundleState(bundle.state);
    renderExecutionPage(bundle);
  }, today);
  await page.locator("#diaryTaskText").fill("도서관에서 읽기");
  await page.locator("#diaryTaskForm button").click();
  const picker = page.getByLabel("집중할 일정", { exact: true });
  const personal = page.locator("#calendarDayDetailList li").filter({ hasText: "도서관에서 읽기" });
  const goal = page.locator("#diaryGoalTaskList li").filter({ hasText: "영어 회화" });
  await picker.selectOption({ label: "도서관에서 읽기" });
  await page.getByRole("button", { name: "스톱워치 시작", exact: true }).click();
  await expect(page.locator("#focusModeTitle")).toHaveText("도서관에서 읽기");
  await expect(page.locator("#focusTimer")).toHaveText("00:00");
  await expect(page.locator("#focusTimeAdjust")).toBeHidden();
  const setTime = async (time) => page.clock.setFixedTime(new Date(today + "T" + time + "Z"));
  await setTime("03:16:04");
  await expect(page.locator("#focusTimer")).toHaveText("16:04");
  await page.locator("#focusTimerPauseButton").click();
  await setTime("03:25:00");
  await expect(page.locator("#focusTimer")).toHaveText("16:04");
  await page.locator("#focusTimerStartButton").click();
  await page.locator("#closeFocusMode").click();
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#focusTaskTitle")).toHaveText("도서관에서 읽기");
  await page.getByRole("button", { name: "스톱워치 보기" }).click();
  await setTime("03:25:07");
  await expect(page.locator("#focusTimer")).toHaveText("16:11");
  await page.locator("#closeFocusMode").click();
  await picker.selectOption({ label: "영어 회화" });
  await page.locator("#startFocusButton").click();
  await expect(page.locator("#focusTimer")).toHaveText("00:00");
  await setTime("03:27:07");
  await page.locator("#finishFocusButton").click();
  await expect(personal).toContainText("집중 16:11");
  await expect(personal.getByRole("checkbox")).not.toBeChecked();
  await expect(goal).toContainText("집중 02:00");
  await expect(goal.getByRole("checkbox")).toBeChecked();
  await expect(page.locator("#executionChecklist input:checked")).toHaveCount(0);
  await page.locator("#diaryOpenCalendar").click();
  await page.locator("#scheduleCalendar [data-date='2026-12-06']").click();
  await expect(goal.getByRole("checkbox")).not.toBeChecked();
  await expect(goal).not.toContainText("집중");
  await picker.selectOption({ label: "영어 회화" });
  await page.locator("#startFocusButton").click();
  await setTime("03:27:30");
  await page.locator("#saveFocusTime").click();
  await expect(goal).toContainText("집중 00:23");
  await expect(goal.getByRole("checkbox")).not.toBeChecked();
});

test("기존 집중 타이머를 복원하고 시간을 바꿔 같은 일정에 기록한다", async ({ page }) => {
  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await page.evaluate((date) => {
    const taskKey = document.querySelector("#focusTaskSelect").value;
    localStorage.setItem("omwFocusSession", JSON.stringify({ taskKey, date, scope: diaryScope(),
      status: "running", durationSeconds: 300, remainingSeconds: 300, endAt: Date.now() + 180000 }));
  }, today);
  await page.reload();
  await waitForAppReady(page);
  await page.getByRole("button", { name: "타이머 보기" }).click();
  await expect(page.locator("#focusTimer")).toHaveText("03:00");
  await page.locator("#focusTimerPauseButton").click();
  await page.locator("#focusMinutesInput").fill("1");
  await page.locator("#focusMinutesInput").press("Tab");
  await expect(page.locator("#focusTimer")).toHaveText("01:00");
  await page.locator("#focusTimerStartButton").click();
  await page.clock.setFixedTime(new Date(today + "T03:01:05Z"));
  await expect(page.locator("#focusTimeupMessage")).toBeVisible();
  await page.locator("#saveFocusTime").click();
  await expect(page.locator("#executionChecklist .task-row").first()).toContainText("집중 03:00");
  await expect(page.locator("#executionChecklist .execution-check").first()).not.toBeChecked();
});

test("오늘의 계획과 직접 쓴 할 일을 한 번씩 세고 집중 완료를 같은 날짜에 저장한다", async ({ page }) => {
  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  const planned = page.locator("#executionChecklist .execution-check");
  const count = await planned.count();
  expect(count).toBeGreaterThan(0);
  await page.locator("#diaryTaskText").fill("동네 책방 들르기");
  await page.locator("#diaryTaskForm button").click();
  await expect(page.locator("#diaryTaskProgress")).toHaveJSProperty("max", count + 1);
  await expect(page.locator("#calendarDayDetail input[type=checkbox]")).toHaveCount(count + 1);
  await page.locator("#todayTools > summary").click();
  await page.locator("#completeTodayButton").click();
  await expect(page.locator("#diaryTaskProgress")).toHaveJSProperty("value", count);
  await expect(page.locator("#focusTaskTitle")).toHaveText("동네 책방 들르기");
  await page.locator("#startFocusButton").click();
  await page.locator("#finishFocusButton").click();
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#diaryTaskProgress")).toHaveJSProperty("value", count + 1);
  await expect(page.locator("#diaryFocusAction")).toBeHidden();
  await page.clock.setFixedTime(new Date("2026-12-20T03:00:00Z"));
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#diaryScheduleEmpty")).toBeVisible();
  await expect(planned).toHaveCount(0);
  await expect(page.locator("#view-today")).toBeHidden();
});

test("사진을 새로고침 후 복원하고 날짜·계정별 분리 및 삭제를 보장한다", async ({ page }) => {
  const diagnostics = monitorPage(page);
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryPhotoOptions > summary").click();
  await expect(page.locator("#diaryPhotoInput")).toBeEnabled();
  await page.locator("#diaryPhotoInput").setInputFiles(photo);
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await expect(page.locator("#diaryPhotoStatus")).toContainText("저장");
  const scope = await page.evaluate(() => diaryScope());
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryPhotoOptions > summary").click();
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await expect(page.locator("#diaryPhotoList a")).toHaveAttribute("download", `OnMyWay-${today}-1.jpg`);
  await page.locator("#diaryCloseExtras").click();
  await page.getByRole("button", { name: "이전 날짜", exact: true }).click();
  await page.locator("#diaryOpenExtras").click();
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(0);
  await page.locator("#diaryCloseExtras").click();
  await page.locator("#diaryOpenToday").click();
  await page.locator("#diaryOpenExtras").click();
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.evaluate(async () => {
    localStorage.setItem("onmyway:active-scope", "user:another-account");
    await DiaryPhotos.show("user:another-account", "2026-12-05");
  });
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(0);
  await page.evaluate(async (scope) => {
    localStorage.setItem("onmyway:active-scope", scope);
    await DiaryPhotos.show(scope, "2026-12-05");
  }, scope);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "1번 사진 삭제" }).click();
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(0);
  expect(await page.evaluate((scope) => DiaryPhotos.dates(scope), scope)).toEqual([]);
  diagnostics.expectClean();
});

test("사진 형식·개수 제한과 계정 사진 정리를 검증한다", async ({ page }) => {
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryPhotoOptions > summary").click();
  await expect(page.locator("#diaryPhotoInput")).toBeEnabled();
  await page.locator("#diaryPhotoInput").setInputFiles({ name: "bad.jpg", mimeType: "image/jpeg", buffer: Buffer.from("invalid") });
  await expect(page.locator("#diaryPhotoStatus")).toContainText("읽을 수 없는");
  await page.locator("#diaryPhotoInput").setInputFiles([photo, photo, photo, photo]);
  await expect(page.locator("#diaryPhotoStatus")).toContainText("3장까지");
  await page.locator("#diaryPhotoInput").setInputFiles([photo, photo, photo]);
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(3);
  await expect(page.locator("#diaryPhotoInput")).toBeDisabled();
  await page.evaluate(async () => DiaryPhotos.deleteScope(diaryScope()));
  expect(await page.evaluate(() => DiaryPhotos.dates(diaryScope()))).toEqual([]);
});

test("저장 용량 실패 시 글을 잃거나 저장 완료를 표시하지 않는다", async ({ page }) => {
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.locator("#memoryNote").fill("실패해도 남아야 하는 초안");
  await page.evaluate(() => { savePlanBundleState = () => { throw new Error("저장 공간이 부족해요."); }; });
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 공간이 부족");
  await expect(page.locator("#memoryNote")).toHaveValue("실패해도 남아야 하는 초안");
});

test("계획 없이 기록하고 사진 저장 실패를 복구한 뒤 하루의 사진과 글을 함께 지운다", async ({ page }) => {
  await page.goto("/app.html", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.evaluate(() => { localStorage.removeItem("omwExecutionPlan"); localStorage.removeItem("omwExecutionState"); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(page.locator("#diaryScheduleEmpty")).toBeVisible();
  await expect(page.locator("[data-diary-task]")).toHaveCount(0);
  await page.locator("#memoryNote").fill("계획 없이도 기록하는 하루");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryPhotoOptions > summary").click();
  await expect(page.locator("#diaryPhotoInput")).toBeEnabled();
  await page.locator("#diaryPhotoInput").setInputFiles(photo);
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.evaluate(() => {
    window.savedPhotoPut = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => { throw new DOMException("full", "QuotaExceededError"); };
  });
  await page.locator("#diaryPhotoInput").setInputFiles(photo);
  await expect(page.locator("#diaryPhotoStatus")).not.toContainText("저장 중");
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.evaluate(() => { IDBObjectStore.prototype.put = window.savedPhotoPut; });
  expect(await page.evaluate(async () => (await DiaryPhotos.read(diaryScope(), getTodayKey())).length)).toBe(1);
  await page.locator("#diaryCloseExtras").click();
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenRecords").click();
  await page.locator("#dayPageEraseStart").click();
  await expect(page.locator("#dayPageEraseDetail")).toContainText("사진");
  await page.locator("#dayPageEraseCommit").click();
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(0);
  await expect(page.locator("#memoryNote")).toHaveValue("");
  expect(await page.evaluate(() => getExecutionState().dailyMemories)).toEqual([]);
});
