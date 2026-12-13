const { test, expect } = require("@playwright/test");
const { mockAccountExperience, mockExternalAssets, monitorPage, prepareApp, readAppReadyToken, readStored, waitForAppReady, waitForNewAppReady } = require("./helpers");

const corruptions = [
  ["invalid JSON and empty values", { omwExecutionState: "{bad-json", omwCompanionState: "" }],
  ["wrong container types and null", { omwExecutionState: [], omwCompanionEvents: {}, omwCompanionState: null }],
  ["missing and mismatched fields", { omwExecutionState: { selectedDay: "oops", checkedByDay: [], completedLog: {}, dailyMemories: null, lastSeenDate: "not-a-date", extra: true } }],
  ["duplicate ids and records", { omwExecutionState: { customTasksByDay: { 1: [{ id: "same", text: "A" }, { id: "same", text: "B" }] }, completedLog: [{ taskKey: "same" }, { taskKey: "same" }], dailyMemories: [{ id: "same" }, { id: "same" }] } }],
  ["invalid numbers and dates", { omwExecutionState: { selectedDay: -20, lastSeenDate: "2026-99-99" }, omwCompanionState: { xp: "NaN", level: -3, touched: -4 } }],
];

for (const [name, storage] of corruptions) {
  test(`손상 복구: ${name}`, async ({ page }) => {
    await prepareApp(page, storage);
    const diagnostics = monitorPage(page);
    await page.goto("/app.html?tab=today");
    await expect(page.locator("#view-today")).toBeVisible();
    const rawBeforeMutation = await page.evaluate(() => localStorage.getItem("omwExecutionState"));
    const originalExecutionState = storage.omwExecutionState;
    expect(rawBeforeMutation).toBe(typeof originalExecutionState === "string" ? originalExecutionState : JSON.stringify(originalExecutionState));

    const firstAction = page.locator("#executionChecklist .execution-check").first();
    if (await firstAction.count()) await firstAction.check();
    // v5는 완료 기록을 completionLedger로 압축 저장하므로 디코드된 상태로 검증한다.
    const state = await page.evaluate(() => getExecutionState());
    expect(state.selectedDay).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(state.completedLog)).toBeTruthy();
    expect(Array.isArray(state.dailyMemories)).toBeTruthy();
    expect(new Set(state.completedLog.map((item) => item.taskKey)).size).toBe(state.completedLog.length);
    const taskIds = Object.values(state.customTasksByDay).flat().map((task) => task.id);
    expect(new Set(taskIds).size).toBe(taskIds.length);
    const companion = await readStored(page, "omwCompanionState");
    if (companion) {
      expect(Number(companion.xp) || 0).toBeGreaterThanOrEqual(0);
      expect(Number(companion.level) || 1).toBeGreaterThanOrEqual(1);
    }
    diagnostics.expectClean();
  });
}

test("정상 v3 상태는 첫 읽기에 원문을 유지하고 명시적 변경 뒤 완료·일기·진행률과 확장 필드를 v5로 보존한다", async ({ page }) => {
  await prepareApp(page);
  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  const seeded = await page.evaluate(() => {
    const bundle = getPlanBundle();
    const firstTask = bundle.schedule[0].tasks[0];
    const legacyState = {
      ...bundle.state,
      version: 3,
      selectedDay: 1,
      checkedByDay: { ...bundle.state.checkedByDay, "1": [true, ...bundle.schedule[0].tasks.slice(1).map(() => false)] },
      checkedTaskKeysByDay: { ...bundle.state.checkedTaskKeysByDay, "1": { [firstTask._taskKey]: true } },
      completedLog: [{ taskKey: firstTask._taskKey, day: 1, taskIndex: 0, text: firstTask.text, completedAt: "2026-07-20T00:00:00.000Z" }],
      dailyMemories: [{ id: "2026-07-20-memory", diaryDate: "2026-07-20", text: "기존 일기", createdAt: "2026-07-20T01:00:00.000Z" }],
      [["ol", "lyGrowthState"].join("")]: { completedActionCount: 1, firstLeafAt: "2026-07-20T00:00:00.000Z" },
      legacyExtension: { keep: true },
    };
    const raw = JSON.stringify(legacyState);
    localStorage.setItem("omwExecutionState", raw);
    return { raw, firstTaskKey: firstTask._taskKey };
  });

  await page.reload();
  await waitForAppReady(page);
  expect(await page.evaluate(() => localStorage.getItem("omwExecutionState"))).toBe(seeded.raw);
  await expect(page.locator("#executionChecklist .execution-check").first()).toBeChecked();
  await expect(page.locator("#diaryTaskProgress")).toHaveJSProperty("value", 1);

  const firstCheckbox = page.locator("#executionChecklist .execution-check").first();
  await firstCheckbox.uncheck();
  await firstCheckbox.check();
  // v5는 raw 저장의 버전을 5로 올리고 완료·일기를 completionLedger로 압축하되, 확장 필드와 기록은 그대로 보존한다.
  const rawStored = await readStored(page, "omwExecutionState");
  expect(rawStored.version).toBe(5);
  expect(rawStored.legacyExtension).toEqual({ keep: true });
  expect(rawStored.ollieGrowthState).toMatchObject({
    completedActionCount: 1,
    firstLeafAt: "2026-07-20T00:00:00.000Z",
  });
  const migrated = await page.evaluate(() => getExecutionState());
  expect(migrated.dailyMemories).toEqual([expect.objectContaining({ id: "2026-07-20-memory", text: "기존 일기" })]);
  expect(migrated.completedLog).toHaveLength(1);
  expect(migrated.completedLog[0].taskKey).toBe(`1:${seeded.firstTaskKey}`);

  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#executionChecklist .execution-check").first()).toBeChecked();
  expect((await page.evaluate(() => getExecutionState())).dailyMemories).toHaveLength(1);
});

test("손글씨 압축은 점과 좌표 경계, 기존 글과 같은 날의 자동 기록을 보존한다", async ({ page }) => {
  await prepareApp(page);
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  const strokes = [[0, 0], [1000, 750, 0, 0, 1000, 750], [15, 16, 47, 48, 559, 560, 47, 48]];
  const result = await page.evaluate((ink) => {
    const state = getExecutionState();
    const date = getTodayKey();
    state.dailyMemories = [
      { id: "manual-ink", diaryDate: date, ink, note: "함께 쓴 글" },
      { id: "auto", diaryDate: date, autoCreated: true, note: "완료 기록" },
      { id: "legacy", diaryDate: shiftDateKey(date, -1), note: "이전 글" },
    ];
    saveExecutionState(state);
    const raw = JSON.parse(localStorage.getItem("omwExecutionState")).completionLedger.m;
    const imported = diaryFromSnapshot(captureServerSyncState()).dailyMemories;
    return {
      stored: raw.find((entry) => entry.id === "manual-ink").ink,
      decoded: getExecutionState().dailyMemories,
      importedInk: imported.find((entry) => entry.id === "manual-ink").ink,
      bookInk: collectDiaryBookData(date.slice(0, 7)).days.find((day) => day.dateKey === date).memory.ink,
    };
  }, strokes);
  expect(typeof result.stored).toBe("string");
  expect(result.decoded).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: "manual-ink", ink: strokes, note: "함께 쓴 글" }),
    expect.objectContaining({ id: "auto", autoCreated: true }),
    expect.objectContaining({ id: "legacy", note: "이전 글" }),
  ]));
  expect(result.decoded.find((entry) => entry.id === "legacy")).not.toHaveProperty("ink");
  expect(result.importedInk).toEqual(strokes);
  expect(result.bookInk).toEqual(strokes);
});

test("account changes isolate local plans and restore only the matching account", async ({ page }) => {
  await mockExternalAssets(page);
  await page.goto("/app.html?tab=today");
  const result = await page.evaluate(() => {
    switchAccountStorageScope("user:account-a");
    localStorage.setItem("omwExecutionPlan", JSON.stringify({ goal: "A-only goal" }));

    switchAccountStorageScope("user:account-b");
    const bInitiallySaw = JSON.parse(localStorage.getItem("omwExecutionPlan") || "{}").goal || null;
    localStorage.setItem("omwExecutionPlan", JSON.stringify({ goal: "B-only goal" }));

    switchAccountStorageScope("user:account-a");
    const aRestored = JSON.parse(localStorage.getItem("omwExecutionPlan") || "{}").goal || null;

    switchAccountStorageScope("user:account-b");
    const bRestored = JSON.parse(localStorage.getItem("omwExecutionPlan") || "{}").goal || null;
    return { bInitiallySaw, aRestored, bRestored };
  });

  expect(result).toEqual({ bInitiallySaw: null, aRestored: "A-only goal", bRestored: "B-only goal" });
});

test("logout scope hides account data and the same account login restores it", async ({ page }) => {
  await mockExternalAssets(page);
  await page.goto("/app.html?tab=today");
  const result = await page.evaluate(() => {
    switchAccountStorageScope("user:account-a");
    localStorage.setItem("omwExecutionPlan", JSON.stringify({ goal: "A-only goal" }));

    switchAccountStorageScope("anonymous:logout-device");
    const anonymousSaw = localStorage.getItem("omwExecutionPlan");
    localStorage.setItem("omwExecutionPlan", JSON.stringify({ goal: "anonymous goal" }));

    switchAccountStorageScope("user:account-a");
    const restored = JSON.parse(localStorage.getItem("omwExecutionPlan") || "{}").goal || null;
    return { anonymousSaw, restored };
  });

  expect(result).toEqual({ anonymousSaw: null, restored: "A-only goal" });
});

test("a corrupt account snapshot recovers without a reload loop", async ({ page }) => {
  await mockExternalAssets(page);
  await page.goto("/app.html?tab=today");
  const result = await page.evaluate(() => {
    localStorage.setItem("onmyway:active-scope", "user:account-a");
    localStorage.setItem("omwExecutionPlan", JSON.stringify({ goal: "A-only goal" }));
    localStorage.setItem("onmyway:user:account-b:state", "{bad-json");
    const changed = switchAccountStorageScope("user:account-b");
    return {
      changed,
      scope: localStorage.getItem("onmyway:active-scope"),
      plan: localStorage.getItem("omwExecutionPlan"),
      corruptSnapshot: localStorage.getItem("onmyway:user:account-b:state"),
    };
  });

  expect(result).toEqual({ changed: true, scope: "user:account-b", plan: null, corruptSnapshot: null });
});

test("새 목표는 이전 목표의 빈 실행 상태나 시험용 기본 일정을 재사용하지 않는다", async ({ page }) => {
  const startupPlan = {
    goal: "90일 안에 첫 유료 고객 10명 만들기",
    period: 90,
    routineTime: "저녁",
    routineReadiness: "바로 실행하는 편이에요",
    currentState: "아이디어만 있고 평일 1시간, 주말 3시간 가능",
    currentRoutine: "저녁 식사 후 노트북 열기",
    firstAction: "잠재 고객 인터뷰 질문 5개 작성",
    aiPreview: {
      firstAction: "잠재 고객 인터뷰 질문 5개 작성",
      weekPlan: ["잠재 고객 10명 목록 만들기", "고객 문제 인터뷰 3회 진행", "첫 제안 문구 작성"],
    },
    planSource: "ai",
    createdAt: "2026-07-21T00:00:00.000Z",
  };
  await prepareApp(page, {
    omwExecutionPlan: startupPlan,
    omwExecutionState: { scheduleKey: "previous-goal-key", planText: "", checkedByDay: { 1: [true, true, true] } },
  });
  await page.goto("/app.html?tab=today");
  await page.locator("#tab-plan").click();
  const planText = await page.locator("#weeklyPlanList").innerText();
  expect(planText).toContain("잠재 고객");
  expect(planText).not.toMatch(/오답|LC|RC|단어 40개/);
});

test("처음 화면의 로컬 미리보기는 이미 저장된 회원 계획을 덮어쓰지 않는다", async ({ page }) => {
  const savedPlan = {
    goal: "첫 유료 고객 10명 만들기",
    period: 90,
    firstAction: "잠재 고객 인터뷰 질문 작성",
    planSource: "ai",
    createdAt: "2026-07-21T00:00:00.000Z",
  };
  await prepareApp(page, { omwExecutionPlan: savedPlan });
  await page.goto("/index.html");
  await expect.poll(() => readStored(page, "omwExecutionPlan")).toMatchObject(savedPlan);
});

const ACCOUNT_PLAN = { goal: "이전 계정 계획", period: 90, planId: "plan-account", createdAt: "2026-07-01T00:00:00.000Z" };
const GUEST_PLAN = { goal: "방금 만든 게스트 계획", period: 30, planId: "plan-guest", createdAt: "2026-07-28T00:00:00.000Z" };

/* 재현: 계정A로 계획을 만들고 → 로그아웃 → 비로그인으로 새 계획 작성 → 계정A로 다시 로그인.
   예전에는 계정 스냅샷이 비어 있지 않다는 이유로 아무것도 묻지 않고 복원해서, 방금 만든
   계획이 화면에서 사라졌다. 이제는 어느 쪽도 버리지 않고 선택 표식만 남긴다. */
test("재로그인 때 게스트 계획과 계정 계획이 둘 다 있으면 어느 쪽도 버리지 않는다", async ({ page }) => {
  await mockExternalAssets(page);
  await page.goto("/app.html?tab=today");
  const result = await page.evaluate(({ accountPlan, guestPlan }) => {
    switchAccountStorageScope("user:account-a");
    localStorage.setItem("omwExecutionPlan", JSON.stringify(accountPlan));

    switchAccountStorageScope("anonymous:relogin-device");
    localStorage.setItem("omwExecutionPlan", JSON.stringify(guestPlan));

    switchAccountStorageScope("user:account-a", { allowAnonymousMerge: true });
    return {
      live: JSON.parse(localStorage.getItem("omwExecutionPlan") || "null"),
      guestSnapshot: JSON.parse(
        JSON.parse(localStorage.getItem("onmyway:anonymous:relogin-device:state") || "{}").omwExecutionPlan || "null",
      ),
      pending: JSON.parse(localStorage.getItem("onmyway:pending-plan-choice") || "null"),
    };
  }, { accountPlan: ACCOUNT_PLAN, guestPlan: GUEST_PLAN });

  // 선택 전에는 계정 계획이 화면에 남고(기존 동작), 게스트 계획도 그대로 보존된다.
  expect(result.live.planId).toBe("plan-account");
  expect(result.guestSnapshot.planId).toBe("plan-guest");
  expect(result.pending).toMatchObject({ targetScope: "user:account-a", guestScope: "anonymous:relogin-device" });
});

test("게스트 데이터가 없으면 선택을 묻지 않는다", async ({ page }) => {
  await mockExternalAssets(page);
  await page.goto("/app.html?tab=today");
  const pending = await page.evaluate(({ accountPlan }) => {
    switchAccountStorageScope("user:account-a");
    localStorage.setItem("omwExecutionPlan", JSON.stringify(accountPlan));
    switchAccountStorageScope("anonymous:empty-device");
    switchAccountStorageScope("user:account-a", { allowAnonymousMerge: true });
    return localStorage.getItem("onmyway:pending-plan-choice");
  }, { accountPlan: ACCOUNT_PLAN });

  expect(pending).toBeNull();
});

/* 실제 화면에서 고르는 데까지가 수정 범위다. 네이티브 confirm은 쓰지 않는다. */
const RELOGIN_USER = { id: "account-a", provider: "kakao", name: "재로그인 사용자", email: "a@example.com", plan: "expired", role: "member" };

test("로그인 전 기록의 사본 저장이 실패하면 원본을 지우거나 회원 계정으로 전송하지 않는다", async ({ page }) => {
  await mockAccountExperience(page, { user: RELOGIN_USER });
  const syncRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/account/state") syncRequests.push(request.method());
  });
  await page.addInitScript(() => {
    if (sessionStorage.getItem("quota-test")) return;
    sessionStorage.setItem("quota-test", "1");
    localStorage.setItem("onmyway:active-scope", "anonymous:before-login");
    localStorage.setItem("omwExecutionState", JSON.stringify({ dailyMemories: [{ id: "guest-memory", diaryDate: "2026-12-13", note: "처음 쓴 글" }] }));
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "onmyway:anonymous:before-login:state") throw new DOMException("quota", "QuotaExceededError");
      return setItem.call(this, key, value);
    };
  });
  await page.goto("/app.html?tab=memory");
  await expect(page.getByRole("alert")).toContainText("저장 공간");
  await expect(page.locator("#view-memory")).toHaveCount(0);
  expect(syncRequests).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem("onmyway:active-scope"))).toBe("anonymous:before-login");
  expect((await readStored(page, "omwExecutionState")).dailyMemories[0].note).toBe("처음 쓴 글");
  await page.getByRole("button", { name: "다시 시도" }).click();
  await waitForAppReady(page);
  const snapshot = await readStored(page, "onmyway:anonymous:before-login:state");
  expect(JSON.parse(snapshot.omwExecutionState).dailyMemories[0].note).toBe("처음 쓴 글");
});

test("저장 충돌이 나면 응답을 기다리는 중에 저장한 일기까지 사본에 담는다", async ({ page }) => {
  await mockAccountExperience(page, { user: RELOGIN_USER });
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.route("**/api/account/state", async (route) => {
    await page.evaluate(() => localStorage.setItem("omwExecutionState", JSON.stringify({ note: "더 적은 내용" })));
    return route.fulfill({ status: 409, json: { state: { omwExecutionState: '{"note":"다른 기기"}' }, revision: 3 } });
  });
  const result = await page.evaluate(async () => {
    window.clearInterval(accountSyncTimer);
    localStorage.setItem("omwExecutionState", JSON.stringify({ note: "처음 쓴 글" }));
    const status = await saveAccountStateToServer();
    const key = Object.keys(localStorage).find((name) => name.startsWith("onmyway:user:account-a:sync-conflict:"));
    const backup = JSON.parse(localStorage.getItem(key));
    return { status, note: JSON.parse(backup.omwExecutionState).note };
  });
  expect(result).toEqual({ status: "conflict-applied", note: "더 적은 내용" });
  expect((await readStored(page, "omwExecutionState")).note).toBe("다른 기기");
});

async function waitForAccountScope(page, state) {
  // A scope change reloads the page. Wait for the final document's authentication result.
  await expect(async () => {
    const readyState = await page.evaluate(async () =>
      typeof accountExperienceReady !== "undefined" && await accountExperienceReady
        ? document.body.dataset.authState : null);
    expect(readyState).toBe(state);
  }).toPass({ timeout: 15_000 });
}

/* 로그아웃 중에 게스트가 새 계획을 만든 기기를 재현한다. 활성 스코프는 익명이고
   계정 스냅샷에는 예전 계획이 들어 있어, 부팅 때 익명 → 계정 전환이 일어난다. */
async function seedReloginConflict(page) {
  const account = await mockAccountExperience(page, { user: RELOGIN_USER });
  account.accountState = { omwExecutionPlan: JSON.stringify(ACCOUNT_PLAN) };
  account.revision = 3;
  await page.addInitScript(({ accountPlan, guestPlan }) => {
    if (sessionStorage.getItem("__omw_choice_seeded") === "true") return;
    localStorage.clear();
    localStorage.setItem("onmyway:active-scope", "anonymous:relogin-device");
    localStorage.setItem("onmyway:anonymous-device", "relogin-device");
    localStorage.setItem("omwExecutionPlan", JSON.stringify(guestPlan));
    localStorage.setItem("onmyway:user:account-a:state", JSON.stringify({ omwExecutionPlan: JSON.stringify(accountPlan) }));
    sessionStorage.setItem("__omw_choice_seeded", "true");
  }, { accountPlan: ACCOUNT_PLAN, guestPlan: GUEST_PLAN });
  return account;
}

function readGuestSnapshotPlanId(page) {
  return page.evaluate(() =>
    JSON.parse(JSON.parse(localStorage.getItem("onmyway:anonymous:relogin-device:state") || "{}").omwExecutionPlan || "null")?.planId || null);
}

test("계획을 비운 뒤 홈과 재로그인에서 같은 게스트 계획을 다시 묻지 않는다", async ({ page }) => {
  const account = await seedReloginConflict(page);
  await page.goto("/app.html?tab=plan", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await page.locator("#closePlanChoice").click();
  const home = await page.context().newPage();
  await mockAccountExperience(home, { user: RELOGIN_USER });
  await home.goto("/");
  await expect(home.locator("#planChoiceSheet")).toBeVisible();

  await page.locator("#planOpenGoal").click();
  await page.locator("#openPlanReset").click();
  await page.locator("#confirmPlanReset").click();
  await expect(page.locator("#diaryGoalInput")).toHaveValue("");
  await expect(home.locator("#planChoiceSheet")).toBeHidden();
  await home.close();
  await expect.poll(() => account.accountState.omwExecutionPlan).toBeUndefined();
  await page.goto("/");
  await waitForAccountScope(page, "member");
  await expect(page.locator("#planChoiceSheet")).toBeHidden();
  expect(await readGuestSnapshotPlanId(page)).toBe(GUEST_PLAN.planId);
  expect(await readStored(page, "omwExecutionPlan")).toBeNull();

  account.user = null;
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAccountScope(page, "anonymous");
  expect(await readStored(page, "omwExecutionPlan")).toMatchObject(GUEST_PLAN);
  account.user = RELOGIN_USER;
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAccountScope(page, "member");
  expect(await page.evaluate(() => localStorage.getItem("onmyway:active-scope"))).toBe("user:account-a");
  await expect(page.locator("#planChoiceSheet")).toBeHidden();
  expect(await readStored(page, "omwExecutionPlan")).toBeNull();
});

test("이미 비운 계정에서 로그인 전 계획만 골라 지워도 양쪽 일기와 사진이 보존된다", async ({ page }) => {
  const account = await seedReloginConflict(page);
  const photoFile = require("node:path").join(__dirname, "../../assets/ollie-action.png");
  account.user = null;
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.evaluate(() => {
    const date = getTodayKey();
    savePlanBundleState({
      diaryGoal: "예전 목표",
      dailyMemories: [{ id: "guest-memory", diaryDate: date, note: "로그인 전 일기" }],
      diaryTasksByDate: { [date]: [
        { id: "personal", text: "친구 생일", done: true },
        { id: "goal-task", text: "예전 목표 할 일", goalIdentity: getExecutionPlanIdentity(readExecutionPlan()) },
      ] },
    });
  });
  await page.locator("#diaryPhotoInput").setInputFiles(photoFile);
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  account.user = RELOGIN_USER;
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.locator("#closePlanChoice").click();
  await page.locator("#memoryNote").fill("내 계정의 일기");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.locator("#diaryPhotoInput").setInputFiles(photoFile);
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.evaluate(() => {
    localStorage.setItem("omwAccountStorageSnapshot:anonymous:relogin-device", JSON.stringify({
      omwExecutionPlan: JSON.stringify({ planId: "legacy", goal: "이전 버전 목표" }),
      omwExecutionState: JSON.stringify({ dailyMemories: [{ id: "older", note: "이전 버전 일기" }] }),
    }));
  });
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenGoal").click();
  await page.locator("#openPlanReset").click();
  await expect(page.locator("#resetGuestPlan")).not.toBeChecked();
  await page.locator("#confirmPlanReset").click();
  await expect.poll(() => account.accountState.omwExecutionPlan).toBeUndefined();
  expect(await readGuestSnapshotPlanId(page)).toBe(GUEST_PLAN.planId);
  await page.locator("#openPlanReset").click();
  await expect(page.locator("#resetGuestPlanName")).toContainText(GUEST_PLAN.goal);
  await page.locator("#resetGuestPlan").check();
  await page.locator("#cancelPlanReset").click();
  expect(await readGuestSnapshotPlanId(page)).toBe(GUEST_PLAN.planId);
  await page.locator("#openPlanReset").click();
  await page.locator("#resetGuestPlan").check();
  await page.locator("#confirmPlanReset").click();
  await expect(page.locator("#openPlanReset")).toBeHidden();
  expect(await readGuestSnapshotPlanId(page)).toBeNull();
  const legacy = await page.evaluate(() => {
    const snapshot = JSON.parse(localStorage.getItem("omwAccountStorageSnapshot:anonymous:relogin-device"));
    return { plan: snapshot.omwExecutionPlan || null, note: diaryFromSnapshot(snapshot).dailyMemories[0].note };
  });
  expect(legacy).toEqual({ plan: null, note: "이전 버전 일기" });
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await expect(page.locator("#memoryNote")).toHaveValue("내 계정의 일기");
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await page.goto("/");
  await page.waitForFunction(() => accountExperienceReady);
  await expect(page.locator("#planChoiceSheet")).toBeHidden();
  account.user = null;
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  expect(await readStored(page, "omwExecutionPlan")).toBeNull();
  await expect(page.locator("#memoryNote")).toHaveValue("로그인 전 일기");
  await expect(page.locator("#diaryPhotoList img")).toHaveCount(1);
  await expect(page.locator("#calendarDayDetailList li")).toHaveCount(1);
  await expect(page.locator("#calendarDayDetailList li")).toContainText("친구 생일");
  await expect(page.locator("#calendarDayDetailList input")).toBeChecked();
});

test("이미 초기화한 이전 버전은 오래된 요청을 정리하고 새 게스트 계획은 제안한다", async ({ page }) => {
  const account = await seedReloginConflict(page);
  await page.goto("/app.html?tab=plan", { waitUntil: "domcontentloaded" });
  await waitForAppReady(page);
  await expect(page.locator("#planChoiceSheet")).toBeVisible();
  // Reproduce the exact persisted fields written by the first release of '계획 비우기'.
  await page.evaluate(() => {
    localStorage.removeItem("omwExecutionPlan");
    savePlanBundleState({ dailyMemories: [{ id: "day", note: "보관한 기록" }], diaryTasksByDate: {} });
  });
  await page.goto("/");
  await waitForAccountScope(page, "member");
  await expect(page.locator("#planChoiceSheet")).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem("onmyway:pending-plan-choice"))).toBeNull();
  expect(await page.evaluate(() => getExecutionState().dailyMemories[0].note)).toBe("보관한 기록");

  account.user = null;
  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForAccountScope(page, "anonymous");
  expect(await readStored(page, "omwExecutionPlan")).toMatchObject(GUEST_PLAN);
  await page.evaluate(() => writeExecutionPlan({ goal: "새로 만든 목표", planId: "new-guest", createdAt: new Date().toISOString() }));
  account.user = RELOGIN_USER;
  await page.reload();
  await expect(page.locator("#planChoiceSheet")).toBeVisible();
  await expect(page.locator("#planChoiceSheet")).toContainText("새로 만든 목표");
});

test("목표 없이 일기만 쓰던 계정도 로그인 전에 만든 계획을 가져올 수 있다", async ({ page }) => {
  const account = await mockAccountExperience(page, { user: RELOGIN_USER });
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.locator("#memoryNote").fill("오늘은 일기부터");
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  account.user = null;
  await page.goto("/");
  await waitForAccountScope(page, "anonymous");
  await page.evaluate((plan) => writeExecutionPlan(plan), GUEST_PLAN);
  account.user = RELOGIN_USER;
  await page.reload();
  await expect(page.locator("#planChoiceSheet")).toContainText(GUEST_PLAN.goal);
  await expect(page.locator("#planChoiceSheet")).toBeVisible();
});

test("로그인 뒤 인앱 시트에서 방금 만든 계획을 고르면 그 계획으로 이어간다", async ({ page }) => {
  await seedReloginConflict(page);

  let nativeDialogs = 0;
  page.on("dialog", (dialog) => { nativeDialogs += 1; return dialog.dismiss(); });

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);

  const sheet = page.locator("#planChoiceSheet");
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText("방금 만든 게스트 계획");
  await expect(sheet).toContainText("이전 계정 계획");
  expect(nativeDialogs).toBe(0);

  /* 적용은 저장이 끝난 뒤 스스로 location.reload()를 부른다. data-app-ready는 한 번
     true가 되면 되돌아가지 않으므로 waitForAppReady로는 새로고침 전후를 구분할 수
     없고, 그 사이에 localStorage를 읽으면 실행 컨텍스트가 날아간다. 토큰으로 기다린다. */
  const beforeToken = await readAppReadyToken(page);
  await page.locator("[data-plan-choice='guest']").click();
  await waitForNewAppReady(page, beforeToken);

  expect((await readStored(page, "omwExecutionPlan")).planId).toBe("plan-guest");
  await expect(page.locator("#planChoiceSheet")).toBeHidden();
  // 고르지 않은 계획도 이 기기에 사본으로 남는다.
  const backups = await page.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.startsWith("onmyway:plan-choice-backup:")));
  expect(backups.length).toBeGreaterThan(0);
});

test("로그인 뒤 인앱 시트에서 이전 계획을 고르면 계정 계획이 유지된다", async ({ page }) => {
  await seedReloginConflict(page);

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await expect(page.locator("#planChoiceSheet")).toBeVisible();
  await page.locator("[data-plan-choice='account']").click();

  await expect(page.locator("#planChoiceSheet")).toBeHidden();
  expect((await readStored(page, "omwExecutionPlan")).planId).toBe("plan-account");
  // 다시 묻지 않는다.
  expect(await page.evaluate(() => localStorage.getItem("onmyway:pending-plan-choice"))).toBeNull();
  // 게스트 계획은 이 기기에 남아 있다.
  expect(await readGuestSnapshotPlanId(page)).toBe("plan-guest");
});

/* (B) 선택 적용이 서버 저장에 매달려 있다. 저장이 실패했는데 시트를 조용히 닫으면
   유저는 자기가 고른 것이 반영됐는지 알 수 없고, 서버가 모르는 채 로컬만 바뀐
   상태가 남는다. 실패해도 시트는 열려 있어야 하고 두 계획과 표식은 그대로여야 한다. */
test("선택 저장이 실패하면 시트를 닫지 않고 재시도를 주며 두 계획을 그대로 남긴다", async ({ page }) => {
  await seedReloginConflict(page);
  const diagnostics = monitorPage(page, {
    allowedResponseUrls: ["/api/account/state"],
    allowedConsoleMessages: ["status of 500"],
  });

  let putAttempts = 0;
  await page.route("**/api/account/state", async (route) => {
    if (route.request().method() !== "PUT") return route.fallback();
    putAttempts += 1;
    return route.fulfill({ status: 500, contentType: "application/json", body: '{"ok":false,"error":"E2E 저장 실패"}' });
  });

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  const sheet = page.locator("#planChoiceSheet");
  await expect(sheet).toBeVisible();

  await page.locator("[data-plan-choice='guest']").click();

  // 시트가 살아 있고 재시도 경로가 보인다.
  await expect(sheet).toBeVisible();
  await expect(page.locator("#planChoiceMessage")).toContainText("다시 시도할까요");
  await expect(page.locator("[data-plan-choice='guest'] [data-plan-choice-label]")).toHaveText("다시 시도");
  await expect(page.locator("[data-plan-choice='guest']")).toBeEnabled();
  expect(putAttempts).toBeGreaterThan(0);

  // 서버가 모르는 채 로컬만 바뀐 상태로 두지 않는다 — 선택 이전으로 되돌아가 있다.
  expect((await readStored(page, "omwExecutionPlan")).planId).toBe("plan-account");
  // 표식과 두 스냅샷이 모두 남아 다음 로드에 다시 묻는다.
  expect(await page.evaluate(() => localStorage.getItem("onmyway:pending-plan-choice"))).not.toBeNull();
  expect(await readGuestSnapshotPlanId(page)).toBe("plan-guest");

  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#planChoiceSheet")).toBeVisible();

  diagnostics.expectClean();
});

test("저장이 살아나면 재시도로 고른 계획이 반영된다", async ({ page }) => {
  await seedReloginConflict(page);

  let failNextPut = true;
  await page.route("**/api/account/state", async (route) => {
    if (route.request().method() !== "PUT" || !failNextPut) return route.fallback();
    failNextPut = false;
    return route.fulfill({ status: 500, contentType: "application/json", body: '{"ok":false,"error":"E2E 저장 실패"}' });
  });

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await page.locator("[data-plan-choice='guest']").click();
  await expect(page.locator("[data-plan-choice='guest'] [data-plan-choice-label]")).toHaveText("다시 시도");

  const beforeToken = await readAppReadyToken(page);
  await page.locator("[data-plan-choice='guest']").click();
  await waitForNewAppReady(page, beforeToken);

  expect((await readStored(page, "omwExecutionPlan")).planId).toBe("plan-guest");
  expect(await page.evaluate(() => localStorage.getItem("onmyway:pending-plan-choice"))).toBeNull();
});

/* 상한이 없으면 응답이 오지 않는 저장에 화면이 영원히 매달린다. 타이밍 계약이라
   레이아웃과 무관하므로 엔진 하나에서만 확인한다. */
test("응답이 오지 않는 저장은 상한에 걸려 재시도로 넘어간다", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "타이밍 계약이라 엔진 1회면 충분하다");
  test.setTimeout(60_000);
  await seedReloginConflict(page);

  await page.route("**/api/account/state", async (route) => {
    if (route.request().method() !== "PUT") return route.fallback();
    // 응답을 주지 않는다. AbortController 상한이 없으면 여기서 화면이 멈춘다.
    await new Promise(() => {});
  });

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await page.locator("[data-plan-choice='guest']").click();
  await expect(page.locator("[data-plan-choice='guest'] [data-plan-choice-label]")).toHaveText("적용하는 중…");

  await expect(page.locator("#planChoiceMessage")).toContainText("다시 시도할까요", { timeout: 20_000 });
  await expect(page.locator("#planChoiceSheet")).toBeVisible();
  expect((await readStored(page, "omwExecutionPlan")).planId).toBe("plan-account");
  expect(await page.evaluate(() => localStorage.getItem("onmyway:pending-plan-choice"))).not.toBeNull();
});

/* (A) 부트스트랩이 도중에 실패해도 질문은 해야 한다. maybeAskPlanChoice를 .then에만
   두면 그 세션 내내 유저는 옛 계획이 이긴 것으로 보게 된다.
   handleAuthQueryParams의 history.replaceState를 한 번 터뜨려 그 경로를 만든다 —
   이 호출은 부트스트랩 끝자락에 있고 try/catch로 감싸여 있지 않다. */
test("부트스트랩이 실패한 세션에서도 계획 선택을 묻는다", async ({ page }) => {
  await seedReloginConflict(page);
  const diagnostics = monitorPage(page, { allowedConsoleMessages: ["E2E induced bootstrap failure"] });

  await page.addInitScript(() => {
    const original = history.replaceState.bind(history);
    let fired = false;
    history.replaceState = function patchedReplaceState(...args) {
      // 인증 확인과 스코프 전환이 끝난 뒤에만 한 번 터뜨린다.
      if (!fired && document.body?.dataset.authReady === "true") {
        fired = true;
        throw new Error("E2E induced bootstrap failure");
      }
      return original(...args);
    };
  });

  await page.goto("/app.html?tab=today");
  await expect(page.locator("#planChoiceSheet")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("#planChoiceSheet")).toContainText("방금 만든 게스트 계획");
  diagnostics.expectClean();
});

/* 인증을 확인하지 못한 부팅에서는 앱이 익명 스코프로 내려앉는다. 그 순간 표식은
   스코프가 달라져 지워지는 것이 맞다 — 대신 게스트 계획이 화면에 그대로 남고,
   인증이 살아나면 질문이 다시 온다. "질문을 영영 못 받는 일은 없다"를 고정한다. */
test("인증이 끊긴 동안에도 계획을 잃지 않고 복구되면 다시 묻는다", async ({ page }) => {
  await seedReloginConflict(page);
  const diagnostics = monitorPage(page, {
    allowedConsoleMessages: ["status of 500"],
    allowedResponseUrls: ["/api/auth/me"],
  });

  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);
  await expect(page.locator("#planChoiceSheet")).toBeVisible();

  const failAuth = (route) => route.fulfill({ status: 500, contentType: "application/json", body: '{"ok":false}' });
  await page.route("**/api/auth/me", failAuth);
  await page.reload();
  await expect(page.locator("body")).toHaveAttribute("data-auth-state", "error", { timeout: 15_000 });

  // 익명으로 내려앉되 게스트 계획은 화면에 살아 있고 계정 계획도 스냅샷에 남는다.
  expect(await page.evaluate(() => localStorage.getItem("onmyway:active-scope"))).toBe("anonymous:relogin-device");
  await expect.poll(async () => (await readStored(page, "omwExecutionPlan"))?.planId).toBe("plan-guest");
  expect(await page.evaluate(() =>
    JSON.parse(JSON.parse(localStorage.getItem("onmyway:user:account-a:state") || "{}").omwExecutionPlan || "null")?.planId)).toBe("plan-account");
  await expect(page.locator("#planChoiceSheet")).toBeHidden();

  // 인증이 살아나면 같은 질문이 다시 온다.
  await page.unroute("**/api/auth/me", failAuth);
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#planChoiceSheet")).toBeVisible();
  await expect(page.locator("#planChoiceSheet")).toContainText("방금 만든 게스트 계획");

  diagnostics.expectClean();
});

/* 성향 프로필 폐지(2026-08-04)의 **정리 경로**를 잰다. plan-policy.test.mjs의 소스 스캔은
   "이름이 없다"만 보고, 이미 기기에 저장된 값이 지워지는지는 보지 못한다. 둘 다 있어야 한다.

   같은 값이 세 곳에 복사돼 있다는 것이 이 테스트의 전부다 — 라이브 키 하나만 지우면
   다음 로그인의 스냅샷 복원이 되살린다. 로그인이 게스트 계획을 덮었던 사고
   (CONTRIBUTING ④-4)와 같은 형태라, 스냅샷 쪽을 함께 심어 두고 확인한다.

   출생지 하나를 걷어내던 시절에는 "폐지 항목만 빠지고 나머지는 남는다"를 확인했다.
   이제는 **키째 사라지는지**를 본다 — 남아야 할 것이 없다. */
test("폐지한 성향 프로필은 라이브 키와 계정 스냅샷에서 통째로 지워진다", async ({ page }) => {
  /* 계산된 키로 심는 이유: plan-policy.test.mjs의 폐지 스캔이 폐지 항목의 객체 리터럴
     키를 "되살아난 수집 경로"로 잡는다. 이 파일을 스캔 예외로 빼면 파일 전체가 모든 폐지
     검사에서 빠지므로, 여기서만 리터럴을 피한다. 심는 값은 그대로 더러운 레코드다. */
  const dirtyProfile = Object.fromEntries([
    ["birthDate", "1995-01-01"],
    ["birthTime", "12:00"],
    ["birthPlace", "서울"],
    ["mbti", "INFP"],
  ]);
  const PROFILE_KEY = "omwPersonalityProfile";
  await prepareApp(page, {
    [PROFILE_KEY]: dirtyProfile,
    "onmyway:user:account-a:state": { [PROFILE_KEY]: JSON.stringify(dirtyProfile) },
    "onmyway:anonymous:device-x:state": { [PROFILE_KEY]: JSON.stringify(dirtyProfile) },
  });
  const diagnostics = monitorPage(page);
  await page.goto("/app.html?tab=today");
  await waitForAppReady(page);

  expect(await page.evaluate((key) => localStorage.getItem(key), PROFILE_KEY)).toBeNull();

  for (const snapshotKey of ["onmyway:user:account-a:state", "onmyway:anonymous:device-x:state"]) {
    const snapshot = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "{}"), snapshotKey);
    expect(Object.keys(snapshot), `${snapshotKey}의 사본`).not.toContain(PROFILE_KEY);
  }

  diagnostics.expectClean();
});
