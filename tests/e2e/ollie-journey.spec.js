const { test, expect } = require("@playwright/test");
const { CHAT_CONSENT_STORAGE, createUsageResponse, mockAccountExperience, prepareApp, waitForAppReady, expectNoHorizontalOverflow } = require("./helpers");

test.use({ timezoneId: "Asia/Seoul" });
const today = "2026-12-20";

test("올리의 여정은 현재 목표를 따르고 체크 취소·집중·일기 수정은 XP를 중복 지급하지 않는다", async ({ page }, testInfo) => {
  await page.clock.setFixedTime(new Date(today + "T03:00:00Z"));
  await prepareApp(page, { omwExecutionPlan: { goal: "독서", planId: "reading", planSource: "diary-manual", planStartDate: today } });
  await page.goto("/app.html?tab=plan");
  await waitForAppReady(page);
  await page.locator("#planOpenGoal").click();
  await page.locator("#goalTaskText").fill("열 쪽 읽기");
  await page.locator("#goalTaskEnd").fill("2026-12-23");
  await page.locator("#goalTaskForm button").click();
  const planCheck = page.locator("#goalTaskList input[data-goal-task]");
  await expect(planCheck).not.toBeChecked();
  await page.locator("#tab-memory").click();
  await page.locator("#diaryTaskText").fill("우체국 들르기");
  await page.locator("#diaryTaskForm button").click();
  const xp = page.locator("#bondXpText");
  await page.locator("#tab-mate").click();
  await expect(page.locator("#companionMoodLine")).toContainText("2개예요");
  await expect(page.locator("#journeyNextSummary")).toContainText("0/4");
  await expect(xp).toContainText("0 / 40");
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await planCheck.check();
  await page.locator("#tab-mate").click();
  await expect(xp).toContainText("18 / 40");
  await expect(page.locator("#journeyPlaceSummary")).toHaveText("집 앞 산책길");
  await expect(page.locator("#journeyBadge")).toHaveText("25%");
  await expect(page.locator("#journeyMapCard [role=progressbar]")).toHaveAttribute("aria-valuenow", "25");
  await expect(page.locator("#journeyNextText")).toContainText("숲까지 1개");
  await expect(page.locator("#companionStage")).toHaveText("집 앞 산책길");
  await expect(page.locator("#journeyMap .current")).toHaveCount(1);
  await expect(page.locator("#journeyMap .current .journey-ollie img")).toBeVisible();
  expect(await page.locator("#journeyMap .current .journey-scene").evaluate((scene) => ({
    height: scene.offsetHeight, position: getComputedStyle(scene.querySelector(".scene-sun")).position,
  }))).toEqual({ height: 138, position: "absolute" });
  await expect(page.locator("[data-growth-count='1']")).toHaveClass(/is-grown/);
  await expect(page.locator("[data-growth-milestone]")).toHaveClass(/is-grown/);
  await expect(page.locator("#companionMoodLine")).toContainText("2개 중 1개");
  await expectNoHorizontalOverflow(page);
  if (process.env.OMW_JOURNEY_CAPTURE) {
    await expect(page.locator(".app-toast.show")).toHaveCount(0);
    await page.locator("#journeyMapCard").screenshot({ path: testInfo.outputPath("journey.png"), animations: "disabled" });
  }
  await page.locator("#tab-memory").click();
  const goalCheck = page.locator("#diaryGoalTaskList input[data-diary-quick-task]");
  await goalCheck.uncheck();
  await expect(page.locator("#journeyBadge")).toHaveText("0%");
  await page.reload();
  await waitForAppReady(page);
  await goalCheck.check();
  await expect(xp).toContainText("18 / 40");
  await page.locator("#startFocusButton").click();
  await page.clock.setFixedTime(new Date(today + "T03:05:00Z"));
  await page.locator("#finishFocusButton").click();
  await expect(xp).toContainText("28 / 40");
  await expect(page.locator("#journeyBadge")).toHaveText("25%");
  await page.locator("#memoryNote").fill("강가에서 책을 읽었다.");
  await page.locator("#memorySaveButton").click();
  await page.locator("#memoryNote").fill("강가에서 책을 한 장 더 읽었다.");
  await page.locator("#memorySaveButton").click();
  await page.locator("#tab-mate").click();
  await expect(xp).toContainText("31 / 40");
  await expect(page.locator("#companionDays")).toHaveText("1일");
  await expect(page.locator("#companionMoodLine")).toContainText("모두 해냈어요");
  await expect(page.locator("#executionCompanionText")).toContainText("목표 1/1 · 개인 일정 1/1 · 5분 집중");
  await page.locator("#journeyGoalLink").click();
  await expect(planCheck).toBeChecked();
  await page.locator("#startNewGoalButton").click();
  await page.locator("#diaryGoalInput").fill("산책하기");
  await page.locator("#goalSaveButton").click();
  await page.locator("#tab-mate").click();
  await expect(page.locator("#journeyBadge")).toHaveText("출발");
  await expect(page.locator("#journeyPlaceSummary")).toHaveText("작은 방");
  await expect(page.locator("#executionCompanionText")).toContainText("개인 일정 1/1");
  await expect(page.locator("#executionCompanionText")).not.toContainText("목표 1/1");
  await expect(xp).toContainText("31 / 40");
});

test("새 목표의 추천과 반복 실천만 진도에 합산하고 갱신된 동의가 있을 때만 대화에 전달한다", async ({ page }) => {
  await page.clock.setFixedTime(new Date(today + "T03:00:00Z"));
  await prepareApp(page, {
    omwExecutionPlan: {},
    omwChatConsent: { ...CHAT_CONSENT_STORAGE.omwChatConsent, shareDiary: true },
  });
  await mockAccountExperience(page, {
    user: { id: "usr_mate", provider: "google", name: "테스트", email: "mate@example.com", plan: "pro", role: "member" },
    usage: createUsageResponse({ plan: "pro", dailyUsed: 0, monthlyUsed: 1 }),
  });
  const messages = [];
  await page.route("**/api/ai/plan-revision", (route) => route.fulfill({ json: { revision: { scheduleOccurrences: [
    { date: today, items: [{ type: "ACTION", title: "첫 장 읽기", time: "09:00" }] },
  ] } } }));
  await page.route("**/api/ai/companion-chat", (route) => {
    messages.push(route.request().postDataJSON());
    return route.fulfill({ json: { ok: true, reply: "응원해요.", emotion: "평온" } });
  });
  await page.goto("/app.html?tab=plan");
  await waitForAppReady(page);
  await page.locator("#diaryGoalInput").fill("독서");
  await page.locator("#goalSaveButton").click();
  await page.getByRole("button", { name: "목표 할 일에 추가" }).click();
  await page.evaluate((date) => {
    const { state } = getPlanBundle();
    const yesterday = shiftDateKey(date, -1);
    state.dailyMemories = [{ id: date, diaryDate: date, note: "오늘은 산책", mood: "tired" }];
    state.diaryTasksByDate[date].push({ id: "p", text: "점심", time: "12:00", done: false },
      { id: "old", goalIdentity: "old", text: "이전과제", done: false });
    state.goalTaskPeriods.push({ id: "r", text: "독후감", time: "21:00", goalIdentity: state.planIdentity,
      start: yesterday, end: shiftDateKey(date, 2),
      days: { [yesterday]: { done: true }, [date]: { done: true }, [shiftDateKey(date, 1)]: { skip: true } } });
    state.focusSecondsByTask = { ["diary:" + date + ":r"]: 125 };
    savePlanBundleState(state);
    renderExecutionPage(getPlanBundle());
  }, today);
  await page.locator("#goalTaskList li").filter({ hasText: "첫 장 읽기" }).getByRole("checkbox").check();
  await page.locator("#tab-mate").click();
  await expect(page.locator("#journeyNextSummary")).toContainText("3/4");
  await expect(page.locator("#journeyPlaceSummary")).toHaveText("별빛 언덕");
  await page.locator("#journeyMap").scrollIntoViewIfNeeded();
  await expect(page.locator("#journeyMap .current")).toBeInViewport();
  await expect(page.locator("#journeyMapCard .journey-pro-link")).toBeHidden();
  await expect(page.locator("#bondXpText")).toContainText("18 / 40");
  await expect(page.locator("#companionDays")).toHaveText("2일");
  await page.locator("#openCompanionChatPrimary").click();
  const consent = page.locator("#chatDiaryContext");
  await expect(consent).not.toBeChecked();
  await expect(page.locator("#diaryConsentUpdate")).toBeVisible();
  const send = async () => {
    const length = messages.length;
    await page.locator("#companionChatInput").fill("오늘 어때?");
    await page.locator("#sendCompanionMessage").click();
    await expect.poll(() => messages.length).toBe(length + 1);
    await expect(consent).toBeEnabled();
    return messages.at(-1).context;
  };
  expect((await send()).diary).toBeUndefined();
  await consent.check();
  const context = await send();
  expect(context.streakDays).toBe(2);
  expect(context.todayCompletion).toBe(67);
  expect(context.diary.journey).toEqual({ total: 4, completed: 3, place: "별빛 언덕" });
  expect(context.diary.entries[0]).toMatchObject({ note: "오늘은 산책", mood: "지침" });
  expect(context.diary.activity[0]).toMatchObject({ total: 3, completed: 2, goalCompleted: 2, goalTotal: 2,
    checked: ["첫 장 읽기", "독후감"], unchecked: ["점심"], focusSeconds: 125,
    checkedInfo: [{ kind: "goal" }, { kind: "goal", time: "21:00", focusSeconds: 125 }],
    uncheckedInfo: [{ kind: "personal", time: "12:00" }] });
  expect(JSON.stringify(context)).not.toContain("이전과제");
  await consent.uncheck();
  const off = await send();
  await expect(page.locator("#bondXpText")).toContainText("27 / 40");
  expect(off.diary).toBeUndefined();
  expect(off.streakDays).toBeUndefined();
  expect(off.todayCompletion).toBeUndefined();
});
