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
  await expect(page.locator(".diary-page-nav button")).toHaveText(["하루", "달력"]);
  await expect(page.locator("#calendarDayDetailList li")).toHaveCount(0);
  await expect(page.locator("#openPassInfo")).toBeHidden();
  await page.locator("#tab-plan").click();
  await expect(page.locator("#diaryGoalInput")).toBeVisible();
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

test("한국 공휴일은 달력과 날짜 상세에 표시되고 할 일 개수와 완료 상태는 독립적이다", async ({ page }) => {
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.locator("#diaryOpenCalendar").click();
  const christmas = page.locator("button.calendar-day[data-date='2026-12-25']");
  await expect(christmas.locator(".diary-calendar-holiday")).toHaveText("성탄절");
  await expect(christmas).toHaveAccessibleName(/일정 없음.*성탄절/);
  await christmas.click();
  await expect(page.locator("#diaryDayHoliday")).toHaveText("성탄절");
  await page.locator("#diaryTaskText").fill("가족과 저녁");
  await page.locator("#diaryTaskForm button").click();
  await page.locator("#calendarDayDetailList input").check();
  await expect(christmas).toHaveAccessibleName(/일정 1개, 1개 완료.*성탄절/);
  await page.locator("#nextCalendarMonth").click();
  await page.locator("#nextCalendarMonth").click();
  const substitute = page.locator("button.calendar-day[data-date='2027-02-09']");
  await expect(substitute).toHaveAccessibleName(/대체공휴일.*설날/);
  await substitute.click();
  await expect(page.locator("#diaryDayHoliday")).toHaveText("대체공휴일 (설날)");
  await page.locator("button.calendar-day[data-date='2027-02-10']").click();
  await expect(page.locator("#diaryDayHoliday")).toBeHidden();
  const labels = await page.evaluate(() => Object.fromEntries([
    "2025-05-05", "2025-05-06", "2025-05-07", "2026-06-03", "2026-09-28", "2027-05-03",
    "2027-06-07", "2027-07-19", "2027-09-15", "2027-12-27", "2028-10-05", "2028-10-06",
  ].map((date) => [date, koreanHolidaysForYear(Number(date.slice(0, 4))).get(date) || null])));
  expect(labels).toEqual({
    "2025-05-05": "어린이날 · 부처님오신날", "2025-05-06": "대체공휴일 (어린이날·부처님오신날)", "2025-05-07": null,
    "2026-06-03": "전국동시지방선거", "2026-09-28": null, "2027-05-03": "대체공휴일 (노동절)",
    "2027-06-07": null, "2027-07-19": "대체공휴일 (제헌절)", "2027-09-15": "추석",
    "2027-12-27": "대체공휴일 (성탄절)", "2028-10-05": "대체공휴일 (개천절·추석)", "2028-10-06": null,
  });
  await expectNoHorizontalOverflow(page);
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
  await expect(page.locator(`[data-date='${today}'] .diary-calendar-personal.is-complete`)).toHaveText("15:00 친구 만나기");
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await page.locator("#diaryGoalInput").fill("나를 위한 시간을 갖기");
  await page.locator("#diaryGoalForm button").click();
  await page.locator("#planOpenSchedule").click();
  await expect(page.locator("#planSchedulePanel")).toBeVisible();
  await page.locator("#planOpenRecords").click();
  await page.locator(".memory-history-disclosure:not(.diary-book-disclosure) > summary").click();
  await page.locator("#memoryList [data-memory-edit]").first().click();
  await expect(page.locator("#tab-memory")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#memoryNote")).toHaveValue("오늘은 산책이 좋았다.");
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
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await expect(page.locator("#planHeadGoal")).toHaveText("매일 걷기");
  await expect(page.locator("#goalTaskList")).not.toContainText("친구 만나기");
});

test("내 목표를 직접 시작하고 날짜별 할 일 체크를 계획과 다이어리에서 공유한다", async ({ page }) => {
  await mockAccountExperience(page);
  const requests = [];
  page.on("request", (req) => { if (req.url().endsWith("/api/ai/plan-revision")) requests.push(req.url()); });
  await page.goto("/app.html?tab=plan");
  await waitForAppReady(page);
  await page.locator("#diaryGoalInput").fill("독서 습관 만들기");
  await page.locator("#goalSaveButton").click();
  await expect(page.locator("#planHeadGoal")).toHaveText("독서 습관 만들기");
  expect(await page.evaluate(() => getPlanBundle().schedule.flatMap((day) => day.tasks))).toHaveLength(0);
  await page.locator("#goalTaskText").fill("좋아하는 책 10쪽 읽기");
  await page.locator("#goalTaskDate").fill("2026-12-06");
  await page.locator("#goalTaskTime").fill("19:30");
  await page.locator("#goalTaskForm button").click();
  await expect(page.locator("#goalTaskList li")).toHaveCount(1);
  await page.locator("#tab-memory").click();
  await page.locator("#diaryOpenCalendar").click();
  const date = page.locator("#scheduleCalendar [data-date='2026-12-06']");
  await expect(date.locator(".diary-calendar-goal")).toHaveText("목표 0/1");
  await date.click();
  const row = page.locator("#diaryGoalTaskList li").filter({ hasText: "좋아하는 책 10쪽 읽기" });
  await expect(row).toContainText("19:30");
  await page.locator("#diaryTaskText").fill("친구에게 연락");
  await page.locator("#diaryTaskForm button").click();
  await expect(page.locator("#calendarDayDetailList li")).toHaveCount(1);
  await expect(page.locator("#calendarDayDetailList")).toContainText("친구에게 연락");
  await expect(page.locator("#diaryGoalTaskList")).not.toContainText("친구에게 연락");
  await row.getByRole("button", { name: "수정", exact: true }).click();
  await page.locator("#diaryGoalTaskTime").fill("20:30");
  await page.locator("#diaryGoalTaskEdit [type=submit]").click();
  await expect(row).toContainText("20:30");
  await row.getByRole("checkbox").check();
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await expect(page.locator("#goalTaskList input")).toBeChecked();
  await page.locator("#goalTaskList input").uncheck();
  await page.locator("#planOpenSchedule").click();
  await expect(page.locator("#plannedGoalTaskList input")).not.toBeChecked();
  await page.reload();
  await waitForAppReady(page);
  await page.locator("#planOpenGoal").click();
  await expect(page.locator("#goalTaskList input")).not.toBeChecked();
  await page.locator("#startNewGoalButton").click();
  await page.locator("#diaryGoalInput").fill("산책 습관 만들기");
  await page.locator("#goalSaveButton").click();
  await expect(page.locator("#goalTaskList li")).toHaveCount(0);
  await page.locator("#tab-memory").click();
  await page.locator("#diaryOpenCalendar").click();
  await date.click();
  await expect(row).toBeVisible();
  await expect(row).toContainText("이전 목표");
  await expect(row.getByRole("checkbox")).not.toBeChecked();
  expect(requests).toHaveLength(0);
});

test("기간 목표 할 일은 월·연도 경계를 넘어 매일 표시하고 그날만 체크한다", async ({ page }) => {
  const account = await mockAccountExperience(page, { user: { id: "daily-range", name: "올리", provider: "google", plan: "free" } });
  await page.goto("/app.html?tab=plan");
  await waitForAppReady(page);
  await page.locator("#diaryGoalInput").fill("매일 영어 연습");
  await page.locator("#goalSaveButton").click();
  const goalList = page.locator("#goalTaskList");
  const form = page.locator("#goalTaskForm");
  await page.locator("#goalTaskText").fill("영어 스피킹 30분");
  await page.locator("#goalTaskDate").fill("2026-12-30");
  await page.locator("#goalTaskEnd").fill("2026-12-29");
  await form.getByRole("button").click();
  expect(await page.locator("#goalTaskEnd").evaluate((input) => input.validity.valid)).toBe(false);
  await expect(goalList.locator("li")).toHaveCount(0);
  await page.locator("#goalTaskEnd").fill("2027-01-02");
  await page.locator("#goalTaskTime").fill("18:00");
  await form.getByRole("button").click();
  await expect(goalList.locator("li")).toHaveCount(1);
  await expect(goalList).toContainText("2026-12-30 ~ 2027-01-02 매일");
  await page.locator("#goalTaskText").fill("영어 스피킹 30분");
  await form.getByRole("button").click();
  await expect(page.locator("#goalTaskStatus")).toContainText("겹쳐요");
  await expect(goalList.locator("li")).toHaveCount(1);
  await page.locator("#tab-memory").click();
  await page.locator("#diaryOpenCalendar").click();
  const cell = (date) => page.locator(`#scheduleCalendar button[data-date='${date}']`);
  const checks = page.locator("#diaryGoalTaskList input");
  await expect(cell("2026-12-29")).not.toHaveClass(/has-schedule/);
  await expect(cell("2026-12-30")).toHaveAccessibleName(/목표 할 일 1개 중 0개 완료/);
  await cell("2026-12-31").click();
  await expect(page.locator("#diaryGoalTaskList")).toContainText("18:00");
  await checks.check();
  await expect(cell("2026-12-31")).toHaveAccessibleName(/목표 할 일 1개 중 1개 완료/);
  await cell("2026-12-30").click();
  await expect(checks).not.toBeChecked();
  await page.locator("#nextCalendarMonth").click();
  await cell("2027-01-01").click();
  await expect(checks).not.toBeChecked();
  await expect(page.locator("#calendarDayDetailList li")).toHaveCount(0);
  await expect(cell("2027-01-02")).toHaveAccessibleName(/목표 할 일 1개 중 0개 완료/);
  await expect(cell("2027-01-03")).not.toHaveClass(/has-schedule/);
  await expect.poll(() => JSON.parse(account.accountState.omwExecutionState || "{}").goalTaskPeriods?.[0]?.days["2026-12-31"]?.done).toBe(true);
  await page.reload();
  await waitForAppReady(page);
  await page.locator("#diaryOpenCalendar").click();
  await cell("2026-12-31").click();
  await expect(checks).toBeChecked();
  await expectNoHorizontalOverflow(page);
});

test("기존 목표 할 일의 기간을 늘리거나 줄여도 완료 기록과 개인 일정이 보존된다", async ({ page }) => {
  await mockAccountExperience(page);
  await page.goto("/app.html?tab=plan");
  await waitForAppReady(page);
  await page.locator("#diaryGoalInput").fill("독서 습관");
  await page.locator("#goalSaveButton").click();
  await page.locator("#goalTaskText").fill("책 10쪽 읽기");
  await page.locator("#goalTaskForm button").click();
  const goals = page.locator("#goalTaskList");
  await goals.getByRole("checkbox").check();
  await goals.getByRole("button", { name: "책 10쪽 읽기 기간 설정" }).click();
  await page.locator("#goalTaskEnd").fill("2026-12-08");
  await page.locator("#goalTaskForm button").click();
  await expect(goals.locator("li")).toHaveCount(1);
  await expect(goals.getByRole("checkbox")).toBeChecked();
  await page.locator("#tab-memory").click();
  await page.locator("#diaryOpenCalendar").click();
  const cell = (date) => page.locator(`#scheduleCalendar button[data-date='${date}']`);
  const daily = page.locator("#diaryGoalTaskList");
  await cell("2026-12-06").click();
  await expect(daily.getByRole("checkbox")).not.toBeChecked();
  await daily.getByRole("button", { name: "수정" }).click();
  await page.locator("#diaryGoalTaskText").fill("오늘은 책 5쪽 읽기");
  await page.locator("#diaryGoalTaskEdit button[type=submit]").click();
  await cell("2026-12-07").click();
  await expect(daily).toContainText("책 10쪽 읽기");
  await daily.getByRole("button", { name: /삭제/ }).click();
  await expect(cell("2026-12-07")).not.toHaveClass(/has-schedule/);
  await page.locator("#diaryTaskText").fill("친구 만나기");
  await page.locator("#diaryTaskForm button").click();
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await goals.getByRole("button", { name: "책 10쪽 읽기 기간 변경" }).click();
  await page.locator("#goalTaskDate").fill("2026-12-07");
  await page.locator("#goalTaskForm button").click();
  await expect(goals.locator("li")).toHaveCount(3);
  await page.locator("#openPlanReset").click();
  await page.locator("#confirmPlanReset").click();
  await page.locator("#tab-memory").click();
  await page.locator("#diaryOpenCalendar").click();
  await cell("2026-12-07").click();
  await expect(page.locator("#calendarDayDetailList")).toContainText("친구 만나기");
  await expect(cell("2026-12-08")).not.toHaveClass(/has-schedule/);
  await expect(daily.locator("li")).toHaveCount(0);
});

test("Pro는 목표 한 줄로 7일 추천을 받고 날짜와 내용을 고친 뒤 목표 할 일에 한 번만 반영한다", async ({ page }) => {
  await mockAccountExperience(page, { user: { id: "usr_week", name: "올리", provider: "google", plan: "pro" } });
  const requests = [];
  await page.route("**/api/ai/plan-revision", (route) => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({ json: { revision: { scheduleOccurrences: [
      { date: today, items: [{ type: "ACTION", title: "읽고 싶은 책 고르기", time: "09:00" }] },
      { date: "2026-12-06", items: [{ type: "ACTION", title: "한 장 읽기", time: "19:00" }] },
    ] } } });
  });
  await page.goto("/app.html?tab=mate");
  await waitForAppReady(page);
  await page.getByRole("button", { name: "올리와 계획 세우기" }).click();
  await page.locator("#diaryGoalInput").fill("한 달에 한 권 읽기");
  await expect(page.locator("#goalSaveButton")).toContainText("추천받기 · Pro");
  await page.locator("#goalSaveButton").click();
  const rows = page.locator(".goal-week-row");
  await expect(rows).toHaveCount(2);
  await expect(page.locator("#goalTaskList li")).toHaveCount(0);
  expect(requests).toEqual([{ mode: "goal_week", goal: "한 달에 한 권 읽기", scheduleStartDate: today }]);
  await rows.last().locator("[data-omit]").click();
  await rows.first().getByLabel("할 일").fill("첫 장 열 쪽 읽기");
  await rows.first().getByLabel("날짜").fill("2026-12-07");
  await rows.first().getByLabel("시간 (선택)").fill("20:20");
  await rows.first().getByLabel("할 일").focus();
  await page.reload();
  await waitForAppReady(page);
  await page.locator("#planOpenGoal").click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first().getByLabel("날짜")).toHaveValue("2026-12-07");
  await expect(rows.first().getByLabel("시간 (선택)")).toHaveValue("20:20");
  await page.getByRole("button", { name: "목표 할 일에 추가" }).click();
  await expect(page.locator("#goalTaskList li")).toHaveCount(1);
  await expect(page.locator("#goalTaskList")).toContainText("첫 장 열 쪽 읽기");
  await page.locator("#tab-memory").click();
  await page.locator("#diaryOpenCalendar").click();
  await page.locator("#scheduleCalendar [data-date='2026-12-07']").click();
  await expect(page.locator("#diaryGoalTaskList li")).toHaveCount(1);
  await expect(page.locator("#calendarDayDetailList li")).toHaveCount(0);
  await page.locator("#diaryGoalTaskList input").check();
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await expect(page.locator("#goalTaskList input")).toBeChecked();
  expect(requests).toHaveLength(1);
  await expectNoHorizontalOverflow(page);
});

test("올리 추천 실패 후 목표는 남고 이전 목표에 대한 늦은 응답은 새 목표에 붙지 않는다", async ({ page }) => {
  await mockAccountExperience(page, { user: { id: "usr_retry", name: "올리", provider: "google", plan: "pro" } });
  let waiting, calls = 0;
  await page.route("**/api/ai/plan-revision", (route) => {
    calls++;
    if (calls === 1) return route.fulfill({ status: 503, json: { error: "일정을 추천하지 못했어요." } });
    waiting = route;
  });
  await page.goto("/app.html?tab=plan");
  await waitForAppReady(page);
  await page.locator("#diaryGoalInput").fill("걷기 시작");
  await expect(page.locator("#goalSaveButton")).toContainText("추천");
  await page.locator("#goalSaveButton").click();
  await expect(page.locator("#goalWeekStatus")).toContainText("추천하지 못했어요");
  await expect(page.locator("#planHeadGoal")).toHaveText("걷기 시작");
  await page.locator("#goalWeekRequest").click();
  await expect.poll(() => Boolean(waiting)).toBe(true);
  await page.locator("#startNewGoalButton").click();
  await page.locator("#diaryGoalInput").fill("그림 그리기");
  await page.locator("#goalSaveOnly").click();
  const response = page.waitForResponse("**/api/ai/plan-revision");
  await waiting.fulfill({ json: { revision: { scheduleOccurrences: [{ date: today, items: [{ type: "ACTION", title: "산책하기" }] }] } } });
  await response;
  await expect(page.locator("#planHeadGoal")).toHaveText("그림 그리기");
  await expect(page.locator("#goalWeekForm")).toBeHidden();
  expect(await page.evaluate(() => getExecutionState().goalWeekDraft || null)).toBeNull();
  expect(calls).toBe(2);
});

test("계획 비우기는 취소할 수 있고 새 목표에 지난 일정이 겹치지 않는다", async ({ page }) => {
  const account = await mockAccountExperience(page, { user: { id: "usr_reset", name: "계획", provider: "google", plan: "free" } });
  await page.addInitScript((date) => {
    if (sessionStorage.getItem("seeded-reset")) return;
    localStorage.setItem("omwExecutionPlan", JSON.stringify({ goal: "운동 목표", planId: "current", planStartDate: date,
      period: 7, firstAction: "10분 걷기" }));
    localStorage.setItem("omwExecutionState", JSON.stringify({
      dailyMemories: [{ id: date, diaryDate: date, note: "계획을 바꾸어도 간직할 일기" }],
      diaryTasksByDate: { [date]: [
        { id: "personal", text: "가족에게 전화", done: true },
        { id: "older", goalIdentity: "id:previous", text: "지난 책 읽기" },
        { id: "current-task", goalIdentity: "id:current", text: "운동장 가기" },
      ] },
    }));
    sessionStorage.setItem("seeded-reset", "true");
  }, today);
  await page.goto("/app.html?tab=plan");
  await waitForAppReady(page);
  await page.locator("#planOpenGoal").click();
  await page.locator("#openPlanReset").click();
  await expect(page.getByRole("dialog", { name: "이전 계획을 비울까요?" })).toContainText("운동 목표");
  await page.locator("#cancelPlanReset").click();
  await expect(page.locator("#goalTaskList")).toContainText("운동장 가기");
  await page.locator("#openPlanReset").click();
  await expect(page.locator("#resetDiaryTasks")).not.toBeChecked();
  await page.locator("#confirmPlanReset").click();
  await expect(page.locator("#diaryGoalInput")).toHaveValue("");
  await expect.poll(() => Boolean(account.accountState.omwExecutionState) && !account.accountState.omwExecutionPlan).toBe(true);
  await page.locator("#diaryGoalInput").fill("새 목표");
  await page.locator("#goalSaveButton").click();
  await expect(page.locator("#goalTaskList li")).toHaveCount(0);
  await page.reload();
  await waitForAppReady(page);
  await page.locator("#tab-memory").click();
  await expect(page.locator("#calendarDayDetailList li")).toHaveCount(1);
  await expect(page.locator("#calendarDayDetailList input[type=checkbox]")).toBeChecked();
  await expect(page.locator("#memoryNote")).toHaveValue("계획을 바꾸어도 간직할 일기");
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await page.locator("#openPlanReset").click();
  await page.locator("#resetDiaryTasks").check();
  await page.locator("#confirmPlanReset").click();
  await page.locator("#tab-memory").click();
  await expect(page.locator("#calendarDayDetailList input[type=checkbox]")).toHaveCount(0);
  await expect(page.locator("#memoryNote")).toHaveValue("계획을 바꾸어도 간직할 일기");
});

test("기존 목표 이름을 바꿔도 과거 실천과 일정의 식별자는 유지된다", async ({ page }) => {
  await mockAccountExperience(page);
  await page.goto("/app.html");
  await waitForAppReady(page);
  await page.evaluate(() => {
    const legacy = { goal: "매일 영어 단어 외우기", period: 7, firstAction: "단어 열 개 복습", createdAt: "2026-12-05T03:00:00Z" };
    writeExecutionPlan(legacy);
    resetExecutionStateForActivatedPlan(legacy);
    renderExecutionPage(getPlanBundle());
  });
  await page.locator("#executionChecklist").getByRole("checkbox").first().check();
  const snapshot = () => page.evaluate(() => {
    const { schedule, state } = getPlanBundle();
    return { schedule, identity: state.planIdentity, key: state.scheduleKey, checks: state.checkedByDay, log: state.completedLog };
  });
  const before = await snapshot();
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await page.locator("#editActiveGoalButton").click();
  await page.locator("#diaryGoalInput").fill("자주 쓰는 영어 익히기");
  await page.locator("#goalSaveButton").click();
  await expect(page.locator("#planHeadGoal")).toHaveText("자주 쓰는 영어 익히기");
  await page.reload();
  await waitForAppReady(page);
  expect(await snapshot()).toEqual(before);
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await page.locator("#startNewGoalButton").click();
  await page.locator("#diaryGoalInput").fill("다른 목표");
  await page.locator("#goalSaveButton").click();
  await page.locator("#tab-memory").click();
  const completed = page.locator("#diaryGoalTaskList").getByRole("checkbox", { name: /단어 열 개 복습/ });
  await expect(completed).toBeChecked();
  expect(await page.evaluate(() => getExecutionState().completedLog)).toEqual(before.log);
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
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenRecords").click();
  await expect(page.locator("#dayPageBody").getByRole("img", { name: "기쁨 스티커" })).toBeVisible();
  await page.locator("#tab-memory").click();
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

test("다이어리에서 로그인할 때 날짜별 초안을 하나씩 확인하고 저장 실패 시 작성한 내용을 유지한다", async ({ page }) => {
  await mockAccountExperience(page);
  await page.goto("/app.html");
  await waitForAppReady(page);
  const login = page.locator("#diaryStorageNote button");
  const note = page.locator("#memoryNote");
  await note.fill("오늘 쓴 이야기");
  await page.getByRole("button", { name: "이전 날짜", exact: true }).click();
  await note.fill("어제 쓴 이야기");
  await expect(login).toContainText("저장하고 로그인");
  await login.click();
  await expect(page.locator("#authSheet")).toBeHidden();
  await expect(note).toHaveValue("오늘 쓴 이야기");
  await expect(page.locator("#memorySaveHint")).toContainText("로그인 전에 이 페이지도 저장");
  await page.evaluate(() => {
    const save = savePlanBundleState;
    savePlanBundleState = (state) => {
      savePlanBundleState = save;
      throw new Error("저장 공간이 부족해요.");
    };
  });
  await login.click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 공간이 부족");
  await expect(page.locator("#authSheet")).toBeHidden();
  await expect(note).toHaveValue("오늘 쓴 이야기");
  await login.click();
  await expect(page.locator("#authSheet")).toBeVisible();
  expect(await page.evaluate(() => Object.fromEntries(getExecutionState().dailyMemories.map((m) => [m.diaryDate, m.note]))))
    .toEqual({ "2026-12-04": "어제 쓴 이야기", [today]: "오늘 쓴 이야기" });
});

test("기록 가져오기가 실패하면 계정과 게스트 원본을 보존하고 재시도한다", async ({ page }) => {
  const account = await mockAccountExperience(page);
  await page.goto("/app.html");
  await waitForAppReady(page);
  await page.locator("#memoryNote").fill("잃어버리면 안 되는 첫 기록");
  await page.locator("#diaryStorageNote button").click();
  await expect(page.locator("#authSheet")).toBeVisible();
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
