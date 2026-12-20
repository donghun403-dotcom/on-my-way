/* ── API 기준 origin ────────────────────────────────────────────────────────
   웹에서는 빈 문자열이다. `window.Capacitor`는 브라우저에 존재하지 않으므로
   `apiUrl()`이 인자를 그대로 돌려주고 **동작이 한 바이트도 바뀌지 않는다.**

   네이티브 셸에서만 절대 URL이 된다. 번들 구성은 WebView origin이
   `https://localhost`라서 상대 경로가 Capacitor 로컬 서버로 들어가 워커에 닿지
   않는다(`docs/capacitor-spike.md` §1-①). 실기기 2회차에서 그 가로채기를 직접
   관측했다 — `/api/*`가 상대·절대 가릴 것 없이 번들 `index.html`로 돌아왔다.

   구성 A(`server.url`)에서는 이 값이 `location.origin`과 같아 동일 출처 그대로다.
   즉 이 상수는 A를 바꾸지 않고 번들 구성에만 작용한다.

   호스트를 여기 박아 두는 이유: 셸은 프로덕션을 가리키는 앱으로만 배포된다.
   스테이징을 가리키는 셸이 생기면 그때 빌드 타임 주입으로 바꾼다 — 지금 그
   기계장치를 만들면 쓰이지 않는 분기만 는다. */
const API_ORIGIN = globalThis.Capacitor?.isNativePlatform?.() ? "https://onmyway.olivenrich.com" : "";
const apiUrl = (path) => `${API_ORIGIN}${path}`;

const goalForm = document.querySelector(".goal-form");
const goalInput = document.querySelector("#goalInput");
const designGoal = document.querySelector("#designGoal");
const menuButton = document.querySelector(".menu-button");
const mainNav = document.querySelector(".main-nav");
const navLinks = document.querySelectorAll(".main-nav a");
const sectionNavLinks = document.querySelectorAll(".main-nav a[href^='#']");
const pageViewSections = document.querySelectorAll("main > [data-page-view]");
const personalityForm = document.querySelector("#personalityForm");
const diagnosisSteps = document.querySelectorAll(".diagnosis-step:not([data-advanced])");
const diagnosisStepperItems = document.querySelectorAll(".diagnosis-stepper span");
const diagnosisBackButton = document.querySelector("#diagnosisBackButton");
const diagnosisNextButton = document.querySelector("#diagnosisNextButton");
const diagnosisStepTitle = document.querySelector("#diagnosisStepTitle");
const diagnosisStepCount = document.querySelector("#diagnosisStepCount");
const diagnosisProgressBar = document.querySelector("#diagnosisProgressBar");
const goalStoryCount = document.querySelector("#goalStoryCount");
const wizardStepLabel = document.querySelector("#wizardStepLabel");
const wizardProgressValue = document.querySelector("#wizardProgressValue");
const wizardLiveGoal = document.querySelector("#wizardLiveGoal");
const wizardLiveTiming = document.querySelector("#wizardLiveTiming");
const planPreviewPanel = document.querySelector("#firstStep");
const resultDetailsDisclosure = document.querySelector(".result-details-disclosure");
const resultDetailsSummary = resultDetailsDisclosure?.querySelector(":scope > summary");
const resultDetailsContent = document.querySelector("#resultDetailsContent");
const goalSuggestionButtons = document.querySelectorAll("[data-goal-suggestion], [data-goal-category]");
const goalCategoryHelp = document.querySelector("#goalCategoryHelp");
const goalExampleSuggestions = document.querySelector("#goalExampleSuggestions");
const goalValidationMessage = document.querySelector("#goalValidationMessage");
const heroPrimaryCta = document.querySelector("#heroPrimaryCta");
const pricingAppReturn = document.querySelector("#pricingAppReturn");
const goalPeriodInput = document.querySelector("#goalPeriod");
const routineReadinessInput = document.querySelector("#routineReadiness");
const routineTimeInput = document.querySelector("#routineTime");
// 수동 계획 빌더(온보딩 STEP 1~4). AI 온보딩이 쓰던 [data-available-day]와는
// 별도 셀렉터를 쓴다 — 저쪽은 도달 불가 상태로 남겨둔 레거시 입력이다.
const designDayInputs = document.querySelectorAll("[data-design-day]");
const designWeekdayMinutesInput = document.querySelector("#designWeekdayMinutes");
const designWeekendMinutesInput = document.querySelector("#designWeekendMinutes");
const designOutcomeInput = document.querySelector("#designOutcome");
const designResourcesInput = document.querySelector("#designResources");
const taskBuilderListElement = document.querySelector("#taskBuilderList");
const taskBuilderEmptyElement = document.querySelector("#taskBuilderEmpty");
const taskBudgetHintElement = document.querySelector("#taskBudgetHint");
const addTaskButton = document.querySelector("#addTaskButton");
const refillTemplateButton = document.querySelector("#refillTemplateButton");
const minimalStartButton = document.querySelector("#minimalStartButton");
const wizardLiveTasks = document.querySelector("#wizardLiveTasks");
/* 온보딩 미리보기의 두 칸. 이름이 manse/mbti였던 것은 만세력·MBTI 해석을 보여주던
   시절의 흔적이고, 내용은 오래전부터 유저가 적은 완료 기준과 계획 방식이었다.
   성향 기능을 지우면서(2026-08-04) 이름과 라벨을 내용에 맞췄다. */
const previewOutcome = document.querySelector("#previewOutcome");
const previewApproach = document.querySelector("#previewApproach");
const planningStyle = document.querySelector("#planningStyle");
const aiPreviewButton = document.querySelector("#aiPreviewButton");
const aiPreviewStatus = document.querySelector("#aiPreviewStatus");
const aiPreviewTitle = document.querySelector("#aiPreviewTitle");
const aiPreviewList = document.querySelector("#aiPreviewList");
const aiTodaySchedule = document.querySelector("#aiTodaySchedule");
const aiVisibleWeekPlan = document.querySelector("#aiVisibleWeekPlan");
const weekPreviewToggle = document.querySelector("#weekPreviewToggle");
const aiGoalRoadmap = document.querySelector("#aiGoalRoadmap");
const roadmapDeadline = document.querySelector("#roadmapDeadline");
const roadmapLockedNote = document.querySelector("#roadmapLockedNote");
const aiCoachMessage = document.querySelector("#aiCoachMessage");
const previewPersonality = document.querySelector("#previewPersonality");
const previewStyle = document.querySelector("#previewStyle");
const previewAction = document.querySelector("#previewAction");
const previewDuration = document.querySelector("#previewDuration");
const previewCompletionRule = document.querySelector("#previewCompletionRule");
const understoodGoal = document.querySelector("#understoodGoal");
const understoodMaterial = document.querySelector("#understoodMaterial");
const understoodAvailability = document.querySelector("#understoodAvailability");
const understoodExclusions = document.querySelector("#understoodExclusions");
const understoodIntensity = document.querySelector("#understoodIntensity");
const understoodAssumptions = document.querySelector("#understoodAssumptions");
const roadmapSuccessCriterion = document.querySelector("#roadmapSuccessCriterion");
const roadmapReality = document.querySelector("#roadmapReality");
const roadmapNextInfo = document.querySelector("#roadmapNextInfo");
const draftAdjustButton = document.querySelector("#draftAdjustButton");
const dashboardGoalPreview = document.querySelector("#dashboardGoalPreview");
const dashboardProgressValue = document.querySelector("#dashboardProgressValue");
const dashboardProgressBar = document.querySelector("#dashboardProgressBar");
const dashboardPaceText = document.querySelector("#dashboardPaceText");
const appFeatureCarousel = document.querySelector("#appFeatureCarousel");
const appFeatureSlides = document.querySelectorAll(".app-feature-slide");
const appFeatureDots = document.querySelectorAll("[data-feature-index]");
const appFeaturePrev = document.querySelector("#appFeaturePrev");
const appFeatureNext = document.querySelector("#appFeatureNext");
const appFeatureTitle = document.querySelector("#appFeatureTitle");
const appFeatureCounter = document.querySelector("#appFeatureCounter");
const trialStartInlineLink = document.querySelector("#trialStartInlineLink");
const previewConversionKicker = document.querySelector("#previewConversionKicker");
const previewConversionCopy = document.querySelector("#previewConversionCopy");
const previewConversionAction = document.querySelector("#previewConversionAction");
const sampleBookDialog = document.querySelector("#sampleBookDialog");
const sampleBookPages = document.querySelector("#sampleBookPages");
const sampleBookClose = document.querySelector("#sampleBookClose");
/* 이 화면은 샘플과 내가 만든 책을 함께 쓴다(openBookViewer). 아래 넷은 모드에 따라 바뀐다. */
const sampleBookBadge = document.querySelector("#sampleBookBadge");
const sampleBookTitle = document.querySelector("#sampleBookTitle");
const sampleBookNote = document.querySelector("#sampleBookNote");
const sampleBookFoot = document.querySelector("#sampleBookFoot");
const ollieEnergyMeter = document.querySelector("#ollieEnergyMeter");
const ollieEnergyBalance = document.querySelector("#ollieEnergyBalance");
const ollieEnergyBar = document.querySelector("#ollieEnergyBar");
const ollieEnergyWarning = document.querySelector("#ollieEnergyWarning");
const openEnergyChargeButton = document.querySelector("#openEnergyCharge");
const warningChargeButton = document.querySelector("#warningChargeButton");
const energyChargeOverlay = document.querySelector("#energyChargeOverlay");
const energyChargeSheet = document.querySelector("#energyChargeSheet");
const closeEnergyChargeButton = document.querySelector("#closeEnergyCharge");
const energyChargeBalance = document.querySelector("#energyChargeBalance");
const pricingPolicyStatus = document.querySelector("#pricingPolicyStatus");
const pricingFreeCard = document.querySelector("#pricingFreeCard");
const pricingProCard = document.querySelector("#pricingProCard");
const pricingFreeCta = document.querySelector("#pricingFreeCta");
const pricingProCta = document.querySelector("#pricingProCta");
const pricingBottomCta = document.querySelector("#pricingBottomCta");
const pricingBottomProCta = document.querySelector("#pricingBottomProCta");
const pricingProCtaStatus = document.querySelector("#pricingProCtaStatus");
const pricingPaymentState = document.querySelector("#pricingPaymentState");
const billingConfirmDialog = document.querySelector("#billingConfirmDialog");
const pricingUsagePanel = document.querySelector("#pricingUsagePanel");
const pricingUsageStatus = document.querySelector("#pricingUsageStatus");
const pricingDailyProgress = document.querySelector("#pricingDailyProgress");
const pricingMonthlyProgress = document.querySelector("#pricingMonthlyProgress");
const weeklyOptimizeButton = document.querySelector("#weeklyOptimizeButton");
const executionGoal = document.querySelector("#executionGoal");
const todayNotificationButton = document.querySelector("#todayNotificationButton");
const planStatusBadge = document.querySelector("#planStatusBadge");
const planEditor = document.querySelector("#planEditor");
const planPreviewList = document.querySelector("#planPreviewList");
const planRevisionRequest = document.querySelector("#planRevisionRequest");
const revisionGoalType = document.querySelector("#revisionGoalType");
const revisionGoalTypeHint = document.querySelector("#revisionGoalTypeHint");
const revisionIntroTitle = document.querySelector("#revisionIntroTitle");
const revisionIntroDescription = document.querySelector("#revisionIntroDescription");
const revisionOutcomeSectionTitle = document.querySelector("#revisionOutcomeSectionTitle");
const revisionOutcomeSectionHint = document.querySelector("#revisionOutcomeSectionHint");
const revisionResources = document.querySelector("#revisionResources");
const revisionResourcesLabel = document.querySelector("#revisionResourcesLabel");
const revisionOutcome = document.querySelector("#revisionOutcome");
const revisionOutcomeLabel = document.querySelector("#revisionOutcomeLabel");
const revisionWeekdayMinutes = document.querySelector("#revisionWeekdayMinutes");
const revisionWeekendMinutes = document.querySelector("#revisionWeekendMinutes");
const revisionPreferredTime = document.querySelector("#revisionPreferredTime");
const revisionIncreaseFocus = document.querySelector("#revisionIncreaseFocus");
const revisionIncreaseLabel = document.querySelector("#revisionIncreaseLabel");
const revisionDecreaseFocus = document.querySelector("#revisionDecreaseFocus");
const revisionDecreaseLabel = document.querySelector("#revisionDecreaseLabel");
const revisionKeepRules = document.querySelector("#revisionKeepRules");
const revisionKeepLabel = document.querySelector("#revisionKeepLabel");
const revisionConstraints = document.querySelector("#revisionConstraints");
const revisionDetailInputs = document.querySelectorAll("[data-revision-detail]");
const revisionDayInputs = document.querySelectorAll("[data-revision-day]");
const acceptPlanButton = document.querySelector("#acceptPlanButton");
const regeneratePlanButton = document.querySelector("#regeneratePlanButton");
const reviseAgainButton = document.querySelector("#reviseAgainButton");
const keepPlanButton = document.querySelector("#keepPlanButton");
const planEditorMessage = document.querySelector("#planEditorMessage");
const revisionChipButtons = document.querySelectorAll("[data-revision-chip]");
const executionChecklist = document.querySelector("#executionChecklist");
const scheduleListToggle = document.querySelector("#scheduleListToggle");
const planScreenElements = document.querySelectorAll("[data-plan-screen]");
const planOpenDetailButton = document.querySelector("#planOpenDetailButton");
const planOpenEditorButton = document.querySelector("#planOpenEditorButton");
const planBackButtons = document.querySelectorAll("[data-plan-back]");
const planOverviewGoal = document.querySelector("#planOverviewGoal");
const planOverviewStatus = document.querySelector("#planOverviewStatus");
const planOverviewPeriod = document.querySelector("#planOverviewPeriod");
const planOverviewWeek = document.querySelector("#planOverviewWeek");
const planOverviewRhythm = document.querySelector("#planOverviewRhythm");
const planCriteriaMaterial = document.querySelector("#planCriteriaMaterial");
const planCriteriaAvailability = document.querySelector("#planCriteriaAvailability");
const planCriteriaIntensity = document.querySelector("#planCriteriaIntensity");
const planRangeButtons = document.querySelectorAll("[data-plan-range]");
const planScheduleList = document.querySelector("#planScheduleList");
const planRoadmapList = document.querySelector("#planRoadmapList");
const openPlanAdjustButton = document.querySelector("#openPlanAdjustButton");
const taskEditOverlay = document.querySelector("#taskEditOverlay");
const taskEditSheet = document.querySelector("#taskEditSheet");
const closeTaskEditButton = document.querySelector("#closeTaskEdit");
const taskEditForm = document.querySelector("#taskEditForm");
const taskEditDay = document.querySelector("#taskEditDay");
const taskEditKey = document.querySelector("#taskEditKey");
const taskEditName = document.querySelector("#taskEditName");
const taskEditTargetDay = document.querySelector("#taskEditTargetDay");
const taskEditTime = document.querySelector("#taskEditTime");
const taskEditDuration = document.querySelector("#taskEditDuration");
const taskEditRange = document.querySelector("#taskEditRange");
const taskEditRule = document.querySelector("#taskEditRule");
const taskEditScopeInputs = document.querySelectorAll("input[name='taskEditScope']");
const taskEditScopeHint = document.querySelector("#taskEditScopeHint");
const taskEditPreview = document.querySelector("#taskEditPreview");
const taskEditPreviewMessage = document.querySelector("#taskEditPreviewMessage");
const taskEditSubmitButton = document.querySelector("#taskEditSubmitButton");
const skipTaskButton = document.querySelector("#skipTaskButton");
const planAdjustOverlay = document.querySelector("#planAdjustOverlay");
const planAdjustSheet = document.querySelector("#planAdjustSheet");
const closePlanAdjustButton = document.querySelector("#closePlanAdjust");
const planAiAdjustButton = document.querySelector("#planAiAdjustButton");
const planDirectAdjustButton = document.querySelector("#planDirectAdjustButton");
const planAdjustScopeButtons = document.querySelectorAll("[data-plan-adjust-scope]");
const planUndoBanner = document.querySelector("#planUndoBanner");
const planUndoMessage = document.querySelector("#planUndoMessage");
const planUndoButton = document.querySelector("#planUndoButton");
const scheduleModeButtons = document.querySelectorAll("[data-schedule-mode]");
const todayOrderHint = document.querySelector("#todayOrderHint");
const recoveryCard = document.querySelector("#recoveryCard");
const recoverySummary = document.querySelector("#recoverySummary");
const recoveryButtons = document.querySelectorAll("[data-recovery-action]");
const ollieGrowthMilestones = document.querySelectorAll("[data-growth-count], [data-growth-milestone], [data-growth-recovery]");
const completionReflectionOverlay = document.querySelector("#completionReflectionOverlay");
const completionReflectionSheet = document.querySelector("#completionReflectionSheet");
const completionReflectionTask = document.querySelector("#completionReflectionTask");
const completionReflectionDifficultyButtons = document.querySelectorAll("[data-completion-difficulty]");
const completionReflectionNote = document.querySelector("#completionReflectionNote");
const saveCompletionReflectionButton = document.querySelector("#saveCompletionReflection");
const skipCompletionReflectionButton = document.querySelector("#skipCompletionReflection");
const closeCompletionReflectionButton = document.querySelector("#closeCompletionReflection");
const scheduleCalendar = document.querySelector("#scheduleCalendar");
const diaryCalendarYear = document.querySelector("#diaryCalendarYear");
const diaryCalendarMonth = document.querySelector("#diaryCalendarMonth");
const calendarSummary = document.querySelector("#calendarSummary");
const monthlyCompletion = document.querySelector("#monthlyCompletion");
const previousCalendarMonth = document.querySelector("#previousCalendarMonth");
const currentCalendarMonth = document.querySelector("#currentCalendarMonth");
const nextCalendarMonth = document.querySelector("#nextCalendarMonth");
const calendarDayDetail = document.querySelector("#calendarDayDetail");
const calendarDayDetailTitle = document.querySelector("#calendarDayDetailTitle");
const calendarDayDetailMeta = document.querySelector("#calendarDayDetailMeta");
const calendarDayDetailList = document.querySelector("#calendarDayDetailList");
const diaryGoalTaskList = document.querySelector("#diaryGoalTaskList");
let goalWeekRequestKey = "";
let goalTaskLimit = 14;
const weeklyPlanList = document.querySelector("#weeklyPlanList");
const planReviewStep = document.querySelector("#planReviewStep");
const dailyCoachImage = document.querySelector("#dailyCoachImage");
const dailyCoachKicker = document.querySelector("#dailyCoachKicker");
const dailyCoachTitle = document.querySelector("#dailyCoachTitle");
const dailyCoachMessage = document.querySelector("#dailyCoachMessage");
const completeTodayButton = document.querySelector("#completeTodayButton");
const addTodayScheduleButton = document.querySelector("#addTodayScheduleButton");
const addScheduleOverlay = document.querySelector("#addScheduleOverlay");
const addScheduleSheet = document.querySelector("#addScheduleSheet");
const closeAddScheduleButton = document.querySelector("#closeAddSchedule");
const addScheduleForm = document.querySelector("#addScheduleForm");
const newScheduleName = document.querySelector("#newScheduleName");
const newScheduleTime = document.querySelector("#newScheduleTime");
const newScheduleTimeField = document.querySelector("#newScheduleTimeField");
const addScheduleModeHint = document.querySelector("#addScheduleModeHint");
const newScheduleDuration = document.querySelector("#newScheduleDuration");
const newScheduleMemo = document.querySelector("#newScheduleMemo");
const executionThemeButtons = document.querySelectorAll(".execution-theme-button");
const executionCompanion = document.querySelector("#executionCompanion");
const executionCompanionTitle = document.querySelector("#executionCompanionTitle");
const executionCompanionPath = document.querySelector("#executionCompanionPath");
const executionCompanionText = document.querySelector("#executionCompanionText");
const companionHomeImage = document.querySelector("#companionHomeImage");
const companionMoodLine = document.querySelector("#companionMoodLine");
const companionMessage = document.querySelector("#companionMessage");
const companionName = document.querySelector("#companionName");
const DEFAULT_ROUTINE_READINESS = "계획이 있으면 실행해요";
const TRIAL_ACCESS_KEY = "omwTrialAccess";
const LEGACY_OLLIE_ENERGY_KEY = "omwOllieEnergy";
const PENDING_AUTH_INTENT_KEY = "onmyway:pending-auth-intent";
const FULL_PLAN_AUTH_INTENT_SOURCE = "anonymous-plan-preview";
const FULL_PLAN_AUTH_INTENT_PURPOSE = "unlock-full-plan";
const FULL_PLAN_AUTH_INTENT_TTL_MS = 10 * 60 * 1000;
const ACCOUNT_STORAGE_SCOPE_KEY = "onmyway:active-scope";
const ANONYMOUS_DEVICE_KEY = "onmyway:anonymous-device";
const LEGACY_ACCOUNT_STORAGE_SCOPE_KEY = "omwAccountStorageScope";
const LEGACY_ACCOUNT_STORAGE_SNAPSHOT_PREFIX = "omwAccountStorageSnapshot:";
/* 로그인 시점에 게스트 계획과 계정 계획이 둘 다 있을 때 남기는 표식.
   어느 쪽도 지우지 않고 "아직 못 골랐다"만 기록하며, 선택은 인앱 시트가 받는다. */
const PENDING_PLAN_CHOICE_KEY = "onmyway:pending-plan-choice";
const PLAN_CHOICE_BACKUP_PREFIX = "onmyway:plan-choice-backup:";
// 실행 상태 ledger가 참조한 계획의 사본. 계획이 먼저 교체돼도 기존 기록을 정확히 복원하기 위한 로컬 전용 키다(서버 동기화 제외).
const EXECUTION_LEDGER_PLAN_KEY = "omwExecutionLedgerPlan";
// 올리와 나눈 대화(날짜별 턴 배열)와 대화 기능 최초 사용 동의 기록.
const CHAT_LOG_KEY = "omwChatLog";
const CHAT_CONSENT_KEY = "omwChatConsent";
const ACCOUNT_SCOPED_STORAGE_KEYS = [
  TRIAL_ACCESS_KEY,
  "omwExecutionPlan",
  "omwExecutionState",
  "omwCompanionState",
  "omwCompanionEvents",
  "omwFocusSession",
  "omwExecutionTheme",
  // 오늘의 치어링(CHEER_STATE_KEY). 계정마다 따로 보관해야 다른 계정의 축하가 새어 나오지 않고,
  // 게스트로 받은 축하는 첫 로그인 때 함께 승계된다. 하루짜리 값이라 서버 동기화 대상은 아니다.
  "omwCheerState",
  /* 대화 로그는 감정 기록에 준하는 민감한 내용이라 계정 격리가 특히 중요하다 —
     다른 계정으로 로그인했을 때 앞사람의 대화가 남아 있으면 안 된다. 동의 기록도
     같이 스코프에 둔다. 계정마다 따로 받아야 하는 별도 동의이기 때문이다. */
  CHAT_LOG_KEY,
  CHAT_CONSENT_KEY,
  EXECUTION_LEDGER_PLAN_KEY,
  /* 체험 종료 편지는 그 계정의 기록으로 쓴 글이다. 계정을 바꿨을 때 앞사람의 편지가
     남아 있으면 안 된다. 서버에는 보관하지 않으므로 동기화 목록에는 넣지 않는다. */
  "omwTrialLetter",
];
const SERVER_SYNC_STORAGE_KEYS = [
  "omwExecutionPlan",
  "omwExecutionState",
  "omwCompanionState",
  "omwCompanionEvents",
  "omwExecutionTheme",
];
try {
  // 실제 알림 전송 경로 없이 로컬에만 남던 이전 연락처·동의 캐시를 폐기한다.
  localStorage.removeItem("omwTrialLead");
  localStorage.removeItem("omwTrialReminderDismissed");
  // 서버가 계획을 만들던 시절의 "무료 계획 1회" 표식. 계획을 유저가 직접 만드는 지금은 제한이 없다.
  localStorage.removeItem("omwFreePlanGenerated");
} catch {}

function showBrandFontFailure() {
  if (document.querySelector(".brand-font-status")) return;
  const status = document.createElement("p");
  status.className = "brand-font-status";
  status.setAttribute("role", "status");
  status.textContent = "브랜드 글꼴을 불러오지 못했어요. 네트워크를 확인한 뒤 새로고침해 주세요.";
  document.body.prepend(status);
}

async function verifyBrandFont() {
  if (!document.body) return false;
  document.body.dataset.brandFontState = "loading";
  try {
    if (!document.fonts?.load || !document.fonts?.check) throw new Error("Font Loading API unavailable");
    await document.fonts.load('32px "Pretendard Variable"', "올리가 함께 걸어요");
    const loaded = document.fonts.check('32px "Pretendard Variable"', "올리가 함께 걸어요");
    document.body.dataset.brandFontState = loaded ? "loaded" : "failed";
    if (!loaded) showBrandFontFailure();
    return loaded;
  } catch {
    document.body.dataset.brandFontState = "failed";
    showBrandFontFailure();
    return false;
  }
}

void verifyBrandFont();

let pricingPolicy = null;
let pricingPolicyError = "";
let aiUsageState = null;
let aiUsageRequest = null;
let aiUsageError = "";
let paymentsEnabled = false;
let playBillingAvailable = false;
let pendingRevisionAction = "revise_plan";
let pricingPolicyPromise = null;
let pageLeaving = false;

window.addEventListener("pagehide", () => {
  pageLeaving = true;
}, { once: true });

function isActivePage() {
  return !pageLeaving;
}

function setBootstrapMarker(name, value) {
  if (document.body) document.body.dataset[name] = value;
}

function isTransientBootstrapError(error) {
  const message = String(error?.message || "").toLowerCase();
  const firefoxFetchInterrupted = message.includes("networkerror when attempting to fetch resource");
  return error?.name === "AbortError" || firefoxFetchInterrupted || /abort|cancel|failed to fetch|load failed|load request|access control checks|importing a module script failed|net::err_aborted/.test(message);
}

function waitForBootstrapRetry(attempt) {
  const delay = Math.min(250, 50 * 2 ** attempt);
  return new Promise((resolve) => window.setTimeout(resolve, delay));
}

function loadPricingPolicy() {
  if (pricingPolicyPromise) return pricingPolicyPromise;

  pricingPolicyPromise = (async () => {
    let lastError = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch("/plan-policy.mjs", { cache: "no-store", credentials: "include" });
        const contentType = response.headers.get("content-type") || "";
        if (response.status !== 200 || !contentType.toLowerCase().includes("javascript")) {
          throw new Error(`Pricing policy request failed with ${response.status}`);
        }

        const module = await import("/plan-policy.mjs");
        if (!isActivePage()) return null;
        pricingPolicy = module;
        hydratePolicyValues();
        renderOllieEnergy();
        renderPricingExperience();
        renderPlanFeatureAccess();
        setBootstrapMarker("pricingReady", "true");
        setBootstrapMarker("pricingState", "ready");
        return module;
      } catch (error) {
        lastError = error;
        if (attempt === 0 && isTransientBootstrapError(error) && isActivePage()) {
          await waitForBootstrapRetry(attempt);
          continue;
        }
        break;
      }
    }

    if (!isActivePage()) return null;
    console.error("Unable to load pricing policy", lastError);
    pricingPolicyError = "플랜 정책을 불러오지 못했어요. 새로고침 후 다시 확인해 주세요.";
    if (pricingPolicyStatus) pricingPolicyStatus.textContent = pricingPolicyError;
    setBootstrapMarker("pricingReady", "true");
    setBootstrapMarker("pricingState", "error");
    return null;
  })();

  return pricingPolicyPromise;
}
let activePlanScreen = "home";
let selectedPlanPage = "";
let activePlanRange = "week";
let accountSyncTimer = null;
let accountSyncInFlight = false;

function getAccountStorageScope(user) {
  if (user?.id) return `user:${user.id}`;
  let deviceId = localStorage.getItem(ANONYMOUS_DEVICE_KEY);
  if (!deviceId) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    deviceId = [...bytes].map((value) => value.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(ANONYMOUS_DEVICE_KEY, deviceId);
  }
  return `anonymous:${deviceId}`;
}

function accountSnapshotKey(scope) {
  if (scope.startsWith("user:")) return `onmyway:user:${scope.slice(5)}:state`;
  if (scope.startsWith("anonymous:")) return `onmyway:anonymous:${scope.slice(10)}:state`;
  return `${LEGACY_ACCOUNT_STORAGE_SNAPSHOT_PREFIX}${scope}`;
}

function captureAccountStorage() {
  return Object.fromEntries(
    ACCOUNT_SCOPED_STORAGE_KEYS.map((key) => [key, localStorage.getItem(key)]).filter(([, value]) => value !== null),
  );
}

function readAccountSnapshot(scope) {
  for (const key of [accountSnapshotKey(scope), `${LEGACY_ACCOUNT_STORAGE_SNAPSHOT_PREFIX}${scope}`]) {
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    try {
      const snapshot = JSON.parse(raw);
      if (snapshot && typeof snapshot === "object" && !Array.isArray(snapshot)) return snapshot;
      localStorage.removeItem(key);
    } catch {
      localStorage.removeItem(key);
    }
  }
  return {};
}

function restoreAccountSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) return;
  Object.entries(snapshot).forEach(([key, value]) => {
    if (ACCOUNT_SCOPED_STORAGE_KEYS.includes(key) && typeof value === "string") localStorage.setItem(key, value);
  });
}

/* 폐지한 성향 프로필은 여기서 따로 거르지 않는다 — 키를 SERVER_SYNC_STORAGE_KEYS에서
   뺐으므로 올라가지도 내려오지도 않는다. 값 하나를 걷어내던 시절에는 목록에 남은 키를
   통과시키느라 길목 필터가 필요했지만, 키째 없어지면 목록이 곧 필터다. */
function captureServerSyncState() {
  return Object.fromEntries(
    SERVER_SYNC_STORAGE_KEYS
      .map((key) => [key, localStorage.getItem(key)])
      .filter(([, value]) => value !== null),
  );
}

function accountSyncMetaKey(userId) {
  return `onmyway:user:${userId}:sync-meta`;
}

function readAccountSyncMeta(userId) {
  try {
    const value = JSON.parse(localStorage.getItem(accountSyncMetaKey(userId)) || "null");
    return value && typeof value === "object" ? value : { revision: 0, lastState: "{}" };
  } catch {
    return { revision: 0, lastState: "{}" };
  }
}

function writeAccountSyncMeta(userId, revision, state) {
  localStorage.setItem(accountSyncMetaKey(userId), JSON.stringify({
    revision: Number(revision || 0),
    lastState: JSON.stringify(state || {}),
    syncedAt: Date.now(),
  }));
}

function backupSyncConflict(userId, state) {
  const key = `onmyway:user:${userId}:sync-conflict:${Date.now()}`;
  localStorage.setItem(key, JSON.stringify(state));
  return key;
}

function applyServerSyncState(userId, state) {
  SERVER_SYNC_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  Object.entries(state || {}).forEach(([key, value]) => {
    /* 목록에 없는 키는 쓰지 않는다. 서버에 아직 남아 있는 폐지 키(omwPersonalityProfile)가
       이 검사에 걸려 로컬로 되돌아오지 못한다. */
    if (SERVER_SYNC_STORAGE_KEYS.includes(key) && typeof value === "string") localStorage.setItem(key, value);
  });
  const scope = `user:${userId}`;
  localStorage.setItem(accountSnapshotKey(scope), JSON.stringify(captureAccountStorage()));
}

/* 결과를 돌려주는 이유: 주기 동기화는 실패해도 다음 tick이 다시 하면 되지만,
   유저가 버튼을 눌러 기다리는 저장은 성공했는지 알아야 화면을 어떻게 할지 정한다.
   serverStateApplied 구분이 중요하다 — 409로 서버 상태를 받아 덮은 경우는 로컬이
   서버와 어긋나지 않으므로 호출자가 되돌릴 필요가 없다. */
const ACCOUNT_SYNC_RESULT = Object.freeze({
  SAVED: "saved",
  UNCHANGED: "unchanged",
  BUSY: "busy",
  ACCOUNT_CHANGED: "account-changed",
  CONFLICT_APPLIED: "conflict-applied",
  FAILED: "failed",
});

function isCurrentSyncAccount(user) {
  return authUiState.user?.id === user.id && localStorage.getItem(ACCOUNT_STORAGE_SCOPE_KEY) === getAccountStorageScope(user);
}

async function saveAccountStateToServer({ keepalive = false, timeoutMs = 0 } = {}) {
  const user = authUiState.user;
  if (!user?.id) return ACCOUNT_SYNC_RESULT.FAILED;
  if (!isCurrentSyncAccount(user)) return ACCOUNT_SYNC_RESULT.ACCOUNT_CHANGED;
  if (accountSyncInFlight) return ACCOUNT_SYNC_RESULT.BUSY;
  const state = captureServerSyncState();
  const serialized = JSON.stringify(state);
  const meta = readAccountSyncMeta(user.id);
  if (serialized === meta.lastState) return ACCOUNT_SYNC_RESULT.UNCHANGED;
  accountSyncInFlight = true;
  const controller = timeoutMs > 0 ? new AbortController() : null;
  const timeoutId = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : 0;
  try {
    const response = await fetch(apiUrl("/api/account/state"), {
      method: "PUT",
      credentials: "include",
      keepalive,
      signal: controller?.signal,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        userId: user.id,
        state,
        baseRevision: meta.revision,
        deviceId: localStorage.getItem(ANONYMOUS_DEVICE_KEY) || "",
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!isCurrentSyncAccount(user) || (response.status === 409 && data.code === "ACCOUNT_CHANGED")) return ACCOUNT_SYNC_RESULT.ACCOUNT_CHANGED;
    if (response.status === 409) {
      if (!data.state || typeof data.state !== "object" || Array.isArray(data.state) || !Number.isInteger(data.revision)) return ACCOUNT_SYNC_RESULT.FAILED;
      // 응답을 기다리는 사이 저장한 일기까지 포함한다.
      backupSyncConflict(user.id, captureServerSyncState());
      applyServerSyncState(user.id, data.state);
      writeAccountSyncMeta(user.id, data.revision, data.state);
      showToast("다른 기기의 최신 데이터를 불러왔어요. 이 기기의 충돌 사본도 안전하게 보관했어요.");
      return ACCOUNT_SYNC_RESULT.CONFLICT_APPLIED;
    }
    if (!response.ok) throw new Error(data.error || "데이터를 동기화하지 못했어요.");
    writeAccountSyncMeta(user.id, data.revision, state);
    return ACCOUNT_SYNC_RESULT.SAVED;
  } catch (error) {
    if (!keepalive) console.warn("Unable to sync account state", error);
    return ACCOUNT_SYNC_RESULT.FAILED;
  } finally {
    window.clearTimeout(timeoutId);
    accountSyncInFlight = false;
  }
}

async function initializeAccountStateSync() {
  const user = authUiState.user;
  if (!user?.id) return;
  const response = await accountRequest("/api/account/state");
  if (!isCurrentSyncAccount(user)) return;
  const serverState = response.state || {};
  const serverRevision = Number(response.revision || 0);
  const localState = captureServerSyncState();
  const localSerialized = JSON.stringify(localState);
  const meta = readAccountSyncMeta(user.id);

  if (serverRevision === 0) {
    writeAccountSyncMeta(user.id, 0, {});
    if (Object.keys(localState).length) await saveAccountStateToServer();
  } else if (meta.revision === serverRevision) {
    if (localSerialized !== meta.lastState) await saveAccountStateToServer();
  } else if (localSerialized === meta.lastState || !Object.keys(localState).length) {
    applyServerSyncState(user.id, serverState);
    writeAccountSyncMeta(user.id, serverRevision, serverState);
  } else {
    backupSyncConflict(user.id, localState);
    applyServerSyncState(user.id, serverState);
    writeAccountSyncMeta(user.id, serverRevision, serverState);
    showToast("서버의 최신 데이터를 불러왔어요. 이 기기의 이전 사본도 보관했어요.");
  }

  window.clearInterval(accountSyncTimer);
  accountSyncTimer = window.setInterval(() => saveAccountStateToServer(), 5000);
}

function switchAccountStorageScope(targetScope, { allowAnonymousMerge = false } = {}) {
  const changes = [];
  function write(key, value) {
    const previous = localStorage.getItem(key);
    if (previous === value) return;
    if (typeof value === "string") localStorage.setItem(key, value);
    else localStorage.removeItem(key);
    changes.push([key, previous]);
  }
  try {
    targetScope ??= getAccountStorageScope(authUiState.user);
    let currentScope = localStorage.getItem(ACCOUNT_STORAGE_SCOPE_KEY);
    if (!currentScope) {
      const legacyScope = localStorage.getItem(LEGACY_ACCOUNT_STORAGE_SCOPE_KEY);
      currentScope = legacyScope?.startsWith("user:") ? legacyScope : getAccountStorageScope(null);
      localStorage.setItem(ACCOUNT_STORAGE_SCOPE_KEY, currentScope);
    }
    if (currentScope === targetScope) return false;

    const currentSnapshot = captureAccountStorage();
    localStorage.setItem(accountSnapshotKey(currentScope), JSON.stringify(currentSnapshot));

    const targetSnapshot = readAccountSnapshot(targetScope);
    /* 게스트가 만든 계획이 있으면 여기서 승계 여부를 정하지 않는다. 두 스냅샷은 각자의
       스코프 키에 그대로 남고, 이 표식을 본 인앱 시트가 로그인 뒤에 물어본다.
       예전에는 계정 스냅샷이 비어 있을 때만 confirm으로 묻고 아니면 조용히 덮었는데,
       그래서 로그아웃 중에 만든 계획이 재로그인 한 번에 사라졌다. */
    if (allowAnonymousMerge && targetScope.startsWith("user:") && currentScope.startsWith("anonymous:")
      && (snapshotHasPlan(currentSnapshot) || snapshotHasDiary(currentSnapshot))) {
      write(PENDING_PLAN_CHOICE_KEY, JSON.stringify({
        targetScope,
        guestScope: currentScope,
        at: Date.now(),
      }));
    }
    for (const key of ACCOUNT_SCOPED_STORAGE_KEYS) write(key, targetSnapshot[key] ?? null);
    write(LEGACY_ACCOUNT_STORAGE_SCOPE_KEY, null);
    localStorage.setItem(ACCOUNT_STORAGE_SCOPE_KEY, targetScope);
    return true;
  } catch (error) {
    console.warn("Unable to isolate account storage", error);
    // 사본 저장부터 실패했다면 원본은 건드리지 않는다. 중간에 실패하면 성공한 변경만 역순으로 복원한다.
    for (const [key, previous] of changes.reverse()) {
      try {
        if (previous === null) localStorage.removeItem(key);
        else localStorage.setItem(key, previous);
      } catch {}
    }
    return null;
  }
}

/* ===== 로그인 시 계획 선택 =====
   로그인 전에 만든 계획과 계정에 저장된 계획이 부딪히면 앱이 대신 고르지 않는다.
   두 스냅샷을 모두 남겨둔 채 시트로 물어보고, 고른 쪽만 화면에 올린다. */
function snapshotHasPlan(snapshot) {
  const plan = safeJsonParse(snapshot?.omwExecutionPlan, null);
  return Boolean(plan && String(plan.goal || "").trim());
}

function diaryFromSnapshot(snapshot) {
  const plan = decodeExecutionPlanFromStorage(safeJsonParse(snapshot?.omwExecutionPlan, {}));
  return decodeExecutionCompletionLedger(safeJsonParse(snapshot?.omwExecutionState, {}), plan, { dropUnresolvedPlanRows: true });
}
function snapshotHasDiary(snapshot) {
  try {
    const state = diaryFromSnapshot(snapshot);
    return Boolean(state.diaryGoal || state.diaryHasPhotos || (state.dailyMemories || []).some((memory) => !memory.autoCreated)
      || state.goalTaskPeriods?.length || Object.values(state.diaryTasksByDate || {}).some((tasks) => Array.isArray(tasks) && tasks.length));
  } catch { return false; }
}
function importDiarySnapshot(snapshot, scope) {
  const guest = diaryFromSnapshot(snapshot);
  const state = getExecutionState();
  const prefix = `import:${scope}:`;
  for (const memory of guest.dailyMemories || []) {
    if (memory.autoCreated) continue;
    const id = `${prefix}${memory.id}`;
    if (!state.dailyMemories.some((item) => item.id === id)) state.dailyMemories.push({ ...memory, id });
  }
  for (const [date, tasks] of Object.entries(normalizeDiaryTasks(guest.diaryTasksByDate))) {
    const current = state.diaryTasksByDate[date] || [];
    state.diaryTasksByDate[date] = [...current, ...tasks.map((task) => ({ ...task, id: `${prefix}${task.id}` }))
      .filter((task) => !current.some((item) => item.id === task.id))];
  }
  for (const period of normalizeGoalTaskPeriods(guest.goalTaskPeriods)) {
    const id = prefix + period.id;
    if (!state.goalTaskPeriods.some((item) => item.id === id)) state.goalTaskPeriods.push({ ...period, id });
  }
  if (guest.diaryGoal && !state.diaryGoal) state.diaryGoal = guest.diaryGoal;
  else if (guest.diaryGoal && guest.diaryGoal !== state.diaryGoal && !state.dailyMemories.some((item) => item.id === `${prefix}goal`)) {
    state.dailyMemories.push({ id: `${prefix}goal`, diaryDate: getTodayKey(), day: 0, title: "적어둔 목표", note: guest.diaryGoal, mood: "none", createdAt: new Date().toISOString(), autoCreated: false });
  }
  saveExecutionState(state);
}

function readPendingPlanChoice() {
  const pending = safeJsonParse(localStorage.getItem(PENDING_PLAN_CHOICE_KEY), null);
  return pending?.targetScope && pending?.guestScope ? pending : null;
}

function clearPendingPlanChoice() {
  try {
    localStorage.removeItem(PENDING_PLAN_CHOICE_KEY);
  } catch {}
}

function handledPlanKey({ targetScope, guestScope }) {
  return "onmyway:" + targetScope + ":handled-plan:" + guestScope;
}

function rememberPlanChoice(pending, guest) {
  if (!guest?.identity) return;
  try { localStorage.setItem(handledPlanKey(pending), guest.identity); } catch {}
}

function alreadyHandledPlan(pending, guest) {
  if (localStorage.getItem(handledPlanKey(pending)) === guest.identity) return true;
  // The first reset release wrote an empty plan state before it could track the declined import.
  if (localStorage.getItem("omwExecutionPlan") !== null) return false;
  const state = safeJsonParse(localStorage.getItem("omwExecutionState"), null);
  if (!(state?.completionLedger && state.planIdentity === "" && state.scheduleKey === "" && state.diaryGoal === "")) return false;
  const cutoff = Date.parse(state.updatedAt);
  const created = Date.parse(guest.createdAt);
  if (!Number.isFinite(cutoff) || created > cutoff) return false;
  if (pending.at > 0 && pending.at <= cutoff) return true;
  // After a fresh login the request is new. A previous account plan distinguishes a reset
  // from an account which has only ever had diary entries and may still want to import.
  return Number.isFinite(created) && snapshotHasPlan(readAccountSnapshot(pending.targetScope));
}

function describePlanForChoice(raw) {
  const plan = safeJsonParse(raw, null);
  const goal = String(plan?.goal || "").trim();
  if (!goal) return null;
  const period = Number(plan.period) || 0;
  const createdAt = plan.createdAt ? new Date(plan.createdAt) : null;
  const createdLabel = createdAt && !Number.isNaN(createdAt.getTime())
    ? `${createdAt.getMonth() + 1}월 ${createdAt.getDate()}일에 만든 계획`
    : "";
  return {
    goal,
    meta: [period ? `${period}일` : "", createdLabel].filter(Boolean).join(" · "),
    // 온보딩 핸드오프처럼 같은 계획이 양쪽에 있으면 물어볼 이유가 없다.
    identity: String(plan.planId || plan.createdAt || ("legacy:" + hashText(raw))),
    createdAt: plan.createdAt,
  };
}

const PLAN_CHOICE_COPY = {
  choose: {
    kicker: "계획이 두 개예요",
    title: "어느 쪽으로 이어갈까요?",
    message: "로그인 전에 만든 계획과 계정에 저장된 계획이 둘 다 있어요. 고른 쪽으로 이어갈게요.",
    guestLabel: "방금 만든 계획으로 시작",
    accountLabel: "이전 계획 이어가기",
  },
  import: {
    kicker: "로그인 전에 만든 계획",
    title: "이 계정으로 가져올까요?",
    message: "로그인 전에 만든 계획이 이 기기에 남아 있어요.",
    guestLabel: "가져오기",
    accountLabel: "가져오지 않기",
  },
};

function renderPlanChoiceSheet(guest, account) {
  const copy = guest.diary ? {
    kicker: "이 기기에서 쓴 다이어리", title: "기록을 내 계정에 가져올까요?",
    message: "로그인 전에 쓴 글과 할 일, 목표를 계정 기록에 더해요. 사진은 이 브라우저에서 함께 이어져요. 기존 계정 기록은 유지돼요.",
    guestLabel: "내 기록 가져오기", accountLabel: "지금은 건너뛰기",
  } : account ? PLAN_CHOICE_COPY.choose : PLAN_CHOICE_COPY.import;
  // 이전 시도의 오류·진행 상태를 지우고 처음 상태로 그린다.
  if (planChoiceSheet) planChoiceSheet.dataset.planChoiceState = "";
  setImageSource(planChoiceSheet?.querySelector(".plan-choice-ollie img"), "assets/ollie-thinking.webp");
  if (planChoiceKicker) planChoiceKicker.textContent = copy.kicker;
  if (planChoiceTitle) planChoiceTitle.textContent = copy.title;
  if (planChoiceMessage) planChoiceMessage.textContent = copy.message;
  planChoiceButtons.forEach((button) => {
    const isGuest = button.dataset.planChoice === "guest";
    const plan = isGuest ? guest : account;
    button.disabled = false;
    const labelElement = button.querySelector("[data-plan-choice-label]");
    delete labelElement.dataset.restoreLabel;
    labelElement.textContent = isGuest ? copy.guestLabel : copy.accountLabel;
    button.querySelector("[data-plan-choice-goal]").textContent = plan ? plan.goal : "계획 없이 시작해요";
    const metaElement = button.querySelector("[data-plan-choice-meta]");
    metaElement.textContent = plan?.meta || "";
    metaElement.hidden = !plan?.meta;
  });
}

function maybeAskPlanChoice() {
  if (!planChoiceSheet || !planChoiceOverlay) return;
  const pending = readPendingPlanChoice();
  if (!pending) return;
  /* 온보딩 가입 게이트는 세션 핸드오프가 계획을 그대로 넘긴다. 그 흐름 한가운데서
     물으면 방금 만든 계획을 두고 "가져올까요?"를 되묻는 꼴이 된다. */
  if (pendingManualPlanHandoff()) return;
  // 스코프가 더는 그 계정이 아니면 표식 자체가 낡은 것이다.
  if (localStorage.getItem(ACCOUNT_STORAGE_SCOPE_KEY) !== pending.targetScope) {
    clearPendingPlanChoice();
    return;
  }
  /* 로그인 상태를 확인하지 못한 부팅(부트스트랩 실패)에서는 묻지 않되 표식은 남긴다.
     여기서 지워버리면 유저는 질문을 영영 못 받고 옛 계획이 이긴 것으로 끝난다. */
  if (!authUiState.user) return;
  const snapshot = readAccountSnapshot(pending.guestScope);
  const guest = describePlanForChoice(snapshot.omwExecutionPlan)
    || (snapshotHasDiary(snapshot) ? { diary: true, goal: "로그인 전에 쓴 다이어리", meta: "글 · 할 일 · 목표 · 이 기기의 사진" } : null);
  if (!guest) {
    clearPendingPlanChoice();
    return;
  }
  const account = describePlanForChoice(localStorage.getItem("omwExecutionPlan"));
  if (!guest.diary && (account?.identity === guest.identity || alreadyHandledPlan(pending, guest))) {
    rememberPlanChoice(pending, guest);
    clearPendingPlanChoice();
    return;
  }
  renderPlanChoiceSheet(guest, account);
  setSheetOpen(planChoiceSheet, planChoiceOverlay, true);
}

/* 저장 상한 10초. 근거: 주기 동기화가 5초마다 도는데 그보다 짧게 자르면 정상적으로
   느린 저장을 실패로 오인한다. 반대로 AI 경로의 60초는 모델 추론을 기다리는 값이고
   이건 계정 상태 쓰기 한 번이라 맞지 않는다. 부트스트랩의 /api/auth/me가 같은 워커를
   상대로 이미 10초를 쓰므로 계정 API 상한을 그대로 따른다. 유저가 버튼을 누르고
   기다리는 전경 동작이라는 점에서도 10초가 인내의 상한이다. */
const PLAN_CHOICE_SAVE_TIMEOUT_MS = 10_000;
let planChoiceApplying = false;

function setPlanChoiceBusy(busy) {
  planChoiceButtons.forEach((button) => {
    button.disabled = busy;
    const label = button.querySelector("[data-plan-choice-label]");
    if (!label) return;
    if (busy && button.dataset.planChoice === "guest") {
      label.dataset.restoreLabel = label.dataset.restoreLabel || label.textContent;
      label.textContent = "적용하는 중…";
    } else if (!busy && label.dataset.restoreLabel) {
      label.textContent = label.dataset.restoreLabel;
      delete label.dataset.restoreLabel;
    }
  });
  if (closePlanChoiceButton) closePlanChoiceButton.disabled = busy;
  if (planChoiceSheet) planChoiceSheet.dataset.planChoiceState = busy ? "applying" : "";
}

/* 실패했다고 시트를 닫지 않는다. 닫아버리면 유저는 자기가 고른 것이 반영됐는지
   알 수 없고, 표식만 남아 다음 로드에 같은 질문을 다시 받는다. 여기서 바로
   다시 시도할 수 있게 두고, 두 계획과 표식은 그대로 남긴다. */
function showPlanChoiceRetry() {
  if (planChoiceSheet) planChoiceSheet.dataset.planChoiceState = "error";
  if (planChoiceMessage) {
    planChoiceMessage.textContent = "지금 저장하지 못했어요. 다시 시도할까요? 두 계획은 그대로 있어요.";
  }
  planChoiceButtons.forEach((button) => {
    const label = button.querySelector("[data-plan-choice-label]");
    if (!label) return;
    if (button.dataset.planChoice === "guest") {
      label.dataset.restoreLabel = label.dataset.restoreLabel || label.textContent;
      label.textContent = "다시 시도";
    }
  });
  setImageSource(planChoiceSheet?.querySelector(".plan-choice-ollie img"), "assets/ollie-comfort.webp");
}

async function applyPlanChoice(choice) {
  if (planChoiceApplying) return;
  const pending = readPendingPlanChoice();
  if (!pending || pending.targetScope !== getAccountStorageScope(authUiState.user) || pending.targetScope !== diaryScope()) {
    setSheetOpen(planChoiceSheet, planChoiceOverlay, false);
    return;
  }

  const guestPlan = describePlanForChoice(readAccountSnapshot(pending.guestScope).omwExecutionPlan);
  if (choice !== "guest" || (guestPlan && alreadyHandledPlan(pending, guestPlan))) {
    rememberPlanChoice(pending, guestPlan);
    clearPendingPlanChoice();
    setSheetOpen(planChoiceSheet, planChoiceOverlay, false);
    showToast("계정의 기록으로 이어갈게요. 로그인 전에 쓴 내용도 이 기기에 남아 있어요.");
    return;
  }

  planChoiceApplying = true;
  setPlanChoiceBusy(true);
  // 저장이 실패하면 여기로 되돌린다. 서버가 모르는 채 로컬만 바뀐 상태를 남기지 않는다.
  const restorePoint = captureAccountStorage();
  let result = ACCOUNT_SYNC_RESULT.FAILED;
  let failureMessage = "";
  try {
    const guestSnapshot = readAccountSnapshot(pending.guestScope);
    if (!snapshotHasPlan(guestSnapshot) && snapshotHasDiary(guestSnapshot)) {
      await window.DiaryPhotos?.copyScope(pending.guestScope, pending.targetScope);
      if (diaryScope() !== pending.targetScope) throw new Error("계정이 바뀌었어요. 다시 로그인해 주세요.");
      importDiarySnapshot(guestSnapshot, pending.guestScope);
    } else {
      ACCOUNT_SCOPED_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
      restoreAccountSnapshot(guestSnapshot);
    }
    localStorage.setItem(accountSnapshotKey(pending.targetScope), JSON.stringify(captureAccountStorage()));
    result = await saveAccountStateToServer({ timeoutMs: PLAN_CHOICE_SAVE_TIMEOUT_MS });
  } catch (error) {
    console.warn("Unable to apply plan choice", error);
    failureMessage = error.message;
    result = ACCOUNT_SYNC_RESULT.FAILED;
  }

  if (diaryScope() !== pending.targetScope) {
    planChoiceApplying = false;
    setSheetOpen(planChoiceSheet, planChoiceOverlay, false);
    return;
  }

  if (result === ACCOUNT_SYNC_RESULT.SAVED || result === ACCOUNT_SYNC_RESULT.UNCHANGED) {
    // 고르지 않은 쪽은 화면에서 내리되, CS 문의에 대비해 사본은 남긴다.
    if (Object.keys(restorePoint).length) {
      localStorage.setItem(`${PLAN_CHOICE_BACKUP_PREFIX}${Date.now()}`, JSON.stringify(restorePoint));
    }
    rememberPlanChoice(pending, guestPlan);
    clearPendingPlanChoice();
    location.reload();
    return;
  }

  /* CONFLICT_APPLIED는 서버 상태를 이미 로컬에 덮어썼으므로 어긋남이 없다 —
     되돌리면 오히려 다른 기기의 최신 상태를 지우게 된다. 나머지는 서버에 닿지
     못한 것이므로 로컬을 선택 이전으로 돌려놓는다. */
  if (result !== ACCOUNT_SYNC_RESULT.CONFLICT_APPLIED) {
    ACCOUNT_SCOPED_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    restoreAccountSnapshot(restorePoint);
    localStorage.setItem(accountSnapshotKey(pending.targetScope), JSON.stringify(restorePoint));
  }
  planChoiceApplying = false;
  setPlanChoiceBusy(false);
  showPlanChoiceRetry();
  if (failureMessage && planChoiceMessage) planChoiceMessage.textContent = failureMessage;
}

function renderPlanPage(page) {
  const view = document.querySelector("#view-plan");
  if (!view || view.dataset.planPage === page) return;
  view.dataset.planPage = page;
  view.querySelectorAll("[data-plan-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.planPanel !== page;
  });
  view.querySelectorAll("button[data-plan-page]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.planPage === page));
  });
}

function selectPlanPage(page) {
  selectedPlanPage = page;
  renderPlanPage(page);
}

function openPlanHomePage(page) {
  if (document.querySelector("#view-plan")?.hidden) document.querySelector("#tab-plan")?.click();
  selectPlanPage(page);
  if (page === "schedule" && activePlanScreen !== "home") setPlanScreen("home", { scroll: false });
}

function setPlanScreen(screen, { scroll = true, focus = true } = {}) {
  const nextScreen = ["home", "detail", "editor"].includes(screen) ? screen : "home";
  selectPlanPage("schedule");
  activePlanScreen = nextScreen;
  planScreenElements.forEach((element) => {
    const isVisible = element.dataset.planScreen === nextScreen;
    element.hidden = !isVisible;
  });
  const planView = document.querySelector("#view-plan");
  if (planView) planView.dataset.activePlanScreen = nextScreen;
  const firstVisible = [...planScreenElements].find((element) => element.dataset.planScreen === nextScreen);
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
  if (focus && nextScreen !== "home") window.setTimeout(() => firstVisible?.focus({ preventScroll: true }), 80);
  announce(nextScreen === "detail" ? "전체 일정 화면" : nextScreen === "editor" ? "계획 수정 화면" : "내 계획 화면");
}

const FUNNEL_ENDPOINT = apiUrl("/api/funnel");
const sentFunnelEvents = new Set();
const repeatableFunnelEvents = new Set(["pricing_plan_selected", "pro_cta_clicked", "ai_credit_insufficient", "ai_credit_charged", "usage_details_opened"]);

// 수집 실패가 사용자 흐름을 막지 않도록 fire-and-forget으로만 보낸다
function sendFunnelEvent(step) {
  if (!repeatableFunnelEvents.has(step) && sentFunnelEvents.has(step)) return;
  if (!repeatableFunnelEvents.has(step)) sentFunnelEvents.add(step);
  try {
    const body = JSON.stringify(photoStartStep(step) ? { step, photoStart: true } : { step });
    if (!navigator.sendBeacon?.(FUNNEL_ENDPOINT, new Blob([body], { type: "application/json" }))) {
      fetch(FUNNEL_ENDPOINT, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body }).catch(() => {});
    }
  } catch (error) {
    /* 수집 실패는 무시 */
  }
}

/* 어느 SNS에서 왔는지. 링크의 utm_source, 직전 사이트, 앱 안 브라우저 이름 순으로 본다.
   탭에 한 번 적어 두고 방문 1회로 세며, 이름 외에는 저장하거나 보내지 않는다. */
const VISIT_SOURCES = { instagram: /instagram/i, facebook: /facebook|FBAN|FBAV|FB_IAB/i, threads: /threads|barcelona/i, youtube: /youtube/i };
function detectVisitSource() {
  const hints = [new URLSearchParams(location.search).get("utm_source"), document.referrer.split("/")[2], navigator.userAgent];
  for (const hint of hints) {
    const source = Object.keys(VISIT_SOURCES).find((name) => VISIT_SOURCES[name].test(hint || ""));
    if (source) return source;
  }
  return "other";
}
let visitSource = "other";
try {
  const known = sessionStorage.getItem("omwVisitSource");
  visitSource = known || detectVisitSource();
  if (!known) {
    sessionStorage.setItem("omwVisitSource", visitSource);
    if (visitSource !== "other") sendFunnelEvent(`visit_${visitSource}`);
  }
} catch { /* 저장소가 막힌 브라우저에서는 방문을 세지 않는다 */ }

// 사진으로 시작한 탭에서 첫 기록 뒤 요금 안내와 Pro 버튼까지 간 경우만 한 번씩 센다.
// 같은 요청에 표시해 기존 출처 집계와 함께 저장한다. 사진이나 글은 읽지 않는다.
function photoStartStep(step) {
  if (!step.startsWith("first_diary_") && step !== "pricing_viewed" && step !== "pro_cta_clicked") return false;
  try {
    if (sessionStorage.getItem("omwPhotoStart") === "open" && step.startsWith("first_diary_")) {
      sessionStorage.setItem("omwPhotoStart", "saved");
      return true;
    }
    if (sessionStorage.getItem("omwPhotoStart") !== "saved" || step.startsWith("first_diary_")) return false;
    const key = "omwPhotoStart:" + step;
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
    return true;
  } catch { return false; }
}

/* ===== 스토어 구매 (안드로이드 셸 전용) =====
   네이티브 다리(OmwBillingBridge)가 구글 결제창을 열고, 결과를 window.__omwBilling으로
   되돌린다. 웹에서는 그 다리가 없으므로 이 블록 전체가 잠자고 결제 버튼은 원래대로
   가격 페이지 링크로 동작한다 — 분기는 다리의 존재 하나뿐이다.

   purchaseToken을 받은 뒤 우리가 하는 일은 서버에 넘기는 것뿐이다. 권한 판정도, 구매
   승인도 서버가 한다. 클라이언트가 "샀으니 열어 준다"고 판단하면 그 판단은 위조할 수
   있다 — 화면은 서버가 다시 계산한 결과(loadAiUsage)만 읽는다. */

/* 콘솔에서 만든 값과 반드시 같아야 한다. 상품 ID는 만든 뒤 바꿀 수 없다. */
const STORE_PRODUCT_ID = "pro_monthly";
const STORE_BASE_PLAN_ID = "monthly";

const nativeBilling = globalThis.OmwBilling || null;
let billingWaiter = null;
let storeRestoreAttempted = false;

/* 다리는 결과를 반환값이 아니라 이 전역 호출로 되돌린다 — 구글 결제 결과는
   PurchasesUpdatedListener로 비동기로 오기 때문에 @JavascriptInterface 메서드가 값을
   들고 돌아올 방법이 없다. */
globalThis.__omwBilling = (payload) => {
  const waiter = billingWaiter;
  billingWaiter = null;
  const result = payload && typeof payload === "object" ? payload : { event: "error", code: "BAD_PAYLOAD" };
  if (waiter) {
    clearTimeout(waiter.timer);
    waiter.resolve(result);
    return;
  }
  /* 기다리던 쪽이 없어도 토큰은 버리지 않는다. 결제창을 띄운 뒤 앱을 벗어나 있으면
     아래 타임아웃이 먼저 끝나고, 그 뒤에 도착한 결과를 버리면 유저는 돈을 내고 권한이
     없다 — 실제로 첫 테스트 결제가 이렇게 사라졌다(구글은 결제와 알림까지 마쳤는데
     entitlements가 비어 있었다). 화면이 기다리든 말든 검증은 서버로 보낸다. */
  if (result.purchases?.length) {
    /* 앱을 열 때마다 하는 조용한 복원도 이 길로 온다. 이미 Pro인 사람에게 매번
       "Pro가 시작됐어요"라고 말하지 않도록 실제로 바뀐 경우만 알린다. */
    const planBefore = aiUsageState?.plan;
    verifyStorePurchases(result.purchases).then((verified) => {
      if (verified && planBefore !== "pro" && aiUsageState?.plan === "pro") {
        showToast("Pro가 시작됐어요. 올리와 계속 이어가요.");
      }
    });
  }
};

function callNativeBilling(invoke) {
  if (!nativeBilling) return Promise.resolve({ event: "error", code: "NO_BRIDGE" });
  /* 앞선 요청이 끝나지 않았으면 새로 걸지 않는다. 결제창이 두 번 열리면 유저가 두 번
     결제할 수 있고, 그건 우리가 환불로 갚아야 하는 종류의 실수다. */
  if (billingWaiter) return Promise.resolve({ event: "error", code: "BUSY" });
  return new Promise((resolve) => {
    /* 다리가 아무것도 되돌리지 않는 경우(프로세스가 죽거나 출처 검사에 걸림)에도
       화면이 영원히 기다리지 않게 한다. */
    /* 이 시간이 지나도 결제가 실패한 것은 아니다 — 화면이 기다리기를 그만둘 뿐이고,
       뒤늦게 오는 결과는 위 __omwBilling이 받아 서버로 보낸다. */
    const timer = setTimeout(() => {
      billingWaiter = null;
      resolve({ event: "error", code: "TIMEOUT" });
    }, 180000);
    billingWaiter = { resolve, timer };
    try {
      invoke();
    } catch (error) {
      clearTimeout(timer);
      billingWaiter = null;
      resolve({ event: "error", code: "BRIDGE_THREW", message: String(error?.message || error) });
    }
  });
}

/* 구매든 복원이든 서버 검증을 거쳐야 권한이 된다. 성공한 토큰이 하나라도 있으면 true. */
async function verifyStorePurchases(purchases) {
  let verified = false;
  for (const purchase of purchases || []) {
    const purchaseToken = String(purchase?.purchaseToken || "");
    if (!purchaseToken) continue;
    try {
      const result = await accountRequest("/api/billing/google/verify", {
        method: "POST",
        body: JSON.stringify({ purchaseToken }),
      });
      if (result.access === true && result.entitlement?.productId === STORE_PRODUCT_ID) verified = true;
    } catch (error) {
      /* 다른 계정이 이미 그 구매를 쓰고 있으면 서버가 409로 막는다. 그건 우리 버그가
         아니라 유저가 알아야 할 사실이라 그대로 보여 준다. */
      showToast(error?.message || "구매를 확인하지 못했어요.");
    }
  }
  if (verified) {
    if (authUiState.user && authUiState.user.plan !== "pro") authUiState.user.billingProvider = "google_play";
    await loadAiUsage({ force: true });
  }
  return verified;
}

async function startStorePurchase() {
  const result = await callNativeBilling(() => nativeBilling.purchase(STORE_PRODUCT_ID, STORE_BASE_PLAN_ID));
  if (result.event === "cancelled") return false;
  if (result.event !== "purchased") {
    /* 타임아웃은 실패가 아니라 "아직 모른다"다. 결제를 마쳤는데 실패했다고 말하면
       유저는 한 번 더 결제하려 든다. */
    showToast(
      result.code === "TIMEOUT" ? "결제 확인이 늦어지고 있어요. 잠시 뒤 자동으로 반영돼요."
        : result.code === "PRODUCT_NOT_FOUND" ? "지금은 구독을 시작할 수 없어요. 잠시 후 다시 시도해 주세요."
        : "결제를 시작하지 못했어요.",
    );
    return false;
  }
  const verified = await verifyStorePurchases(result.purchases);
  if (verified) showToast("Pro가 시작됐어요. 올리와 계속 이어가요.");
  return verified;
}

/* 이미 구독 중인데 권한이 없어 보이는 경우가 여럿이다 — 기기를 바꿨거나, 앱을 지웠다
   깔았거나, 결제 결과 콜백이 오다 말았거나. 구글이 진실을 쥐고 있으므로 버튼을 만들지
   말고 우리가 물어본다. 세션당 한 번, 앱을 열 때와 잠금이 뜰 때. */
function restoreStorePurchases() {
  if (!nativeBilling || storeRestoreAttempted) return;
  storeRestoreAttempted = true;
  /* 결과를 기다리지 않는다. 대기 자리는 하나뿐이라 조용한 확인이 그걸 쥐고 있으면
     그 사이 유저가 누른 구매가 BUSY로 막힌다 — 다리가 답하지 않는 경우(출처 검사에
     걸리거나 클라이언트가 안 붙었을 때) 3분 동안 결제 버튼이 죽는다.
     복원 결과는 위 __omwBilling의 대기자 없는 경로가 받아서 검증한다. */
  try {
    nativeBilling.restore();
  } catch (error) {
    /* 다리가 죽었으면 이번 세션에 할 수 있는 일이 없다. 잠금은 서버 판정대로 둔다. */
  }
}

/* ===== 원본 내보내기 (.md) =====
   경계는 하나다: 무료는 데이터, 유료는 작품.

   이것은 데이터 쪽이다. 날짜·감정 태그·일기 원문·대화 턴을 있는 그대로 텍스트로 옮기고,
   조판·표지·일러스트·머리말은 넣지 않는다. 그 자리는 다이어리 북(PRO)이다.

   왜 클라이언트에서 직렬화만 하는가:
   ① AI 0회·에너지 0·플랜 무관이어야 한다 — 만료 계정도 언제든 받을 수 있어야 하는
      법적 요건이라 재화 경로에 들어가면 안 된다.
   ② 서버 왕복이 없어야 한다. 서버가 이 파일을 만들거나 보관하면 새로운 처리·보관이 생겨
      개인정보처리방침 개정 조건이 붙는다. 브라우저 안에서 끝내면 그 조건이 없다.

   형식이 .md 하나인 이유: 텍스트는 어떤 도구로도 열리고 아무것도 잃지 않는다.
   PDF·인쇄는 전부 PRO다 — 무료 경로를 만들지 마라. */
const EXPORT_MOOD_UNSET = "기록 없음";

function collectExportDays() {
  const state = getExecutionState();
  const memoriesByDate = new Map();
  for (const memory of Array.isArray(state.dailyMemories) ? state.dailyMemories : []) {
    const key = memoryDateKey(memory);
    if (/^\d{4}-\d{2}-\d{2}$/.test(key) && (!memory.autoCreated || !memoriesByDate.has(key))) {
      memoriesByDate.set(key, memory);
    }
  }
  const chatDays = readChatLog().days || {};
  const keys = new Set([...memoriesByDate.keys()]);
  for (const [date, tasks] of Object.entries(state.diaryTasksByDate || {})) if (tasks.length) keys.add(date);
  for (const period of state.goalTaskPeriods) {
    for (const date of Object.keys(period.days)) if (date >= period.start && date <= period.end) keys.add(date);
  }
  for (const [key, turns] of Object.entries(chatDays)) {
    if (Array.isArray(turns) && turns.length) keys.add(key);
  }
  return [...keys].sort().map((dateKey) => ({
    dateKey,
    memory: memoriesByDate.get(dateKey) || null,
    tasks: diaryTasksForDate(state, dateKey),
    turns: Array.isArray(chatDays[dateKey]) ? chatDays[dateKey] : [],
  }));
}

function exportHandwriting(lines, ink, label) {
  if (!ink) return;
  const svg = new XMLSerializer().serializeToString(ink);
  lines.push(`![${label}](<data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}>)`, "");
}
function buildRecordsMarkdown(days = collectExportDays()) {
  const state = getExecutionState();
  const goal = readExecutionPlan().goal || state.diaryGoal || "";
  const lines = ["# 내 기록 원본", ""];
  lines.push(`내보낸 날: ${new Date().toISOString().slice(0, 10)}`);
  if (goal) lines.push(`목표: ${goal}`);
  lines.push("");
  if (state.goalTaskPeriods.length) {
    lines.push("## 매일 반복하는 목표 할 일", "");
    for (const period of state.goalTaskPeriods) {
      lines.push(`- ${period.start} ~ ${period.end} 매일 · ${period.time ? period.time + " " : ""}${period.text}`);
      const skipped = Object.keys(period.days).filter((date) => period.days[date]?.skip).sort();
      if (skipped.length) lines.push(`  - 제외한 날: ${skipped.join(", ")}`);
    }
    lines.push("");
  }

  if (!days.length) {
    if (!state.goalTaskPeriods.length) lines.push("아직 남긴 기록이 없어요.", "");
    return lines.join("\n");
  }

  for (const day of days) {
    lines.push(`## ${day.dateKey}`, "");
    const mood = day.memory ? getMemoryMoodDisplay(day.memory).label : "";
    lines.push(`감정: ${mood || EXPORT_MOOD_UNSET}`);
    if (day.memory) lines.push(`실행률: ${Number(day.memory.completion || 0)}%`);
    lines.push("");

    const note = String(day.memory?.note || "").trim();
    if (note) lines.push("### 일기", "", note, "");
    if (day.memory?.ink?.length) {
      const drawing = window.DiaryInk?.preview(day.memory.ink);
      if (drawing) {
        lines.push("### 손글씨", "");
        exportHandwriting(lines, drawing, "손글씨");
      }
    }
    for (const piece of normalizeDiaryLayout(day.memory)) {
      if (!piece.caption && !piece.ink) continue;
      lines.push("### " + diaryStickerLabel(piece.sticker), "");
      if (piece.caption) lines.push(piece.caption, "");
      if (piece.ink) exportHandwriting(lines, postcardInkPreview(piece), "엽서 손글씨");
    }
    if (day.tasks?.length) {
      lines.push("### 할 일", "", ...day.tasks.map((task) => `- [${task.done ? "x" : " "}] ${task.time ? `${task.time} ` : ""}${task.text}`), "");
    }

    if (day.turns.length) {
      lines.push("### 올리와 나눈 말", "");
      for (const turn of day.turns) {
        // 화자만 표시하고 말은 원문 그대로 둔다. 줄바꿈이 있으면 그대로 살린다.
        lines.push(`${turn.role === "ollie" ? "올리" : "나"}: ${String(turn.text || "").trim()}`);
      }
      lines.push("");
    }
  }
  return lines.join("\n");
}

function exportRecordsFile() {
  const markdown = buildRecordsMarkdown();
  const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `on-my-way-기록-${new Date().toISOString().slice(0, 10)}.md`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  showToast("기록을 텍스트로 내보냈어요 · 이 파일은 이 기기에 저장돼요");
}

function normalizeScheduleStartPreference(value) {
  return ["as-is", "change-days", "shorter"].includes(value) ? value : "as-is";
}

function setTrialStartDisabled(disabled) {
  if (!trialStartInlineLink) return;
  trialStartInlineLink.classList.toggle("is-disabled", disabled);
  trialStartInlineLink.setAttribute("aria-disabled", String(disabled));
}

/* 온보딩에서 "이대로 시작 / 요일 바꾸기 / 시간 줄이기" 버튼을 걷어냈다.
   요일 이동과 15분 축약은 기계적인 변환이라 실제 사정("화요일은 야근이라
   안 돼")을 담지 못했다. 일정 조정은 로그인 후 앱 안의 자연어 조정으로
   일원화한다. claim 요청의 scheduleStartPreference 필드와 서버 계약은
   그대로 두고, 온보딩에서는 항상 기본값 "as-is"가 전달된다. */

function buildActivatedExecutionPlan(draftPlan, draftInput, scheduleStartPreference = "as-is") {
  const plan = draftPlan && typeof draftPlan === "object" ? draftPlan : {};
  const firstActionItem = (plan.firstWeekSchedule || [])
    .flatMap((day) => Array.isArray(day?.items) ? day.items : [])
    .find((item) => item?.type === "ACTION");
  return {
    ...plan,
    planId: firstActionItem?.planId || draftInput?.draftId || plan.planId || `plan-${Date.now()}`,
    goal: draftInput?.goal || plan.goal || "나의 목표",
    period: Number(draftInput?.period) || Number(plan.periodDays) || 30,
    currentState: draftInput?.currentContext || draftInput?.material?.currentProgress || "",
    routineReadiness: draftInput?.routineReadiness || DEFAULT_ROUTINE_READINESS,
    routineTime: draftInput?.routineTime || "아침",
    currentRoutine: "",
    firstAction: plan.firstAction || firstActionItem?.title || "첫 행동 시작하기",
    coachMessage: plan.coachMessage || "검토한 첫 일정부터 시작해요.",
    material: draftInput?.material || {},
    availability: draftInput?.availability || {},
    planningPreferences: draftInput?.planningPreferences || [],
    scheduleStartPreference: normalizeScheduleStartPreference(scheduleStartPreference),
    aiPreview: plan,
    planSource: "ai-reviewed-draft",
    createdAt: new Date().toISOString(),
  };
}

let goalDraftActivationPending = false;
/* ===== 수동 계획의 가입 게이트 =====
   계획은 saveManualPlan에서 이미 저장됐다. 여기서는 로그인 여부만 확인하고
   main의 기존 핸드오프에 그대로 얹는다: 의도는 onmyway:pending-auth-intent에
   담고, 체험 시작은 서버 권위(startTrialAccess → /api/ai/trial/start)를 쓰며,
   게스트 데이터 승계는 switchAccountStorageScope의 allowAnonymousMerge가
   맡는다. 이 함수들은 손대지 않는다. */
const MANUAL_PLAN_AUTH_INTENT_RESUME = "manual-plan-continuation";

function createManualPlanAuthIntent(planId) {
  if (!planId) return null;
  const intent = {
    version: 1,
    source: FULL_PLAN_AUTH_INTENT_SOURCE,
    purpose: FULL_PLAN_AUTH_INTENT_PURPOSE,
    returnTarget: "auth-provider-picker",
    resumeTarget: MANUAL_PLAN_AUTH_INTENT_RESUME,
    selectedProvider: null,
    draftId: String(planId),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  try {
    sessionStorage.setItem(PENDING_AUTH_INTENT_KEY, JSON.stringify(intent));
    return intent;
  } catch {
    return null;
  }
}

/* TTL 10분은 "로그인 창에서 돌아오지 않았다"고 보고 provider 선택 화면을 다시
   띄울지 정하는 시간이다. 다 만든 계획이 로그인을 넘어 살아남을지 정하는 시간이
   아니다 — 소셜 계정을 새로 만들면 문자 인증까지 10분을 넘기기 쉬운데, 수동
   빌더는 폼 상태를 복원하지 않으므로 그 순간 유저는 빈 4단계를 마주하고 계획을
   처음부터 다시 만들어야 한다. 이어가기 판정은 ignoreTtl로 이 시계를 건너뛴다.
   의도 자체는 sessionStorage에 있어 탭이 닫히면 사라지고, 시트를 명시적으로
   닫으면 closeAuthSheet가 지운다. 그 둘이 실제 수명 경계다. */
function readManualPlanAuthIntent({ ignoreTtl = false } = {}) {
  const intent = safeJsonParse(sessionStorage.getItem(PENDING_AUTH_INTENT_KEY), null);
  const createdAt = Number(intent?.createdAt || 0);
  const valid = intent?.source === FULL_PLAN_AUTH_INTENT_SOURCE
    && intent?.purpose === FULL_PLAN_AUTH_INTENT_PURPOSE
    && intent?.resumeTarget === MANUAL_PLAN_AUTH_INTENT_RESUME
    && createdAt > 0
    && createdAt <= Date.now()
    && (ignoreTtl || Date.now() - createdAt <= FULL_PLAN_AUTH_INTENT_TTL_MS);
  return valid ? intent : null;
}

/* 어떤 제공자를 골랐는지 남겨 두면, 로그인 창에서 그냥 돌아왔을 때
   "카카오 로그인이 취소되었어요"처럼 이름을 붙여 안내할 수 있다. */
function updateManualPlanAuthProvider(provider) {
  const intent = readManualPlanAuthIntent();
  if (!intent || !AUTH_PROVIDER_IDS.has(provider)) return null;
  const updated = { ...intent, selectedProvider: provider, updatedAt: Date.now() };
  try {
    sessionStorage.setItem(PENDING_AUTH_INTENT_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return intent;
  }
}

function savedManualPlan() {
  try {
    const plan = readExecutionPlan();
    return plan?.planSource === "manual" ? plan : null;
  } catch {
    // 저장본이 깨졌거나 코덱이 아직 초기화되기 전이면 "없음"으로 다룬다.
    return null;
  }
}

/* 로그인 직후에는 계정 스토리지 스코프 전환과 서버 상태 동기화가 함께 일어나서
   게스트가 만든 계획이 잠깐 보이지 않을 수 있다. 승계 순서에 기대지 않도록
   로그인 전에 저장본을 세션에 그대로 복사해 두고, 돌아왔을 때 없으면 되돌린다.
   sessionStorage는 계정 스코프 전환의 대상이 아니라서 영향을 받지 않는다. */
const MANUAL_PLAN_HANDOFF_KEY = "onmyway:manual-plan-handoff";

function stashManualPlanForHandoff() {
  try {
    const raw = localStorage.getItem("omwExecutionPlan");
    if (raw) sessionStorage.setItem(MANUAL_PLAN_HANDOFF_KEY, raw);
  } catch {
    /* session storage unavailable — 승계는 allowAnonymousMerge에만 의존한다 */
  }
}

function restoreManualPlanFromHandoff() {
  try {
    const raw = sessionStorage.getItem(MANUAL_PLAN_HANDOFF_KEY);
    if (!raw) return null;
    localStorage.setItem("omwExecutionPlan", raw);
    return savedManualPlan();
  } catch {
    return null;
  }
}

function clearManualPlanHandoff() {
  try {
    sessionStorage.removeItem(MANUAL_PLAN_HANDOFF_KEY);
  } catch {
    /* 정리 실패는 다음 계획 저장 때 덮어써진다 */
  }
}

function pendingManualPlanHandoff() {
  try {
    return Boolean(sessionStorage.getItem(MANUAL_PLAN_HANDOFF_KEY));
  } catch {
    return false;
  }
}

async function activateManualPlan() {
  if (goalDraftActivationPending) return false;
  goalDraftActivationPending = true;
  trialStartInlineLink?.setAttribute("aria-busy", "true");
  try {
    await accountExperienceReady;
    const plan = savedManualPlan() || restoreManualPlanFromHandoff();
    if (!plan) throw new Error("저장된 계획을 찾지 못했어요. 계획을 다시 만들어 주세요.");

    if (!authUiState.user) {
      createManualPlanAuthIntent(plan.planId);
      stashManualPlanForHandoff();
      sendFunnelEvent("signup_gate_shown");
      if (authSheet) openAuthSheet({ message: "로그인하면 지금 만든 계획을 무료 다이어리에서 이어갈 수 있어요." });
      else location.assign(`app.html?auth=login&return=${encodeURIComponent("/?resumeGoal=1")}`);
      return false;
    }

    resetExecutionStateForActivatedPlan(plan);
    trackCompanionEvent("schedule_created", { source: "manual_builder" });
    clearPendingFullPlanAuthIntent();
    clearManualPlanHandoff();
    await saveAccountStateToServer();
    sendFunnelEvent("trial_start");
    location.assign("app.html?tab=memory");
    return true;
  } catch (error) {
    showToast(error.message || "계획을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
    return false;
  } finally {
    goalDraftActivationPending = false;
    trialStartInlineLink?.removeAttribute("aria-busy");
  }
}

// 로그인·회원가입을 마치고 온보딩으로 돌아오면 시작 버튼을 다시 누르게 하지 않고 그대로 이어간다.
async function resumeFullPlanActivationAfterAuth() {
  if (!authUiState.user) return;
  /* 의도를 여기서 미리 지우지 않는다. 체험 시작(/api/ai/trial/start)이 네트워크
     오류로 실패하면 activateManualPlan이 false를 돌려주는데, 앞에서 지워 두면
     그 한 번으로 이어가기 토큰이 사라진다. 온보딩은 저장된 계획으로 결과 화면을
     다시 그리지 않아서 다시 누를 버튼도 남지 않는다. 성공 경로의
     activateManualPlan이 핸드오프와 함께 소비한다. */
  if (!readManualPlanAuthIntent({ ignoreTtl: true })) return;
  if (!(savedManualPlan() || pendingManualPlanHandoff())) return;
  setTrialStartDisabled(true);
  if (aiPreviewStatus) aiPreviewStatus.textContent = "방금 만든 계획으로 다이어리를 펼칠게요.";
  showToast("로그인했어요. 내 계획을 다이어리에서 이어가세요.");
  if (!(await activateManualPlan())) setTrialStartDisabled(false);
}

// 온보딩의 유일한 시작 버튼. 계획은 이미 저장돼 있으므로 여기서는 가입 게이트만 통과시킨다.
trialStartInlineLink?.addEventListener("click", async (event) => {
  event.preventDefault();
  if (trialStartInlineLink.getAttribute("aria-disabled") === "true") return;
  await activateManualPlan();
});

function syncResultDetailsDisclosure({ reveal = false } = {}) {
  if (!resultDetailsDisclosure || !resultDetailsSummary) return;
  const isOpen = resultDetailsDisclosure.open;
  resultDetailsSummary.setAttribute("aria-expanded", String(isOpen));
  const label = resultDetailsSummary.querySelector(":scope > b");
  if (label) label.textContent = isOpen ? "접기" : "보기";
  if (reveal && isOpen) {
    window.requestAnimationFrame(() => {
      resultDetailsContent?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "nearest",
      });
    });
  }
}

resultDetailsSummary?.addEventListener("click", (event) => {
  event.preventDefault();
  resultDetailsDisclosure.open = !resultDetailsDisclosure.open;
  syncResultDetailsDisclosure({ reveal: resultDetailsDisclosure.open });
});
resultDetailsDisclosure?.addEventListener("toggle", () => syncResultDetailsDisclosure());
syncResultDetailsDisclosure();

/* ===== 폐지한 성향 프로필 =====

   생년월일·출생시각·MBTI를 받아 만세력(사주)과 MBTI 해석으로 계획 문구를 만들던 기능이다.
   2026-08-04에 기능째 지웠다. 남은 것은 **이미 저장된 값을 지우는 정리 경로**뿐이다.

   왜 지웠나: 민감정보에 가까운 값(생년월일·출생시각)을 받으면서 그 대가로 얻는 것이
   계획 문구 몇 줄이었다. 데이터 안전 양식은 항목마다 목적을 요구하고, 최소수집 원칙에서
   불리하며, 만세력은 스토어 정책상 "운세" 표기 요구를 부를 수 있었다.

   왜 정리 경로가 이만큼 필요한가 — 같은 값이 세 곳에 복사돼 있다: 라이브 localStorage,
   계정 스냅샷(captureAccountStorage), 서버 동기화 레코드. 한 곳만 지우면 다음 로그인의
   스냅샷 복원이나 서버 상태 적용이 되살린다. 로그인이 게스트 계획을 덮었던 사고
   (CONTRIBUTING ④-4)와 같은 형태다. 그래서 부팅할 때 로컬 두 곳을 훑고, 키를 동기화
   목록에서 뺐으므로 서버 레코드는 다음 동기화에 덮인다.

   출생지 하나를 지울 때 만든 정리 경로(RETIRED_PROFILE_FIELDS)를 키 전체를 지우는
   쪽으로 바꿨다 — 필드를 걷어내는 것이 아니라 키를 없앤다. */
const RETIRED_PERSONALITY_KEY = "omwPersonalityProfile";

function purgeRetiredPersonalityProfile() {
  try {
    localStorage.removeItem(RETIRED_PERSONALITY_KEY);
    /* 계정 스냅샷은 키 모양이 셋이다(onmyway:user:…:state / onmyway:anonymous:…:state /
       레거시 접두사). 접두사를 나열하는 대신 "그 키를 담고 있는 객체"라는 내용으로 찾는다 —
       나중에 스냅샷 키 모양이 하나 더 생겨도 이 정리는 따라간다. */
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key) continue;
      const raw = localStorage.getItem(key);
      if (typeof raw !== "string" || !raw.includes(RETIRED_PERSONALITY_KEY)) continue;
      let snapshot;
      try {
        snapshot = JSON.parse(raw);
      } catch {
        continue;
      }
      if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) continue;
      if (!(RETIRED_PERSONALITY_KEY in snapshot)) continue;
      delete snapshot[RETIRED_PERSONALITY_KEY];
      localStorage.setItem(key, JSON.stringify(snapshot));
    }
  } catch (error) {
    console.warn("Unable to purge retired personality profile", error);
  }
}

purgeRetiredPersonalityProfile();

// ===== 회원 · 인증 =====
const authUiState = { user: null, loaded: false, error: null };
let authBootstrapPromise = null;
const menuToggle = document.querySelector("#menuToggle");
const appMenuDrawer = document.querySelector("#appMenuDrawer");
const appMenuBackdrop = document.querySelector("#appMenuBackdrop");
const drawerGuest = document.querySelector("#drawerGuest");
const drawerMember = document.querySelector("#drawerMember");
const drawerAvatar = document.querySelector("#drawerAvatar");
const drawerName = document.querySelector("#drawerName");
const drawerPlanBadge = document.querySelector("#drawerPlanBadge");
const drawerLoginButton = document.querySelector("#drawerLoginButton");
const drawerMyPage = document.querySelector("#drawerMyPage");
const drawerUpgrade = document.querySelector("#drawerUpgrade");
const drawerAdminLink = document.querySelector("#drawerAdminLink");
const drawerLogout = document.querySelector("#drawerLogout");
const authSheet = document.querySelector("#authSheet");
const authSheetTitle = document.querySelector("#authSheetTitle");
const authSheetCopy = document.querySelector("#authSheetCopy");
const authProviderList = document.querySelector("#authProviderList");
const authProviderStatus = document.querySelector("#authProviderStatus");
const adminPasswordForm = document.querySelector("#adminPasswordForm");
const adminAccessPassword = document.querySelector("#adminAccessPassword");
const adminPasswordError = document.querySelector("#adminPasswordError");
const adminPasswordChangeForm = document.querySelector("#adminPasswordChangeForm");
const currentAdminPassword = document.querySelector("#currentAdminPassword");
const newAdminPassword = document.querySelector("#newAdminPassword");
const confirmAdminPassword = document.querySelector("#confirmAdminPassword");
const adminPasswordChangeMessage = document.querySelector("#adminPasswordChangeMessage");
const accountSheetOverlay = document.querySelector("#accountSheetOverlay");
const closeAuthSheetButton = document.querySelector("#closeAuthSheet");
const authProviderButtons = document.querySelectorAll("[data-auth-provider]");
const myPageSheet = document.querySelector("#myPageSheet");
const closeMyPageSheetButton = document.querySelector("#closeMyPageSheet");
const myPageAvatar = document.querySelector("#myPageAvatar");
const myPageName = document.querySelector("#myPageName");
const myPageEmail = document.querySelector("#myPageEmail");
const myPageProvider = document.querySelector("#myPageProvider");
const myPagePlanTitle = document.querySelector("#myPagePlanTitle");
const myPagePlanMeta = document.querySelector("#myPagePlanMeta");
const myPageSubscribeButton = document.querySelector("#myPageSubscribe");
const myPageCancelProButton = document.querySelector("#myPageCancelPro");
const myPagePaymentNote = document.querySelector("#myPagePaymentNote");
const myPageLogoutButton = document.querySelector("#myPageLogout");
const myPageUsageCard = document.querySelector("#myPageUsageCard");
const myPageUsageStatus = document.querySelector("#myPageUsageStatus");
const myPageDailyUsage = document.querySelector("#myPageDailyUsage");
const myPageDailyReset = document.querySelector("#myPageDailyReset");
const myPageDailyProgress = document.querySelector("#myPageDailyProgress");
const myPageMonthlyUsage = document.querySelector("#myPageMonthlyUsage");
const myPageMonthlyReset = document.querySelector("#myPageMonthlyReset");
const myPageMonthlyProgress = document.querySelector("#myPageMonthlyProgress");
const navLoginLink = document.querySelector("#navLoginLink");
const planChoiceSheet = document.querySelector("#planChoiceSheet");
const planChoiceOverlay = document.querySelector("#planChoiceOverlay");
const planChoiceKicker = document.querySelector("#planChoiceKicker");
const planChoiceTitle = document.querySelector("#planChoiceTitle");
const planChoiceMessage = document.querySelector("#planChoiceMessage");
const closePlanChoiceButton = document.querySelector("#closePlanChoice");
const planChoiceButtons = document.querySelectorAll("[data-plan-choice]");

const AUTH_PROVIDER_LABELS = { kakao: "카카오 계정", naver: "네이버 계정", google: "Google 계정", apple: "Apple 계정", password: "운영자 계정" };
const AUTH_PROVIDER_SHORT_LABELS = { kakao: "카카오", naver: "네이버", google: "Google", apple: "Apple" };
const AUTH_PROVIDER_IDS = new Set(["kakao", "naver", "google", "apple"]);
const authProviderAvailability = new Map();
const authProviderVisibility = new Map();
let authProviderRequest = null;
let activeAuthProvider = null;

async function accountRequest(url, options = {}) {
  const response = await fetch(apiUrl(url), {
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    credentials: "include",
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fallback = response.status === 401
      ? "로그인 시간이 만료되었어요. 다시 로그인해 주세요."
      : response.status === 403
        ? "이 요청을 수행할 권한이 없어요. 계정을 확인해 주세요."
        : response.status === 429
          ? "요청이 잠시 많아요. 잠시 후 다시 시도해 주세요."
          : "요청을 처리하지 못했어요.";
    const error = new Error(data.error || fallback);
    error.status = response.status;
    error.code = data.code || "";
    error.details = data.details || null;
    error.usage = data.usage || null;
    applyUsageFromApiResult(data);
    throw error;
  }
  return data;
}

function syncServerPlanToLocal() {
  const user = authUiState.user;
  if (!user) return;

  try {
    localStorage.removeItem(LEGACY_OLLIE_ENERGY_KEY);
  } catch (error) {
    console.warn("Unable to remove legacy client credit state", error);
  }

  try { localStorage.removeItem(TRIAL_ACCESS_KEY); } catch { /* 저장소 제한 */ }
}

function accountInitial(user) {
  return String(user?.name || "🙂").trim().slice(0, 1) || "🙂";
}

function formatAccountDate(value) {
  if (!value) return "-";
  return new Date(Number(value)).toLocaleDateString("ko-KR", { year: "numeric", month: "short", day: "numeric" });
}

function getProCtaState(plan) {
  if (plan === "pro") return { label: "현재 이용 중", disabled: true };
  return paymentsEnabled ? { label: "Pro 시작하기", disabled: false } : { label: "웹 결제 준비 중", disabled: true };
}

function renderMyPageSheet() {
  const user = authUiState.user;
  if (!myPageSheet || !user) return;

  if (myPageAvatar) myPageAvatar.textContent = accountInitial(user);
  if (myPageName) myPageName.textContent = user.name;
  if (myPageEmail) myPageEmail.textContent = user.email || "이메일 미등록";
  if (myPageProvider) myPageProvider.textContent = AUTH_PROVIDER_LABELS[user.provider] || "소셜 계정";

  const plan = aiUsageState?.plan || user.plan || "expired";
  const isPro = plan === "pro";
  const isComplimentary = isPro && user.subscriptionStatus === "complimentary";
  const isPlay = isPro && user.billingProvider === "google_play";
  if (myPagePlanTitle) myPagePlanTitle.textContent = isPro ? "Pro" : "무료";
  if (myPagePlanMeta) {
    if (isPlay) {
      myPagePlanMeta.textContent = "Google Play에서 구독한 Pro를 이용 중이에요.";
    } else if (isPro) {
      const price = pricingPolicy?.PLAN_CONFIG?.pro?.priceKRW;
      myPagePlanMeta.textContent = isComplimentary
        ? `${formatAccountDate(user.proSince)}부터 무료·관리자 제공으로 이용 중 · 결제 없음`
        : `${formatAccountDate(user.proSince)}부터 이용 중${price ? ` · 월 ${formatWon(price)}` : ""}`;
    } else {
      myPagePlanMeta.textContent = "다이어리 쓰기·꾸미기와 할 일 체크를 기간 제한 없이 이용할 수 있어요.";
    }
  }
  if (myPageSubscribeButton) {
    const cta = getProCtaState(plan);
    myPageSubscribeButton.hidden = false;
    myPageSubscribeButton.disabled = cta.disabled;
    myPageSubscribeButton.childNodes[0].textContent = `${cta.label} `;
    const meta = myPageSubscribeButton.querySelector("em");
    if (meta) {
      if (isPro) meta.textContent = "중복 결제 없음";
      else meta.textContent = pricingPolicy ? `월 ${formatWon(pricingPolicy.PLAN_CONFIG.pro.priceKRW)}` : "월 요금 확인 중";
    }
  }
  if (myPageCancelProButton) {
    myPageCancelProButton.hidden = !isPro || isComplimentary;
    myPageCancelProButton.textContent = isPlay ? "Google Play에서 구독 관리" : "구독 해지";
  }
  if (myPagePaymentNote) myPagePaymentNote.hidden = isPro || paymentsEnabled;
  renderMyPageUsage();
}

function renderAccountUi() {
  const user = authUiState.user;
  renderGoalWeekAccess();

  if (drawerGuest) drawerGuest.hidden = Boolean(user);
  if (drawerMember) drawerMember.hidden = !user;
  if (user) {
    if (drawerAvatar) drawerAvatar.textContent = accountInitial(user);
    if (drawerName) drawerName.textContent = user.name;
    if (drawerPlanBadge) {
      const plan = aiUsageState?.plan || user.plan || "expired";
      drawerPlanBadge.textContent = plan === "pro" ? "Pro" : "무료";
      drawerPlanBadge.classList.toggle("pro", plan === "pro");
    }
  }
  if (drawerMyPage) drawerMyPage.hidden = !user;
  if (drawerLogout) drawerLogout.hidden = !user;
  if (drawerUpgrade) {
    const plan = aiUsageState?.plan || user?.plan;
    const cta = getProCtaState(plan);
    drawerUpgrade.hidden = !user;
    drawerUpgrade.disabled = Boolean(user && cta.disabled);
    drawerUpgrade.textContent = `⭐ ${cta.label}`;
  }
  if (drawerAdminLink) drawerAdminLink.hidden = user?.role !== "admin";

  if (navLoginLink) {
    if (user) {
      navLoginLink.textContent = `${user.name}님`;
      navLoginLink.href = "app.html?auth=my";
    } else {
      navLoginLink.textContent = "로그인/회원가입";
      navLoginLink.href = "app.html?auth=login";
    }
  }
  if (heroPrimaryCta) {
    heroPrimaryCta.textContent = user ? "내 다이어리 열기" : "내 다이어리 펼치기";
    heroPrimaryCta.href = "app.html?tab=memory";
  }

  renderMyPageSheet();
}

function setDrawerOpen(open) {
  if (!appMenuDrawer || !menuToggle) return;
  appMenuDrawer.hidden = !open;
  if (appMenuBackdrop) appMenuBackdrop.hidden = !open;
  menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  menuToggle.classList.toggle("open", open);
}

function setAuthProviderMessage(message = "") {
  if (authProviderStatus) authProviderStatus.textContent = message;
}

function setAuthProviderBusy(provider = null) {
  activeAuthProvider = provider;
  authProviderButtons.forEach((button) => {
    button.disabled = Boolean(provider);
    button.classList.toggle("is-loading", button.dataset.authProvider === provider);
    button.setAttribute("aria-busy", button.dataset.authProvider === provider ? "true" : "false");
  });
}

async function loadAuthProviders() {
  if (authProviderRequest) return authProviderRequest;
  authProviderRequest = accountRequest("/api/auth/providers")
    .then((data) => {
      (data.providers || []).forEach((provider) => {
        const visible = provider.visible !== false;
        authProviderVisibility.set(provider.id, visible);
        authProviderAvailability.set(provider.id, visible && Boolean(provider.configured));
        const button = document.querySelector(`[data-auth-provider="${provider.id}"]`);
        if (button) button.hidden = !visible;
      });
      return data;
    })
    .catch((error) => {
      authProviderRequest = null;
      throw error;
    });
  return authProviderRequest;
}

async function startOAuth(provider) {
  if (!AUTH_PROVIDER_IDS.has(provider) || activeAuthProvider) return;
  if (reviewDiaryBeforeLogin()) return;
  setAuthProviderMessage("");
  setAuthProviderBusy(provider);
  try {
    await loadAuthProviders();
    if (!authProviderVisibility.get(provider)) {
      throw new Error("Apple 로그인은 iOS 출시 준비 단계에서 제공할 예정입니다.");
    }
    if (!authProviderAvailability.get(provider)) {
      throw new Error(`${AUTH_PROVIDER_LABELS[provider] || "소셜 로그인"} 설정이 아직 완료되지 않았습니다. 다른 로그인 방법을 선택해 주세요.`);
    }
    updateManualPlanAuthProvider(provider);
    const redirect = encodeURIComponent(authRedirectTarget());
    location.assign(apiUrl(`/api/auth/${provider}/start?redirect=${redirect}`));
  } catch (error) {
    setAuthProviderBusy(null);
    setAuthProviderMessage(error.message || "로그인을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }
}

function openAuthSheet({ message = "", focusStatus = false } = {}) {
  setDrawerOpen(false);
  setAuthProviderBusy(null);
  setAuthProviderMessage(message);
  setSheetOpen(authSheet, accountSheetOverlay, true);
  loadAuthProviders().catch(() => setAuthProviderMessage("로그인 설정을 확인하지 못했습니다. 잠시 후 다시 시도해 주세요."));
  if (focusStatus && authProviderStatus) {
    window.setTimeout(() => authProviderStatus.focus({ preventScroll: true }), 0);
  }
}

function closeAuthSheet() {
  // 명시적으로 닫는 것은 "이어가지 않겠다"는 뜻이므로 만료 여부와 무관하게 거둬들인다.
  if (readManualPlanAuthIntent({ ignoreTtl: true })) {
    clearPendingFullPlanAuthIntent();
    // 온보딩 페이지에서는 이미 초안 화면 위에 떠 있으므로 새로고침 없이 닫기만 한다.
    if (document.body.classList.contains("home-page")) {
      setSheetOpen(authSheet, accountSheetOverlay, false);
      return;
    }
    location.replace("/?resumeGoal=1");
    return;
  }
  const params = new URLSearchParams(location.search);
  if (params.get("return") === "/") {
    location.assign("/");
    return;
  }
  setSheetOpen(authSheet, accountSheetOverlay, false);
}

function restorePendingFullPlanAuthChooser({ authParam = "", provider = "", fromPageShow = false } = {}) {
  const intent = readManualPlanAuthIntent();
  if (!intent) return false;
  /* 이미 로그인한 상태면 provider 선택 화면을 띄울 이유가 없다. 의도를 여기서
     지우지는 않는다 — 그건 "로그인하고 돌아왔다"는 신호라서 계획 이어가기가
     받아야 한다. 소비는 체험 시작까지 성공한 activateManualPlan에서만 일어난다. */
  if (authUiState.user) return false;
  if (authParam === "deletion_pending") {
    clearPendingFullPlanAuthIntent();
    return false;
  }

  const selectedProvider = AUTH_PROVIDER_IDS.has(provider) ? provider : intent.selectedProvider;
  const returnedWithoutSession = Boolean(selectedProvider) && (fromPageShow || !authParam);
  const cancelled = authParam === "cancelled" || returnedWithoutSession;
  const failed = ["provider_error", "callback_error", "invalid_state", "error"].includes(authParam);
  const providerName = AUTH_PROVIDER_SHORT_LABELS[selectedProvider] || "소셜";
  const message = cancelled
    ? `${providerName} 로그인이 취소되었어요. 다른 방법으로 다시 로그인할 수 있어요.`
    : failed
      ? `${providerName} 로그인을 완료하지 못했어요. 다른 방법으로 다시 로그인할 수 있어요.`
      : "";
  openAuthSheet({ message, focusStatus: Boolean(message) });
  return true;
}

function openMyPageSheet() {
  setDrawerOpen(false);
  renderMyPageSheet();
  setSheetOpen(myPageSheet, accountSheetOverlay, true);
  sendFunnelEvent("usage_details_opened");
}

function authRedirectPath() {
  const params = new URLSearchParams(location.search);
  if (params.get("redirect") === "admin") return "/admin.html";
  if (params.get("return") === "/delete-account") return "/delete-account";
  if (params.get("return") === "/?resumeGoal=1") return "/?resumeGoal=1";
  if (pricingProCard && location.hash === "#pricing") return "/?resumePricing=1";
  // 온보딩에서 바로 연 로그인도 돌아온 뒤 계획 저장을 이어가야 한다.
  if (readManualPlanAuthIntent()) return "/?resumeGoal=1";
  if (document.body.classList.contains("home-page")) return "/app.html";
  return location.pathname || "/app.html";
}

function authRedirectTarget() {
  const path = authRedirectPath();
  /* 번들 셸에서 시작한 로그인은 번들로 돌아와야 한다. 경로만 넘기면 서버가 자기
     origin으로 돌려보내고, 앱이 실서버 페이지에 주저앉는다(실기기 3회차 관측).

     여기서 절대 URL을 넘기는 것으로 충분한 이유는 3회차 C-7이다 — 세션 쿠키가 이미
     네이티브 잼에 있고 cross-site 요청에도 실린다. 돌아올 곳만 알려 주면 된다.

     조건이 두 개인 이유: 웹은 `API_ORIGIN`이 빈 문자열이라 첫 조건에서 걸러지고,
     구성 A(`server.url`)는 페이지 origin이 곧 서버라 두 번째에서 걸러진다.
     **번들 셸에서만 참이 된다.** */
  if (API_ORIGIN && location.origin !== API_ORIGIN) return `${location.origin}${path}`;
  return path;
}

let tossPaymentsSdkPromise = null;
let billingConfirmationPromise = null;
let billingStartPromise = null;

function confirmPaidSubscription(environment) {
  const price = proPriceKRW();
  // 청구할 금액을 확인하지 못한 채로 결제 동의를 받지 않는다.
  if (price === null) {
    showToast(pricingPolicyError || "결제 금액을 확인하지 못했어요. 새로고침 후 다시 시도해 주세요.");
    return Promise.resolve(false);
  }
  if (!billingConfirmDialog || typeof billingConfirmDialog.showModal !== "function") {
    return Promise.resolve(window.confirm(`오늘 ${formatWonText(price)}을 결제하고 매월 자동 갱신합니다. 마이페이지에서 언제든 해지할 수 있어요. Pro를 시작할까요?`));
  }
  if (billingConfirmationPromise) return billingConfirmationPromise;
  const testNotice = billingConfirmDialog.querySelector("#billingTestNotice");
  if (testNotice) testNotice.hidden = environment !== "test";

  let resolveConfirmation;
  const confirmation = new Promise((resolve) => {
    resolveConfirmation = resolve;
  });
  const handleClose = () => {
    const confirmed = billingConfirmDialog.returnValue === "confirm";
    billingConfirmationPromise = null;
    resolveConfirmation(confirmed);
  };
  billingConfirmationPromise = confirmation;
  billingConfirmDialog.returnValue = "";
  billingConfirmDialog.addEventListener("close", handleClose, { once: true });
  try {
    billingConfirmDialog.showModal();
  } catch (error) {
    billingConfirmDialog.removeEventListener("close", handleClose);
    billingConfirmationPromise = null;
    throw error;
  }
  return confirmation;
}

function setBillingStartPending(pending) {
  [pricingProCta, pricingBottomProCta, drawerUpgrade, myPageSubscribeButton].forEach((button) => {
    if (!button) return;
    button.toggleAttribute("aria-busy", pending);
    if (pending) button.disabled = true;
  });
}

function loadTossPaymentsSdk() {
  if (typeof window.TossPayments === "function") return Promise.resolve();
  if (tossPaymentsSdkPromise) return tossPaymentsSdkPromise;
  tossPaymentsSdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.tosspayments.com/v2/standard";
    script.async = true;
    script.onload = () => typeof window.TossPayments === "function" ? resolve() : reject(new Error("결제 모듈을 확인하지 못했습니다."));
    script.onerror = () => reject(new Error("결제 모듈을 불러오지 못했습니다."));
    document.head.append(script);
  }).catch((error) => {
    tossPaymentsSdkPromise = null;
    throw error;
  });
  return tossPaymentsSdkPromise;
}

async function performStartSubscription() {
  if (!authUiState.user) {
    openAuthSheet();
    return;
  }
  /* 셸에서는 여기서 갈라진다. 아래 토스 흐름은 앱 안에서 카드 결제를 여는 것이고,
     디지털 상품에 대해서는 구글 정책 위반이다. 결제를 시작하는 입구가 여기 하나뿐이라
     (드로어·마이페이지·가격 페이지 CTA가 모두 startSubscription을 거친다) 갈림길도
     하나면 된다 — 버튼마다 배선하면 새로 생긴 버튼이 조용히 토스로 샌다. */
  if (nativeBilling) {
    await startStorePurchase();
    return;
  }
  if (API_ORIGIN) {
    showToast("Google Play 연결을 확인한 뒤 다시 시도해 주세요.");
    return;
  }
  try {
    const config = await accountRequest("/api/billing/config");
    if (config.enabled && config.configured && config.clientKey) {
      const status = await accountRequest("/api/billing/status");
      if (status.user) authUiState.user = status.user;
      if (status.pending) throw new Error("이전 결제 결과를 확인하고 있어요. 새로고침 후 다시 확인해 주세요.");
      if (status.user?.plan === "pro") {
        showToast("이미 Pro를 이용 중이에요.");
        return;
      }
      if (!await confirmPaidSubscription(config.environment)) return;
      await loadTossPaymentsSdk();
      if (typeof window.TossPayments !== "function") throw new Error("결제 모듈을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      const tossPayments = window.TossPayments(config.clientKey);
      const payment = tossPayments.payment({ customerKey: config.customerKey });
      await payment.requestBillingAuth({
        method: "CARD",
        successUrl: `${location.origin}/app.html?billing=success`,
        failUrl: `${location.origin}/app.html?billing=fail`,
        customerEmail: authUiState.user.email || undefined,
        customerName: authUiState.user.name || undefined,
      });
      return;
    }
    if (!config.demo) throw new Error("웹 결제를 준비 중이에요. 아직 결제는 발생하지 않습니다.");
    const confirmed = window.confirm("로컬 개발용 데모 결제로 PRO를 시작할까요? 실제 결제는 발생하지 않습니다.");
    if (!confirmed) return;
    const data = await accountRequest("/api/billing/subscribe", { method: "POST", body: "{}" });
    authUiState.user = data.user;
    syncServerPlanToLocal();
    showToast("개발용 PRO 구독이 시작되었어요.");
    window.setTimeout(() => location.reload(), 700);
  } catch (error) {
    showToast(error.message);
  }
}

/* 결제 시작이 끝났다는 선언은 여기 하나뿐이다. 두 render가 CTA의 enabled 상태를 다시
   계산하므로 setBillingStartPending(false)는 aria-busy만 거두면 된다(잠금을 직접 풀면
   결제 비활성처럼 계속 잠겨 있어야 할 CTA까지 열어버린다). */
function settleBillingStart() {
  billingStartPromise = null;
  renderAccountUi();
  renderPricingExperience();
  setBillingStartPending(false);
}

function startSubscription() {
  if (billingStartPromise) return billingStartPromise;
  setBillingStartPending(true);
  billingStartPromise = performStartSubscription().finally(settleBillingStart);
  return billingStartPromise;
}

function configureAdminLoginMode(enabled) {
  if (adminPasswordForm) adminPasswordForm.hidden = !enabled;
  if (authProviderList) authProviderList.hidden = enabled;
  if (enabled) {
    if (authSheetTitle) authSheetTitle.textContent = "관리자 페이지에 로그인하세요";
    if (authSheetCopy) authSheetCopy.textContent = "관리자 인증 후 회원과 구독 현황을 안전하게 확인할 수 있어요.";
  }
}

async function cancelProSubscription() {
  if (authUiState.user?.billingProvider === "google_play") {
    location.assign(`https://play.google.com/store/account/subscriptions?sku=${STORE_PRODUCT_ID}&package=com.olivenrich.onmyway`);
    return;
  }
  const confirmed = window.confirm("PRO 구독을 해지할까요? 이미 결제한 이용 기간이 끝날 때까지 PRO를 이용할 수 있어요.");
  if (!confirmed) return;
  try {
    const data = await accountRequest("/api/billing/cancel", { method: "POST", body: "{}" });
    authUiState.user = data.user;
    syncServerPlanToLocal();
    showToast(data.user.plan === "pro" ? "해지 예약이 완료됐어요. 현재 이용 기간까지 PRO가 유지됩니다." : "구독이 해지되었어요.");
    window.setTimeout(() => location.reload(), 900);
  } catch (error) {
    showToast(error.message);
  }
}

async function logoutAccount() {
  await saveAccountStateToServer();
  window.clearInterval(accountSyncTimer);
  clearPendingFullPlanAuthIntent();
  const wasPro = authUiState.user?.plan === "pro";
  try {
    await accountRequest("/api/auth/logout", { method: "POST", body: "{}" });
  } catch {}
  authUiState.user = null;
  if (wasPro) {
    try {
      localStorage.removeItem(TRIAL_ACCESS_KEY);
    } catch {}
  }
  switchAccountStorageScope();
  location.href = "/";
}

function handleAuthQueryParams() {
  const params = new URLSearchParams(location.search);
  const authParam = params.get("auth");
  const provider = params.get("provider") || "";
  const deletionPending = authParam === "deletion_pending";
  const redirectToAdmin = params.get("redirect") === "admin";
  const adminDenied = params.get("admin") === "denied";

  const authMessages = {
    success: "로그인되었어요 · 올리가 기억할게요!",
    cancelled: "로그인이 취소되었어요. 다른 로그인 방법을 선택할 수 있어요.",
    invalid_state: "로그인 확인 시간이 만료되었어요. 다시 시도해 주세요.",
    provider_error: "로그인 제공자에서 요청을 완료하지 못했어요. 다시 시도해 주세요.",
    callback_error: "로그인 정보를 확인하지 못했어요. 다시 시도하거나 다른 방법을 선택해 주세요.",
    deletion_pending: "탈퇴 처리 중인 계정이에요. 삭제가 완료될 때까지 다시 로그인할 수 없습니다.",
    error: "로그인에 실패했어요. 다시 시도해 주세요.",
  };
  if (authParam && authMessages[authParam]) showToast(authMessages[authParam]);
  if (deletionPending && !authUiState.user) {
    setDrawerOpen(false);
    setSheetOpen(authSheet, accountSheetOverlay, true);
    if (authSheetTitle) authSheetTitle.textContent = "계정 탈퇴 처리 중";
    if (authSheetCopy) authSheetCopy.textContent = "삭제가 완료될 때까지 해당 계정으로 다시 로그인할 수 없습니다.";
    setAuthProviderMessage(authMessages.deletion_pending);
  }
  if (adminDenied) showToast("관리자 권한이 있는 계정만 접근할 수 있어요.");
  if (redirectToAdmin && authUiState.user?.role === "admin") {
    location.replace("/admin.html");
    return;
  }
  configureAdminLoginMode(redirectToAdmin && !authUiState.user);
  const pendingFullPlanAuth = readManualPlanAuthIntent();
  const restoredFullPlanChooser = pendingFullPlanAuth
    ? restorePendingFullPlanAuthChooser({ authParam: authParam || "", provider })
    : false;
  if ((authParam === "login" || redirectToAdmin) && !authUiState.user && !restoredFullPlanChooser) openAuthSheet();
  if (authParam === "my" || (authParam === "login" && authUiState.user)) {
    if (authUiState.user) openMyPageSheet();
  }
  if (!authParam && params.get("return") === "/?resumeGoal=1" && !authUiState.user && !pendingFullPlanAuth) {
    location.replace("/?resumeGoal=1");
    return;
  }

  if (authParam) params.delete("auth");
  params.delete("resumeGoal");
  params.delete("provider");
  if (adminDenied) params.delete("admin");
  const query = params.toString();
  window.history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
}

async function handleBillingQueryParams() {
  const params = new URLSearchParams(location.search);
  const billing = params.get("billing");
  if (!billing) return;
  // 인증 정보는 승인 요청 동안에도 주소나 이후 페이지의 referrer에 남기지 않는다.
  const cleanParams = new URLSearchParams(params);
  ["billing", "authKey", "customerKey", "code", "message"].forEach((key) => cleanParams.delete(key));
  const cleanQuery = cleanParams.toString();
  window.history.replaceState(null, "", `${location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}${location.hash}`);
  try {
    if (billing === "success") {
      const data = await accountRequest("/api/billing/activate", {
        method: "POST",
        body: JSON.stringify({ authKey: params.get("authKey"), customerKey: params.get("customerKey") }),
      });
      authUiState.user = data.user;
      aiUsageState = null;
      await loadAiUsage({ force: true }).catch(() => null);
      syncServerPlanToLocal();
      renderAccountUi();
      showToast(data.alreadyActive ? "이미 Pro를 이용 중이에요." : "Pro 월정액이 시작되었어요!");
    } else {
      showToast(params.get("message") || "결제가 취소되었어요. 다시 시도할 수 있어요.");
    }
  } catch (error) {
    showToast(error.message);
  }
}

async function initAccountExperience() {
  if (authBootstrapPromise) return authBootstrapPromise;
  authBootstrapPromise = (async () => {
  const initialParams = new URLSearchParams(location.search);
  const accountOnlyRoute =
    initialParams.get("redirect") === "admin" ||
    initialParams.get("admin") === "denied" ||
    ["login", "my", "deletion_pending"].includes(initialParams.get("auth"));
  try {
    const data = await (async () => {
      let lastError = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        if (!isActivePage()) return null;
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 10_000);
        try {
          return await accountRequest("/api/auth/me", { signal: controller.signal });
        } catch (error) {
          lastError = error;
          if (attempt === 0 && isTransientBootstrapError(error) && isActivePage()) {
            await waitForBootstrapRetry(attempt);
            continue;
          }
          throw error;
        } finally {
          window.clearTimeout(timeoutId);
        }
      }
      throw lastError;
    })();
    if (!isActivePage()) return false;
    authUiState.user = data.user || null;
    authUiState.error = null;
  } catch (error) {
    if (!isActivePage()) return false;
    authUiState.user = null;
    authUiState.error = error;
  } finally {
    if (isActivePage()) {
      setBootstrapMarker("authReady", "true");
      setBootstrapMarker("authState", authUiState.error ? "error" : authUiState.user ? "member" : "anonymous");
    }
  }

  if (!isActivePage()) return false;
  const switched = switchAccountStorageScope(null, { allowAnonymousMerge: Boolean(authUiState.user) });
  if (switched === null) {
    // 잘못된 계정으로 이전 기록을 보여 주거나 업로드하지 않는다.
    authUiState.user = null;
    setBootstrapMarker("authState", "error");
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.textContent = "기록을 안전하게 옮기지 못해 연결을 멈췄어요. 이 사이트의 데이터는 지우지 말고 브라우저의 저장 공간과 권한을 확인해 주세요.";
    const retry = document.createElement("button");
    retry.className = "drawer-login-button";
    retry.textContent = "다시 시도";
    retry.addEventListener("click", () => location.reload());
    document.body.replaceChildren(message, retry);
    document.documentElement.classList.remove("account-storage-pending");
    return false;
  }
  if (switched) {
    location.reload();
    return false;
  }
  authUiState.loaded = true;

  await Promise.allSettled([
    loadPricingPolicy(),
    loadPaymentAvailability(),
    authUiState.user ? loadAiUsage({ force: true }) : Promise.resolve(null),
    /* 잠금이 뜰 때만 물어보면 부족하다. 체험이 남은 유저가 결제했는데 결과가 유실되면
       잠금이 뜰 일이 없어 영영 확인하지 않는다. 구글이 진실을 쥐고 있으니 열 때마다
       한 번 물어본다 — 결과 콜백은 앱이 죽거나 화면이 다시 그려지면 오지 않는다. */
    authUiState.user ? restoreStorePurchases() : Promise.resolve(null),
  ]);
  if (!isActivePage()) return false;

  if (authUiState.user) {
    try {
      await initializeAccountStateSync();
    } catch (error) {
      console.warn("Unable to initialize account sync", error);
      showToast("서버 동기화를 시작하지 못했어요. 이 기기에는 계속 안전하게 저장됩니다.");
    }
  }

  syncServerPlanToLocal();
  renderAccountUi();
  initializeAdminGate();
  await handleBillingQueryParams();
  if (authUiState.user && paymentsEnabled && !nativeBilling) {
    try {
      const billing = await accountRequest("/api/billing/status");
      if (billing.user) {
        const planChanged = authUiState.user.plan !== billing.user.plan;
        authUiState.user = billing.user;
        if (planChanged) await loadAiUsage({ force: true });
        syncServerPlanToLocal();
        renderAccountUi();
      }
      if (billing.pending) showToast("결제 결과를 확인하고 있어요. 새로고침해도 다시 청구하지 않습니다.");
    } catch {
      showToast("구독 상태를 확인하지 못했어요. 잠시 후 새로고침해 주세요.");
    }
  }
  handleAuthQueryParams();
  document.documentElement.classList.remove("account-storage-pending");
  return true;
  })();
  return authBootstrapPromise;
}

menuToggle?.addEventListener("click", () => setDrawerOpen(appMenuDrawer?.hidden !== false));
appMenuBackdrop?.addEventListener("click", () => setDrawerOpen(false));
drawerLoginButton?.addEventListener("click", () => openAuthSheet());
drawerMyPage?.addEventListener("click", openMyPageSheet);
drawerUpgrade?.addEventListener("click", handleProPricingCta);
drawerLogout?.addEventListener("click", logoutAccount);
closeAuthSheetButton?.addEventListener("click", closeAuthSheet);
navLoginLink?.addEventListener("click", (event) => {
  // 온보딩 페이지에 로그인 시트가 있으면 페이지 이동 없이 바로 연다.
  if (authUiState.user || !authSheet) return;
  event.preventDefault();
  openAuthSheet();
});
closeMyPageSheetButton?.addEventListener("click", () => setSheetOpen(myPageSheet, accountSheetOverlay, false));
planChoiceButtons.forEach((button) => {
  button.addEventListener("click", () => void applyPlanChoice(button.dataset.planChoice));
});
closePlanChoiceButton?.addEventListener("click", () => {
  // 닫기는 보류다. 표식을 남겨 두면 다음 방문에 다시 묻는다.
  setSheetOpen(planChoiceSheet, planChoiceOverlay, false);
  showToast("나중에 다시 물어볼게요. 두 계획 모두 그대로 있어요.");
});
planChoiceOverlay?.addEventListener("click", () => {
  setSheetOpen(planChoiceSheet, planChoiceOverlay, false);
});
window.addEventListener("storage", (event) => {
  if (event.key === PENDING_PLAN_CHOICE_KEY && event.newValue === null && planChoiceSheet && !planChoiceSheet.hidden) {
    setSheetOpen(planChoiceSheet, planChoiceOverlay, false);
  }
});
accountSheetOverlay?.addEventListener("click", () => {
  const openSheetElement = [authSheet, myPageSheet].find((sheet) => sheet && sheet.hidden === false);
  if (openSheetElement === authSheet) closeAuthSheet();
  else if (openSheetElement) setSheetOpen(openSheetElement, accountSheetOverlay, false);
});
myPageSubscribeButton?.addEventListener("click", handleProPricingCta);
myPageCancelProButton?.addEventListener("click", cancelProSubscription);
myPageLogoutButton?.addEventListener("click", logoutAccount);

authProviderButtons.forEach((button) => {
  button.addEventListener("click", () => startOAuth(button.dataset.authProvider));
});

const accountExperienceReady = initAccountExperience();

window.addEventListener("pageshow", (event) => {
  if (!event.persisted || !authUiState.loaded || authUiState.user || !authSheet) return;
  restorePendingFullPlanAuthChooser({ fromPageShow: true });
});

/* 외부로 넘기는 두 흐름(OAuth 시작, 결제 인증)은 모두 문서가 파괴된다고 가정하고 버튼을 잠근다.
   웹에서는 실제로 파괴되므로 잠금도 같이 사라진다(app.html은 no-store라 bfcache 대상도 아니다).
   그런데 Capacitor 셸은 그 URL을 시스템 브라우저로 넘기고 WebView 문서는 그대로 살려둔다.
   그래서 앱으로 돌아오면 잠금만 남는다. 게다가 activeAuthProvider·billingStartPromise가 함께
   남아 각 진입점 첫 줄에서 돌아나가므로 재시도까지 막힌다 — reload 전까지 풀리지 않는다.
   돌아온 신호에서 거둔다. 셸 복귀는 visibilitychange, bfcache 복원은 pageshow로 들어온다. */
function releasePendingHandoffOnReturn() {
  if (activeAuthProvider) setAuthProviderBusy(null);
  if (billingStartPromise) settleBillingStart();
}
window.addEventListener("pageshow", releasePendingHandoffOnReturn);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) releasePendingHandoffOnReturn();
});

function formatWon(value) {
  return `₩${Number(value || 0).toLocaleString("ko-KR")}`;
}

// 결제 문구는 ₩ 기호보다 "원" 단위 표기가 자연스럽게 읽힌다. 값은 formatWon과 같은 정책에서 온다.
function formatWonText(value) {
  return `${Number(value || 0).toLocaleString("ko-KR")}원`;
}

function proPriceKRW() {
  const price = pricingPolicy?.PLAN_CONFIG?.pro?.priceKRW;
  return Number.isFinite(price) ? price : null;
}

function hydratePolicyValues() {
  if (!pricingPolicy) return;
  const { PLAN_CONFIG, AI_CREDIT_COSTS } = pricingPolicy;
  document.querySelectorAll("[data-policy-plan][data-policy-field]").forEach((element) => {
    const plan = PLAN_CONFIG[element.dataset.policyPlan];
    if (!plan) return;
    const values = {
      price: formatWon(plan.priceKRW),
      "price-won": formatWonText(plan.priceKRW),
      "monthly-credits": `${plan.monthlyCredits}개`,
      "daily-limit": `${plan.dailyCreditLimit}크레딧`,
      "max-goals": plan.maxGoals === null ? "제한 없음" : `목표 ${plan.maxGoals}개`,
      "max-active-plans": plan.maxActivePlans === null ? "제한 없음" : `활성 계획 ${plan.maxActivePlans}개`,
      "daily-price": plan.priceKRW ? `${Math.round(plan.priceKRW / 30).toLocaleString("ko-KR")}원` : "0원",
    };
    if (Object.hasOwn(values, element.dataset.policyField)) element.textContent = values[element.dataset.policyField];
  });
  document.querySelectorAll("[data-policy-cost]").forEach((element) => {
    const cost = AI_CREDIT_COSTS[element.dataset.policyCost];
    if (Number.isFinite(cost)) element.textContent = `${cost}크레딧`;
  });
  document.querySelectorAll("[data-ai-credit-cost]").forEach((element) => {
    const cost = AI_CREDIT_COSTS[element.dataset.aiCreditCost];
    if (Number.isFinite(cost)) element.textContent = String(cost);
  });
  if (pricingPolicyStatus) pricingPolicyStatus.textContent = "무료와 Pro 이용 안내";
}

function formatUsageTime(value, timeZone = aiUsageState?.timeZone) {
  if (!value) return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  return date.toLocaleString("ko-KR", {
    timeZone: timeZone || "Asia/Seoul",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function setUsageProgress(element, bucket) {
  if (!element || !bucket) return;
  const limit = Math.max(0, Number(bucket.limit) || 0);
  const used = Math.max(0, Number(bucket.used) || 0);
  const percent = Math.max(0, Math.min(100, (used / Math.max(1, limit)) * 100));
  element.setAttribute("aria-valuemin", "0");
  element.setAttribute("aria-valuemax", String(limit));
  element.setAttribute("aria-valuenow", String(Math.min(used, limit)));
  element.setAttribute("aria-valuetext", limit === 0 ? "AI 크레딧 미제공" : `${limit}크레딧 중 ${used}크레딧 사용, ${Math.max(0, Number(bucket.remaining) || 0)}크레딧 남음`);
  const bar = element.querySelector("span");
  if (bar) bar.style.width = `${percent}%`;
}

/* 원장을 읽지 못하면 서버가 숫자 대신 degraded 상태를 보낸다(worker.mjs의 unavailableUsage).
   폐지한 KV 레코드를 대신 읽으면 "그럴듯하지만 틀린" 잔량이 나오기 때문이다.

   그 응답에도 plan과 paywallEnabled는 들어 있다 — 잠금 판정은 원장이 아니라 회원 레코드와
   배포 설정에서 오므로 여전히 정확하다. 그래서 상태는 그대로 넣고 잔량만 감춘다.
   여기서 일찍 return하면 aiUsageState가 비어 shouldShowPaywall이 false가 되고,
   만료 계정에 열린 화면이 나온다. */
function applyDegradedAiUsage(usage) {
  aiUsageState = usage;
  aiUsageError = "지금은 잔량을 불러올 수 없어요. 잠시 후 다시 확인해 주세요.";
  if (authUiState.user && usage.plan) authUiState.user.plan = usage.plan;
  syncServerPlanToLocal();
  renderOllieEnergy();
  renderMyPageUsage();
  renderPricingExperience();
}

function applyAiUsage(usage) {
  if (usage?.degraded) return applyDegradedAiUsage(usage);
  if (!usage?.daily || !usage?.monthly) return;
  aiUsageState = usage;
  aiUsageError = "";
  if (authUiState.user && usage.plan) authUiState.user.plan = usage.plan;
  syncServerPlanToLocal();
  renderOllieEnergy();
  renderMyPageUsage();
  renderPricingExperience();
  renderPlanFeatureAccess();
  renderAccountUi();
}

async function loadAiUsage({ force = false } = {}) {
  if (!authUiState.user) {
    aiUsageState = null;
    aiUsageError = "";
    renderOllieEnergy();
    renderMyPageUsage();
    renderPricingExperience();
    return null;
  }
  if (aiUsageState && !force) return aiUsageState;
  if (aiUsageRequest) return aiUsageRequest;
  aiUsageError = "";
  renderMyPageUsage();
  renderPricingExperience();
  aiUsageRequest = accountRequest("/api/ai/usage")
    .then((usage) => {
      applyAiUsage(usage);
      return usage;
    })
    .catch((error) => {
      aiUsageError = error.message || "AI 크레딧 사용량을 불러오지 못했어요.";
      renderOllieEnergy();
      renderMyPageUsage();
      renderPricingExperience();
      throw error;
    })
    .finally(() => {
      aiUsageRequest = null;
    });
  return aiUsageRequest;
}

function renderOllieEnergy() {
  // 대화 시트의 잔량은 시트가 열려 있는 동안 계속 맞아야 하므로 미터와 별개로 갱신한다.
  renderChatConsent();
  // 온보딩 페이지에는 에너지 미터 없이 크레딧 안내 시트만 있을 수 있다.
  if (!ollieEnergyMeter && !energyChargeBalance) return;
  const bucket = aiUsageState?.monthly;
  /* 원장을 못 읽는 동안은 숫자를 만들어 내지 않고 그 사실을 그대로 말한다.
     "확인 중"으로 두면 영영 로딩처럼 보이고, 0으로 두면 잔량이 없다고 거짓말한다. */
  if (aiUsageState?.degraded) {
    if (ollieEnergyBalance) ollieEnergyBalance.textContent = "확인 불가";
    if (energyChargeBalance) energyChargeBalance.textContent = "잔량을 불러올 수 없어요";
    if (ollieEnergyBar) ollieEnergyBar.style.width = "0%";
    ollieEnergyMeter?.setAttribute("aria-busy", "false");
    return;
  }
  if (!authUiState.loaded || (authUiState.user && !bucket)) {
    if (ollieEnergyBalance) ollieEnergyBalance.textContent = "확인 중";
    if (energyChargeBalance) energyChargeBalance.textContent = "확인 중";
    ollieEnergyMeter?.setAttribute("aria-busy", "true");
    return;
  }
  if (!authUiState.user) {
    if (ollieEnergyBalance) ollieEnergyBalance.textContent = "로그인 필요";
    if (energyChargeBalance) energyChargeBalance.textContent = "로그인 후 확인";
    if (ollieEnergyBar) ollieEnergyBar.style.width = "0%";
    ollieEnergyMeter?.setAttribute("aria-busy", "false");
    return;
  }
  const limit = Math.max(1, Number(bucket.limit) || 1);
  const remaining = Math.max(0, Number(bucket.remaining) || 0);
  const percent = Math.max(0, Math.min(100, (remaining / limit) * 100));
  if (aiUsageState?.plan && aiUsageState.plan !== "pro") {
    if (ollieEnergyBalance) ollieEnergyBalance.textContent = "Pro 전용";
    if (energyChargeBalance) energyChargeBalance.textContent = "무료 · AI 미포함";
    if (ollieEnergyBar) ollieEnergyBar.style.width = "0%";
    if (ollieEnergyWarning) ollieEnergyWarning.hidden = true;
    ollieEnergyMeter?.setAttribute("aria-busy", "false");
    ollieEnergyMeter?.setAttribute("aria-label", "AI 기능은 Pro 전용 · 플랜 안내");
    ollieEnergyMeter?.classList.remove("is-low");
    return;
  }
  const isLow = remaining === 0 || percent <= 20;
  if (ollieEnergyBalance) ollieEnergyBalance.textContent = `${remaining} / ${bucket.limit}`;
  if (energyChargeBalance) energyChargeBalance.textContent = `${remaining} / ${bucket.limit}`;
  if (ollieEnergyBar) ollieEnergyBar.style.width = `${percent}%`;
  ollieEnergyMeter?.setAttribute("aria-busy", "false");
  ollieEnergyMeter?.setAttribute("aria-label", `AI 크레딧 ${remaining}개 남음, ${bucket.limit}개 중`);
  ollieEnergyMeter?.classList.toggle("is-low", isLow);
  if (ollieEnergyWarning) ollieEnergyWarning.hidden = !isLow;
}

function renderMyPageUsage() {
  if (!myPageUsageCard) return;
  const usage = aiUsageState;
  myPageUsageCard.setAttribute("aria-busy", authUiState.user && !usage && !aiUsageError ? "true" : "false");
  if (!authUiState.user) return;
  if (!usage) {
    if (myPageUsageStatus) myPageUsageStatus.textContent = aiUsageError || "사용량을 불러오는 중이에요.";
    return;
  }
  // 원장을 못 읽는 동안. 플랜은 정확하므로 함께 보여 주고 숫자만 감춘다.
  if (usage.degraded) {
    if (myPageUsageStatus) {
      myPageUsageStatus.textContent = `${usage.planLabel || usage.plan || "이용 상태"} · 잔량을 불러올 수 없어요`;
    }
    if (myPageDailyUsage) myPageDailyUsage.textContent = "확인 불가";
    return;
  }
  if (myPageUsageStatus) myPageUsageStatus.textContent = `${usage.planLabel || usage.plan} · 오늘 ${usage.daily.remaining}크레딧 남음`;
  if (myPageDailyUsage) myPageDailyUsage.textContent = `${usage.daily.used} / ${usage.daily.limit}크레딧 사용`;
  if (myPageDailyReset) myPageDailyReset.textContent = `다음 초기화 ${formatUsageTime(usage.daily.resetsAt, usage.timeZone)}`;
  if (myPageMonthlyUsage) myPageMonthlyUsage.textContent = `${usage.monthly.used} / ${usage.monthly.limit}크레딧 사용`;
  if (myPageMonthlyReset) myPageMonthlyReset.textContent = `다음 제공 ${formatUsageTime(usage.monthly.resetsAt, usage.timeZone)}`;
  setUsageProgress(myPageDailyProgress, usage.daily);
  setUsageProgress(myPageMonthlyProgress, usage.monthly);
}

function setPolicyUsageValue(path, value) {
  document.querySelectorAll(`[data-policy-usage="${path}"]`).forEach((element) => {
    element.textContent = String(value);
  });
}

function setPricingCta(element, label, { disabled = false, href = null } = {}) {
  if (!element) return;
  element.textContent = label;
  element.classList.toggle("is-disabled", disabled);
  element.setAttribute("aria-disabled", disabled ? "true" : "false");
  if (element instanceof HTMLButtonElement) element.disabled = disabled;
  if (element instanceof HTMLAnchorElement) {
    if (disabled) element.removeAttribute("href");
    else element.href = href || element.dataset.defaultHref || "#designFlow";
  }
}

function renderPricingUsage() {
  if (!pricingUsagePanel) return;
  pricingUsagePanel.hidden = !authUiState.user;
  if (!authUiState.user) return;
  const usage = aiUsageState;
  if (!usage) {
    if (pricingUsageStatus) pricingUsageStatus.textContent = aiUsageError || "사용량을 불러오는 중이에요.";
    return;
  }
  if (pricingUsageStatus) pricingUsageStatus.textContent = `오늘 ${usage.daily.remaining}크레딧, 이번 달 ${usage.monthly.remaining}크레딧 남았어요.`;
  setPolicyUsageValue("plan", usage.planLabel || usage.plan);
  setPolicyUsageValue("daily.used", usage.daily.used);
  setPolicyUsageValue("daily.limit", usage.daily.limit);
  setPolicyUsageValue("daily.resetsAt", formatUsageTime(usage.daily.resetsAt, usage.timeZone));
  setPolicyUsageValue("monthly.used", usage.monthly.used);
  setPolicyUsageValue("monthly.limit", usage.monthly.limit);
  setPolicyUsageValue("monthly.resetsAt", formatUsageTime(usage.monthly.resetsAt, usage.timeZone));
  setUsageProgress(pricingDailyProgress, usage.daily);
  setUsageProgress(pricingMonthlyProgress, usage.monthly);
  document.querySelectorAll("[data-policy-usage-bar='daily']").forEach((bar) => { bar.style.width = `${Math.min(100, usage.daily.used / Math.max(1, usage.daily.limit) * 100)}%`; });
  document.querySelectorAll("[data-policy-usage-bar='monthly']").forEach((bar) => { bar.style.width = `${Math.min(100, usage.monthly.used / Math.max(1, usage.monthly.limit) * 100)}%`; });
}

function renderPricingExperience() {
  if (!pricingFreeCard && !pricingProCard) return;
  const user = authUiState.user;
  const usage = aiUsageState;
  const plan = usage?.plan || user?.plan || null;
  const usesFreePlan = Boolean(user) && plan !== "pro";
  pricingFreeCard?.setAttribute("aria-current", usesFreePlan ? "true" : "false");
  pricingProCard?.setAttribute("aria-current", plan === "pro" ? "true" : "false");
  pricingFreeCard?.querySelectorAll("[data-current-plan-label]").forEach((label) => {
    label.hidden = !usesFreePlan;
    label.textContent = "현재 플랜";
  });
  pricingProCard?.querySelectorAll("[data-current-plan-label]").forEach((label) => {
    label.hidden = plan !== "pro";
    label.textContent = "현재 플랜";
  });

  const cta = getProCtaState(plan);
  const label = !user && paymentsEnabled ? "로그인하고 Pro 시작하기" : cta.label;
  setPricingCta(pricingProCta, label, { disabled: cta.disabled });
  setPricingCta(pricingBottomProCta, label, { disabled: cta.disabled });
  const offerPlay = !paymentsEnabled && playBillingAvailable && plan !== "pro";
  const playLink = document.querySelector("#pricingPlayLink");
  if (playLink) {
    playLink.hidden = !offerPlay;
    pricingProCta.hidden = offerPlay;
    pricingBottomProCta.hidden = offerPlay;
  }
  setPricingCta(pricingFreeCta, "다이어리 펼치기", { href: "app.html?tab=memory" });
  setPricingCta(pricingBottomCta, "다이어리 펼치기", { href: "app.html?tab=memory" });
  if (pricingPaymentState) {
    pricingPaymentState.textContent = paymentsEnabled
      ? nativeBilling
        ? "앱에서는 Google Play로 구독해요. 같은 계정으로 웹에서도 이용할 수 있어요."
        : "웹에서 카드로 구독하고 PC·모바일에서 같은 계정으로 이용하세요."
      : "웹 결제를 준비 중이에요. 무료 다이어리는 지금 바로 쓸 수 있어요.";
  }
  if (pricingProCtaStatus) {
    pricingProCtaStatus.textContent = offerPlay
      ? "웹 결제는 준비 중이에요. Android 앱에서 Pro를 구독하면 같은 계정으로 웹에서도 이용할 수 있어요."
      : paymentsEnabled
      ? nativeBilling ? "구독과 결제는 Google Play가 처리해요." : "카드 결제는 토스페이먼츠가 안전하게 처리해요."
      : "웹 결제가 열리기 전에는 청구되지 않아요.";
  }
  renderPricingUsage();
}

/* 셸에서는 구글 플레이가 결제 수단이다. /api/health의 payments는 웹 카드 결제(토스)
   연동 여부라 셸에서는 항상 false이고, 그 값 하나로 CTA의 disabled를 정하면 다리가
   있어도 모든 Pro 버튼이 죽는다 — 기기에서 "안 눌린다"로 나타난 게 이것이다.
   서버가 못 떠도 다리가 있으면 결제는 된다(구매 판정은 어차피 서버 검증이 한다). */
async function loadPaymentAvailability() {
  try {
    const health = await accountRequest("/api/health");
    paymentsEnabled = Boolean(nativeBilling) || (!API_ORIGIN && Boolean(health.services?.payments));
    playBillingAvailable = !API_ORIGIN && health.services?.storeBilling === true;
    const reviewLink = document.querySelector("#pgReviewLink");
    if (reviewLink) reviewLink.hidden = Boolean(API_ORIGIN) || paymentsEnabled || health.services?.payments !== false;
  } catch {
    paymentsEnabled = Boolean(nativeBilling);
    playBillingAvailable = false;
  }
  for (const link of document.querySelectorAll("[data-pro-purchase]")) {
    link.textContent = paymentsEnabled ? "Pro 시작하기" : "Pro 혜택 보기";
  }
  renderPricingExperience();
  renderAccountUi();
  return paymentsEnabled;
}

function newAiRequestId(action) {
  if (typeof crypto.randomUUID === "function") return `${action}:${crypto.randomUUID()}`;
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return `${action}:${[...bytes].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

function applyUsageFromApiResult(result) {
  if (result?.usage?.daily && result?.usage?.monthly) applyAiUsage(result.usage);
}

function aiCreditCost(action) {
  return Number(aiUsageState?.creditCosts?.[action] ?? pricingPolicy?.AI_CREDIT_COSTS?.[action] ?? 0);
}

function planHasFeature(feature) {
  const plan = aiUsageState?.plan || authUiState.user?.plan || "expired";
  return Boolean(pricingPolicy?.getPlanConfig?.(plan)?.features?.[feature]);
}

function renderPlanFeatureAccess() {
  renderStationeryAccess();
  renderGoalWeekAccess();
  const detailedInsights = planHasFeature("detailedInsights");
  if (memoryPatternPanel) memoryPatternPanel.classList.toggle("is-plan-locked", !detailedInsights);
  if (memoryPatternLock) memoryPatternLock.hidden = detailedInsights;
  if (patternList) patternList.hidden = !detailedInsights;
}

async function ensureAiActionAvailable(action) {
  await loadPricingPolicy();
  if (!pricingPolicy) {
    showToast(pricingPolicyError || "AI 크레딧 정책을 확인하지 못했어요. 새로고침 후 다시 시도해 주세요.");
    return false;
  }
  if (!authUiState.user) {
    showToast("올리 AI는 Pro 전용이에요. Pro 계정으로 로그인해 주세요.");
    if (authSheet) openAuthSheet();
    else location.assign("app.html?auth=login&return=%2F");
    return false;
  }
  const usage = await loadAiUsage().catch(() => null);
  if (!usage) {
    showToast(aiUsageError || "AI 크레딧 사용량을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.");
    return false;
  }
  if (usage.degraded || !usage.daily || !usage.monthly) {
    showToast("지금은 AI 크레딧 잔량을 확인할 수 없어요. 잠시 후 다시 시도해 주세요.");
    return false;
  }
  const cost = aiCreditCost(action);
  if (!pricingPolicy.allowsProOnlyFeature(usage.plan)) {
    showToast(pricingPolicy.PRO_AI_MESSAGE);
    openEnergyCharge();
    return false;
  }
  if (Number(usage.daily.remaining) < cost) {
    showToast("오늘 사용할 수 있는 AI 크레딧이 부족해요.");
    sendFunnelEvent("ai_credit_insufficient");
    openEnergyCharge();
    return false;
  }
  if (Number(usage.monthly.remaining) < cost) {
    showToast("이번 달 AI 크레딧이 부족해요.");
    sendFunnelEvent("ai_credit_insufficient");
    openEnergyCharge();
    return false;
  }
  return true;
}

async function handleProPricingCta() {
  sendFunnelEvent("pricing_plan_selected");
  if (!authUiState.user) {
    if (paymentsEnabled) sendFunnelEvent("pro_cta_clicked");
    if (!reviewDiaryBeforeLogin()) openAuthSheet();
    return;
  }
  const plan = aiUsageState?.plan || authUiState.user.plan || "expired";
  if (plan === "pro") {
    showToast("현재 Pro를 이용 중이에요. 중복 결제되지 않습니다.");
    return;
  }
  if (paymentsEnabled) {
    sendFunnelEvent("pro_cta_clicked");
    await startSubscription();
    return;
  }
  showToast("웹 결제를 준비 중이에요. 무료 다이어리는 계속 쓸 수 있어요.");
}

const seasonSwitch = document.querySelector(".season-switch");
if (seasonSwitch) {
  const seasons = {
    spring: ["rainbow", "무지개", "벚꽃길을 천천히 걸었다"],
    summer: ["rain", "빗방울", "소나기를 피해 들어간 책방"],
    autumn: ["wind", "바람", "책갈피에 단풍잎 한 장"],
    winter: ["snow", "눈꽃", "첫눈을 함께 본 날"],
  };
  function showSeason(button) {
    const season = button.dataset.seasonPreview;
    const [weather, label, caption] = seasons[season];
    const art = document.querySelector("#seasonPostcard");
    const sticker = document.querySelector("#seasonWeather");
    art.src = `assets/diary-stationery/postcard-${season}.webp`;
    art.alt = `${button.textContent} 엽서`;
    sticker.src = `assets/diary-stationery/weather-${weather}.webp`;
    sticker.alt = `${label} 스티커`;
    document.querySelector("#seasonCaption").textContent = caption;
    for (const item of seasonSwitch.children) item.setAttribute("aria-pressed", String(item === button));
  }
  for (const button of seasonSwitch.children) button.addEventListener("click", () => showSeason(button));
  showSeason(seasonSwitch.querySelector(`[data-season-preview="${diarySeason(new Date().getMonth() + 1)}"]`));
}

document.querySelector("#pricingPlayLink")?.addEventListener("click", () => sendFunnelEvent("pro_cta_clicked"));
pricingProCta?.addEventListener("click", handleProPricingCta);
pricingBottomProCta?.addEventListener("click", handleProPricingCta);
[pricingFreeCta, pricingBottomCta].forEach((cta) => cta?.addEventListener("click", (event) => {
  if (cta.getAttribute("aria-disabled") === "true") event.preventDefault();
  else sendFunnelEvent("pricing_plan_selected");
}));

function needsLowFrictionStart(readiness = DEFAULT_ROUTINE_READINESS) {
  return ["준비", "미뤄", "중단"].some((keyword) => readiness.includes(keyword));
}
const companionStage = document.querySelector("#companionStage");
const companionLevel = document.querySelector("#companionLevel");
const companionXpBar = document.querySelector("#companionXpBar");
const openCompanionChatButton = document.querySelector("#openCompanionChat");
const openCompanionChatPrimaryButton = document.querySelector("#openCompanionChatPrimary");
const openCompanionChatTriggers = document.querySelectorAll("[data-open-companion-chat]");
const touchCompanionButton = document.querySelector("#touchCompanion");
const companionActionButtons = document.querySelectorAll("[data-companion-action]");
const focusTaskTitle = document.querySelector("#focusTaskTitle");
const focusTaskMeta = document.querySelector("#focusTaskMeta");
const focusTaskSelect = document.querySelector("#focusTaskSelect");
const openFocusCountdown = document.querySelector("#openFocusCountdown");
const startFocusButton = document.querySelector("#startFocusButton");
const companionMood = document.querySelector("#companionMood");
const companionDays = document.querySelector("#companionDays");
const companionNextGrowth = document.querySelector("#companionNextGrowth");
const bondLevelName = document.querySelector("#bondLevelName");
const bondXpText = document.querySelector("#bondXpText");
const bondXpBar = document.querySelector("#bondXpBar");
const bondNextUnlock = document.querySelector("#bondNextUnlock");
const bondUnlockDescription = document.querySelector("#bondUnlockDescription");
const bondReaction = document.querySelector("#bondReaction");
const journeyBadge = document.querySelector("#journeyBadge");
const journeyMap = document.querySelector("#journeyMap");
const journeyPlaceSummary = document.querySelector("#journeyPlaceSummary");
const journeyNextSummary = document.querySelector("#journeyNextSummary");
const journeyPlaceTitle = document.querySelector("#journeyPlaceTitle");
const journeyPlaceStory = document.querySelector("#journeyPlaceStory");
const journeyNextText = document.querySelector("#journeyNextText");
const journeyNextBar = document.querySelector("#journeyNextBar");
const memoryList = document.querySelector("#memoryList");
const patternList = document.querySelector("#patternList");
/* 상세 분석(detailedInsights) 잠금 표시. 성향 프로필과 함께 선언돼 있었지만 다른 기능이라
   그 블록이 사라질 때 여기로 옮겼다. */
const memoryPatternPanel = document.querySelector("#memoryPatternPanel");
const memoryPatternLock = document.querySelector("#memoryPatternLock");
const memoryForm = document.querySelector("#memoryForm");
const memoryConversation = document.querySelector("#memoryConversation");
const memoryConversationSummary = document.querySelector("#memoryConversationSummary");
const memoryMoodButtons = document.querySelectorAll("[data-memory-mood]");
const memoryMoodEcho = document.querySelector("#memoryMoodEcho");
const memoryCustomMood = document.querySelector("#memoryCustomMood");
const memoryTitle = document.querySelector("#memoryTitle");
const memoryNote = document.querySelector("#memoryNote");
const memoryObstacle = document.querySelector("#memoryObstacle");
const memoryNextStep = document.querySelector("#memoryNextStep");
const memorySaveHint = document.querySelector("#memorySaveHint");
const memorySaveButton = document.querySelector("#memorySaveButton");
const memoryCount = document.querySelector("#memoryCount");
const memoryOptionalDetails = document.querySelector("#memoryOptionalDetails");
// 하루 페이지 · 회고 뷰
const dayPage = document.querySelector("#dayPage");
const dayPageBody = document.querySelector("#dayPageBody");
const dayPagePrev = document.querySelector("#dayPagePrev");
const dayPageNext = document.querySelector("#dayPageNext");
const dayPageDateLabel = document.querySelector("#dayPageDateLabel");
const dayPageDateRelative = document.querySelector("#dayPageDateRelative");
const dayPageRetention = document.querySelector("#dayPageRetention");
const dayPageErase = document.querySelector("#dayPageErase");
const dayPageEraseStart = document.querySelector("#dayPageEraseStart");
const dayPageEraseConfirm = document.querySelector("#dayPageEraseConfirm");
const dayPageEraseDetail = document.querySelector("#dayPageEraseDetail");
const dayPageEraseCancel = document.querySelector("#dayPageEraseCancel");
const dayPageEraseCommit = document.querySelector("#dayPageEraseCommit");
// 다이어리 북 (스펙 4장)
const diaryBookCard = document.querySelector("#diaryBookCard");
const diaryBookForm = document.querySelector("#diaryBookForm");
const diaryBookEmpty = document.querySelector("#diaryBookEmpty");
const diaryBookMonth = document.querySelector("#diaryBookMonth");
const diaryBookContents = document.querySelector("#diaryBookContents");
const diaryBookCreate = document.querySelector("#diaryBookCreate");
const diaryBookCostLabel = document.querySelector("#diaryBookCost");
const diaryBookStatus = document.querySelector("#diaryBookStatus");
const diaryBookDone = document.querySelector("#diaryBookDone");
const diaryBookDoneText = document.querySelector("#diaryBookDoneText");
const diaryBookOpenAgain = document.querySelector("#diaryBookOpenAgain");
const diaryBookTidyStart = document.querySelector("#diaryBookTidyStart");
const diaryBookTidy = document.querySelector("#diaryBookTidy");
const diaryBookTidyDetail = document.querySelector("#diaryBookTidyDetail");
const diaryBookTidyCancel = document.querySelector("#diaryBookTidyCancel");
const diaryBookTidyCommit = document.querySelector("#diaryBookTidyCommit");
const diaryBookLocked = document.querySelector("#diaryBookLocked");
const diaryBookLockedReason = document.querySelector("#diaryBookLockedReason");
const diaryBookSampleOpen = document.querySelector("#diaryBookSampleOpen");
const chatOverlay = document.querySelector("#chatOverlay");
const companionChatSheet = document.querySelector("#companionChatSheet");
const closeCompanionChatButton = document.querySelector("#closeCompanionChat");
const energyButtons = document.querySelectorAll("[data-energy]");
const companionChatInput = document.querySelector("#companionChatInput");
const sendCompanionMessage = document.querySelector("#sendCompanionMessage");
// 헤더 제목·부제는 진입 경로와 무관하게 고정이라 스크립트가 건드리지 않는다(스펙 2장 ①).
const companionChatOllieImage = document.querySelector("#companionChatOllieImage");
const companionChatThinking = document.querySelector("#companionChatThinking");
const chatThread = document.querySelector("#chatThread");
const chatBody = document.querySelector("#chatBody");
const chatComposer = document.querySelector("#chatComposer");
const chatActionChips = document.querySelector("#chatActionChips");
const chatEnergyBadge = document.querySelector("#chatEnergyBadge");
const chatEnergyBalance = document.querySelector("#chatEnergyBalance");
const chatRecharge = document.querySelector("#chatRecharge");
const chatRechargeMessage = document.querySelector("#chatRechargeMessage");
const chatConsent = document.querySelector("#chatConsent");
const chatConsentAgree = document.querySelector("#chatConsentAgree");
const chatConsentDecline = document.querySelector("#chatConsentDecline");
const focusModeOverlay = document.querySelector("#focusModeOverlay");
const focusMode = document.querySelector("#focusMode");
const closeFocusModeButton = document.querySelector("#closeFocusMode");
const focusTimer = document.querySelector("#focusTimer");
const focusModeTitle = document.querySelector("#focusModeTitle");
const focusModeKicker = document.querySelector("#focusModeKicker");
const focusCriteria = document.querySelector("#focusCriteria");
const focusMinutesInput = document.querySelector("#focusMinutesInput");
const decreaseFocusTime = document.querySelector("#decreaseFocusTime");
const increaseFocusTime = document.querySelector("#increaseFocusTime");
const focusTimerStartButton = document.querySelector("#focusTimerStartButton");
const focusTimerPauseButton = document.querySelector("#focusTimerPauseButton");
const focusTimeupMessage = document.querySelector("#focusTimeupMessage");
const finishFocusButton = document.querySelector("#finishFocusButton");
const ollieStarShower = document.querySelector("#ollieStarShower");
const ollieCelebration = document.querySelector("#ollieCelebration");
const ollieCelebrationImage = document.querySelector("#ollieCelebrationImage");
const ollieCelebrationStamp = document.querySelector("#ollieCelebrationStamp");
const ollieCelebrationMessage = document.querySelector("#ollieCelebrationMessage");
const appLiveRegion = document.querySelector("#appLiveRegion");

goalForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = goalInput.value.trim();
  if (designGoal) designGoal.value = value || designGoal.value;
  diagnosisStepIndex = 0;
  renderDiagnosisStep();
  document.querySelector("#designFlow")?.scrollIntoView({ behavior: "smooth" });
  window.setTimeout(() => designGoal?.focus({ preventScroll: true }), 450);
});

goalInput?.addEventListener("input", () => {
  if (designGoal) designGoal.value = goalInput.value.trim();
});

let diagnosisStepIndex = 0;

const wizardStepLabels = ["목표 정하는 중", "리듬 정하는 중", "할 일 담는 중", "마무리하는 중"];

const goalTemplates = {
  exam: {
    goal: "3개월 안에 토익 900점 달성하기",
    placeholder: "예: 6개월 안에 공인중개사 1차 합격하기",
    help: "시험 종류와 목표 점수·등급, 달성 시점을 직접 적어 주세요.",
    suggestions: ["3개월 안에 토익 900점 달성하기", "올해 한국사능력검정시험 1급 취득하기", "6개월 안에 공인중개사 1차 합격하기"],
    period: "90",
    time: "아침",
    readiness: "계획이 있으면 실행해요",
    state: "토익 720점, 평일 하루 1시간 가능",
    routine: "아침 물 마신 뒤 단어 앱 열기",
  },
  fitness: {
    goal: "12주 동안 주 4회 30분 운동 습관 만들기",
    placeholder: "예: 12주 동안 주 4회 30분 운동하기",
    help: "원하는 변화와 기간, 현실적으로 가능한 운동 횟수를 적어 주세요.",
    suggestions: ["12주 동안 주 4회 30분 운동 습관 만들기", "3개월 안에 5km 쉬지 않고 달리기", "8주 동안 주 3회 근력 운동하기"],
    period: "90",
    time: "저녁",
    readiness: "시작 전 준비가 필요해요",
    state: "최근 운동을 쉬었고 평일 30분 가능",
    routine: "퇴근 후 편한 옷으로 갈아입기",
  },
  english: {
    goal: "90일 동안 매일 20분 영어 회화 연습하기",
    placeholder: "예: 90일 동안 매일 20분 영어 회화 연습하기",
    help: "회화·듣기·읽기 중 집중할 영역과 기간을 적어 주세요.",
    suggestions: ["90일 동안 매일 20분 영어 회화 연습하기", "3개월 안에 영어 뉴스 한 편 이해하기", "6개월 안에 해외여행 영어 대화 익히기"],
    period: "90",
    time: "아침",
    readiness: "계획이 있으면 실행해요",
    state: "간단한 문장은 가능하고 출근 전 20분 가능",
    routine: "아침 커피를 마시며 영어 영상 1개 보기",
  },
  reading: {
    goal: "30일 동안 매일 자기 전 20분 독서하기",
    placeholder: "예: 30일 동안 매일 자기 전 20분 독서하기",
    help: "읽고 싶은 분량과 독서할 시간대를 구체적으로 적어 주세요.",
    suggestions: ["30일 동안 매일 자기 전 20분 독서하기", "올해 매달 책 2권 읽기", "8주 안에 전공 도서 3권 완독하기"],
    period: "30",
    time: "자기 전",
    readiness: "자주 미뤄요",
    state: "한 달에 책 1권 미만, 자기 전 20분 가능",
    routine: "침대에 눕기 전 휴대전화 충전하기",
  },
  startup: {
    goal: "90일 안에 첫 유료 고객 10명 만들기",
    placeholder: "예: 90일 안에 첫 유료 고객 10명 만들기",
    help: "검증할 고객과 만들 결과, 목표 기간을 직접 적어 주세요.",
    suggestions: ["90일 안에 첫 유료 고객 10명 만들기", "4주 안에 고객 인터뷰 20건 진행하기", "6주 안에 MVP를 공개하고 첫 결제 받기"],
    period: "90",
    time: "저녁",
    readiness: "바로 실행하는 편이에요",
    state: "아이디어만 있고 평일 1시간, 주말 3시간 가능",
    routine: "저녁 식사 후 노트북 열기",
  },
  habit: {
    goal: "30일 동안 매일 아침 10분 정리 루틴 만들기",
    placeholder: "예: 30일 동안 매일 아침 10분 정리하기",
    help: "반복할 행동과 시간대, 이어갈 기간을 적어 주세요.",
    suggestions: ["30일 동안 매일 아침 10분 정리 루틴 만들기", "8주 동안 매일 자정 전에 잠들기", "한 달 동안 매일 저녁 일기 한 줄 쓰기"],
    period: "30",
    time: "아침",
    readiness: "시작해도 쉽게 중단돼요",
    state: "작심삼일이 잦고 출근 전 15분 가능",
    routine: "일어나서 물 한 잔 마시기",
  },
  career: {
    goal: "8주 안에 지원할 직무 포트폴리오 완성하기",
    placeholder: "예: 8주 안에 지원할 직무 포트폴리오 완성하기",
    help: "원하는 직무와 준비할 결과, 지원 시점을 적어 주세요.",
    suggestions: ["8주 안에 지원할 직무 포트폴리오 완성하기", "3개월 안에 원하는 직무로 이직하기", "6주 동안 면접 답변 20개 준비하기"],
    period: "90",
    time: "저녁",
    readiness: "계획이 있으면 실행해요",
    state: "지원 직무를 정했고 평일 저녁 1시간 가능",
    routine: "저녁 식사 후 채용 공고 한 개 확인하기",
  },
  custom: {
    goal: "",
    placeholder: "달성하고 싶은 목표를 구체적으로 적어 주세요",
    help: "기간과 원하는 결과가 드러나도록 나만의 목표를 적어 주세요.",
    suggestions: [],
  },
};

function selectedGoalCategory() {
  return [...goalSuggestionButtons].find((button) => button.getAttribute("aria-pressed") === "true")?.dataset.goalCategory || "";
}

function setSelectedGoalCategory(category = "") {
  goalSuggestionButtons.forEach((button) => {
    const selected = Boolean(category) && button.dataset.goalCategory === category;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  });
}

function renderGoalExamples(template) {
  if (!goalExampleSuggestions) return;
  const suggestions = Array.isArray(template?.suggestions) ? template.suggestions.slice(0, 3) : [];
  goalExampleSuggestions.replaceChildren(...suggestions.map((suggestion) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = suggestion;
    button.dataset.goalExample = suggestion;
    button.addEventListener("click", () => {
      if (!designGoal) return;
      designGoal.value = suggestion;
      designGoal.setCustomValidity("");
      updateGoalStepState();
      updateWizardSummary();
      designGoal.focus({ preventScroll: true });
      designGoal.setSelectionRange(designGoal.value.length, designGoal.value.length);
    });
    return button;
  }));
  goalExampleSuggestions.hidden = suggestions.length === 0;
}

function applyGoalCategoryGuidance(category = "") {
  const template = goalTemplates[category];
  if (designGoal) designGoal.placeholder = template?.placeholder || "달성하고 싶은 목표를 직접 입력해 주세요";
  if (goalCategoryHelp) {
    goalCategoryHelp.textContent = template?.help || "카테고리를 고르면 목표를 직접 적을 수 있도록 예시를 보여드려요.";
  }
  renderGoalExamples(template);
}

function selectedGoalTemplate() {
  const template = goalTemplates[selectedGoalCategory()];
  return template && template.goal === designGoal?.value.trim() ? template : null;
}

function checkedValues(inputs) {
  return [...inputs].filter((input) => input.checked).map((input) => input.value);
}

function clearPendingFullPlanAuthIntent() {
  try {
    sessionStorage.removeItem(PENDING_AUTH_INTENT_KEY);
  } catch {
    /* session storage unavailable — no persistent intent to clear */
  }
}

/* 수동 빌더는 계획을 이미 localStorage에 저장해 두므로 복원할 폼 상태가 없다.
   로그인에서 돌아왔을 때 "이어갈 것이 있다"만 알린다. */
function restorePendingGoalDraft() {
  if (!personalityForm) return false;
  if (new URLSearchParams(location.search).get("resumeGoal") !== "1") return false;
  return Boolean(readManualPlanAuthIntent() && pendingManualPlanHandoff());
}

/* ===== 수동 계획 빌더 (온보딩 STEP 1~4, AI 호출 0회) =====
   유저가 직접 담은 할 일을 main의 실행 계획 구조(scheduleOccurrences /
   firstWeekSchedule)로 만들어 buildActivatedExecutionPlan seam에 그대로 넘긴다.
   저장은 writeExecutionPlan을 거치므로 스케줄 코덱 왕복 검증을 통과해야 한다. */

const STARTER_TASKS_BY_KIND = {
  exam: [
    { text: "기출문제 1세트 풀기", minutes: 30, rule: "채점과 오답 표시까지 하면 완료" },
    { text: "오답 다시 보기", minutes: 15, rule: "틀린 문제를 다시 풀면 완료" },
  ],
  fitness: [
    { text: "운동 30분", minutes: 30, rule: "정한 세트를 끝내면 완료" },
    { text: "스트레칭", minutes: 10, rule: "전신을 한 바퀴 풀면 완료" },
  ],
  career: [
    { text: "포트폴리오 한 조각 다듬기", minutes: 30, rule: "한 항목을 끝내면 완료" },
    { text: "채용 공고 3건 확인", minutes: 10, rule: "지원할 곳을 정하면 완료" },
  ],
  habit: [
    { text: "정한 습관 실행하기", minutes: 15, rule: "한 번이라도 하면 완료" },
    { text: "오늘 기록 남기기", minutes: 5, rule: "한 줄이라도 적으면 완료" },
  ],
  money: [
    { text: "지출 기록하기", minutes: 10, rule: "오늘 쓴 돈을 모두 적으면 완료" },
    { text: "이번 주 예산 확인", minutes: 10, rule: "남은 예산을 확인하면 완료" },
  ],
  project: [
    { text: "가장 작은 다음 산출물 만들기", minutes: 30, rule: "눈에 보이는 결과가 생기면 완료" },
    { text: "진행 상황 정리", minutes: 10, rule: "다음 할 일을 정하면 완료" },
  ],
};

const MANUAL_DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

let builderTasks = [];
let builderTasksTouched = false;
let builderTemplateKind = "";

function getDesignTimes() {
  const timeSet = {
    아침: ["07:00", "12:30", "21:00"],
    점심: ["10:30", "13:00", "21:00"],
    저녁: ["09:00", "18:30", "22:00"],
    "자기 전": ["08:00", "20:30", "23:00"],
  };
  return timeSet[routineTimeInput?.value] || timeSet["아침"];
}

function getSelectedDesignDays() {
  return checkedValues(designDayInputs);
}

function buildStarterTasks() {
  const kind = getGoalKind(designGoal?.value.trim() || "");
  const times = getDesignTimes();
  const starters = STARTER_TASKS_BY_KIND[kind] || STARTER_TASKS_BY_KIND.project;
  return starters.map((task, index) => ({
    time: times[Math.min(index, times.length - 1)],
    text: task.text,
    minutes: task.minutes,
    rule: task.rule,
  }));
}

function ensureBuilderTasks({ force = false, refreshIfUntouched = false } = {}) {
  if (!taskBuilderListElement) return;
  const kind = getGoalKind(designGoal?.value.trim() || "");
  const shouldFill =
    force
    || !builderTasks.length
    || (refreshIfUntouched && !builderTasksTouched && kind !== builderTemplateKind);
  if (!shouldFill) return;
  builderTasks = buildStarterTasks();
  builderTemplateKind = kind;
  builderTasksTouched = false;
  renderTaskBuilder();
}

function getBuilderTaskMinutesTotal() {
  return builderTasks.reduce((sum, task) => sum + (Number(task.minutes) || 0), 0);
}

/* 같은 할 일 묶음이 선택한 모든 요일에 그대로 들어가므로, 지켜야 할 상한은 그중
   가장 빡빡한 쪽이다. 주말만 고른 사람에게 평일 값을 들이대지 않는다. */
function getBuilderDailyLimit() {
  const days = getSelectedDesignDays();
  const weekday = Number(designWeekdayMinutesInput?.value) || 0;
  const weekend = Number(designWeekendMinutesInput?.value) || 0;
  const limits = [];
  if (weekday && days.some((day) => !["토", "일"].includes(day))) limits.push({ label: "평일", minutes: weekday });
  if (weekend && days.some((day) => ["토", "일"].includes(day))) limits.push({ label: "주말", minutes: weekend });
  // 요일을 아직 고르지 않았으면 평일 값으로 안내한다 (기본 선택이 평일이다).
  if (!limits.length && weekday) limits.push({ label: "평일", minutes: weekday });
  return limits.sort((a, b) => a.minutes - b.minutes)[0] || null;
}

function updateTaskBudgetHint() {
  if (!taskBudgetHintElement) return;
  if (!builderTasks.length) {
    taskBudgetHintElement.hidden = true;
    return;
  }
  const total = getBuilderTaskMinutesTotal();
  const limit = getBuilderDailyLimit();
  taskBudgetHintElement.hidden = false;
  if (limit && total > limit.minutes) {
    taskBudgetHintElement.classList.add("is-over");
    taskBudgetHintElement.textContent = `하루 합계 ${total}분 · ${limit.label} 가능 시간(${limit.minutes}분)을 넘어요. 조금 줄이면 지키기 쉬워져요.`;
    return;
  }
  taskBudgetHintElement.classList.remove("is-over");
  taskBudgetHintElement.textContent = `하루 합계 약 ${total}분 · 이 정도면 충분히 지킬 수 있어요.`;
}

function renderTaskBuilder() {
  if (!taskBuilderListElement) return;
  const rows = builderTasks.map((task, index) => {
    const row = document.createElement("article");
    row.className = "task-builder-item";
    row.dataset.taskIndex = String(index);

    const timeLabel = document.createElement("label");
    timeLabel.className = "task-time-field";
    timeLabel.innerHTML = "<span>시간</span>";
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.value = /^\d{2}:\d{2}$/.test(task.time) ? task.time : "07:00";
    timeInput.dataset.taskField = "time";
    timeLabel.append(timeInput);

    const textLabel = document.createElement("label");
    textLabel.className = "task-title-field";
    textLabel.innerHTML = "<span>할 일</span>";
    const textInput = document.createElement("input");
    textInput.type = "text";
    textInput.maxLength = 80;
    textInput.placeholder = "예: 단어 40개 외우기";
    textInput.value = task.text || "";
    textInput.dataset.taskField = "text";
    textLabel.append(textInput);

    const minutesLabel = document.createElement("label");
    minutesLabel.className = "task-minutes-field";
    minutesLabel.innerHTML = "<span>분량(분)</span>";
    const minutesInput = document.createElement("input");
    minutesInput.type = "number";
    minutesInput.min = "5";
    minutesInput.max = "180";
    minutesInput.step = "5";
    minutesInput.inputMode = "numeric";
    minutesInput.value = String(Number(task.minutes) || 15);
    minutesInput.dataset.taskField = "minutes";
    minutesLabel.append(minutesInput);

    const ruleLabel = document.createElement("label");
    ruleLabel.className = "task-rule-field";
    ruleLabel.innerHTML = "<span>완료 기준 <small>선택</small></span>";
    const ruleInput = document.createElement("input");
    ruleInput.type = "text";
    ruleInput.maxLength = 120;
    ruleInput.placeholder = "예: 단어 20개를 외우면 완료";
    ruleInput.value = task.rule || "";
    ruleInput.dataset.taskField = "rule";
    ruleLabel.append(ruleInput);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "task-remove-button";
    removeButton.dataset.taskRemove = "true";
    removeButton.setAttribute("aria-label", `${task.text || "할 일"} 삭제`);
    removeButton.textContent = "×";

    row.append(timeLabel, textLabel, minutesLabel, ruleLabel, removeButton);
    return row;
  });
  taskBuilderListElement.replaceChildren(...rows);
  if (taskBuilderEmptyElement) taskBuilderEmptyElement.hidden = builderTasks.length > 0;
  updateTaskBudgetHint();
  updateWizardSummary();
}

function getTaskBuilderError() {
  if (!getSelectedDesignDays().length) return "실행할 요일을 하루 이상 선택해 주세요.";
  if (!builderTasks.some((task) => String(task.text || "").trim())) return "할 일을 한 개 이상 담아주세요.";
  return "";
}

// 유저가 실행 성향을 고르면 계획 스타일 이름을 붙여준다 (성향 진단·AI 없이)
function getManualPlanStyle(readiness = DEFAULT_ROUTINE_READINESS) {
  const styleByReadiness = {
    "바로 실행하는 편이에요": "몰입 추진형",
    "계획이 있으면 실행해요": "루틴 점검형",
    "시작 전 준비가 필요해요": "차분 준비형",
    "자주 미뤄요": "작은 시작형",
    "시작해도 쉽게 중단돼요": "다시 시작형",
  };
  return styleByReadiness[readiness] || "균형 실행형";
}

function collectManualPlanInput() {
  return {
    goal: designGoal?.value.trim() || "목표 미입력",
    period: goalPeriodInput?.value || "90",
    routineTime: routineTimeInput?.value || "아침",
    readiness: routineReadinessInput?.value || DEFAULT_ROUTINE_READINESS,
    days: getSelectedDesignDays(),
    tasks: builderTasks,
    outcome: designOutcomeInput?.value.trim() || "",
    resources: designResourcesInput?.value.trim() || "",
    weekdayMinutes: Number(designWeekdayMinutesInput?.value) || null,
    weekendMinutes: Number(designWeekendMinutesInput?.value) || null,
  };
}

// 유저가 담은 할 일로 온보딩 미리보기를 만든다. 앱 저장 구조와는 분리돼 있고
// 여기서 만든 값은 plan.aiPreview 쪽 요약 필드로만 쓰인다.
function buildManualPreview({ goal, period, readiness, days, tasks, outcome, resources }) {
  const template = getGoalPlanTemplates(goal);
  const periodDays = Number(period) || 90;
  const style = getManualPlanStyle(readiness);
  const namedTasks = tasks.filter((task) => String(task.text || "").trim());
  const firstTask = namedTasks[0] || { text: template.firstAction, minutes: 15, time: "07:00", rule: "" };
  const totalMinutes = namedTasks.reduce((sum, task) => sum + (Number(task.minutes) || 0), 0);
  const phaseStartEnd = Math.min(7, Math.max(2, Math.round(periodDays * 0.2)));
  const phaseGrowEnd = Math.min(periodDays - 1, Math.max(phaseStartEnd + 1, Math.round(periodDays * 0.7)));
  const weekPlan = ["월", "화", "수", "목", "금", "토", "일"].map((day) =>
    days.includes(day)
      ? `${day}요일 · ${namedTasks.map((task) => task.text.trim()).slice(0, 2).join(", ")}${namedTasks.length > 2 ? " 외" : ""} (약 ${totalMinutes}분)`
      : `${day}요일 · 계획된 휴식`,
  );

  return {
    personalitySummary: outcome
      ? `내가 정한 완료 기준: ${outcome}`
      : "완료 기준은 앱에서 언제든 적어둘 수 있어요. 오늘의 실행이 먼저예요.",
    resourceSummary: resources
      ? `활용할 리소스: ${resources}`
      : "가진 자료나 도구를 적어두면 올리가 조언할 때 참고해요.",
    planningStyle: `${style} 계획`,
    firstAction: firstTask.text.trim() || template.firstAction,
    weekTitle: `주 ${days.length}일, 내가 정한 리듬으로 갑니다`,
    weekPlan,
    coachMessage: `직접 만든 계획이라 더 잘 맞을 거예요. 이번 주는 완벽함보다 ${days.length}일의 리듬을 지키는 것부터 함께해요.`,
    dashboard: {
      goal: goal.replace("하기", ""),
      progress: 4,
      pace: `${periodDays}일 여정 · 오늘부터 시작`,
    },
    todaySchedule: namedTasks.slice(0, 5).map((task) => ({
      time: task.time || "오늘",
      durationMinutes: Math.max(5, Math.min(360, Number(task.minutes) || 15)),
      task: task.text.trim(),
      completionRule: String(task.rule || "").trim() || "정한 분량을 끝내면 완료",
    })),
    fullSchedule: [
      { phase: "시작", days: `1–${phaseStartEnd}일`, focus: "정한 시간과 요일에 그대로 실행하며 리듬을 몸에 붙입니다.", successMetric: `${phaseStartEnd}일 중 ${Math.max(1, Math.round(phaseStartEnd * 0.6))}일 이상 실행` },
      { phase: "성장", days: `${phaseStartEnd + 1}–${phaseGrowEnd}일`, focus: "주간 완료율을 보며 분량과 난이도를 직접 조정합니다.", successMetric: "주간 계획의 70% 이상 완료" },
      { phase: "완성", days: `${phaseGrowEnd + 1}–${periodDays}일`, focus: "완료 기준과 비교해 마지막 구간을 정리합니다.", successMetric: outcome || "목표 완료 기준 최종 점검" },
    ],
    checkInRules: ["실행 직후 완료 여부 체크", "못한 날은 5분 최소 행동으로 재시작", "7일마다 다음 주 분량 직접 조정"],
    fallbackPlan: `계획대로 하기 어려운 날에는 ${firstTask.text.trim() || "첫 할 일"}을 5분만 실행합니다.`,
  };
}

/* 요일 선택 + 할 일 목록 → main의 scheduleOccurrences(전체 기간 날짜별 전개).
   항목 필드는 encodeScheduleItem이 아는 키만 쓴다. 모르는 키를 넣으면 extra로
   빠져 코덱 왕복은 통과하더라도 buildSchedule이 읽지 못한다. */
function buildManualScheduleOccurrences({ planId, periodDays, days, tasks, startDate }) {
  const namedTasks = tasks.filter((task) => String(task.text || "").trim()).slice(0, 5);
  return Array.from({ length: periodDays }, (_, index) => {
    const date = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + index);
    const dateKey = localScheduleDateKey(date);
    const dayName = MANUAL_DAY_NAMES[date.getDay()];
    const isRestDay = !days.includes(dayName) || !namedTasks.length;
    return {
      dayNumber: index + 1,
      date: dateKey,
      dayLabel: isRestDay ? "계획된 휴식" : `${dayName}요일 계획`,
      isRestDay,
      items: isRestDay ? [] : namedTasks.map((task, taskIndex) => {
        const time = /^\d{2}:\d{2}$/.test(task.time) ? task.time : "07:00";
        return {
          id: `${planId}-d${index + 1}-t${taskIndex + 1}`,
          planId,
          type: "ACTION",
          title: String(task.text).trim(),
          time,
          scheduledAt: `${dateKey}T${time}`,
          durationMinutes: Math.max(5, Math.min(360, Number(task.minutes) || 15)),
          sourceReference: "",
          quantityOrRange: "",
          completionRule: String(task.rule || "").trim() || "정한 분량을 끝내면 완료",
          recurrenceGroupId: `${planId}-task-${taskIndex + 1}`,
        };
      }),
    };
  });
}

// 입력이 바뀔 때마다 미리보기만 갱신한다. 저장은 최종 제출에서만 하므로
// 홈 화면을 여는 것만으로 기존 계획이 덮어써지지 않는다.
function updateManualPreview() {
  if (!personalityForm) return;
  renderAiPreview(buildManualPreview(collectManualPlanInput()));
  updateWizardSummary();
}

// 유저가 직접 만든 계획을 저장한다 (AI 호출 0회).
function saveManualPlan() {
  if (!personalityForm) return;
  const builderError = getTaskBuilderError();
  if (builderError) {
    showToast(builderError);
    announce(builderError);
    diagnosisStepIndex = builderError.includes("요일") ? 1 : 2;
    renderDiagnosisStep();
    revealActiveDiagnosisStep();
    return;
  }

  const input = collectManualPlanInput();
  const preview = buildManualPreview(input);
  const planId = `manual-${Date.now()}`;
  const periodDays = Math.max(7, Math.min(Number(input.period) || 90, 365));
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const scheduleOccurrences = buildManualScheduleOccurrences({
    planId, periodDays, days: input.days, tasks: input.tasks, startDate,
  });

  // AI 초안이 지나가는 것과 같은 seam을 그대로 통과시킨다. planSource만 수동으로 표시한다.
  const draftPlan = {
    ...preview,
    planId,
    periodDays,
    firstWeekSchedule: scheduleOccurrences.slice(0, 7),
    scheduleOccurrences,
    outcome: input.outcome,
    resources: input.resources,
    availableDays: input.days,
    weekdayMinutes: input.weekdayMinutes,
    weekendMinutes: input.weekendMinutes,
    style: getManualPlanStyle(input.readiness),
  };
  const draftInput = {
    draftId: planId,
    goal: input.goal,
    period: periodDays,
    routineReadiness: input.readiness,
    routineTime: input.routineTime,
    availability: { availableDays: input.days, weekdayMinutes: input.weekdayMinutes, weekendMinutes: input.weekendMinutes },
    material: {},
    planningPreferences: [],
  };
  const plan = { ...buildActivatedExecutionPlan(draftPlan, draftInput, "as-is"), planSource: "manual" };

  try {
    writeExecutionPlan(plan);
  } catch (error) {
    console.warn("Unable to save manual execution plan", error);
    showToast(error?.code === "ACCOUNT_STATE_CAPACITY_EXCEEDED"
      ? "계획이 너무 커요. 할 일 수나 기간을 줄이고 다시 시도해 주세요."
      : "계획을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
    return;
  }

  renderAiPreview(preview);
  planPreviewPanel?.classList.add("is-ready");
  if (aiPreviewStatus) aiPreviewStatus.textContent = "내가 직접 만든 나의 계획이에요";
  // 계획 완성 → 로그인 → 체험 시작 흐름에 맞춘 카피. renderAiPreview가 기본값을
  // 되돌려 놓으므로 그 뒤에 덮어쓴다.
  const signedIn = Boolean(authUiState.user);
  if (previewConversionAction) {
    previewConversionAction.textContent = signedIn ? "이 계획으로 시작하기" : "로그인하고 내 계획 시작";
    trialStartInlineLink?.setAttribute("aria-label", previewConversionAction.textContent);
  }
  const conversionKicker = document.querySelector("#previewConversionKicker");
  const conversionCopy = document.querySelector("#previewConversionCopy");
  if (conversionKicker) conversionKicker.textContent = signedIn ? "바로 시작" : "카드 등록 없음";
  if (conversionCopy) {
    conversionCopy.textContent = signedIn
      ? "다이어리에서 오늘의 첫 할 일을 시작해요."
      : "로그인하면 이 계획이 내 다이어리에 연결돼요.";
  }
  sendFunnelEvent("plan_complete");
  showToast(authUiState.user
    ? "계획 완성! 오늘부터 올리와 함께 시작해요."
    : "계획을 완성했어요. 로그인하면 다이어리에서 이어갈 수 있어요.");
  openFirstStepResult();
}

function updateWizardSummary() {
  const goal = designGoal?.value.trim() || "목표를 입력해 주세요";
  const selectedPeriod = goalPeriodInput?.selectedOptions?.[0]?.textContent.split(" · ")[0] || "기간 미정";
  const days = getSelectedDesignDays();
  const time = routineTimeInput?.value || "시간 미정";

  if (wizardLiveGoal) wizardLiveGoal.textContent = goal;
  if (wizardLiveTiming) wizardLiveTiming.textContent = `${selectedPeriod} · ${days.length ? days.join("·") : "요일 미정"} · ${time}`;
  if (wizardLiveTasks) {
    const taskCount = builderTasks.filter((task) => String(task.text || "").trim()).length;
    wizardLiveTasks.textContent = taskCount ? `주 ${days.length}일 · 하루 ${taskCount}개` : "3단계에서 직접 담아요";
  }
}

function updateGoalStepState() {
  if (!designGoal) return;
  const hasGoal = Boolean(designGoal.value.trim());
  if (diagnosisNextButton && diagnosisStepIndex === 0) diagnosisNextButton.disabled = !hasGoal;
  if (aiPreviewButton && diagnosisSteps.length === 1) aiPreviewButton.disabled = !hasGoal;
  if (goalValidationMessage) {
    goalValidationMessage.textContent = !hasGoal
      ? "달성하고 싶은 결과를 입력해 주세요."
      : "목표를 확인했어요. 다음 단계에서 리듬을 정해요.";
  }
}

function getInvalidDiagnosisField() {
  // 수동 빌더 4단계: 목표 → 리듬 → 할 일 → 마무리
  const fieldsByStep = [
    [designGoal],
    [goalPeriodInput, routineTimeInput, routineReadinessInput, designWeekdayMinutesInput],
    [],
    [],
  ];
  if (designGoal) {
    const message = designGoal.value.trim() ? "" : "달성하고 싶은 결과를 입력해 주세요.";
    designGoal.setCustomValidity(message);
  }
  if (diagnosisStepIndex === 1) {
    designWeekdayMinutesInput?.setCustomValidity(
      getSelectedDesignDays().length ? "" : "실행할 요일을 하루 이상 선택해 주세요.",
    );
  }
  return (fieldsByStep[diagnosisStepIndex] || []).find((field) => field && !field.checkValidity()) || null;
}

function canLeaveDiagnosisStep() {
  const invalidField = getInvalidDiagnosisField();
  if (invalidField) {
    invalidField.focus();
    invalidField.reportValidity();
    return false;
  }
  // 할 일 단계는 폼 유효성으로 표현할 수 없어 따로 막는다.
  if (diagnosisStepIndex === 2) {
    const builderError = getTaskBuilderError();
    if (builderError) {
      showToast(builderError);
      announce(builderError);
      return false;
    }
  }
  return true;
}

function renderDiagnosisStep() {
  if (!diagnosisSteps.length) return;
  if (document.body.dataset.pageView === "trial" && location.hash !== "#firstStep") {
    sendFunnelEvent(`step${diagnosisStepIndex + 1}_enter`);
  }

  diagnosisSteps.forEach((step, index) => {
    const isActive = index === diagnosisStepIndex;
    step.classList.toggle("active", isActive);
    step.hidden = !isActive;
  });

  diagnosisStepperItems.forEach((item, index) => {
    item.classList.toggle("active", index === diagnosisStepIndex);
    item.classList.toggle("done", index < diagnosisStepIndex);
    if (index === diagnosisStepIndex) {
      item.setAttribute("aria-current", "step");
    } else {
      item.removeAttribute("aria-current");
    }
  });

  const progress = Math.round(((diagnosisStepIndex + 1) / diagnosisSteps.length) * 100);
  const activeStep = diagnosisSteps[diagnosisStepIndex];
  if (diagnosisStepTitle) diagnosisStepTitle.textContent = activeStep?.dataset.stepTitle || "목표를 설정해 주세요";
  if (diagnosisStepCount) {
    // 온보딩은 입력 단계들 + 마지막 '1차 계획 보기' 화면으로 구성된다.
    diagnosisStepCount.textContent = `${diagnosisStepIndex + 1}/${diagnosisSteps.length + 1}`;
  }
  if (diagnosisProgressBar) diagnosisProgressBar.style.width = `${progress}%`;
  if (wizardStepLabel) wizardStepLabel.textContent = wizardStepLabels[diagnosisStepIndex] || "설정 중";
  if (wizardProgressValue) wizardProgressValue.textContent = `${progress}%`;

  const isLastStep = diagnosisStepIndex === diagnosisSteps.length - 1;
  if (diagnosisBackButton) diagnosisBackButton.hidden = diagnosisStepIndex === 0;
  // 수동 빌더는 "다음 단계"로 진행하고 마지막 단계에서만 계획을 완성한다.
  if (diagnosisNextButton) diagnosisNextButton.hidden = isLastStep;
  if (aiPreviewButton) aiPreviewButton.hidden = !isLastStep;
  if (diagnosisStepIndex === 2) {
    ensureBuilderTasks({ refreshIfUntouched: true });
    /* 초안을 다시 채우지 않는 경우에도 힌트는 다시 계산한다. 직전 단계에서 정한
       가능 시간이 이 화면의 기준이라 예전에는 기본값 30분이 그대로 남아 있었다. */
    updateTaskBudgetHint();
  }
  updateGoalStepState();
  updateWizardSummary();
}

function revealActiveDiagnosisStep() {
  if (!personalityForm || !diagnosisSteps.length) return;
  const activeStep = diagnosisSteps[diagnosisStepIndex];
  const firstField = activeStep?.querySelector("input:not([type='checkbox']), select, textarea");
  const headerHeight = document.querySelector(".home-page .site-header")?.getBoundingClientRect().height || 0;
  const top = Math.max(0, window.scrollY + personalityForm.getBoundingClientRect().top - headerHeight - 14);
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  window.requestAnimationFrame(() => {
    window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
    window.setTimeout(() => firstField?.focus({ preventScroll: true }), reducedMotion ? 0 : 260);
  });
}

let diagnosisAutoAdvanceTimer = 0;

function cancelDiagnosisAutoAdvance() {
  if (!diagnosisAutoAdvanceTimer) return;
  window.clearTimeout(diagnosisAutoAdvanceTimer);
  diagnosisAutoAdvanceTimer = 0;
}

function advanceDiagnosisStep({ auto = false } = {}) {
  cancelDiagnosisAutoAdvance();
  if (diagnosisStepIndex >= diagnosisSteps.length - 1) return;
  if (auto ? getInvalidDiagnosisField() : !canLeaveDiagnosisStep()) return;
  diagnosisStepIndex += 1;
  renderDiagnosisStep();
  revealActiveDiagnosisStep();
}

// 입력이 끝나면 잠시 뒤 자동으로 다음 단계로 넘어간다 (추가 입력 시 타이머 리셋)
function queueDiagnosisAutoAdvance(delay = 1100) {
  cancelDiagnosisAutoAdvance();
  if (diagnosisStepIndex >= diagnosisSteps.length - 1) return;
  diagnosisAutoAdvanceTimer = window.setTimeout(() => advanceDiagnosisStep({ auto: true }), delay);
}

function syncGoalStoryCounter() {
  if (goalStoryCount && designGoal) goalStoryCount.textContent = String(designGoal.value.length);
}

designGoal?.addEventListener("input", syncGoalStoryCounter);
syncGoalStoryCounter();

diagnosisBackButton?.addEventListener("click", () => {
  cancelDiagnosisAutoAdvance();
  diagnosisStepIndex = Math.max(0, diagnosisStepIndex - 1);
  renderDiagnosisStep();
  revealActiveDiagnosisStep();
});

diagnosisNextButton?.addEventListener("click", () => advanceDiagnosisStep());

// 단계별 선택형 입력: 전부 직접 확인해야 자동 진행 (하나만 고르고 넘어가지 않도록)
const stepChoiceFieldIds = [[], [], [], []];
const touchedChoiceFields = new Set();

personalityForm?.addEventListener("change", (event) => {
  const step = event.target.closest?.(".diagnosis-step");
  if (!step || !step.classList.contains("active")) return;
  if (!event.target.matches("select, input[type='date'], input[type='time']")) return;
  touchedChoiceFields.add(event.target.id);
  const requiredIds = stepChoiceFieldIds[diagnosisStepIndex] || [];
  if (requiredIds.length && requiredIds.every((id) => touchedChoiceFields.has(id))) queueDiagnosisAutoAdvance();
});

personalityForm?.addEventListener("focusin", (event) => {
  // 다른 입력을 만지기 시작하면 예약된 자동 진행을 취소한다 (change가 다시 예약)
  if (event.target.matches("input, select, textarea")) cancelDiagnosisAutoAdvance();
});

goalSuggestionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!designGoal) return;
    const category = button.dataset.goalCategory;
    cancelDiagnosisAutoAdvance();
    setSelectedGoalCategory(category);
    applyGoalCategoryGuidance(category);
    designGoal.setCustomValidity("");
    updateGoalStepState();
    updateWizardSummary();
    designGoal.focus({ preventScroll: true });
  });
});

designGoal?.addEventListener("input", () => {
  cancelDiagnosisAutoAdvance();
  designGoal.setCustomValidity("");
  updateGoalStepState();
  updateWizardSummary();
});

applyGoalCategoryGuidance(selectedGoalCategory());
renderDiagnosisStep();

let appFeatureIndex = 0;
let appFeatureScrollFrame = 0;

function updateAppFeatureUi(index) {
  if (!appFeatureSlides.length) return;
  appFeatureIndex = Math.max(0, Math.min(index, appFeatureSlides.length - 1));
  const activeSlide = appFeatureSlides[appFeatureIndex];
  if (appFeatureTitle) appFeatureTitle.textContent = activeSlide?.dataset.featureTitle || "올리와 함께하는 앱";
  if (appFeatureCounter) appFeatureCounter.textContent = `${appFeatureIndex + 1} / ${appFeatureSlides.length}`;
  appFeatureDots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === appFeatureIndex;
    dot.classList.toggle("active", isActive);
    dot.setAttribute("aria-selected", String(isActive));
  });
}

function showAppFeature(index, { animate = true } = {}) {
  if (!appFeatureCarousel || !appFeatureSlides.length) return;
  const nextIndex = (index + appFeatureSlides.length) % appFeatureSlides.length;
  updateAppFeatureUi(nextIndex);
  appFeatureCarousel.scrollTo({ left: appFeatureCarousel.clientWidth * nextIndex, behavior: animate ? "smooth" : "auto" });
}

appFeaturePrev?.addEventListener("click", () => showAppFeature(appFeatureIndex - 1));
appFeatureNext?.addEventListener("click", () => showAppFeature(appFeatureIndex + 1));

appFeatureDots.forEach((dot) => {
  dot.addEventListener("click", () => showAppFeature(Number(dot.dataset.featureIndex || 0)));
});

appFeatureCarousel?.addEventListener("scroll", () => {
  window.cancelAnimationFrame(appFeatureScrollFrame);
  appFeatureScrollFrame = window.requestAnimationFrame(() => {
    if (!appFeatureCarousel.clientWidth) return;
    updateAppFeatureUi(Math.round(appFeatureCarousel.scrollLeft / appFeatureCarousel.clientWidth));
  });
});

appFeatureCarousel?.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    showAppFeature(appFeatureIndex - 1);
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    showAppFeature(appFeatureIndex + 1);
  }
});

updateAppFeatureUi(0);

menuButton?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    mainNav?.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "메뉴 열기");
  });
});

function setActiveSectionLink(hash) {
  const activeTargets = hash === "#top" || !hash ? ["#top"] : hash === "#firstStep" ? ["#designFlow"] : [hash];
  sectionNavLinks.forEach((link) => {
    const isActive = activeTargets.includes(link.getAttribute("href"));
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function getPageView(hash) {
  if (hash === "#appTour") return "app";
  if (hash === "#pricing") return "pricing";
  if (hash === "#designFlow" || hash === "#firstStep") return "trial";
  return "home";
}

function showPageView(hash, scrollToTarget = false) {
  const normalizedHash = hash || "#top";
  const pageView = getPageView(normalizedHash);
  document.body.dataset.pageView = pageView;
  if (pageView === "pricing") sendFunnelEvent("pricing_viewed");

  pageViewSections.forEach((section) => {
    section.hidden = section.dataset.pageView !== pageView;
  });

  const showingFirstStep = normalizedHash === "#firstStep";
  const designFlowSection = document.querySelector("#designFlow");
  designFlowSection?.classList.toggle("showing-first-step", showingFirstStep);
  if (showingFirstStep) planPreviewPanel?.classList.add("is-ready");
  if (pageView === "trial" && !showingFirstStep) {
    planPreviewPanel?.classList.remove("is-ready");
    if (diagnosisSteps.length) sendFunnelEvent(`step${diagnosisStepIndex + 1}_enter`);
  }

  setActiveSectionLink(normalizedHash);

  if (scrollToTarget) {
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
  }
}

window.addEventListener("hashchange", () => showPageView(window.location.hash, true));
window.addEventListener("load", () => {
  if (window.location.hash) window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
});
// OAuth 콜백이 붙인 쿼리는 유지하고 가격표만 복원한다. 결제는 다시 직접 선택해야 한다.
if (pricingProCard && new URLSearchParams(location.search).get("resumePricing") === "1") {
  const url = new URL(location.href);
  url.searchParams.delete("resumePricing");
  url.hash = "pricing";
  history.replaceState(null, "", url);
}
const resumedPendingGoal = restorePendingGoalDraft();
if (pricingAppReturn) pricingAppReturn.hidden = new URLSearchParams(location.search).get("from") !== "ollie";
showPageView(resumedPendingGoal ? "#designFlow" : window.location.hash || "#top", resumedPendingGoal || Boolean(window.location.hash));

function getGoalKind(goal) {
  const text = goal.toLowerCase();
  if (text.includes("토익") || text.includes("시험") || text.includes("자격증")) return "exam";
  if (text.includes("운동") || text.includes("다이어트") || text.includes("체지방")) return "fitness";
  if (text.includes("취업") || text.includes("이직") || text.includes("포트폴리오")) return "career";
  if (text.includes("독서") || text.includes("습관")) return "habit";
  if (text.includes("저축") || text.includes("돈")) return "money";
  return "project";
}

function getGoalPlanTemplates(goal) {
  const kind = getGoalKind(goal);
  const templates = {
    exam: {
      firstAction: "단어 40개 + LC 1세트",
      weekTitle: "이번 주에는 공부 시간을 고정합니다",
      weekPlan: ["평일 같은 시간에 단어 40개를 먼저 끝냅니다.", "LC와 RC를 하루씩 번갈아 배치합니다.", "주말에는 오답만 모아 약한 유형을 다시 풉니다."],
      pace: "남은 기간 52일 · 현재 페이스 안정",
    },
    fitness: {
      firstAction: "20분 걷기 + 식사 기록 1개",
      weekTitle: "이번 주에는 운동보다 기록을 먼저 안정화합니다",
      weekPlan: ["평일 3일은 짧은 유산소부터 시작합니다.", "식사 기록은 완벽함보다 빠짐없는 체크를 우선합니다.", "주말에는 체중보다 컨디션 변화를 확인합니다."],
      pace: "남은 기간 52일 · 초반 루틴 형성 중",
    },
    career: {
      firstAction: "포트폴리오 목차 3개 정리",
      weekTitle: "이번 주에는 결과물의 뼈대를 먼저 만듭니다",
      weekPlan: ["첫날은 지원 직무와 필요한 증거를 정리합니다.", "중간에는 대표 프로젝트 1개를 완성도 있게 다듬습니다.", "주말에는 피드백 받을 버전을 만듭니다."],
      pace: "남은 기간 52일 · 산출물 중심 진행",
    },
    habit: {
      firstAction: "20분 실행 + 체크인 1회",
      weekTitle: "이번 주에는 반복 가능한 최소 단위를 찾습니다",
      weekPlan: ["하루 목표를 20분 이하로 유지합니다.", "못한 날은 다음 날 2배로 만들지 않고 다시 시작합니다.", "완료 후 한 줄 기록으로 흐름을 남깁니다."],
      pace: "남은 기간 52일 · 반복 안정화 중",
    },
    money: {
      firstAction: "이번 주 지출 3개 분류",
      weekTitle: "이번 주에는 돈의 흐름을 먼저 보이게 합니다",
      weekPlan: ["고정비와 변동비를 한 번에 분리합니다.", "작은 절약 목표를 하루 단위로 배치합니다.", "주말에는 목표 금액 대비 현재 위치를 확인합니다."],
      pace: "남은 기간 52일 · 추적 루틴 형성 중",
    },
    project: {
      firstAction: "작업 범위 3개로 나누기",
      weekTitle: "이번 주에는 시작 가능한 단위로 쪼갭니다",
      weekPlan: ["가장 작은 첫 산출물을 정의합니다.", "평일에는 30분 단위 실행을 반복합니다.", "주말에는 다음 주에 넘길 일을 다시 정렬합니다."],
      pace: "남은 기간 52일 · 실행 단위 정리 중",
    },
  };
  return templates[kind];
}

// ===== 올리와 나눈 대화 로그 (omwChatLog · 날짜별 턴 배열) =====

/* 보관 상한. 스펙 4장의 "무료 90일" 정책을 클라이언트에서도 그대로 지킨다. 턴 상한은
   localStorage가 터지지 않게 하는 안전장치다 — 둘 중 먼저 걸리는 쪽이 이긴다. */
const CHAT_LOG_MAX_DAYS = 90;
const CHAT_LOG_MAX_TURNS = 500;
// 컨텍스트로 함께 보내는 최근 턴 수(스펙 6장). 서버도 같은 상한으로 한 번 더 자른다.
const CHAT_CONTEXT_TURNS = 6;
const CHAT_CONTEXT_TURN_CHARS = 180;

/* 감정 태그 → 표정 이미지. 표정 8종 에셋이 나오기 전까지는 기존 4종에 매핑한다(D트랙).
   서버가 이미 8종으로 정규화해 주지만, 오래된 로그나 손댄 저장소를 대비해 여기서도
   모르는 값은 평온으로 떨어뜨린다. */
const CHAT_EMOTION_FACES = {
  평온: "assets/ollie-action.webp",
  기쁨: "assets/ollie-celebrate.webp",
  뿌듯함: "assets/ollie-celebrate.webp",
  슬픔공감: "assets/ollie-comfort.webp",
  피곤위로: "assets/ollie-comfort.webp",
  불안공감: "assets/ollie-comfort.webp",
  부끄러움: "assets/ollie-action.webp",
  결심: "assets/ollie-action.webp",
};
const DEFAULT_CHAT_EMOTION = "평온";

function normalizeChatEmotion(value) {
  return Object.hasOwn(CHAT_EMOTION_FACES, value) ? value : DEFAULT_CHAT_EMOTION;
}

function chatEmotionFace(emotion) {
  return CHAT_EMOTION_FACES[normalizeChatEmotion(emotion)];
}

function readChatLog() {
  const stored = readStorageObject(CHAT_LOG_KEY, {});
  const days = stored && typeof stored.days === "object" && stored.days ? stored.days : {};
  return { version: 1, days };
}

/* 90일이 지난 날짜를 통째로 버리고, 그래도 500턴이 넘으면 오래된 날부터 더 버린다.
   기록을 남기는 기능이라 상한이 없으면 저장소가 조용히 가득 찬다. */
function pruneChatLog(log) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - CHAT_LOG_MAX_DAYS);
  const cutoffKey = getLocalDateKey(cutoff);
  const days = {};
  for (const key of Object.keys(log.days).sort()) {
    if (key < cutoffKey) continue;
    const turns = Array.isArray(log.days[key]) ? log.days[key] : [];
    if (turns.length) days[key] = turns;
  }

  let total = Object.values(days).reduce((sum, turns) => sum + turns.length, 0);
  for (const key of Object.keys(days).sort()) {
    if (total <= CHAT_LOG_MAX_TURNS) break;
    const excess = total - CHAT_LOG_MAX_TURNS;
    if (days[key].length <= excess) {
      total -= days[key].length;
      delete days[key];
    } else {
      days[key] = days[key].slice(excess);
      total -= excess;
    }
  }
  return { version: 1, days };
}

function readChatTurns(dateKey = getTodayKey()) {
  const turns = readChatLog().days[dateKey];
  return Array.isArray(turns) ? turns : [];
}

function appendChatTurn(turn) {
  const log = readChatLog();
  const todayKey = getTodayKey();
  const turns = Array.isArray(log.days[todayKey]) ? log.days[todayKey] : [];
  const stored = {
    role: turn.role === "ollie" ? "ollie" : "user",
    text: String(turn.text || "").slice(0, 500),
    at: Date.now(),
  };
  if (turn.headline) stored.headline = String(turn.headline).slice(0, 60);
  if (turn.role === "ollie") stored.emotion = normalizeChatEmotion(turn.emotion);
  if (turn.safety) stored.safety = String(turn.safety).slice(0, 20);
  if (turn.usedDiary) stored.usedDiary = true;
  log.days[todayKey] = [...turns, stored];
  writeStorageObject(CHAT_LOG_KEY, pruneChatLog(log));
  return stored;
}

/* 기본 대화는 오늘의 일반 대화만 이어 간다. 다이어리 참고를 끈 뒤에는 지난 답에
   인용된 일기가 대화 이력을 통해 다시 전송되지 않도록 해당 턴을 제외한다. */
function collectChatHistory(useDiary = false) {
  const today = getTodayKey();
  const since = shiftDateKey(today, -6);
  const turns = useDiary ? Object.entries(readChatLog().days)
    .filter(([date, messages]) => date >= since && date <= today && Array.isArray(messages))
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([date, messages]) => messages.map((turn) => ({ ...turn, date }))) : readChatTurns().filter((turn) => !turn.usedDiary);
  return turns
    .slice(-CHAT_CONTEXT_TURNS)
    .map((turn) => ({ role: turn.role === "ollie" ? "ollie" : "user", text: String(turn.text || "").slice(0, CHAT_CONTEXT_TURN_CHARS), ...(useDiary && { date: turn.date }) }))
    .filter((turn) => turn.text.trim());
}

function collectChatDiary(bundle, today, journey = ollieJourney(bundle, today)) {
  const entries = [];
  const activity = [];
  for (let offset = 0; offset < 7; offset++) {
    const date = shiftDateKey(today, -offset);
    const { memory, items, total, completed, goalTotal, goalCompleted, seconds } = ollieDay(bundle, date);
    if (memory && entries.length < 3) {
      const note = String(memory.note || "").trim().slice(0, 160);
      const mood = memory.mood === "custom" ? String(memory.customMood || "").slice(0, 20)
        : memory.mood && memory.mood !== "none" && memoryMoodMeta[normalizeMemoryMood(memory.mood)]?.label;
      if (note || mood) entries.push({ date, note, ...(mood && { mood }) });
    }
    if (activity.length < 3 && (!offset || total)) {
      const row = { date, total, completed, goalTotal, goalCompleted, focusSeconds: seconds };
      for (const key of ["checked", "unchecked"]) {
        const list = items.filter((task) => task.done === (key === "checked")).slice(0, 4);
        row[key] = list.map((task) => String(task.text).slice(0, 40));
        row[key + "Info"] = list.map((task) => ({
          kind: task.kind, ...(/^([01]\d|2[0-3]):[0-5]\d$/.test(task.time) && { time: task.time }),
          ...(task.seconds && { focusSeconds: task.seconds }),
        }));
      }
      activity.push(row);
    }
  }
  return { today, entries, activity,
    ...(journey.total && { journey: { total: journey.total, completed: journey.completed,
      place: getCompanionStage(journey.percent).title } }) };
}

function chatDateFromKey(key) {
  const [year, month, day] = String(key || "").split("-").map(Number);
  if (!year || !month || !day) return new Date();
  return new Date(year, month - 1, day);
}

function shiftDateKey(key, deltaDays) {
  const date = chatDateFromKey(key);
  date.setDate(date.getDate() + deltaDays);
  return getLocalDateKey(date);
}

function daysBetweenDateKeys(fromKey, toKey) {
  return getCalendarDayDifference(chatDateFromKey(toKey), chatDateFromKey(fromKey));
}

/* 보관 상한에 걸려 사라질 기록을 미리 알리기 위한 계산(스펙 4장). 조용히 지워지면
   그건 유저에게 데이터 손실이지 정책이 아니다. 기기를 넘어 간직하는 길은 C5 다이어리
   북이 맡으므로, 이 안내가 그 전환의 진입점이 된다. */
const CHAT_RETENTION_WARN_DAYS = 14;
const CHAT_RETENTION_WARN_TURNS = 450;

function readChatRetentionStatus(log = readChatLog(), todayKey = getTodayKey()) {
  const days = Object.entries(log.days)
    .filter(([, turns]) => Array.isArray(turns) && turns.length)
    .map(([key, turns]) => ({ key, turns: turns.length, remainingDays: CHAT_LOG_MAX_DAYS - daysBetweenDateKeys(key, todayKey) }))
    .sort((a, b) => a.key.localeCompare(b.key));
  const totalTurns = days.reduce((sum, day) => sum + day.turns, 0);
  return {
    totalTurns,
    totalDays: days.length,
    oldestKey: days[0]?.key || "",
    // 이미 0 이하인 날은 다음 저장 때 prune이 걷어 간다. 남은 날이 짧은 순으로 준다.
    expiring: days.filter((day) => day.remainingDays <= CHAT_RETENTION_WARN_DAYS),
    turnsUntilCap: Math.max(0, CHAT_LOG_MAX_TURNS - totalTurns),
    nearTurnCap: totalTurns >= CHAT_RETENTION_WARN_TURNS,
  };
}

/* 자동 치어링(축하·위로)은 유료 재화를 쓰지 않으므로 크레딧 게이트를 지나지 않는다.
   대신 서버가 하루 각 1회로 상한을 걸고, 초과분은 CHEER_LIMIT_REACHED로 돌려준다. */
async function requestCompanionReply(message, { eventType = "chat", history = null, useDiary = false, scope = diaryScope() } = {}) {
  const isCheer = eventType !== "chat";
  if (isCheer && (aiUsageState?.plan || authUiState.user?.plan) !== "pro") return null;
  if (!isCheer && !(await ensureAiActionAvailable("companion_chat"))) {
    const error = new Error("올리와 대화할 수 있는 AI 크레딧을 확인해 주세요.");
    error.code = "AI_CREDIT_UNAVAILABLE";
    throw error;
  }
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 60000);
  const requestId = newAiRequestId("companion_chat");

  try {
    const bundle = getPlanBundle();
    const companionState = getCompanionState();
    if (scope !== diaryScope()) throw new Error("대화 중인 계정이 바뀌었어요.");
    const withDiary = !isCheer && useDiary && hasChatDiaryConsent();
    if (useDiary && !withDiary) throw new Error("다이어리 참고 설정이 바뀌었어요. 다시 보내주세요.");
    const today = getTodayKey();
    const journey = withDiary ? ollieJourney(bundle, today) : null;
    const diary = withDiary ? collectChatDiary(bundle, today, journey) : null;
    const day = bundle.plan.goal ? resolvePlanDayForDate(bundle.plan, bundle.state, today, bundle.schedule.length) : 0;
    const dayPlan = day ? bundle.schedule[day - 1] : null;
    const completion = withDiary ? ollieDay(bundle, today)
      : isCheer && dayPlan ? getDayCompletion(dayPlan, bundle.state.checkedByDay) : null;
    const response = await fetch(apiUrl("/api/ai/companion-chat"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-Request-ID": requestId },
      credentials: "include",
      body: JSON.stringify({
        message: String(message).slice(0, 500),
        eventType,
        ...(withDiary && { includeDiary: true }),
        /* 치어링은 유저가 말을 건 대화가 아니라 자동 반응이라 지난 턴을 싣지 않는다.
           호출부가 history를 넘기는 이유는 이번 말이 이미 로그에 쌓인 뒤라서다 —
           그대로 모으면 방금 한 말이 "이전 대화"에 한 번 더 들어간다. */
        history: isCheer ? [] : (history || collectChatHistory(withDiary)),
        context: {
          ...(!isCheer && { goal: String(bundle.plan?.goal || (withDiary && bundle.state.diaryGoal) || "").slice(0, 200) }),
          ...(!isCheer && companionState.lastEnergyCheckInDate === today && { energy: companionState.energy }),
          ...(completion?.total > 0 && { todayCompletion: completion.percent }),
          ...(journey?.total && { streakDays: journey.streak }),
          ...(diary && { diary }),
          /* 성향 프로필(생년월일·MBTI)이 사라져 개인화에 남는 것은 계획 스타일뿐이다.
             그 값은 수동 온보딩의 준비도 답에서 나온다(getManualPlanStyle). */
          ...(!isCheer && { personalization: { planningStyle: String(bundle.plan?.style || "").slice(0, 80) } }),
        },
      }),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    if (scope !== diaryScope()) throw new Error("대화 중인 계정이 바뀌었어요.");
    applyUsageFromApiResult(result);

    if (!response.ok) {
      const error = new Error(result.error || "올리가 답을 만들지 못했어요.");
      error.status = response.status;
      error.code = result.code || "";
      throw error;
    }
    const reply = String(result.reply || "").trim();
    if (!reply) throw new Error("올리가 답을 만들지 못했어요.");
    // 위기 고정 응답은 서버가 에너지를 쓰지 않고 내려보낸다. 차감 퍼널 이벤트도 남기지 않는다.
    const safety = String(result.safety || "");
    if (!isCheer && !safety) sendFunnelEvent("ai_credit_charged");
    return {
      reply,
      headline: String(result.headline || "").trim(),
      emotion: normalizeChatEmotion(result.emotion),
      safety,
    };
  } catch (error) {
    if (error.name === "AbortError") throw new Error("올리의 답이 늦어지고 있어요. 잠시 후 다시 말 걸어주세요.");
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

// ===== 올리 치어링: 완료 축하 · 미완료 위로 (하루 각 1회 · 에너지 미차감) =====
const CHEER_STATE_KEY = "omwCheerState";
const cheerRequestsInFlight = new Set();

function cheerCompletedDay(bundle) {
  const day = ollieDay(bundle);
  // 자동 응원에는 직접 쓴 일정이나 그 개수를 전송하지 않는다.
  if (day.total && day.total === day.completed && day.total === day.dayPlan?.tasks.length) {
    triggerOllieCheer("celebrate", { total: day.total });
  }
}

const LOCAL_CHEER_COPY = {
  celebrate: [
    { headline: "오늘 전부 해냈어요!", reply: "정한 일정을 끝까지 해낸 하루예요. 이 흐름, 올리가 꼭 기억해둘게요. 내일도 같은 시간에 만나요!" },
    { headline: "완주 축하해요!", reply: "오늘 계획을 모두 완료했어요. 스스로 정한 약속을 지킨 하루라서 더 값져요. 오늘의 기분을 기록 탭에 남겨볼까요?" },
    { headline: "대단해요, 올클리어!", reply: "오늘의 체크가 전부 채워졌어요. 이런 날이 하나씩 쌓여서 목표까지 가는 거예요. 푹 쉬어요, 내일도 함께해요!" },
  ],
  comfort: [
    { headline: "괜찮아요, 다시 가요.", reply: "놓친 일정은 실패가 아니라 조정 신호예요. 아래 회복 버튼으로 내일 계획에 가볍게 다시 담아볼까요?" },
    { headline: "오늘은 여기까지도 충분해요.", reply: "다 못한 날도 우리 여정의 일부예요. 5분짜리 가장 작은 행동 하나만 다시 시작해도 흐름은 이어져요." },
  ],
};

function cheerKicker(eventType) {
  return eventType === "celebrate" ? "OLLIE CHEER · 오늘의 축하" : "OLLIE CHEER · 다시 시작 응원";
}

function cheerImage(eventType) {
  return eventType === "celebrate" ? "assets/ollie-celebrate.webp" : "assets/ollie-comfort.webp";
}

function readCheerState() {
  const state = readStorageObject(CHEER_STATE_KEY, {});
  return state.date === getTodayKey() ? state : { date: getTodayKey() };
}

/* 치어링은 AI 응답이 도착한 시점에 저절로 뜬다 — 완료 체크나 페이지 진입에서
   몇 초 뒤다. 그래서 시선을 끌어가지 않는다: 열려 있는 대화 시트를 닫지도,
   말풍선으로 강제 스크롤하지도 않는다. 읽던 화면이 제멋대로 끌려가는 편이
   축하를 놓치는 것보다 나쁘다. 코치 카드에 남으므로 나중에 봐도 된다.
   "대화에서 남은 한마디"(#memoryConversation)에는 쓰지 않는다. 그 카드는
   companion_dialogue 이벤트만 읽는 renderMemoryCards가 소유하고 있어서,
   여기서 넣어도 숨김이 풀리지 않고 다음 렌더에 바로 덮인다. */
function displayCheer(eventType, cheer) {
  showOllieReaction(cheer.reply, cheer.headline, { stealFocus: false });
  // 완료 오버레이가 아직 떠 있으면 방금 도착한 축하 문구로 갈아 끼운다.
  if (eventType === "celebrate") updateOllieCelebrationMessage(cheer.reply);
  if (dailyCoachKicker) dailyCoachKicker.textContent = cheerKicker(eventType);
  if (dailyCoachTitle) dailyCoachTitle.textContent = cheer.headline;
  if (dailyCoachMessage) dailyCoachMessage.textContent = cheer.reply;
  setImageSource(dailyCoachImage, cheerImage(eventType));
  announce(cheer.reply);
}

/* 축하·위로를 AI로 시도하고, 실패(비로그인·상한 도달·오류)하면 로컬 문구로 조용히 대체한다.
   에너지는 차감하지 않으며, 표시 여부는 로컬에서도 하루 각 1회로 제한한다 (서버 상한과 이중 안전망). */
async function triggerOllieCheer(eventType, detail = {}) {
  if (!document.body.classList.contains("execution-page")) return;
  if (!LOCAL_CHEER_COPY[eventType]) return;
  if (readCheerState()[eventType]) return;
  if (cheerRequestsInFlight.has(eventType)) return;
  cheerRequestsInFlight.add(eventType);

  const pool = LOCAL_CHEER_COPY[eventType];
  const fallback = pool[Math.floor(Math.random() * pool.length)];
  let cheer = fallback;
  let source = "local";
  const message =
    eventType === "celebrate"
      ? `오늘 계획 ${detail.total || "전부"}개를 방금 모두 완료했어요!`
      : `지난 접속에서 일정 ${detail.missedCount || "몇"}개를 완료하지 못했어요.`;

  // AI 치어링은 로그인 회원에게만 시도한다 (서버가 401을 반환하므로 게스트는 바로 로컬 문구)
  if (authUiState.user) {
    try {
      const response = await requestCompanionReply(message, { eventType });
      if (!response) { cheerRequestsInFlight.delete(eventType); return; }
      const { reply, headline } = response;
      cheer = { reply, headline: headline || fallback.headline };
      source = "ai";
    } catch (error) {
      /* 하루 상한(CHEER_LIMIT_REACHED)·네트워크 오류 → 로컬 문구로 대체 */
    }
  }
  cheerRequestsInFlight.delete(eventType);

  if (eventType === "celebrate") {
    const day = ollieDay(getPlanBundle());
    if (!day.total || day.completed !== day.total) return;
  }
  const nextState = readCheerState();
  if (nextState[eventType]) return;
  nextState[eventType] = { headline: cheer.headline, reply: cheer.reply, source, at: new Date().toISOString() };
  writeStorageObject(CHEER_STATE_KEY, nextState);
  displayCheer(eventType, cheer);
  trackCompanionEvent("ollie_cheer_shown", { eventType, source });
}

/* 결과 화면의 "올리가 이해한 내용" 카드. 유저가 직접 담은 값만 되읽어 준다 —
   AI가 조건을 추론하던 시절의 실현 가능성 판정과 조정안은 함께 걷어냈다. */
function renderDraftUnderstanding(preview) {
  const input = collectManualPlanInput();
  const namedTasks = input.tasks.filter((task) => String(task.text || "").trim());
  const totalMinutes = namedTasks.reduce((sum, task) => sum + (Number(task.minutes) || 0), 0);
  if (understoodGoal) understoodGoal.textContent = input.goal;
  if (understoodMaterial) {
    understoodMaterial.textContent = input.resources || "따로 정한 자료 없음";
  }
  if (understoodAvailability) {
    understoodAvailability.textContent = `${input.days.join("·") || "실행 요일 미선택"} · 하루 약 ${totalMinutes}분`;
  }
  if (understoodExclusions) {
    const restDays = MANUAL_DAY_NAMES.filter((day) => !input.days.includes(day));
    understoodExclusions.textContent = restDays.length ? `${restDays.join("·")}요일은 계획된 휴식` : "쉬는 요일 없음";
  }
  if (understoodIntensity) {
    understoodIntensity.textContent = `${input.readiness} · 할 일 ${namedTasks.length}개 · ${input.period}일`;
  }
  if (understoodAssumptions) {
    understoodAssumptions.textContent = input.outcome || (preview.assumptions || []).join(" · ") || "직접 담은 내용만 계획에 들어갔어요.";
  }
  if (roadmapNextInfo) {
    const nextInfo = [];
    if (!input.outcome) nextInfo.push("끝났을 때 어떤 상태이고 싶은지");
    if (!input.resources) nextInfo.push("꼭 쓰고 싶은 자료가 있는지");
    nextInfo.push("쉬어야 하는 요일이나 기간");
    roadmapNextInfo.textContent = nextInfo.join(" · ");
  }
}

function renderAiPreview(preview) {
  const roadmapPhases = Array.isArray(preview.fullSchedule) ? preview.fullSchedule : [];
  const finalPhase = roadmapPhases.at(-1);
  if (roadmapSuccessCriterion) {
    roadmapSuccessCriterion.textContent = finalPhase?.successMetric || preview.weekTitle || "첫 결과를 직접 확인할 수 있는 상태";
  }
  if (roadmapReality) {
    roadmapReality.textContent = String(preview.feasibilitySummary || preview.coachMessage || "현재 조건에서 시작할 수 있는 길로 정리했어요.").slice(0, 240);
  }
  if (planningStyle) {
    const compactStyle = String(preview.planningStyle || "맞춤 실행형")
      .split(/[:：·\n]/, 1)[0]
      .replace(/\s*계획\s*$/, "")
      .trim();
    planningStyle.textContent = compactStyle.slice(0, 18) || "맞춤 실행형";
  }
  if (previewOutcome) previewOutcome.textContent = preview.personalitySummary;
  if (previewApproach) previewApproach.textContent = `${preview.planningStyle}으로 시작하고, 첫 행동은 "${preview.firstAction}"으로 잡습니다.`;
  if (aiPreviewTitle) aiPreviewTitle.textContent = preview.weekTitle;
  if (aiPreviewList) {
    const items = (preview.weekPlan || []).map((item) => {
      const listItem = document.createElement("li");
      listItem.textContent = item;
      return listItem;
    });
    aiPreviewList.replaceChildren(...items);
  }
  if (aiCoachMessage) aiCoachMessage.textContent = preview.coachMessage;
  if (previewPersonality) previewPersonality.textContent = preview.personalitySummary;
  if (previewStyle) previewStyle.textContent = preview.planningStyle;
  if (previewAction) previewAction.textContent = preview.firstAction;
  const todayItems = Array.isArray(preview.todaySchedule) ? preview.todaySchedule : [];
  if (previewDuration) previewDuration.textContent = todayItems[0]?.durationMinutes ? `${todayItems[0].durationMinutes}분` : "15분";
  if (previewCompletionRule) previewCompletionRule.textContent = todayItems[0]?.completionRule || "작게 시작하고 완료 표시까지 남겨요.";
  if (aiTodaySchedule) {
    const items = todayItems.map((item) => {
      const row = document.createElement("li");
      const time = document.createElement("time");
      const copy = document.createElement("div");
      const task = document.createElement("strong");
      const rule = document.createElement("small");
      time.textContent = item.time || "오늘";
      task.textContent = item.task || "작은 행동 시작하기";
      rule.textContent = `${Number(item.durationMinutes) || 5}분 · ${item.completionRule || "완료 체크 남기기"}`;
      copy.append(task, rule);
      row.append(time, copy);
      return row;
    });
    aiTodaySchedule.replaceChildren(...items);
  }
  if (aiVisibleWeekPlan) {
    // 시안의 "첫 7일 미리보기": 하루 한 줄(Day N · 할 일 · 소요 시간)로만 보여주고,
    // 항목별 완료 기준·출처는 "내 계획 자세히 보기"에서 확인합니다.
    const firstWeek = Array.isArray(preview.firstWeekSchedule) ? preview.firstWeekSchedule : [];
    const items = (firstWeek.length ? firstWeek : (preview.weekPlan || []).map((item, index) => ({
      dayNumber: index + 1,
      dayLabel: `Day ${index + 1}`,
      isRestDay: false,
      items: [{ type: "ACTION", title: item, durationMinutes: 0 }],
    }))).map((day, index) => {
      const row = document.createElement("li");
      row.dataset.day = String(index + 1);
      const dayLabel = document.createElement("b");
      const title = document.createElement("p");
      const duration = document.createElement("time");
      const dayItems = Array.isArray(day.items) ? day.items.filter((item) => item?.type !== "SYSTEM_RULE") : [];
      const lead = dayItems[0];
      dayLabel.textContent = day.dayLabel || `Day ${day.dayNumber || index + 1}`;
      if (day.isRestDay || !lead) {
        row.dataset.rest = "true";
        title.textContent = "계획된 휴식일";
        duration.textContent = "휴식";
      } else {
        const extra = dayItems.length - 1;
        title.textContent = extra > 0 ? `${lead.title || "실행 항목"} 외 ${extra}개` : (lead.title || "실행 항목");
        const minutes = dayItems.reduce((total, item) => total + (Number(item.durationMinutes) || 0), 0);
        duration.textContent = minutes ? `${minutes}분` : "—";
      }
      row.append(dayLabel, title, duration);
      return row;
    });
    // 접힌 상태에서는 실행일부터 3개를 보여준다. 주 초가 휴식일이면 미리보기
    // 3줄이 전부 "계획된 휴식일"로 차서 계획이 비어 보이는 문제가 있었다.
    let previewSlots = 0;
    items.forEach((row) => {
      if (row.dataset.rest !== "true" && previewSlots < WEEK_PREVIEW_VISIBLE_DAYS) {
        row.dataset.collapsedVisible = "true";
        previewSlots += 1;
      }
    });
    if (!previewSlots) {
      items.slice(0, WEEK_PREVIEW_VISIBLE_DAYS).forEach((row) => { row.dataset.collapsedVisible = "true"; });
    }
    aiVisibleWeekPlan.replaceChildren(...items);
    syncWeekPreviewToggle(items.length);
  }
  if (aiGoalRoadmap) {
    // 시안의 "전체 로드맵": 번호가 붙은 가로 스텝퍼. 단계당 제목 · 기간 · 세부 두 줄.
    const items = roadmapPhases.map((item, index) => {
      const row = document.createElement("li");
      const badge = document.createElement("b");
      const title = document.createElement("strong");
      const period = document.createElement("em");
      const focus = document.createElement("small");
      const metric = document.createElement("small");
      badge.textContent = String(index + 1);
      title.textContent = item.phase || `${index + 1}단계`;
      period.textContent = item.days ? `(${item.days})` : "";
      focus.textContent = item.focus || "실행 흐름 만들기";
      metric.textContent = item.successMetric || "완료 여부 확인";
      row.append(badge, title, period, focus, metric);
      if (index === 0) row.dataset.current = "true";
      return row;
    });
    aiGoalRoadmap.replaceChildren(...items);
    // 게스트 미리보기에는 fullSchedule이 없다(서버가 유료 경계로 제거). 단계를
    // 지어내는 대신 카드를 잠금 상태로 둔다.
    const locked = items.length === 0;
    aiGoalRoadmap.hidden = locked;
    aiGoalRoadmap.closest(".plan-roadmap-card")?.toggleAttribute("data-locked", locked);
    if (roadmapLockedNote) roadmapLockedNote.hidden = !locked;
  }
  if (roadmapDeadline) roadmapDeadline.textContent = roadmapDeadlineLabel(roadmapPhases);
  if (preview.dashboard) {
    if (dashboardGoalPreview) dashboardGoalPreview.textContent = preview.dashboard.goal;
    if (dashboardProgressValue) dashboardProgressValue.textContent = `${preview.dashboard.progress}%`;
    if (dashboardProgressBar) dashboardProgressBar.style.width = `${preview.dashboard.progress}%`;
    if (dashboardPaceText) dashboardPaceText.textContent = preview.dashboard.pace;
  }
  renderDraftUnderstanding(preview);
}

/* "전체 로드맵" 옆의 기한 표시. 마지막 단계의 기간을 쓰고, 없으면 유저가 고른
   전체 기간을 쓴다. 둘 다 없으면 아무것도 쓰지 않는다 — 날짜를 지어내지 않는다.
   완료 희망일(#targetDate)을 날짜로 보여주던 분기는 수동 빌더가 그 입력을 받지
   않게 되면서 도달할 수 없어졌다(collectManualPlanInput에 targetDate가 없다). */
function roadmapDeadlineLabel(roadmapPhases) {
  const finalDays = roadmapPhases.at(-1)?.days || "";
  if (finalDays) return `(총 ${finalDays})`;
  // 단계가 잠긴 게스트 화면에서도 기간만큼은 사실대로 보여준다.
  const periodDays = Number(goalPeriodInput?.value) || 0;
  return periodDays ? `(총 ${periodDays}일)` : "";
}

const WEEK_PREVIEW_VISIBLE_DAYS = 3;

function syncWeekPreviewToggle(totalDays = 0) {
  if (!weekPreviewToggle || !aiVisibleWeekPlan) return;
  const expanded = aiVisibleWeekPlan.dataset.expanded === "true";
  weekPreviewToggle.hidden = totalDays <= WEEK_PREVIEW_VISIBLE_DAYS;
  weekPreviewToggle.setAttribute("aria-expanded", String(expanded));
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = expanded ? "↑" : "→";
  weekPreviewToggle.replaceChildren(
    document.createTextNode(expanded ? `${WEEK_PREVIEW_VISIBLE_DAYS}일만 보기 ` : `전체 ${totalDays}일 보기 `),
    arrow,
  );
}

weekPreviewToggle?.addEventListener("click", () => {
  if (!aiVisibleWeekPlan) return;
  aiVisibleWeekPlan.dataset.expanded = String(aiVisibleWeekPlan.dataset.expanded !== "true");
  syncWeekPreviewToggle(aiVisibleWeekPlan.children.length);
});

function openFirstStepResult() {
  planPreviewPanel?.classList.add("is-ready");
  if (window.location.hash === "#firstStep") {
    showPageView("#firstStep", true);
  } else {
    window.location.hash = "firstStep";
  }
  window.setTimeout(() => planPreviewPanel?.focus({ preventScroll: true }), 80);
}

// 마지막 단계의 "내 계획 완성하기"는 AI가 아니라 수동 저장으로 간다.
let manualSavePending = false;

function submitManualPlan() {
  if (manualSavePending) return;
  if (!personalityForm?.reportValidity()) return;
  manualSavePending = true;
  try {
    saveManualPlan();
  } finally {
    manualSavePending = false;
  }
}

// click에서 기본 동작을 막으므로 submit은 Enter 키 경로에서만 발생한다 (이중 저장 없음).
aiPreviewButton?.addEventListener("click", (event) => {
  event.preventDefault();
  submitManualPlan();
});

personalityForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (diagnosisSteps.length && diagnosisStepIndex < diagnosisSteps.length - 1) {
    if (canLeaveDiagnosisStep()) advanceDiagnosisStep();
    return;
  }
  if (event.submitter && event.submitter !== aiPreviewButton) return;
  submitManualPlan();
});

// 수동 빌더 입력은 미리보기만 로컬로 갱신한다 (AI 호출 없음).
[
  goalPeriodInput, routineReadinessInput, routineTimeInput, designGoal,
  designOutcomeInput, designResourcesInput, designWeekdayMinutesInput, designWeekendMinutesInput,
  ...designDayInputs,
].forEach(
  (field) => {
    field?.addEventListener("change", updateManualPreview);
    field?.addEventListener("input", updateWizardSummary);
  },
);

// 가능 시간과 실행 요일은 할 일 단계 상한의 근거다. 바뀌면 그 자리에서 다시 계산한다.
[designWeekdayMinutesInput, designWeekendMinutesInput, ...designDayInputs].forEach((field) => {
  field?.addEventListener("input", updateTaskBudgetHint);
  field?.addEventListener("change", updateTaskBudgetHint);
});

// 목표가 바뀌면 아직 손대지 않은 초안만 새 목표 유형에 맞춰 다시 채운다.
designGoal?.addEventListener("input", () => ensureBuilderTasks({ refreshIfUntouched: true }));
routineTimeInput?.addEventListener("change", () => {
  if (builderTasksTouched) return;
  ensureBuilderTasks({ force: true });
});

taskBuilderListElement?.addEventListener("input", (event) => {
  const row = event.target.closest?.(".task-builder-item");
  const field = event.target.dataset?.taskField;
  if (!row || !field) return;
  const index = Number(row.dataset.taskIndex);
  if (!builderTasks[index]) return;
  builderTasksTouched = true;
  builderTasks[index][field] = field === "minutes" ? Number(event.target.value) || 0 : event.target.value;
  if (field === "minutes") updateTaskBudgetHint();
  if (field === "text") updateWizardSummary();
});

taskBuilderListElement?.addEventListener("click", (event) => {
  const removeButton = event.target.closest?.("[data-task-remove]");
  if (!removeButton) return;
  const index = Number(removeButton.closest(".task-builder-item")?.dataset.taskIndex);
  if (!builderTasks[index]) return;
  builderTasksTouched = true;
  builderTasks.splice(index, 1);
  renderTaskBuilder();
});

addTaskButton?.addEventListener("click", () => {
  if (builderTasks.length >= 5) {
    showToast("할 일은 하루 5개까지가 좋아요. 작게 시작할수록 오래가요.");
    return;
  }
  builderTasksTouched = true;
  const times = getDesignTimes();
  builderTasks.push({ time: times[Math.min(builderTasks.length, times.length - 1)], text: "", minutes: 15, rule: "" });
  renderTaskBuilder();
  taskBuilderListElement?.querySelector(".task-builder-item:last-child [data-task-field='text']")?.focus();
});

refillTemplateButton?.addEventListener("click", () => {
  ensureBuilderTasks({ force: true });
  showToast("목표에 맞는 초안으로 다시 채웠어요. 자유롭게 고쳐주세요.");
});

minimalStartButton?.addEventListener("click", () => {
  const first = builderTasks.find((task) => String(task.text || "").trim()) || buildStarterTasks()[0];
  builderTasks = [{ ...first, minutes: Math.min(10, Number(first.minutes) || 10) }];
  builderTasksTouched = true;
  renderTaskBuilder();
  showToast("좋아요, 하루 10분 하나로 시작해요. 작은 시작이 제일 힘이 세요.");
});

draftAdjustButton?.addEventListener("click", () => {
  diagnosisStepIndex = Math.min(1, Math.max(0, diagnosisSteps.length - 1));
  renderDiagnosisStep();
  showPageView("#designFlow", true);
  history.replaceState(null, "", `${location.pathname}${location.search}#designFlow`);
  revealActiveDiagnosisStep();
});

ensureBuilderTasks();
updateManualPreview();

const adminDashboard = document.querySelector("#adminDashboard");
const memberTableBody = document.querySelector("#memberTableBody");
const memberCount = document.querySelector("#memberCount");
const refreshMembers = document.querySelector("#refreshMembers");
const loadMoreMembers = document.querySelector("#loadMoreMembers");

function escapeAccountText(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function formatAdminDate(value) {
  return value ? new Date(Number(value)).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" }) : "-";
}

/* 다음 페이지를 가리키는 KV 커서. null이면 마지막 페이지다. */
let adminMembersCursor = null;

async function loadAdminMembers({ append = false } = {}) {
  if (!memberTableBody) return;
  if (!append) {
    adminMembersCursor = null;
    memberTableBody.innerHTML = '<tr class="admin-empty-row"><td colspan="7">회원 정보를 불러오는 중입니다.</td></tr>';
  }
  if (loadMoreMembers) loadMoreMembers.disabled = true;
  try {
    /* 서버가 한 페이지씩 준다. 전 회원을 한 번에 읽으면 요청 하나에 붙는 왕복이
       회원 수에 비례해 늘어난다. */
    const query = append && adminMembersCursor ? `?cursor=${encodeURIComponent(adminMembersCursor)}` : "";
    const { users, cursor, total } = await accountRequest(`/api/admin/users${query}`);
    adminMembersCursor = cursor || null;
    /* total은 키 목록으로 센 전체 인원이다 — 지금 화면에 그린 수가 아니다. */
    if (memberCount) memberCount.textContent = `${Number.isFinite(total) ? total : users.length}명`;
    if (!users.length && !append) {
      memberTableBody.innerHTML = '<tr class="admin-empty-row"><td colspan="7">아직 가입한 회원이 없습니다.</td></tr>';
      if (loadMoreMembers) loadMoreMembers.hidden = true;
      return;
    }
    const rows = users
      .map((user) => {
        const usage = user.aiUsage;
        const effectivePlan = usage?.plan || user.plan || "expired";
        const planLabel = effectivePlan === "pro" ? "Pro" : "무료";
        const usageSummary = usage
          ? `오늘 ${usage.daily.used}/${usage.daily.limit} · ${effectivePlan === "trial" ? "체험" : "월"} ${usage.monthly.used}/${usage.monthly.limit}`
          : "사용량 확인 불가";
        const metricsSummary = usage
          ? `호출 ${usage.metrics.apiCalls}회 · 토큰 ${usage.metrics.totalTokens.toLocaleString("ko-KR")} · ${Number(usage.metrics.estimatedCostUsd || 0) > 0 ? `추정 $${Number(usage.metrics.estimatedCostUsd).toFixed(4)}` : "추정 비용 미설정"} · ${usage.policyVersion}`
          : "";
        return `<tr data-member-id="${escapeAccountText(user.id)}">
          <td><strong>${escapeAccountText(user.name)}</strong><small>${escapeAccountText(user.email || user.id)}</small></td>
          <td>${escapeAccountText(AUTH_PROVIDER_LABELS[user.provider] || user.provider)}</td>
          <td><span class="plan-pill ${effectivePlan === "pro" ? "pro" : "free"}">${planLabel}</span><small>${escapeAccountText(usageSummary)}</small>${metricsSummary ? `<small>${escapeAccountText(metricsSummary)}</small>` : ""}</td>
          <td>${formatAdminDate(user.createdAt)}</td><td>${formatAdminDate(user.lastLoginAt)}</td>
          <td>${user.role === "admin" ? "관리자" : "회원"}</td>
          <td><button type="button" data-member-action="plan" data-next-value="${effectivePlan === "pro" ? "expired" : "pro"}">${effectivePlan === "pro" ? "Pro 해제" : "Pro 전환"}</button>
          <button type="button" data-member-action="role" data-next-value="${user.role === "admin" ? "member" : "admin"}">${user.role === "admin" ? "관리자 해제" : "관리자 지정"}</button></td>
        </tr>`;
      })
      .join("");
    if (append) memberTableBody.insertAdjacentHTML("beforeend", rows);
    else memberTableBody.innerHTML = rows;
    if (loadMoreMembers) loadMoreMembers.hidden = !adminMembersCursor;
  } catch (error) {
    const message = `<tr class="admin-empty-row"><td colspan="7">${escapeAccountText(error.message)}</td></tr>`;
    /* 이어 붙이던 중 실패하면 이미 그린 회원을 지우지 않는다 — 목록이 통째로
       사라지는 것보다 끝에 오류 한 줄이 붙는 쪽이 낫다. */
    if (append) memberTableBody.insertAdjacentHTML("beforeend", message);
    else memberTableBody.innerHTML = message;
  } finally {
    if (loadMoreMembers) loadMoreMembers.disabled = false;
  }
}

const ADMIN_FUNNEL_LABELS = [
  ["visit_instagram", "방문 · 인스타그램"],
  ["first_diary_instagram", "첫 기록 · 인스타그램"],
  ["visit_facebook", "방문 · 페이스북"],
  ["first_diary_facebook", "첫 기록 · 페이스북"],
  ["visit_threads", "방문 · 스레드"],
  ["first_diary_threads", "첫 기록 · 스레드"],
  ["visit_youtube", "방문 · 유튜브"],
  ["first_diary_youtube", "첫 기록 · 유튜브"],
  ["first_diary_other", "첫 기록 · 그 외"],
  ["photo_start", "사진으로 시작하기 열기"],
  ["photo_first_diary", "사진으로 시작 · 첫 기록"],
  ["photo_pricing_viewed", "사진으로 시작 · 첫 기록 후 요금 안내"],
  ["photo_pro_cta_clicked", "사진으로 시작 · 첫 기록 후 Pro 클릭"],
  ["step1_enter", "온보딩 1단계 진입"],
  ["step2_enter", "온보딩 2단계 진입"],
  ["step3_enter", "온보딩 3단계 진입"],
  ["step4_enter", "온보딩 4단계 진입"],
  ["plan_complete", "계획 완성"],
  ["signup_gate_shown", "가입 안내 노출"],
  ["trial_start", "체험 시작 버튼"],
  ["trial_started", "체험 시작됨"],
  ["pricing_viewed", "요금 안내 확인"],
  ["pricing_plan_selected", "요금제 선택"],
  ["pro_cta_clicked", "Pro 버튼 클릭"],
  ["trial_credit_exhausted", "체험 크레딧 소진"],
  ["trial_completed", "체험 종료"],
  ["ai_credit_charged", "AI 크레딧 차감"],
  ["ai_credit_insufficient", "AI 크레딧 부족"],
  ["usage_details_opened", "사용량 상세 열람"],
];

async function loadAdminStats() {
  const stamp = document.querySelector("#adminStatsStamp");
  try {
    const stats = await accountRequest("/api/admin/stats");
    document.querySelectorAll("[data-stat]").forEach((element) => {
      const key = element.dataset.stat;
      if (key === "providers") {
        element.textContent = Object.entries(stats.providers).map(([provider, count]) => `${AUTH_PROVIDER_LABELS[provider] || provider} ${count}`).join(" · ") || "—";
        return;
      }
      const value = key.split(".").reduce((node, part) => node?.[part], stats);
      element.textContent = Number(value || 0).toLocaleString("ko-KR");
    });
    const max = Math.max(1, ...Object.values(stats.funnel));
    const list = document.querySelector("#adminFunnelList");
    if (list) {
      list.innerHTML = ADMIN_FUNNEL_LABELS.map(([step, label]) => {
        const count = Number(stats.funnel[step] || 0);
        return `<div><span>${label}</span><b><i style="width:${(count / max) * 100}%"></i></b><strong>${count.toLocaleString("ko-KR")}</strong></div>`;
      }).join("");
    }
    if (stamp) stamp.innerHTML = `<i></i>실제 데이터 · ${formatAdminDate(stats.generatedAt)} 기준`;
  } catch (error) {
    if (stamp) stamp.textContent = `지표를 불러오지 못했습니다: ${error.message}`;
  }
}

async function initializeAdminGate() {
  if (!adminDashboard) return;
  if (authUiState.user?.role !== "admin") {
    location.href = authUiState.user ? "/app.html?admin=denied" : "/app.html?auth=login&redirect=admin";
    return;
  }
  adminDashboard.classList.remove("locked");
  await Promise.all([loadAdminStats(), loadAdminMembers()]);
}

refreshMembers?.addEventListener("click", () => loadAdminMembers());
loadMoreMembers?.addEventListener("click", () => loadAdminMembers({ append: true }));
memberTableBody?.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-member-action]");
  const row = button?.closest("tr[data-member-id]");
  if (!button || !row) return;
  const action = button.dataset.memberAction;
  const label = action === "role" ? "권한" : "플랜";
  if (!window.confirm(`이 회원의 ${label}을 변경할까요?`)) return;
  button.disabled = true;
  try {
    await accountRequest("/api/admin/users/update", {
      method: "POST",
      body: JSON.stringify({ id: row.dataset.memberId, [action]: button.dataset.nextValue }),
    });
    await loadAdminMembers();
  } catch (error) {
    showToast(error.message);
    button.disabled = false;
  }
});

adminPasswordForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (adminPasswordError) adminPasswordError.textContent = "";
  const submitButton = adminPasswordForm.querySelector("button[type='submit']");
  if (submitButton) submitButton.disabled = true;
  try {
    await accountRequest("/api/admin/login", { method: "POST", body: JSON.stringify({ password: adminAccessPassword?.value || "" }) });
    location.href = "/admin.html";
  } catch (error) {
    if (adminPasswordError) adminPasswordError.textContent = error.message;
    if (submitButton) submitButton.disabled = false;
  }
});

adminPasswordChangeForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = adminPasswordChangeForm.querySelector("button[type='submit']");
  const nextPassword = newAdminPassword?.value || "";
  if (adminPasswordChangeMessage) adminPasswordChangeMessage.textContent = "";
  if (nextPassword !== (confirmAdminPassword?.value || "")) {
    if (adminPasswordChangeMessage) adminPasswordChangeMessage.textContent = "새 비밀번호 확인이 일치하지 않습니다.";
    return;
  }
  if (submitButton) submitButton.disabled = true;
  try {
    await accountRequest("/api/admin/password", {
      method: "POST",
      body: JSON.stringify({ currentPassword: currentAdminPassword?.value || "", newPassword: nextPassword }),
    });
    adminPasswordChangeForm.reset();
    if (adminPasswordChangeMessage) adminPasswordChangeMessage.textContent = "비밀번호를 변경했습니다. 이제 새 비밀번호로 로그인해 주세요.";
  } catch (error) {
    if (adminPasswordChangeMessage) adminPasswordChangeMessage.textContent = error.message;
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

document.querySelectorAll(".admin-sidebar nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".admin-sidebar nav a").forEach((item) => item.classList.toggle("active", item === link));
  });
});

const appStateVersion = 5;
const accountStateByteLimit = 250_000;
const planScheduleCodecKey = "__omwScheduleCodec";

function safeJsonParse(value, fallback = {}) {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch (error) {
    return fallback;
  }
}

function getLocalDateKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return getLocalDateKey(new Date());
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTodayKey() {
  return getLocalDateKey();
}

function setImageSource(image, source) {
  if (image && source && image.getAttribute("src") !== source) image.setAttribute("src", source);
}

function readStorageObject(key, fallback = {}) {
  try {
    return safeJsonParse(localStorage.getItem(key), fallback);
  } catch (error) {
    return fallback;
  }
}

function writeStorageObject(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Unable to save ${key}`, error);
  }
}

function createStringTable() {
  const values = [""];
  const indexes = new Map([["", 0]]);
  return {
    values,
    add(value) {
      if (value === undefined) return -1;
      const text = String(value);
      if (!indexes.has(text)) {
        indexes.set(text, values.length);
        values.push(text);
      }
      return indexes.get(text);
    },
  };
}

function encodeScheduleItem(item, strings, definitions, definitionIndexes) {
  const source = isPlainObject(item) ? item : {};
  const definitionStringFields = [
    "planId",
    "type",
    "title",
    "sourceReference",
    "quantityOrRange",
    "completionRule",
    "time",
    "status",
    "recurrenceGroupId",
  ];
  const known = new Set(["id", "scheduledAt", ...definitionStringFields, "durationMinutes"]);
  const extra = Object.fromEntries(Object.entries(source).filter(([key]) => !known.has(key)));
  const definition = [
    ...definitionStringFields.map((key) =>
      Object.prototype.hasOwnProperty.call(source, key) ? strings.add(source[key]) : -1),
    Object.prototype.hasOwnProperty.call(source, "durationMinutes") ? source.durationMinutes : null,
    Object.keys(extra).length ? extra : 0,
  ];
  const signature = JSON.stringify(definition);
  if (!definitionIndexes.has(signature)) {
    definitionIndexes.set(signature, definitions.length);
    definitions.push(definition);
  }
  return [
    Object.prototype.hasOwnProperty.call(source, "id") ? strings.add(source.id) : -1,
    definitionIndexes.get(signature),
    Object.prototype.hasOwnProperty.call(source, "scheduledAt") ? strings.add(source.scheduledAt) : -1,
  ];
}

function decodeScheduleItem(tuple, strings, definitions = null) {
  if (!definitions) {
    if (!Array.isArray(tuple) || tuple.length < 13) throw new Error("Invalid compact schedule item");
    const stringFields = [
      "id",
      "planId",
      "type",
      "title",
      "sourceReference",
      "quantityOrRange",
      "completionRule",
      "time",
      "scheduledAt",
      "status",
      "recurrenceGroupId",
    ];
    const item = isPlainObject(tuple[12]) ? { ...tuple[12] } : {};
    stringFields.forEach((key, index) => {
      if (Number.isInteger(tuple[index]) && tuple[index] >= 0 && tuple[index] < strings.length) {
        item[key] = strings[tuple[index]];
      }
    });
    if (tuple[11] !== null) item.durationMinutes = tuple[11];
    return item;
  }
  if (!Array.isArray(tuple) || tuple.length < 3) throw new Error("Invalid compact schedule item");
  const definition = definitions[tuple[1]];
  if (!Array.isArray(definition) || definition.length < 11) {
    throw new Error("Invalid compact schedule item definition");
  }
  const definitionStringFields = [
    "planId",
    "type",
    "title",
    "sourceReference",
    "quantityOrRange",
    "completionRule",
    "time",
    "status",
    "recurrenceGroupId",
  ];
  const item = isPlainObject(definition[10]) ? { ...definition[10] } : {};
  if (Number.isInteger(tuple[0]) && tuple[0] >= 0 && tuple[0] < strings.length) item.id = strings[tuple[0]];
  definitionStringFields.forEach((key, index) => {
    if (Number.isInteger(definition[index]) && definition[index] >= 0 && definition[index] < strings.length) {
      item[key] = strings[definition[index]];
    }
  });
  if (Number.isInteger(tuple[2]) && tuple[2] >= 0 && tuple[2] < strings.length) {
    item.scheduledAt = strings[tuple[2]];
  }
  if (definition[9] !== null) item.durationMinutes = definition[9];
  return item;
}

function encodeScheduleDay(day, strings, definitions, definitionIndexes) {
  const source = isPlainObject(day) ? day : {};
  const known = new Set(["dayNumber", "date", "dayLabel", "isRestDay", "items"]);
  const extra = Object.fromEntries(Object.entries(source).filter(([key]) => !known.has(key)));
  return [
    Object.prototype.hasOwnProperty.call(source, "dayNumber") ? source.dayNumber : null,
    Object.prototype.hasOwnProperty.call(source, "date") ? strings.add(source.date) : -1,
    Object.prototype.hasOwnProperty.call(source, "dayLabel") ? strings.add(source.dayLabel) : -1,
    Object.prototype.hasOwnProperty.call(source, "isRestDay") ? (source.isRestDay ? 1 : 0) : -1,
    Array.isArray(source.items)
      ? source.items.map((item) => encodeScheduleItem(item, strings, definitions, definitionIndexes))
      : [],
    Object.keys(extra).length ? extra : 0,
  ];
}

function decodeScheduleDay(tuple, strings, definitions = null) {
  if (!Array.isArray(tuple) || tuple.length < 6) throw new Error("Invalid compact schedule day");
  const day = isPlainObject(tuple[5]) ? { ...tuple[5] } : {};
  if (tuple[0] !== null) day.dayNumber = tuple[0];
  if (Number.isInteger(tuple[1]) && tuple[1] >= 0 && tuple[1] < strings.length) day.date = strings[tuple[1]];
  if (Number.isInteger(tuple[2]) && tuple[2] >= 0 && tuple[2] < strings.length) day.dayLabel = strings[tuple[2]];
  if (tuple[3] !== -1) day.isRestDay = tuple[3] === 1;
  day.items = Array.isArray(tuple[4])
    ? tuple[4].map((item) => decodeScheduleItem(item, strings, definitions))
    : [];
  return day;
}

function encodeExecutionPlanForStorage(plan) {
  const source = isPlainObject(plan) ? plan : {};
  const encoded = { ...source };
  const preview = isPlainObject(source.aiPreview) ? { ...source.aiPreview } : null;
  if (preview) encoded.aiPreview = preview;
  const strings = createStringTable();
  const definitions = [];
  const definitionIndexes = new Map();
  const sets = [];
  const signatures = new Map();
  const references = [];
  const paths = [
    [encoded, "scheduleOccurrences"],
    [encoded, "firstWeekSchedule"],
    [preview, "scheduleOccurrences"],
    [preview, "firstWeekSchedule"],
  ];

  const addSet = (days) => {
    const signature = JSON.stringify(days);
    if (signatures.has(signature)) return signatures.get(signature);
    const index = sets.length;
    signatures.set(signature, index);
    sets.push(days.map((day) => encodeScheduleDay(day, strings, definitions, definitionIndexes)));
    return index;
  };

  paths.forEach(([owner, key]) => {
    if (!owner || !Array.isArray(owner[key])) {
      references.push(-1);
      return;
    }
    references.push(addSet(owner[key]));
    delete owner[key];
  });
  if (sets.length) {
    encoded[planScheduleCodecKey] = {
      v: 2,
      s: strings.values,
      i: definitions,
      d: sets,
      r: references,
    };
  }
  return encoded;
}

function decodeExecutionPlanFromStorage(value) {
  if (!isPlainObject(value)) return {};
  const codec = value[planScheduleCodecKey];
  if (!isPlainObject(codec)) return value;
  if (![1, 2].includes(codec.v)
    || !Array.isArray(codec.s)
    || !Array.isArray(codec.d)
    || !Array.isArray(codec.r)
    || (codec.v === 2 && !Array.isArray(codec.i))) {
    throw new Error("Invalid execution plan schedule codec");
  }
  const decoded = { ...value };
  delete decoded[planScheduleCodecKey];
  const preview = isPlainObject(value.aiPreview) ? { ...value.aiPreview } : null;
  if (preview) decoded.aiPreview = preview;
  const paths = [
    [decoded, "scheduleOccurrences"],
    [decoded, "firstWeekSchedule"],
    [preview, "scheduleOccurrences"],
    [preview, "firstWeekSchedule"],
  ];
  paths.forEach(([owner, key], pathIndex) => {
    const setIndex = codec.r[pathIndex];
    if (!owner || !Number.isInteger(setIndex) || setIndex < 0) return;
    const days = codec.d[setIndex];
    if (!Array.isArray(days)) throw new Error("Invalid execution plan schedule reference");
    owner[key] = days.map((day) => decodeScheduleDay(day, codec.s, codec.v === 2 ? codec.i : null));
  });
  return decoded;
}

function readExecutionPlan() {
  const plan = decodeExecutionPlanFromStorage(readStorageObject("omwExecutionPlan", {}));
  if (!plan || typeof plan !== "object" || Array.isArray(plan)) return {};
  return plan;
}

function accountStateBytesWith(overrides = {}) {
  const state = captureServerSyncState();
  Object.entries(overrides).forEach(([key, value]) => {
    if (value === null || value === undefined) delete state[key];
    else state[key] = value;
  });
  return new TextEncoder().encode(JSON.stringify(state)).byteLength;
}

function accountStateCapacityError(bytes) {
  const error = new Error("저장할 실행 기록이 계정 저장 한도를 넘었어요. 현재 기록은 그대로 유지됩니다.");
  error.code = "ACCOUNT_STATE_CAPACITY_EXCEEDED";
  error.bytes = bytes;
  return error;
}

function canonicalJsonValue(value) {
  if (Array.isArray(value)) return value.map(canonicalJsonValue);
  if (!isPlainObject(value)) return value;
  return Object.fromEntries(
    Object.keys(value).sort().map((key) => [key, canonicalJsonValue(value[key])]),
  );
}

function writeExecutionPlan(plan) {
  const encoded = encodeExecutionPlanForStorage(plan);
  const serialized = JSON.stringify(encoded);
  const decoded = decodeExecutionPlanFromStorage(JSON.parse(serialized));
  const expectedSchedules = [
    plan?.scheduleOccurrences,
    plan?.firstWeekSchedule,
    plan?.aiPreview?.scheduleOccurrences,
    plan?.aiPreview?.firstWeekSchedule,
  ];
  const actualSchedules = [
    decoded?.scheduleOccurrences,
    decoded?.firstWeekSchedule,
    decoded?.aiPreview?.scheduleOccurrences,
    decoded?.aiPreview?.firstWeekSchedule,
  ];
  if (JSON.stringify(canonicalJsonValue(expectedSchedules)) !== JSON.stringify(canonicalJsonValue(actualSchedules))) {
    throw new Error("Execution plan schedule codec round-trip failed");
  }
  const bytes = accountStateBytesWith({ omwExecutionPlan: serialized });
  if (bytes > accountStateByteLimit) throw accountStateCapacityError(bytes);
  localStorage.setItem("omwExecutionPlan", serialized);
  return bytes;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/* E2E 검증용 읽기 전용 훅. 저장된 계획을 디코드해 보여주고 스케줄 코덱 왕복을
   다시 확인한다. 쓰기 기능은 노출하지 않는다. */
window.__omwTest = Object.freeze({
  readExecutionPlan,
  /* 무료 `.md` 내보내기는 만료 계정에서도 반드시 되어야 하는 법적 요건이라 내용까지 검사한다.
     파일 다운로드만 확인하면 "빈 파일이 내려왔다"를 잡지 못한다. */
  buildRecordsMarkdown,
  exportRecordsFile,
  /* 만든 책 열람은 PRO 전용이다. 게이트 자체를 검사한다. */
  openMyDiaryBook,
  /* 대화 로그 보관 상한(90일·500턴)은 날짜에 의존해 e2e로 90일을 흉내 내기 어렵다.
     순수 함수를 그대로 노출해 경계를 직접 검사한다. */
  pruneChatLog(log) {
    return pruneChatLog({ version: 1, days: log?.days || {} });
  },
  /* 보관 상한 사전 안내도 같은 이유로 날짜를 주입해 검사한다 — 90일 뒤를 e2e에서
     기다릴 수는 없다. */
  chatRetentionStatus(log, todayKey) {
    return readChatRetentionStatus({ version: 1, days: log?.days || {} }, todayKey || getTodayKey());
  },
  collectChatHistory,
  planCodecRoundTrip() {
    const plan = readExecutionPlan();
    const reDecoded = decodeExecutionPlanFromStorage(
      JSON.parse(JSON.stringify(encodeExecutionPlanForStorage(plan))),
    );
    const same = (left, right) =>
      JSON.stringify(canonicalJsonValue(left)) === JSON.stringify(canonicalJsonValue(right));
    return {
      ok: Boolean(plan?.planId),
      scheduleOccurrences: same(plan?.scheduleOccurrences, reDecoded?.scheduleOccurrences),
      firstWeekSchedule: same(plan?.firstWeekSchedule, reDecoded?.firstWeekSchedule),
    };
  },
});

const LEGACY_OLLIE_GROWTH_FIELD = ["ol", "lyGrowthState"].join("");

function normalizeOllieGrowthState(state) {
  const source = isPlainObject(state?.ollieGrowthState)
    ? state.ollieGrowthState
    : isPlainObject(state?.[LEGACY_OLLIE_GROWTH_FIELD])
      ? state[LEGACY_OLLIE_GROWTH_FIELD]
      : {};
  return {
    completedActionCount: Math.max(0, Number(source.completedActionCount) || 0),
    lastWritingDate: typeof source.lastWritingDate === "string" ? source.lastWritingDate : "",
    firstLeafAt: typeof source.firstLeafAt === "string" ? source.firstLeafAt : "",
    newSproutAt: typeof source.newSproutAt === "string" ? source.newSproutAt : "",
    firstFruitAt: typeof source.firstFruitAt === "string" ? source.firstFruitAt : "",
    recoveredAt: typeof source.recoveredAt === "string" ? source.recoveredAt : "",
  };
}

function syncOllieGrowthState(state, { milestoneAt = "", recoveredAt = "", newAction = false } = {}) {
  const current = normalizeOllieGrowthState(state);
  // 완료 이력은 체크를 취소해도 보존한다. 이전 실행 계획을 날짜별로 옮긴 사본은 원장과 중복된다.
  let actions = state.completedLog?.length || 0;
  for (const tasks of Object.values(state.diaryTasksByDate || {})) {
    actions += tasks.filter((task) => !task.archivedPlanTask && (task.done || task.rewarded)).length;
  }
  for (const period of state.goalTaskPeriods || []) {
    actions += Object.values(period.days).filter((change) => change?.done === true || change?.rewarded === true).length;
  }
  const completedActionCount = Math.max(current.completedActionCount + Number(newAction), actions);
  const latestCompletion = (!newAction && state.completedLog?.at(-1)?.completedAt) || new Date().toISOString();
  state.ollieGrowthState = {
    ...current,
    completedActionCount,
    firstLeafAt: current.firstLeafAt || (completedActionCount >= 1 ? latestCompletion : ""),
    newSproutAt: current.newSproutAt || (completedActionCount >= 3 ? latestCompletion : ""),
    firstFruitAt: current.firstFruitAt || milestoneAt,
    recoveredAt: current.recoveredAt || recoveredAt,
  };
  return state.ollieGrowthState;
}

function normalizeArrayRecord(value, normalizeItems) {
  if (!isPlainObject(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, items]) => Array.isArray(items))
      .map(([key, items]) => [key, normalizeItems(items, key)]),
  );
}

function normalizeObjectRecord(value, normalizeValue) {
  if (!isPlainObject(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, item]) => isPlainObject(item))
      .map(([key, item]) => [key, Object.fromEntries(Object.entries(item).map(([itemKey, itemValue]) => [itemKey, normalizeValue(itemValue)]))]),
  );
}

function normalizeCustomTasks(value) {
  if (!isPlainObject(value)) return {};
  const seenIds = new Set();
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, items]) => Array.isArray(items))
      .map(([dayKey, items]) => [
        dayKey,
        items
          .filter(isPlainObject)
          .map((task, index) => {
            const text = String(task.text || "").trim().slice(0, 80);
            if (!text) return null;
            const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(task.time || "")) ? String(task.time) : "";
            const requestedId = String(task.id || `custom-recovered-${dayKey}-${index}`).slice(0, 120);
            const id = seenIds.has(requestedId) ? `${requestedId}-${dayKey}-${index}` : requestedId;
            seenIds.add(id);
            return {
              ...task,
              id,
              text,
              time,
              durationMinutes: Math.max(5, Math.min(180, Number(task.durationMinutes) || 20)),
              completionRule: String(task.completionRule || "정한 시간만큼 실행하면 완료").trim().slice(0, 160),
              custom: true,
            };
          })
          .filter(Boolean)
          .slice(0, 100),
      ]),
  );
}

const scopedRevisionDayNames = ["일", "월", "화", "수", "목", "금", "토"];

function normalizeScopedRevisionTask(value) {
  if (!isPlainObject(value)) return null;
  const task = String(value.task || value.title || value.text || "").trim().slice(0, 160);
  if (!task) return null;
  const type = classifyPlanItem(value);
  const normalized = {
    task,
    type,
    durationMinutes: type === "ACTION"
      ? Math.max(5, Math.min(360, Number(value.durationMinutes) || 15))
      : Math.max(0, Math.min(360, Number(value.durationMinutes) || 0)),
    completionRule: String(value.completionRule || "").trim().slice(0, 160),
  };
  const id = String(value.id || "").trim().slice(0, 120);
  const planId = String(value.planId || "").trim().slice(0, 120);
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value.time || "")) ? String(value.time) : "";
  const scheduledAt = String(value.scheduledAt || "").trim().slice(0, 40);
  const sourceReference = String(value.sourceReference || "").trim().slice(0, 120);
  const quantityOrRange = String(value.quantityOrRange || "").trim().slice(0, 120);
  const recurrenceGroupId = String(value.recurrenceGroupId || "").trim().slice(0, 120);
  if (id) normalized.id = id;
  if (planId) normalized.planId = planId;
  if (time) normalized.time = time;
  if (scheduledAt) normalized.scheduledAt = scheduledAt;
  if (sourceReference) normalized.sourceReference = sourceReference;
  if (quantityOrRange) normalized.quantityOrRange = quantityOrRange;
  if (recurrenceGroupId) normalized.recurrenceGroupId = recurrenceGroupId;
  return normalized;
}

function normalizeScopedRevisionWeek(value) {
  if (!Array.isArray(value)) return [];
  const byDay = new Map();
  value.slice(0, 14).forEach((entry) => {
    if (!isPlainObject(entry)) return;
    const day = String(entry.day || "").replace(/요일$/, "");
    if (!scopedRevisionDayNames.includes(day) || byDay.has(day)) return;
    const sourceTasks = Array.isArray(entry.tasks)
      ? entry.tasks
      : Array.isArray(entry.items)
        ? entry.items
        : [];
    byDay.set(day, {
      day,
      isRestDay: Boolean(entry.isRestDay),
      tasks: sourceTasks.map(normalizeScopedRevisionTask).filter(Boolean).slice(0, 5),
    });
  });
  return scopedRevisionDayNames.map((day) => byDay.get(day)).filter(Boolean);
}

function normalizeScopedRevisionState(schedulesValue, dayReferencesValue) {
  const sourceSchedules = isPlainObject(schedulesValue) ? schedulesValue : {};
  const sourceReferences = isPlainObject(dayReferencesValue) ? dayReferencesValue : {};
  const scopedRevisionIdByDay = {};
  Object.entries(sourceReferences).slice(0, 365).forEach(([dayKey, revisionIdValue]) => {
    const day = Number(dayKey);
    const revisionId = String(revisionIdValue || "").trim().slice(0, 80);
    if (!Number.isInteger(day) || day < 1 || day > 365 || !revisionId) return;
    if (!isPlainObject(sourceSchedules[revisionId])) return;
    scopedRevisionIdByDay[String(day)] = revisionId;
  });
  const referencedIds = new Set(Object.values(scopedRevisionIdByDay));
  const scopedRevisionSchedules = {};
  referencedIds.forEach((revisionId) => {
    const weeklySchedule = normalizeScopedRevisionWeek(sourceSchedules[revisionId]?.weeklySchedule);
    if (weeklySchedule.length === 7) scopedRevisionSchedules[revisionId] = { weeklySchedule };
  });
  Object.entries(scopedRevisionIdByDay).forEach(([dayKey, revisionId]) => {
    if (!scopedRevisionSchedules[revisionId]) delete scopedRevisionIdByDay[dayKey];
  });
  return { scopedRevisionSchedules, scopedRevisionIdByDay };
}

function scopedRevisionIdentity(schedules, dayReferences) {
  if (!Object.keys(dayReferences || {}).length) return "";
  return JSON.stringify({ schedules, dayReferences });
}

function dedupeStoredRecords(value, limit, getKey, keyField) {
  if (!Array.isArray(value)) return [];
  const records = new Map();
  value.filter(isPlainObject).forEach((item, index) => {
    const key = String(getKey(item, index) || `recovered-${index}`);
    records.set(key, { ...item, [keyField]: key });
  });
  const normalized = [...records.values()];
  return Number.isFinite(limit) ? normalized.slice(-limit) : normalized;
}

function getStoredCompletionKey(item, index) {
  const day = String(item?.day || "day");
  const taskKey = String(item?.taskKey || (item?.taskIndex ?? index));
  return taskKey.startsWith(`${day}:`) ? taskKey : `${day}:${taskKey}`;
}

const COMPLETED_LOG_KNOWN_FIELDS = [
  "planIdentity",
  "taskKey",
  "day",
  "taskIndex",
  "time",
  "text",
  "completedAt",
  "completionActive",
  "uncompletedAt",
];

function normalizeCompletedLog(value, adoptedPlanIdentity = "") {
  if (!Array.isArray(value)) return [];
  const records = new Map();
  value.filter(isPlainObject).forEach((item, index) => {
    // planIdentity가 없는 legacy 기록은 현재 계획으로 입양해 ledger 왕복과 같은 정체성을 갖게 한다.
    const planIdentity = String(item.planIdentity || adoptedPlanIdentity || "").slice(0, 220);
    const taskKey = getStoredCompletionKey(item, index).slice(0, 180);
    const day = Math.max(1, Math.min(366, Number(item.day) || Number(taskKey.split(":")[0]) || 1));
    const extras = Object.fromEntries(Object.entries(item).filter(([key]) => !COMPLETED_LOG_KNOWN_FIELDS.includes(key)));
    // ledger decode가 만드는 필드 구성·순서와 동일하게 정규화해 저장 왕복 검증이 순서에 흔들리지 않게 한다.
    const record = {
      ...extras,
      planIdentity,
      taskKey,
      day,
      taskIndex: Math.max(0, Number(item.taskIndex) || 0),
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(item.time || "")) ? String(item.time) : "",
      text: String(item.text || "").trim().slice(0, 240),
      completedAt: String(item.completedAt || ""),
      completionActive: item.completionActive !== false,
    };
    if (item.uncompletedAt) record.uncompletedAt = String(item.uncompletedAt);
    records.set(`${planIdentity}\u0000${taskKey}`, record);
  });
  return [...records.values()];
}

function normalizeCompletedOccurrences(value, planIdentity = "") {
  if (!Array.isArray(value)) return [];
  const normalizedPlanIdentity = String(planIdentity || "").slice(0, 220);
  const records = new Map();
  value
    .filter(isPlainObject)
    .forEach((entry) => {
      const legacyTask = isPlainObject(entry.task) ? entry.task : entry;
      const entryPlanIdentity = String(entry.planIdentity || "").slice(0, 220);
      if (normalizedPlanIdentity && entryPlanIdentity && entryPlanIdentity !== normalizedPlanIdentity) return;
      const day = Math.max(1, Math.min(366, Number(entry.day) || 1));
      const taskKey = String(entry.taskKey || legacyTask._taskKey || "").slice(0, 180);
      const text = String(legacyTask.text || "").trim().slice(0, 240);
      if (!taskKey || !text) return;
      const occurrence = {
        day,
        taskKey,
        durationMinutes: Math.max(5, Math.min(360, Number(legacyTask.durationMinutes) || 15)),
        text,
        completionRule: String(legacyTask.completionRule || "정한 분량을 끝내면 완료").slice(0, 240),
      };
      const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(legacyTask.time || "")) ? String(legacyTask.time) : "";
      const scheduledAt = String(legacyTask.scheduledAt || "").slice(0, 40);
      const sourceReference = String(legacyTask.sourceReference || "").slice(0, 200);
      const quantityOrRange = String(legacyTask.quantityOrRange || "").slice(0, 240);
      const recurrenceGroupId = String(legacyTask.recurrenceGroupId || "").slice(0, 240);
      const sourceIndex = Math.max(0, Number(legacyTask._sourceIndex ?? entry.sourceIndex) || 0);
      if (time) occurrence.time = time;
      if (scheduledAt) occurrence.scheduledAt = scheduledAt;
      if (sourceReference) occurrence.sourceReference = sourceReference;
      if (quantityOrRange) occurrence.quantityOrRange = quantityOrRange;
      if (recurrenceGroupId) occurrence.recurrenceGroupId = recurrenceGroupId;
      if (sourceIndex) occurrence.sourceIndex = sourceIndex;
      records.set(`${day}:${taskKey}`, occurrence);
    });
  // 재체크로 뒤에 다시 추가된 occurrence도 ledger 왕복과 같은 순서가 되도록 정규 정렬로 반환한다.
  return [...records.values()].sort((left, right) => (left.day - right.day)
    || ((left.sourceIndex || 0) - (right.sourceIndex || 0))
    || (left.taskKey < right.taskKey ? -1 : left.taskKey > right.taskKey ? 1 : 0));
}

function completedOccurrenceToTask(entry) {
  return {
    id: entry.taskKey,
    planId: "",
    type: "ACTION",
    time: entry.time || "",
    scheduledAt: entry.scheduledAt || "",
    durationMinutes: entry.durationMinutes,
    text: entry.text,
    sourceReference: entry.sourceReference || "",
    quantityOrRange: entry.quantityOrRange || "",
    completionRule: entry.completionRule,
    recurrenceGroupId: entry.recurrenceGroupId || "",
    _sourceIndex: Number(entry.sourceIndex) || 0,
    _taskKey: entry.taskKey,
  };
}

function getRawCompletionTaskKey(day, taskKey) {
  const value = String(taskKey || "");
  const prefix = `${day}:`;
  return value.startsWith(prefix) ? value.slice(prefix.length) : value;
}

function executionPlanActionOccurrences(plan = {}) {
  const schedule = Array.isArray(plan?.aiPreview?.scheduleOccurrences)
    ? plan.aiPreview.scheduleOccurrences
    : Array.isArray(plan?.scheduleOccurrences)
      ? plan.scheduleOccurrences
      : [];
  const entries = [];
  schedule.forEach((dayPlan, dayIndex) => {
    const day = Math.max(1, Number(dayPlan?.dayNumber) || dayIndex + 1);
    (Array.isArray(dayPlan?.items) ? dayPlan.items : []).forEach((item, sourceIndex) => {
      if (String(item?.type || "").toUpperCase() !== "ACTION" || !item?.id) return;
      entries.push({
        day,
        taskKey: String(item.id),
        task: {
          id: String(item.id),
          planId: String(item.planId || plan.planId || ""),
          type: "ACTION",
          time: String(item.time || String(item.scheduledAt || "").match(/T(\d{2}:\d{2})/)?.[1] || ""),
          scheduledAt: String(item.scheduledAt || ""),
          durationMinutes: Math.max(5, Math.min(360, Number(item.durationMinutes) || 15)),
          text: String(item.title || item.task || item.text || ""),
          sourceReference: String(item.sourceReference || ""),
          quantityOrRange: String(item.quantityOrRange || ""),
          completionRule: String(item.completionRule || ""),
          recurrenceGroupId: String(item.recurrenceGroupId || ""),
          _sourceIndex: sourceIndex,
          _taskKey: String(item.id),
        },
      });
    });
  });
  return entries;
}

function completionDefinition(task = {}) {
  return {
    durationMinutes: Math.max(5, Math.min(360, Number(task.durationMinutes) || 15)),
    text: String(task.text || task.title || task.task || ""),
    completionRule: String(task.completionRule || ""),
    time: String(task.time || ""),
    scheduledAt: String(task.scheduledAt || ""),
    sourceReference: String(task.sourceReference || ""),
    quantityOrRange: String(task.quantityOrRange || ""),
    recurrenceGroupId: String(task.recurrenceGroupId || ""),
    sourceIndex: Math.max(0, Number(task._sourceIndex ?? task.sourceIndex) || 0),
  };
}

function sameCompletionDefinition(left, right) {
  return JSON.stringify(completionDefinition(left)) === JSON.stringify(completionDefinition(right));
}

function encodeCompletionDefinition(task, strings) {
  const definition = completionDefinition(task);
  return [
    definition.durationMinutes,
    strings.add(definition.text),
    strings.add(definition.completionRule),
    strings.add(definition.time),
    strings.add(definition.scheduledAt),
    strings.add(definition.sourceReference),
    strings.add(definition.quantityOrRange),
    strings.add(definition.recurrenceGroupId),
    definition.sourceIndex,
  ];
}

function decodeCompletionDefinition(tuple, strings, taskKey) {
  if (!Array.isArray(tuple) || tuple.length < 9) throw new Error("Invalid completion definition");
  const read = (index) => Number.isInteger(tuple[index]) && tuple[index] >= 0 && tuple[index] < strings.length
    ? strings[tuple[index]]
    : "";
  return {
    id: taskKey,
    planId: "",
    type: "ACTION",
    durationMinutes: Math.max(5, Math.min(360, Number(tuple[0]) || 15)),
    text: read(1),
    completionRule: read(2),
    time: read(3),
    scheduledAt: read(4),
    sourceReference: read(5),
    quantityOrRange: read(6),
    recurrenceGroupId: read(7),
    _sourceIndex: Math.max(0, Number(tuple[8]) || 0),
    _taskKey: taskKey,
  };
}

function defaultAutoMemoryForCompletion({ planIdentity, day, taskKey, task, completedAt, actualMinutes }) {
  const actionReference = `${day}:${taskKey}`;
  return {
    id: getActionMemoryId(planIdentity, actionReference),
    diaryDate: getLocalDateKey(completedAt || new Date()),
    day,
    title: task.text,
    note: "",
    mood: "",
    obstacle: "none",
    nextStep: "",
    completion: 100,
    actionReference,
    actualMinutes: Math.max(1, Number(actualMinutes) || getSuggestedFocusMinutes(task)),
    autoSummary: `${task.text} 완료`,
    createdAt: completedAt,
    updatedAt: completedAt,
    autoCreated: true,
  };
}

function objectDelta(value, defaults) {
  const delta = {};
  Object.entries(value || {}).forEach(([key, item]) => {
    if (!Object.prototype.hasOwnProperty.call(defaults, key) || JSON.stringify(item) !== JSON.stringify(defaults[key])) {
      delta[key] = item;
    }
  });
  Object.keys(defaults).forEach((key) => {
    if (!Object.prototype.hasOwnProperty.call(value || {}, key)) delta[key] = { __omwMissing: 1 };
  });
  return delta;
}

function applyObjectDelta(defaults, delta) {
  const result = { ...defaults };
  Object.entries(isPlainObject(delta) ? delta : {}).forEach(([key, value]) => {
    if (isPlainObject(value) && value.__omwMissing === 1 && Object.keys(value).length === 1) delete result[key];
    else result[key] = value;
  });
  return result;
}

function encodeCompletionTimestamp(value, strings) {
  const text = String(value || "");
  if (!text) return null;
  const timestamp = Date.parse(text);
  if (Number.isSafeInteger(timestamp) && timestamp >= 0 && new Date(timestamp).toISOString() === text) {
    return timestamp;
  }
  return -(strings.add(text) + 1);
}

function decodeCompletionTimestamp(token, strings) {
  if (token === null || token === undefined) return "";
  if (Number.isSafeInteger(token) && token >= 0) return new Date(token).toISOString();
  if (Number.isInteger(token) && token < 0) {
    const index = (-token) - 1;
    return index >= 0 && index < strings.length ? strings[index] : "";
  }
  throw new Error("Invalid completion timestamp");
}

// 각 획은 Google encoded polyline 방식(5비트 단위 좌표 차분)으로 저장한다. !는 인코딩 범위 밖의 획 구분자다.
function packDiaryInk(memory) {
  const strokes = memory?.ink;
  if (!Array.isArray(strokes) || !strokes.length) return memory;
  if (!strokes.every((stroke) => Array.isArray(stroke) && stroke.length >= 2 && stroke.length % 2 === 0
    && stroke.every((value, i) => Number.isInteger(value) && value >= 0 && value <= (i % 2 ? 750 : 1000)))) return memory;
  const encoded = strokes.map((stroke) => {
    let result = "";
    for (let i = 0; i < stroke.length; i++) {
      const delta = stroke[i] - (stroke[i - 2] || 0);
      let value = delta < 0 ? -2 * delta - 1 : 2 * delta;
      while (value >= 32) {
        result += String.fromCharCode(95 + (value & 31));
        value >>>= 5;
      }
      result += String.fromCharCode(63 + value);
    }
    return result;
  });
  return { ...memory, ink: `v1:${encoded.join("!")}` };
}

function unpackDiaryInk(memory) {
  if (typeof memory?.ink !== "string" || !memory.ink.startsWith("v1:")) return memory;
  const strokes = [];
  for (const segment of memory.ink.slice(3).split("!")) {
    const stroke = [];
    let value = 0;
    let shift = 0;
    for (const character of segment) {
      const digit = character.charCodeAt(0) - 63;
      if (digit < 0 || digit > 63 || shift > 10) return memory;
      value |= (digit & 31) << shift;
      if (digit >= 32) {
        shift += 5;
        continue;
      }
      const delta = (value & 1) ? -1 - (value >>> 1) : (value >>> 1);
      const coord = (stroke[stroke.length - 2] || 0) + delta;
      if (coord < 0 || coord > (stroke.length % 2 ? 750 : 1000)) return memory;
      stroke.push(coord);
      value = 0;
      shift = 0;
    }
    if (shift || !stroke.length || stroke.length % 2) return memory;
    strokes.push(stroke);
  }
  return { ...memory, ink: strokes };
}

function encodeExecutionCompletionLedger(state, plan) {
  const strings = createStringTable();
  const planEntries = executionPlanActionOccurrences(plan);
  const planByOccurrence = new Map(planEntries.map((entry, index) => [`${entry.day}:${entry.taskKey}`, { ...entry, index }]));
  const currentPlanIdentity = String(state.planIdentity || "");
  const rows = new Map();
  const activeOccurrences = normalizeCompletedOccurrences(
    state.completedOccurrences,
    state.completedOccurrencesPlanIdentity || currentPlanIdentity,
  );

  normalizeCompletedLog(state.completedLog).forEach((log) => {
    const day = Math.max(1, Math.min(366, Number(log.day) || Number(String(log.taskKey || "").split(":")[0]) || 1));
    const rawTaskKey = getRawCompletionTaskKey(day, log.taskKey);
    rows.set(`${log.planIdentity}\u0000${day}\u0000${rawTaskKey}`, {
      planIdentity: String(log.planIdentity || ""),
      day,
      rawTaskKey,
      log,
      occurrence: null,
    });
  });
  activeOccurrences.forEach((occurrence) => {
    const key = `${currentPlanIdentity}\u0000${occurrence.day}\u0000${occurrence.taskKey}`;
    const row = rows.get(key) || {
      planIdentity: currentPlanIdentity,
      day: occurrence.day,
      rawTaskKey: occurrence.taskKey,
      log: {
        planIdentity: currentPlanIdentity,
        taskKey: `${occurrence.day}:${occurrence.taskKey}`,
        day: occurrence.day,
        taskIndex: occurrence.sourceIndex || 0,
        time: occurrence.time || "",
        text: occurrence.text,
        completedAt: state.updatedAt || new Date().toISOString(),
        completionActive: true,
      },
      occurrence: null,
    };
    row.occurrence = occurrence;
    rows.set(key, row);
  });

  const checkedTaskKeysByDay = isPlainObject(state.checkedTaskKeysByDay) ? state.checkedTaskKeysByDay : {};
  Object.entries(checkedTaskKeysByDay).forEach(([dayKey, checks]) => {
    if (!isPlainObject(checks)) return;
    Object.entries(checks).forEach(([rawTaskKey, checked]) => {
      if (!checked) return;
      const day = Math.max(1, Math.min(366, Number(dayKey) || 1));
      const key = `${currentPlanIdentity}\u0000${day}\u0000${rawTaskKey}`;
      if (rows.has(key)) return;
      const planEntry = planByOccurrence.get(`${day}:${rawTaskKey}`);
      if (!planEntry) return;
      rows.set(key, {
        planIdentity: currentPlanIdentity,
        day,
        rawTaskKey,
        log: {
          planIdentity: currentPlanIdentity,
          taskKey: `${day}:${rawTaskKey}`,
          day,
          taskIndex: planEntry.task._sourceIndex || 0,
          time: planEntry.task.time,
          text: planEntry.task.text,
          completedAt: state.updatedAt || new Date().toISOString(),
          completionActive: true,
        },
        occurrence: planEntry.task,
      });
    });
  });

  const rowList = [...rows.values()];
  const rowIndexesByReference = new Map();
  rowList.forEach((row, index) => {
    const reference = `${row.day}:${row.rawTaskKey}`;
    if (!rowIndexesByReference.has(reference)) rowIndexesByReference.set(reference, []);
    rowIndexesByReference.get(reference).push(index);
  });
  const autoMemoryByRow = new Map();
  const storedMemories = Array.isArray(state.dailyMemories) ? state.dailyMemories : [];
  const manualMemories = [];
  storedMemories.forEach((memory) => {
    if (!memory?.autoCreated || !memory.actionReference) {
      manualMemories.push(memory);
      return;
    }
    const candidates = rowIndexesByReference.get(String(memory.actionReference)) || [];
    const exact = candidates.find((index) =>
      memory.id === getActionMemoryId(rowList[index].planIdentity, memory.actionReference));
    const rowIndex = exact ?? candidates.find((index) => rowList[index].planIdentity === currentPlanIdentity) ?? candidates[0];
    if (rowIndex === undefined) manualMemories.push(memory);
    else autoMemoryByRow.set(rowIndex, memory);
  });

  const definitions = [];
  const definitionIndexes = new Map();
  const encodedRows = rowList.map((row, rowIndex) => {
    const log = row.log || {};
    const planEntry = row.planIdentity === currentPlanIdentity
      ? planByOccurrence.get(`${row.day}:${row.rawTaskKey}`)
      : null;
    const sourceTask = row.occurrence || planEntry?.task || {
      text: log.text || "",
      time: log.time || "",
      durationMinutes: 15,
      completionRule: "",
    };
    const canReferencePlan = Boolean(
      planEntry
      && row.occurrence
      && sameCompletionDefinition(row.occurrence, planEntry.task)
      && Math.max(0, Number(log.taskIndex) || 0) === Math.max(0, Number(planEntry.task._sourceIndex) || 0)
      // decode가 log의 time·text를 계획에서 복원하므로, 값이 다르면 자체 정의 행으로 저장한다.
      && String(log.time || "") === String(planEntry.task.time || "")
      && String(log.text || "") === String(planEntry.task.text || ""),
    );
    let definitionIndex = -1;
    if (!canReferencePlan) {
      const signature = JSON.stringify(completionDefinition(sourceTask));
      if (!definitionIndexes.has(signature)) {
        definitionIndexes.set(signature, definitions.length);
        definitions.push(encodeCompletionDefinition(sourceTask, strings));
      }
      definitionIndex = definitionIndexes.get(signature);
    }
    const completedAt = String(log.completedAt || "");
    // 다른 계획의 기록은 현재 계획 occurrence가 없어도 완료 이력을 그대로 보존한다.
    const foreignPlanRow = row.planIdentity !== currentPlanIdentity;
    const active = log.completionActive !== false && (foreignPlanRow || Boolean(row.occurrence || planEntry));
    const knownLogFields = new Set([
      "planIdentity",
      "taskKey",
      "day",
      "taskIndex",
      "time",
      "text",
      "completedAt",
      "completionActive",
      "uncompletedAt",
    ]);
    const logExtra = Object.fromEntries(Object.entries(log).filter(([key]) => !knownLogFields.has(key)));
    const memory = autoMemoryByRow.get(rowIndex);
    const defaultMemory = defaultAutoMemoryForCompletion({
      planIdentity: row.planIdentity,
      day: row.day,
      taskKey: row.rawTaskKey,
      task: sourceTask,
      completedAt,
      actualMinutes: memory?.actualMinutes,
    });
    const memoryDelta = memory ? objectDelta(memory, defaultMemory) : null;
    const flags = (active ? 1 : 0) | (memory ? 2 : 0);
    const completionTimestamp = encodeCompletionTimestamp(completedAt, strings);
    const uncompletionTimestamp = encodeCompletionTimestamp(log.uncompletedAt, strings);
    const actualMinutes = Math.max(0, Number(memory?.actualMinutes) || 0);
    const storedActualMinutes = actualMinutes === Math.max(1, Number(sourceTask.durationMinutes) || 15)
      ? 0
      : actualMinutes;
    const extra = Object.keys(logExtra).length ? logExtra : 0;
    const delta = memoryDelta && Object.keys(memoryDelta).length ? memoryDelta : 0;
    if (canReferencePlan) {
      const encodedRow = [
        0,
        planEntry.index,
        completionTimestamp,
      ];
      const optional = [flags, uncompletionTimestamp, storedActualMinutes, extra, delta];
      const defaults = [3, null, 0, 0, 0];
      let last = optional.length - 1;
      while (last >= 0 && JSON.stringify(optional[last]) === JSON.stringify(defaults[last])) last -= 1;
      if (last >= 0) encodedRow.push(...optional.slice(0, last + 1));
      return encodedRow;
    }
    return [
      1,
      strings.add(row.planIdentity),
      row.day,
      strings.add(row.rawTaskKey),
      definitionIndex,
      Math.max(0, Number(log.taskIndex) || 0),
      completionTimestamp,
      flags,
      uncompletionTimestamp,
      storedActualMinutes,
      extra,
      delta,
    ];
  });

  return {
    v: 2,
    s: strings.values,
    d: definitions,
    r: encodedRows,
    m: manualMemories.map(packDiaryInk),
    p: currentPlanIdentity,
  };
}

function decodeExecutionCompletionLedger(state, plan, { dropUnresolvedPlanRows = false } = {}) {
  const codec = state?.completionLedger;
  if (!isPlainObject(codec)) return state;
  if (![1, 2].includes(codec.v)
    || !Array.isArray(codec.s)
    || !Array.isArray(codec.d)
    || !Array.isArray(codec.r)) {
    throw new Error("Invalid execution completion ledger");
  }
  const planEntries = executionPlanActionOccurrences(plan);
  const completedLog = [];
  const completedOccurrences = [];
  const dailyMemories = Array.isArray(codec.m) ? codec.m.map(unpackDiaryInk) : [];
  const checkedTaskKeysByDay = {};
  const currentPlanIdentity = String(codec.p || state.planIdentity || "");
  const readString = (index) => Number.isInteger(index) && index >= 0 && index < codec.s.length ? codec.s[index] : "";

  codec.r.forEach((row) => {
    if (!Array.isArray(row)) throw new Error("Invalid execution completion row");
    let planIdentity;
    let day;
    let rawTaskKey;
    let planEntry;
    let task;
    let taskIndex;
    let completedAt;
    let flags;
    let uncompletedAt;
    let actualMinutes;
    let logExtra;
    let memoryDelta;
    if (codec.v === 1) {
      if (row.length < 12) throw new Error("Invalid execution completion row");
      planIdentity = readString(row[0]);
      day = Math.max(1, Math.min(366, Number(row[1]) || 1));
      rawTaskKey = readString(row[2]);
      planEntry = Number.isInteger(row[3]) && row[3] >= 0 ? planEntries[row[3]] : null;
      task = planEntry
        && planEntry.day === day
        && planEntry.taskKey === rawTaskKey
        && planIdentity === currentPlanIdentity
        ? planEntry.task
        : decodeCompletionDefinition(codec.d[row[4]], codec.s, rawTaskKey);
      taskIndex = Math.max(0, Number(row[5]) || 0);
      completedAt = readString(row[6]);
      flags = Number(row[7]);
      uncompletedAt = readString(row[8]);
      actualMinutes = row[9];
      logExtra = row[10];
      memoryDelta = row[11];
    } else if (row[0] === 0) {
      if (row.length < 3) throw new Error("Invalid plan completion row");
      planEntry = Number.isInteger(row[1]) && row[1] >= 0 ? planEntries[row[1]] : null;
      if (!planEntry) {
        // 계획 사본까지 사라진 상태에서는 앱을 멈추는 대신 해석 불가능한 참조 행만 건너뛴다.
        if (dropUnresolvedPlanRows) return;
        throw new Error("Invalid plan completion reference");
      }
      planIdentity = currentPlanIdentity;
      day = planEntry.day;
      rawTaskKey = planEntry.taskKey;
      task = planEntry.task;
      taskIndex = Math.max(0, Number(task._sourceIndex) || 0);
      completedAt = decodeCompletionTimestamp(row[2], codec.s);
      flags = row.length > 3 ? Number(row[3]) : 3;
      uncompletedAt = row.length > 4 ? decodeCompletionTimestamp(row[4], codec.s) : "";
      actualMinutes = row.length > 5 && Number(row[5]) > 0 ? row[5] : task.durationMinutes;
      logExtra = row.length > 6 ? row[6] : 0;
      memoryDelta = row.length > 7 ? row[7] : 0;
    } else if (row[0] === 1) {
      if (row.length < 12) throw new Error("Invalid fallback completion row");
      planIdentity = readString(row[1]);
      day = Math.max(1, Math.min(366, Number(row[2]) || 1));
      rawTaskKey = readString(row[3]);
      task = decodeCompletionDefinition(codec.d[row[4]], codec.s, rawTaskKey);
      taskIndex = Math.max(0, Number(row[5]) || 0);
      completedAt = decodeCompletionTimestamp(row[6], codec.s);
      flags = Number(row[7]);
      uncompletedAt = decodeCompletionTimestamp(row[8], codec.s);
      actualMinutes = Number(row[9]) > 0 ? row[9] : task.durationMinutes;
      logExtra = row[10];
      memoryDelta = row[11];
    } else {
      throw new Error("Invalid completion row type");
    }
    if (!rawTaskKey) throw new Error("Completion task key is missing");
    const active = (flags & 1) === 1;
    const log = {
      ...(isPlainObject(logExtra) ? logExtra : {}),
      planIdentity,
      taskKey: `${day}:${rawTaskKey}`,
      day,
      taskIndex,
      time: task.time || "",
      text: task.text,
      completedAt,
      completionActive: active,
    };
    if (uncompletedAt) log.uncompletedAt = uncompletedAt;
    completedLog.push(log);
    if (active && planIdentity === currentPlanIdentity) {
      completedOccurrences.push({
        day,
        taskKey: rawTaskKey,
        ...task,
        sourceIndex: task._sourceIndex || 0,
      });
      checkedTaskKeysByDay[String(day)] = {
        ...(checkedTaskKeysByDay[String(day)] || {}),
        [rawTaskKey]: true,
      };
    }
    if ((flags & 2) === 2) {
      const defaultMemory = defaultAutoMemoryForCompletion({
        planIdentity,
        day,
        taskKey: rawTaskKey,
        task,
        completedAt,
        actualMinutes,
      });
      dailyMemories.push(applyObjectDelta(defaultMemory, memoryDelta));
    }
  });

  const decoded = {
    ...state,
    completedLog,
    completedOccurrencesPlanIdentity: currentPlanIdentity,
    completedOccurrences,
    checkedByDay: {},
    checkedTaskKeysByDay,
    dailyMemories,
  };
  delete decoded.completionLedger;
  return decoded;
}

function migrateExecutionState(rawState, plan = null) {
  const todayKey = getTodayKey();
  const state = isPlainObject(rawState) ? { ...rawState } : {};
  const checkedByDay = normalizeArrayRecord(state.checkedByDay, (items) => items.slice(0, 200).map(Boolean));
  const scopedRevisions = normalizeScopedRevisionState(state.scopedRevisionSchedules, state.scopedRevisionIdByDay);
  const lastSeenDate = /^\d{4}-\d{2}-\d{2}$/.test(String(state.lastSeenDate || "")) ? state.lastSeenDate : todayKey;
  const planIdentity = typeof state.planIdentity === "string" ? state.planIdentity.slice(0, 220) : "";
  const legacyOccurrencePlanIdentity = Array.isArray(state.completedOccurrences)
    ? String(state.completedOccurrences.find((entry) => isPlainObject(entry) && entry.planIdentity)?.planIdentity || "")
    : "";
  const rawOccurrencePlanIdentity = String(
    state.completedOccurrencesPlanIdentity
    || legacyOccurrencePlanIdentity
    || (Array.isArray(state.completedOccurrences) && state.completedOccurrences.length ? planIdentity : ""),
  ).slice(0, 220);
  const normalizedCompletedOccurrences = normalizeCompletedOccurrences(state.completedOccurrences, rawOccurrencePlanIdentity);
  // occurrence가 없으면 identity도 비워 ledger 왕복(decode는 항상 p를 채움)과 같은 정규형을 유지한다.
  const completedOccurrencesPlanIdentity = normalizedCompletedOccurrences.length ? rawOccurrencePlanIdentity : "";

  const migrated = {
    ...state,
    version: appStateVersion,
    planIdentity,
    scheduleKey: state.scheduleKey || "",
    planText: typeof state.planText === "string" ? state.planText : "",
    revisionRequest: typeof state.revisionRequest === "string" ? state.revisionRequest : "",
    revisionDetails: isPlainObject(state.revisionDetails) ? state.revisionDetails : {},
    weeklySchedule: Array.isArray(state.weeklySchedule) ? state.weeklySchedule.slice(0, 7) : [],
    pendingPlanText: typeof state.pendingPlanText === "string" ? state.pendingPlanText : "",
    pendingRevisionRequest: typeof state.pendingRevisionRequest === "string" ? state.pendingRevisionRequest : "",
    pendingRevisionDetails: isPlainObject(state.pendingRevisionDetails) ? state.pendingRevisionDetails : {},
    pendingRevisionSummary: isPlainObject(state.pendingRevisionSummary) ? state.pendingRevisionSummary : {},
    pendingWeeklySchedule: Array.isArray(state.pendingWeeklySchedule) ? state.pendingWeeklySchedule.slice(0, 7) : [],
    pendingRevisionAnchorDay: Math.max(1, Math.min(365, Number(state.pendingRevisionAnchorDay) || 1)),
    pendingRevisionBasePlanIdentity: typeof state.pendingRevisionBasePlanIdentity === "string"
      ? state.pendingRevisionBasePlanIdentity.slice(0, 220)
      : "",
    pendingRevisionBaseScheduleKey: typeof state.pendingRevisionBaseScheduleKey === "string"
      ? state.pendingRevisionBaseScheduleKey.slice(0, 120)
      : "",
    scopedRevisionSchedules: scopedRevisions.scopedRevisionSchedules,
    scopedRevisionIdByDay: scopedRevisions.scopedRevisionIdByDay,
    status: typeof state.status === "string" && state.status.trim() ? state.status.trim().slice(0, 40) : "AI 제안",
    selectedDay: Math.max(1, Math.min(366, Number(state.selectedDay) || 1)),
    checkedByDay,
    customTasksByDay: normalizeCustomTasks(state.customTasksByDay),
    diaryTasksByDate: normalizeDiaryTasks(state.diaryTasksByDate),
    goalTaskPeriods: normalizeGoalTaskPeriods(state.goalTaskPeriods),
    diaryGoal: String(state.diaryGoal || "").slice(0, 200),
    diaryHasPhotos: Boolean(state.diaryHasPhotos),
    taskEditsByDay: isPlainObject(state.taskEditsByDay)
      ? Object.fromEntries(Object.entries(state.taskEditsByDay).map(([day, edits]) => [day, isPlainObject(edits) ? edits : {}]))
      : {},
    hiddenTaskKeysByDay: normalizeArrayRecord(state.hiddenTaskKeysByDay, (items) => items.map(String).filter(Boolean).slice(0, 200)),
    scheduleModeByDay: isPlainObject(state.scheduleModeByDay)
      ? Object.fromEntries(Object.entries(state.scheduleModeByDay).map(([key, mode]) => [key, mode === "priority" ? "priority" : "time"]))
      : {},
    taskOrderByDay: normalizeArrayRecord(state.taskOrderByDay, (items) => items.map(String).filter(Boolean).slice(0, 200)),
    taskTimeByDay: normalizeObjectRecord(state.taskTimeByDay, (time) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(time || "")) ? String(time) : "")),
    checkedTaskKeysByDay: normalizeObjectRecord(state.checkedTaskKeysByDay, Boolean),
    dailyCompletionRewardedByDay: isPlainObject(state.dailyCompletionRewardedByDay)
      ? Object.fromEntries(Object.entries(state.dailyCompletionRewardedByDay).map(([key, rewarded]) => [key, Boolean(rewarded)]))
      : {},
    recoveryActions: Array.isArray(state.recoveryActions) ? state.recoveryActions.filter(isPlainObject).slice(-30) : [],
    completedLog: normalizeCompletedLog(state.completedLog, planIdentity),
    completedOccurrencesPlanIdentity,
    completedOccurrences: normalizedCompletedOccurrences,
    dailyMemories: dedupeStoredRecords(state.dailyMemories, Number.POSITIVE_INFINITY, (item, index) => item.id || item.diaryDate || item.createdAt || `memory-${index}`, "id"),
    ollieGrowthState: normalizeOllieGrowthState(state),
    lastCompletion: isPlainObject(state.lastCompletion) ? state.lastCompletion : null,
    planStartDate: typeof state.planStartDate === "string" ? state.planStartDate : "",
    lastSeenDate,
    rolloverNotice: isPlainObject(state.rolloverNotice) ? state.rolloverNotice : null,
    undoSnapshot: normalizeExecutionUndoSnapshot(state.undoSnapshot),
    // 저장 경로가 저장 시각을 직접 찍으므로, 읽기 경로에서는 결정적 값을 유지한다(호출마다 달라지지 않게).
    updatedAt: typeof state.updatedAt === "string" ? state.updatedAt : "",
  };

  if (migrated.lastSeenDate !== todayKey) {
    const previousPlanDay = resolvePlanDayForDate(
      plan,
      migrated,
      migrated.lastSeenDate,
      Math.max(1, Number(plan?.period) || 366),
    );
    const previousDay = String(previousPlanDay || migrated.selectedDay);
    const previousChecked = checkedByDay[previousDay] || [];
    let missedCount = previousChecked.filter((checked) => !checked).length;
    if (!previousChecked.length) {
      // v5 저장은 checkedByDay를 ledger에서 재구성하지 않으므로, 계획 일정과 checkedTaskKeysByDay로 놓친 수를 계산한다.
      const dayEntries = executionPlanActionOccurrences(plan).filter((entry) => entry.day === Number(previousDay));
      if (dayEntries.length) {
        const checkedKeys = migrated.checkedTaskKeysByDay?.[previousDay] || {};
        missedCount = dayEntries.filter((entry) => !checkedKeys[entry.taskKey]).length;
      }
    }
    migrated.rolloverNotice = missedCount > 0
      ? { day: Number(previousDay), missedCount, date: migrated.lastSeenDate }
      : null;
    migrated.lastSeenDate = todayKey;
  }

  // 완료로그를 ledger decode가 재구성하는 canonical 형태에 미리 맞춰 저장 왕복 검증이 흔들리지 않게 한다.
  // - active 현재-계획 기록의 표시 필드(time/text)를 occurrence에 맞춤(legacy는 time 누락/편집 전 문구 가능)
  // - occurrence도 plan 항목도 없는 해결 불가능한 active 기록은 비활성화(decode가 동일하게 처리)
  if (migrated.completedLog.length) {
    const occurrenceByRef = new Map(
      migrated.completedOccurrences.map((occurrence) => [`${occurrence.day}:${occurrence.taskKey}`, occurrence]),
    );
    const planActionRefs = new Set(
      executionPlanActionOccurrences(plan).map((entry) => `${entry.day}:${entry.taskKey}`),
    );
    migrated.completedLog = migrated.completedLog.map((log) => {
      if (log.completionActive === false || log.planIdentity !== completedOccurrencesPlanIdentity) return log;
      const rawKey = getRawCompletionTaskKey(log.day, log.taskKey);
      const ref = `${log.day}:${rawKey}`;
      const occurrence = occurrenceByRef.get(ref);
      if (occurrence) {
        const time = occurrence.time || "";
        const text = occurrence.text || "";
        return (log.time === time && log.text === text) ? log : { ...log, time, text };
      }
      if (planActionRefs.has(ref)) return log;
      return { ...log, completionActive: false };
    });
  }

  syncOllieGrowthState(migrated);
  return migrated;
}

function readCompanionEvents() {
  try {
    const events = safeJsonParse(localStorage.getItem(companionEventKey), []);
    return Array.isArray(events) ? events : [];
  } catch (error) {
    return [];
  }
}

function getExecutionState() {
  return decodeStoredExecutionState(readStorageObject("omwExecutionState", {}), readExecutionPlan(),
    () => readStorageObject(EXECUTION_LEDGER_PLAN_KEY, null));
}

function decodeStoredExecutionState(stored, plan, readShadow) {
  const codec = stored?.completionLedger;
  let decodePlan = plan;
  let dropUnresolvedPlanRows = false;
  if (isPlainObject(codec) && typeof codec.p === "string" && codec.p && codec.p !== getExecutionPlanIdentity(plan)) {
    // 계획이 ledger보다 먼저 교체된 경우: 저장 시점의 계획 사본으로 기존 기록을 정확히 복원한다.
    const shadow = decodeExecutionPlanFromStorage(readShadow());
    if (shadow && typeof shadow === "object" && !Array.isArray(shadow) && getExecutionPlanIdentity(shadow) === codec.p) {
      decodePlan = shadow;
    } else {
      dropUnresolvedPlanRows = true;
    }
  }
  return migrateExecutionState(
    decodeExecutionCompletionLedger(stored, decodePlan, { dropUnresolvedPlanRows }),
    plan,
  );
}

function serializeExecutionState(state, plan) {
  const migrated = migrateExecutionState(state, plan);
  const ledger = encodeExecutionCompletionLedger(migrated, plan);
  const stored = {
    ...migrated,
    version: appStateVersion,
    completionLedger: ledger,
  };
  delete stored.completedLog;
  delete stored.completedOccurrencesPlanIdentity;
  delete stored.completedOccurrences;
  delete stored.checkedByDay;
  delete stored.checkedTaskKeysByDay;
  delete stored.dailyMemories;
  const serialized = JSON.stringify(stored);
  const decoded = migrateExecutionState(
    decodeExecutionCompletionLedger(JSON.parse(serialized), plan),
    plan,
  );
  const completionInvariant = (value) => JSON.stringify({
    completedLog: value.completedLog,
    completedOccurrencesPlanIdentity: value.completedOccurrencesPlanIdentity,
    completedOccurrences: value.completedOccurrences,
    // 압축 저장은 수동 기록과 자동 기록을 묶어 복원하므로 순서 대신 각 기록의 내용이 같아야 한다.
    dailyMemories: [...value.dailyMemories].sort((a, b) => String(a.id).localeCompare(String(b.id))),
  });
  if (completionInvariant(decoded) !== completionInvariant(migrated)) {
    throw new Error("Execution completion codec round-trip failed");
  }
  return serialized;
}

function saveExecutionState(state) {
  const serialized = serializeExecutionState(state, readExecutionPlan());
  const bytes = accountStateBytesWith({ omwExecutionState: serialized });
  if (bytes > accountStateByteLimit) throw accountStateCapacityError(bytes);
  localStorage.setItem("omwExecutionState", serialized);
  try {
    // ledger가 참조한 계획 사본을 함께 보존해, 계획이 먼저 교체돼도 기록 복원이 가능하게 한다.
    const encodedPlan = localStorage.getItem("omwExecutionPlan");
    if (encodedPlan) localStorage.setItem(EXECUTION_LEDGER_PLAN_KEY, encodedPlan);
    else localStorage.removeItem(EXECUTION_LEDGER_PLAN_KEY);
  } catch {}
  return bytes;
}

function hashText(text) {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function getExecutionPlanIdentity(plan = {}) {
  const explicitId = [
    plan.planId,
    plan.inputHash,
    plan.activeInputHash,
    plan.aiPreview?.planId,
  ].map((value) => String(value || "").trim()).find(Boolean);
  if (explicitId) return `id:${explicitId}`;
  return `legacy:${hashText([
    plan.scheduleGoal || plan.goal,
    plan.period,
    plan.firstAction,
    plan.planSource,
    plan.createdAt,
  ].map((value) => String(value || "")).join("|"))}`;
}

function resetExecutionStateForActivatedPlan(plan, previous = getExecutionState()) {
  saveExecutionState({
    planIdentity: getExecutionPlanIdentity(plan),
    completedLog: previous.completedLog,
    dailyMemories: previous.dailyMemories,
    diaryTasksByDate: previous.diaryTasksByDate,
    focusSecondsByTask: previous.focusSecondsByTask,
    goalTaskPeriods: previous.goalTaskPeriods,
    diaryGoal: previous.diaryGoal,
    diaryHasPhotos: previous.diaryHasPhotos,
    ollieGrowthState: previous.ollieGrowthState,
    lastCompletion: previous.lastCompletion,
    lastSeenDate: previous.lastSeenDate,
  });
}

function classifyPlanItem(value) {
  const type = String(value?.type || "").toUpperCase();
  if (["ACTION", "REVIEW", "TIP", "SYSTEM_RULE"].includes(type)) return type;
  const text = String(value?.title || value?.task || value?.text || value || "");
  if (/놓친|다음 날|재배치|자동|운영 규칙|두 배로/.test(text)) return "SYSTEM_RULE";
  if (/확인|점검|회고|기록/.test(text)) return "REVIEW";
  if (/팁|준비|꺼내|연결|루틴.*후/.test(text)) return "TIP";
  return "ACTION";
}

function getDefaultPlanText(plan) {
  if (plan.planSource === "diary-manual") return "";
  const preview = plan.aiPreview || {};
  const goalTemplate = getGoalPlanTemplates(plan.scheduleGoal || plan.goal || "");
  const generatedActions = (preview.firstWeekSchedule || [])
    .flatMap((day) => Array.isArray(day?.items) ? day.items : [])
    .filter((item) => classifyPlanItem(item) === "ACTION")
    .map((item) => item.title)
    .filter(Boolean);
  const legacyActions = (Array.isArray(preview.weekPlan) ? preview.weekPlan : []).filter((item) => classifyPlanItem(item) === "ACTION");
  const lines = generatedActions.length
    ? generatedActions
    : [plan.firstAction || preview.firstAction || goalTemplate.firstAction, ...legacyActions];
  return lines.map((line) => `- ${line}`).join("\n");
}

function cleanScheduleTaskText(value) {
  let text = String(value || "").replace(/^[-*•\d.\s]+/, "").trim();
  if (!text || /^(수정 요청 반영|AI 재작성 기준)\s*:/.test(text)) return "";

  text = text
    .replace(/^(작게|가볍게|우선)\s*:\s*/g, "")
    .replace(/^\S+에\s+(.+)와 목표를 연결하기$/, "기존 루틴($1) 후 목표 행동 시작하기")
    .replace(/\s+/g, " ")
    .trim();

  if (/^(수정 요청 반영|AI 재작성 기준)\s*:/.test(text)) return "";
  if (/요청사항을 우선 적용|부담이 큰 일정은|더 작은 단위로 나눕니다/.test(text)) return "";
  return text;
}

function parsePlanText(planText, fallbackAction, goal = "") {
  const parsed = String(planText || "")
    .split(/\r?\n/)
    .map(cleanScheduleTaskText)
    .filter(Boolean);

  const unique = [...new Set(parsed)];
  if (unique.length >= 3) return unique;
  const template = getGoalPlanTemplates(goal);
  return [
    fallbackAction || template.firstAction,
    ...template.weekPlan.slice(0, 2),
  ];
}

function getScheduleHints(revisionRequest) {
  const request = revisionRequest || "";
  return {
    avoidMorning: request.includes("아침") && /제외|빼|어려|힘들|부족|싫/.test(request),
    lightWeekend: /주말|토요일|일요일/.test(request) && /가볍|복습|휴식|쉬|비우|줄여/.test(request),
    shorterTasks: /10분|15분|짧|가볍|부담|줄여|작게/.test(request),
  };
}

function getRoutineTimes(plan, revisionRequest = "") {
  const request = revisionRequest || "";
  const timeSet = {
    아침: ["07:00", "12:30", "21:00"],
    점심: ["10:30", "13:00", "21:00"],
    저녁: ["09:00", "18:30", "22:00"],
    "자기 전": ["08:00", "20:30", "23:00"],
  };

  if (request.includes("자기 전")) return timeSet["자기 전"];
  if (request.includes("저녁")) return timeSet["저녁"];
  if (request.includes("점심")) return timeSet["점심"];
  if (request.includes("아침") && !getScheduleHints(request).avoidMorning) return timeSet["아침"];
  if (getScheduleHints(request).avoidMorning) return timeSet["저녁"];

  return timeSet[plan.routineTime] || timeSet["아침"];
}

function localScheduleDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function validLocalScheduleDateKey(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "";
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return (
    date.getFullYear() === Number(match[1])
    && date.getMonth() === Number(match[2]) - 1
    && date.getDate() === Number(match[3])
  ) ? localScheduleDateKey(date) : "";
}

function localExclusionDateKey(value, referenceDate) {
  const text = String(value || "").trim();
  const exact = validLocalScheduleDateKey(text);
  if (exact) return exact;
  const partial = text.match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!partial) return "";
  const reference = referenceDate instanceof Date && !Number.isNaN(referenceDate.getTime())
    ? referenceDate
    : new Date();
  let year = reference.getFullYear();
  let candidate = validLocalScheduleDateKey(
    `${year}-${String(Number(partial[1])).padStart(2, "0")}-${String(Number(partial[2])).padStart(2, "0")}`,
  );
  if (candidate && candidate < localScheduleDateKey(reference)) {
    year += 1;
    candidate = validLocalScheduleDateKey(
      `${year}-${String(Number(partial[1])).padStart(2, "0")}-${String(Number(partial[2])).padStart(2, "0")}`,
    );
  }
  return candidate;
}

function excludedScheduleDateKeys(values = [], referenceDate = new Date()) {
  const result = new Set();
  for (const value of Array.isArray(values) ? values : []) {
    const text = String(value || "").normalize("NFKC").trim();
    const dateToken = String.raw`(?:\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2})`;
    const range = text.match(new RegExp(`^(${dateToken})\\s*(?:~|–|—|부터|to)\\s*(${dateToken})$`, "i"));
    if (range) {
      const start = localExclusionDateKey(range[1], referenceDate);
      const startDate = start ? new Date(`${start}T00:00:00`) : null;
      const finish = localExclusionDateKey(range[2], startDate || referenceDate);
      if (!start || !finish || start > finish) continue;
      const cursor = new Date(`${start}T00:00:00`);
      const end = new Date(`${finish}T00:00:00`);
      for (let guard = 0; cursor <= end && guard < 370; guard += 1) {
        result.add(localScheduleDateKey(cursor));
        cursor.setDate(cursor.getDate() + 1);
      }
      continue;
    }
    const single = localExclusionDateKey(text, referenceDate);
    if (single) result.add(single);
  }
  return result;
}

function moveScheduledItemToDate(item, dateKey) {
  const scheduledAt = String(item?.scheduledAt || "");
  const suffix = scheduledAt.match(/T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})?$/)?.[0] || "";
  return {
    ...item,
    scheduledAt: suffix ? `${dateKey}${suffix}` : scheduledAt,
  };
}

function buildConstraintSafeChangedSchedule(plan, generatedSchedule, period, planStart) {
  if (!generatedSchedule.length) return null;
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  const availableDays = new Set((plan.availability?.availableDays || []).map((day) => String(day).replace(/요일$/, "")));
  const difficultDays = new Set((plan.availability?.difficultDays || []).map((day) => String(day).replace(/요일$/, "")));
  const excludedDates = excludedScheduleDateKeys(plan.availability?.excludedDates, planStart);
  if (!availableDays.size) return null;

  const assignments = new Map();
  for (let windowStart = 0; windowStart < period; windowStart += 7) {
    const windowEnd = Math.min(period, windowStart + 7);
    const sourceRows = [];
    const originalActionIndexes = new Set();
    const candidateIndexes = [];
    for (let index = windowStart; index < windowEnd; index += 1) {
      const row = generatedSchedule[index];
      if (Array.isArray(row?.items) && row.items.some((item) => classifyPlanItem(item) === "ACTION")) {
        sourceRows.push(row);
        originalActionIndexes.add(index);
      }
      const actualDate = new Date(planStart.getFullYear(), planStart.getMonth(), planStart.getDate() + index);
      const dayName = dayNames[actualDate.getDay()];
      const dateKey = localScheduleDateKey(actualDate);
      if (availableDays.has(dayName) && !difficultDays.has(dayName) && !excludedDates.has(dateKey)) {
        candidateIndexes.push(index);
      }
    }
    if (candidateIndexes.length < sourceRows.length) return null;
    const targetIndexes = [
      ...candidateIndexes.filter((index) => !originalActionIndexes.has(index)),
      ...candidateIndexes.filter((index) => originalActionIndexes.has(index)),
    ].slice(0, sourceRows.length).sort((left, right) => left - right);
    targetIndexes.forEach((targetIndex, sourceIndex) => assignments.set(targetIndex, sourceRows[sourceIndex]));
  }

  return Array.from({ length: period }, (_, index) => {
    const actualDate = new Date(planStart.getFullYear(), planStart.getMonth(), planStart.getDate() + index);
    const date = localScheduleDateKey(actualDate);
    const dayLabel = dayNames[actualDate.getDay()];
    const baseRow = generatedSchedule[index] || { items: [] };
    const sourceRow = assignments.get(index);
    const actions = Array.isArray(sourceRow?.items)
      ? sourceRow.items
          .filter((item) => classifyPlanItem(item) === "ACTION")
          .map((item) => moveScheduledItemToDate(item, date))
      : [];
    const supplemental = Array.isArray(baseRow?.items)
      ? baseRow.items.filter((item) => classifyPlanItem(item) !== "ACTION").map((item) => ({ ...item }))
      : [];
    return {
      ...baseRow,
      dayNumber: index + 1,
      date,
      dayLabel,
      isRestDay: actions.length === 0,
      items: [...actions, ...supplemental],
    };
  });
}

function buildSchedule(plan, planText, revisionRequest = "", weeklySchedule = []) {
  const period = Math.max(7, Math.min(Number(plan.period) || 30, 365));
  const baseTasks = parsePlanText(planText, plan.firstAction, plan.scheduleGoal || plan.goal);
  const times = getRoutineTimes(plan, revisionRequest);
  const hints = getScheduleHints(revisionRequest);
  const weeklyFocus = ["루틴 고정", "기초 반복", "중간 점검", "약점 보완", "실전 적용", "가벼운 복습", "주간 리포트"];
  const revisionWeek = Array.isArray(weeklySchedule) ? weeklySchedule.filter((item) => item && typeof item === "object") : [];
  const generatedWeek = Array.isArray(plan.aiPreview?.firstWeekSchedule)
    ? plan.aiPreview.firstWeekSchedule.filter((item) => item && typeof item === "object").slice(0, 7)
    : [];
  const generatedSchedule = Array.isArray(plan.aiPreview?.scheduleOccurrences)
    ? plan.aiPreview.scheduleOccurrences.filter((item) => item && typeof item === "object").slice(0, period)
    : Array.isArray(plan.scheduleOccurrences)
      ? plan.scheduleOccurrences.filter((item) => item && typeof item === "object").slice(0, period)
      : [];
  const structuredWeek = revisionWeek.length ? revisionWeek : generatedWeek;
  const usesGeneratedWeek = !revisionWeek.length && (generatedWeek.length || generatedSchedule.length);
  const scheduleStartPreference = normalizeScheduleStartPreference(plan.scheduleStartPreference);
  const structuredByDay = new Map(revisionWeek.map((item) => [String(item.day || ""), item]));
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  const planStart = getPlanStartDate(plan, {});
  const hardExcludedDates = excludedScheduleDateKeys(plan.availability?.excludedDates, planStart);
  const changedSchedule = usesGeneratedWeek && scheduleStartPreference === "change-days"
    ? buildConstraintSafeChangedSchedule(plan, generatedSchedule, period, planStart)
    : null;
  const usesChangedSchedule = Array.isArray(changedSchedule);

  return Array.from({ length: period }, (_, index) => {
    const day = index + 1;
    if (revisionWeek.length || generatedWeek.length || generatedSchedule.length) {
      const actualDate = new Date(planStart.getFullYear(), planStart.getMonth(), planStart.getDate() + index);
      const actualDateKey = localScheduleDateKey(actualDate);
      const dayName = dayNames[actualDate.getDay()];
      const template = usesGeneratedWeek
        ? (usesChangedSchedule
            ? changedSchedule[index]
            : generatedSchedule[index] || (generatedWeek.length ? generatedWeek[index % generatedWeek.length] : null))
        : structuredByDay.get(dayName);
      const isRestDay = hardExcludedDates.has(actualDateKey) || !template || template.isRestDay;
      const sourceItems = usesGeneratedWeek
        ? (Array.isArray(template?.items) ? template.items : [])
        : (Array.isArray(template?.tasks) ? template.tasks : []);
      const typedItems = sourceItems.map((item) => ({ ...item, type: classifyPlanItem(item) }));
      const tasks = isRestDay
        ? []
        : typedItems.filter((item) => item.type === "ACTION").slice(0, 5).map((task) => ({
            id: String(task.id || ""),
            planId: String(task.planId || plan.planId || ""),
            type: "ACTION",
            time: String(task.time || String(task.scheduledAt || "").match(/T(\d{2}:\d{2})/)?.[1] || "오늘"),
            scheduledAt: String(task.scheduledAt || ""),
            durationMinutes: Math.max(5, Math.min(
              scheduleStartPreference === "shorter" ? 15 : 360,
              Number(task.durationMinutes) || 15,
            )),
            text: String(task.title || task.task || "목표 행동 실행하기"),
            sourceReference: String(task.sourceReference || ""),
            quantityOrRange: String(task.quantityOrRange || ""),
            completionRule: String(task.completionRule || "정한 분량을 끝내면 완료"),
            recurrenceGroupId: String(task.recurrenceGroupId || ""),
          }));
      return {
        day,
        title: isRestDay
          ? `Day ${day} · 계획된 휴식`
          : `Day ${day} · ${usesChangedSchedule ? `${dayName}요일 조정 일정` : template?.dayLabel || `${dayName}요일 맞춤 계획`}`,
        isRestDay,
        tasks,
        reviews: typedItems.filter((item) => item.type === "REVIEW"),
        tips: typedItems.filter((item) => item.type === "TIP"),
        systemRules: typedItems.filter((item) => item.type === "SYSTEM_RULE"),
      };
    }
    if (plan.planSource === "diary-manual" && !planText.trim()) {
      return { day, title: `Day ${day}`, isRestDay: true, tasks: [] };
    }
    const focus = weeklyFocus[index % weeklyFocus.length];
    const isWeekend = day % 7 === 6 || day % 7 === 0;
    const tasks =
      hints.lightWeekend && isWeekend
        ? [
            { time: times[0], text: "이번 주 핵심 내용 한 번 복습하기", durationMinutes: 10, recurrenceGroupId: "legacy-weekend-review" },
            { time: times[2], text: "다음 실행일에 이어갈 항목 1개 정하기", durationMinutes: 5, recurrenceGroupId: "legacy-weekend-next" },
          ]
        : times.map((time, taskIndex) => {
            const baseTaskIndex = (index + taskIndex) % baseTasks.length;
            return {
              time,
              durationMinutes: hints.shorterTasks ? 10 : undefined,
              text:
                taskIndex === 2 && day % 7 === 0
                  ? "이번 주 완료율 확인하고 다음 주 난이도 조정"
                  : cleanScheduleTaskText(baseTasks[baseTaskIndex]) || "오늘의 핵심 행동 시작하기",
              recurrenceGroupId: taskIndex === 2 && day % 7 === 0
                ? "legacy-weekly-review"
                : `legacy-${hashText(String(baseTasks[baseTaskIndex] || taskIndex))}`,
            };
          });

    return {
      day,
      title: `Day ${day} · ${focus}`,
      tasks,
    };
  });
}

function getScopedRevisionId(weeklySchedule) {
  const serialized = JSON.stringify(weeklySchedule);
  const reversed = [...serialized].reverse().join("");
  return `scope-${hashText(serialized)}-${hashText(reversed)}-${serialized.length.toString(36)}`;
}

function materializeScopedRevisionSchedules(schedule, plan, planText, schedulesValue, dayReferencesValue) {
  const scoped = normalizeScopedRevisionState(schedulesValue, dayReferencesValue);
  const materializedByRevision = new Map();
  Object.entries(scoped.scopedRevisionIdByDay).forEach(([dayKey, revisionId]) => {
    const day = Number(dayKey);
    if (!schedule[day - 1]) return;
    if (!materializedByRevision.has(revisionId)) {
      const config = scoped.scopedRevisionSchedules[revisionId];
      materializedByRevision.set(
        revisionId,
        buildSchedule(plan, planText, "", config.weeklySchedule),
      );
    }
    const revisedDay = materializedByRevision.get(revisionId)[day - 1];
    if (revisedDay) schedule[day - 1] = revisedDay;
  });
  return scoped;
}

function buildScopedRevisionState(currentBundle, weeklySchedule, scope, anchorDay) {
  const normalizedWeek = normalizeScopedRevisionWeek(weeklySchedule);
  if (normalizedWeek.length !== 7) return null;
  const currentScoped = normalizeScopedRevisionState(
    currentBundle.state.scopedRevisionSchedules,
    currentBundle.state.scopedRevisionIdByDay,
  );
  const revisionId = getScopedRevisionId(normalizedWeek);
  const scopedRevisionSchedules = {
    ...currentScoped.scopedRevisionSchedules,
    [revisionId]: { weeklySchedule: normalizedWeek },
  };
  const scopedRevisionIdByDay = { ...currentScoped.scopedRevisionIdByDay };
  const firstDay = Math.max(1, Math.min(currentBundle.schedule.length, Number(anchorDay) || 1));
  const lastDay = scope === "week"
    ? Math.min(currentBundle.schedule.length, firstDay + 6)
    : firstDay;
  for (let day = firstDay; day <= lastDay; day += 1) {
    const dayPlan = currentBundle.schedule[day - 1];
    if (!dayPlan || getDayCompletion(dayPlan, currentBundle.state.checkedByDay).completed > 0) continue;
    scopedRevisionIdByDay[String(day)] = revisionId;
  }
  return normalizeScopedRevisionState(scopedRevisionSchedules, scopedRevisionIdByDay);
}

function getDayCompletion(dayPlan, checkedByDay) {
  const checked = checkedByDay[String(dayPlan.day)] || [];
  const completed = checked.slice(0, dayPlan.tasks.length).filter(Boolean).length;
  const total = dayPlan.tasks.length;
  return {
    completed,
    total,
    percent: total ? Math.round((completed / total) * 100) : 100,
  };
}

function getActiveCompletedLog(state) {
  const planIdentity = String(state?.planIdentity || "");
  return (state?.completedLog || []).filter((item) =>
    item?.completionActive !== false && String(item?.planIdentity || "") === planIdentity);
}

function getActiveCompletedOccurrences(state) {
  return state?.completedOccurrencesPlanIdentity === state?.planIdentity
    ? state.completedOccurrences || []
    : [];
}

function completedOccurrenceKeys(previousSchedule, checkedByDay, completedLog = [], completedOccurrences = []) {
  const completedLogKeys = new Set((completedLog || []).map((item) => String(item?.taskKey || "")));
  const storedOccurrenceKeys = new Set((completedOccurrences || []).map((entry) => `${entry.day}:${entry.taskKey}`));
  const completedKeys = new Set();
  previousSchedule.forEach((dayPlan) => {
    const checked = checkedByDay[String(dayPlan.day)] || [];
    dayPlan.tasks.forEach((task, index) => {
      const occurrenceKey = `${dayPlan.day}:${task._taskKey}`;
      if (checked[index] || completedLogKeys.has(occurrenceKey) || storedOccurrenceKeys.has(occurrenceKey)) {
        completedKeys.add(occurrenceKey);
      }
    });
  });
  return completedKeys;
}

function placeCompletedOccurrence(nextSchedule, day, previousTask, previousIndex, protectedKeys = new Set()) {
  const nextDay = nextSchedule.find((dayPlan) => dayPlan.day === day);
  if (!nextDay) return;
  let matchedDay = null;
  let matchedIndex = -1;
  const sameDayExactIndex = nextDay.tasks.findIndex((task) => task._taskKey === previousTask._taskKey);
  if (sameDayExactIndex >= 0) {
    matchedDay = nextDay;
    matchedIndex = sameDayExactIndex;
  }
  for (const candidateDay of nextSchedule) {
    if (matchedDay) break;
    const exactIndex = candidateDay.tasks.findIndex((task) => task._taskKey === previousTask._taskKey);
    if (exactIndex >= 0 && !protectedKeys.has(`${candidateDay.day}:${candidateDay.tasks[exactIndex]._taskKey}`)) {
      matchedDay = candidateDay;
      matchedIndex = exactIndex;
      break;
    }
  }
  if (!matchedDay && previousTask.recurrenceGroupId) {
    for (const candidateDay of nextSchedule) {
      const recurrenceIndex = candidateDay.tasks.findIndex((task) =>
        task.recurrenceGroupId
        && task.recurrenceGroupId === previousTask.recurrenceGroupId
        && !protectedKeys.has(`${candidateDay.day}:${task._taskKey}`));
      if (recurrenceIndex >= 0) {
        matchedDay = candidateDay;
        matchedIndex = recurrenceIndex;
        break;
      }
    }
  }
  if (
    !matchedDay
    && nextDay.tasks[previousIndex]
    && !protectedKeys.has(`${nextDay.day}:${nextDay.tasks[previousIndex]._taskKey}`)
  ) {
    matchedDay = nextDay;
    matchedIndex = previousIndex;
  }
  if (matchedDay && matchedIndex >= 0) matchedDay.tasks.splice(matchedIndex, 1);
  nextDay.tasks.splice(Math.min(previousIndex, nextDay.tasks.length), 0, { ...previousTask });
}

function preserveCompletedScheduleOccurrences(previousSchedule, nextSchedule, state) {
  const checkedByDay = state.checkedByDay || {};
  const completedLog = getActiveCompletedLog(state);
  const activeOccurrences = getActiveCompletedOccurrences(state);
  const completedKeys = completedOccurrenceKeys(previousSchedule, checkedByDay, completedLog, activeOccurrences);
  const stored = new Map(activeOccurrences.map((entry) => [`${entry.day}:${entry.taskKey}`, entry]));
  previousSchedule.forEach((previousDay) => {
    previousDay.tasks.forEach((previousTask, previousIndex) => {
      const occurrenceKey = `${previousDay.day}:${previousTask._taskKey}`;
      if (!completedKeys.has(occurrenceKey)) return;
      stored.set(occurrenceKey, {
        day: previousDay.day,
        taskKey: previousTask._taskKey,
        ...previousTask,
        sourceIndex: previousIndex,
      });
    });
  });
  state.completedOccurrencesPlanIdentity = state.planIdentity;
  state.completedOccurrences = normalizeCompletedOccurrences([...stored.values()], state.planIdentity);
  const protectedKeys = new Set(state.completedOccurrences.map((entry) => `${entry.day}:${entry.taskKey}`));
  state.completedOccurrences.forEach((entry) =>
    placeCompletedOccurrence(nextSchedule, entry.day, completedOccurrenceToTask(entry), entry.sourceIndex, protectedKeys));
}

function restoreCompletedScheduleOccurrences(schedule, state) {
  const activeOccurrences = getActiveCompletedOccurrences(state);
  const protectedKeys = new Set(activeOccurrences.map((entry) => `${entry.day}:${entry.taskKey}`));
  activeOccurrences.forEach((entry) =>
    placeCompletedOccurrence(schedule, entry.day, completedOccurrenceToTask(entry), entry.sourceIndex, protectedKeys));
}

function remapCompletedChecks(previousSchedule, nextSchedule, checkedByDay, completedLog = [], completedOccurrences = []) {
  const completedKeys = completedOccurrenceKeys(
    previousSchedule,
    checkedByDay,
    completedLog,
    completedOccurrences,
  );
  const remapped = {};
  nextSchedule.forEach((dayPlan) => {
    const checks = dayPlan.tasks.map((task) => completedKeys.has(`${dayPlan.day}:${task._taskKey}`));
    if (checks.some(Boolean)) remapped[String(dayPlan.day)] = checks;
  });
  return remapped;
}

function getStableTaskKey(day, task, index) {
  if (task?.id) return String(task.id);
  return `plan-${day}-${index}-${hashText(String(task?.text || "일정"))}`;
}

function getSortableTaskTime(time) {
  const match = String(time || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return Number.POSITIVE_INFINITY;
  return Number(match[1]) * 60 + Number(match[2]);
}

function compareTasksByTime(first, second) {
  const firstTime = getSortableTaskTime(first.time);
  const secondTime = getSortableTaskTime(second.time);
  if (firstTime !== secondTime) return firstTime - secondTime;
  return Number(first._sourceIndex || 0) - Number(second._sourceIndex || 0);
}

function prepareScheduleTasks(schedule, customTasksByDay = {}, taskEditsByDay = {}, hiddenTaskKeysByDay = {}) {
  schedule.forEach((dayPlan) => {
    const customTasks = Array.isArray(customTasksByDay[String(dayPlan.day)]) ? customTasksByDay[String(dayPlan.day)] : [];
    const edits = isPlainObject(taskEditsByDay[String(dayPlan.day)]) ? taskEditsByDay[String(dayPlan.day)] : {};
    const hiddenKeys = new Set(Array.isArray(hiddenTaskKeysByDay[String(dayPlan.day)]) ? hiddenTaskKeysByDay[String(dayPlan.day)] : []);
    const taskKeyCounts = new Map();
    dayPlan.tasks = [...dayPlan.tasks, ...customTasks]
      .map((task, index) => {
        const baseTaskKey = getStableTaskKey(dayPlan.day, task, index);
        const duplicateIndex = taskKeyCounts.get(baseTaskKey) || 0;
        taskKeyCounts.set(baseTaskKey, duplicateIndex + 1);
        return {
          ...task,
          _sourceIndex: index,
          _taskKey: duplicateIndex ? `${baseTaskKey}-duplicate-${duplicateIndex}` : baseTaskKey,
        };
      })
      .filter((task) => !hiddenKeys.has(task._taskKey))
      .map((task) => edits[task._taskKey] ? { ...task, ...edits[task._taskKey], _taskKey: task._taskKey } : task)
      .sort(compareTasksByTime);
    if (customTasks.length) dayPlan.isRestDay = false;
  });
}

function applySchedulePreferences(schedule, state, { resetChecks = false } = {}) {
  const checkedTaskKeysByDay = resetChecks ? {} : { ...(state.checkedTaskKeysByDay || {}) };
  const scheduleModeByDay = state.scheduleModeByDay || {};
  const taskOrderByDay = state.taskOrderByDay || {};
  const taskTimeByDay = state.taskTimeByDay || {};

  schedule.forEach((dayPlan) => {
    const dayKey = String(dayPlan.day);
    const legacyChecks = state.checkedByDay[dayKey] || [];
    const hasStableChecks = Object.prototype.hasOwnProperty.call(checkedTaskKeysByDay, dayKey);
    const stableChecks = hasStableChecks
      ? { ...(checkedTaskKeysByDay[dayKey] || {}) }
      : Object.fromEntries(dayPlan.tasks.map((task, index) => [task._taskKey, Boolean(legacyChecks[index])]));
    const timeOverrides = taskTimeByDay[dayKey] || {};

    dayPlan.tasks = dayPlan.tasks.map((task) => ({
      ...task,
      time: Object.prototype.hasOwnProperty.call(timeOverrides, task._taskKey) ? timeOverrides[task._taskKey] : task.time,
    }));

    const mode = scheduleModeByDay[dayKey] === "priority" ? "priority" : "time";
    if (mode === "priority") {
      const savedOrder = Array.isArray(taskOrderByDay[dayKey]) ? taskOrderByDay[dayKey] : [];
      const positions = new Map(savedOrder.map((taskKey, index) => [taskKey, index]));
      dayPlan.tasks.sort((first, second) => {
        const firstPosition = positions.has(first._taskKey) ? positions.get(first._taskKey) : savedOrder.length + first._sourceIndex;
        const secondPosition = positions.has(second._taskKey) ? positions.get(second._taskKey) : savedOrder.length + second._sourceIndex;
        return firstPosition - secondPosition;
      });
    } else {
      dayPlan.tasks.sort(compareTasksByTime);
    }

    dayPlan.scheduleMode = mode;
    checkedTaskKeysByDay[dayKey] = stableChecks;
    state.checkedByDay[dayKey] = dayPlan.tasks.map((task) => Boolean(stableChecks[task._taskKey]));
  });

  state.checkedTaskKeysByDay = checkedTaskKeysByDay;
}

function getPlanBundle({
  reset = false,
  customText,
  revisionRequest,
  revisionDetails,
  weeklySchedule,
  scopedRevisionSchedules,
  scopedRevisionIdByDay,
} = {}) {
  const plan = readExecutionPlan();
  const previous = getExecutionState();
  const planIdentity = getExecutionPlanIdentity(plan);
  const previousPlanText = String(previous.planText || "").trim();
  // A title edit must not regenerate the original schedule or invalidate its completion ledger.
  const scheduleGoal = plan.scheduleGoal || plan.goal || "";
  const previousScopedIdentity = scopedRevisionIdentity(
    previous.scopedRevisionSchedules || {},
    previous.scopedRevisionIdByDay || {},
  );
  const previousLegacyPlanKey = previous.scheduleKey
    ? hashText(`${scheduleGoal}|${plan.period || ""}|${previousPlanText}|${previous.revisionRequest || ""}|${JSON.stringify(previous.revisionDetails || {})}|${JSON.stringify(previous.weeklySchedule || [])}${previousScopedIdentity ? `|${previousScopedIdentity}` : ""}`)
    : "";
  const previousIdentityPlanKey = previous.scheduleKey
    ? hashText(`${planIdentity}|${scheduleGoal}|${plan.period || ""}|${previousPlanText}|${previous.revisionRequest || ""}|${JSON.stringify(previous.revisionDetails || {})}|${JSON.stringify(previous.weeklySchedule || [])}${previousScopedIdentity ? `|${previousScopedIdentity}` : ""}`)
    : "";
  const previousMatchesCurrentGoal = Boolean(previous.scheduleKey) && (
    previous.planIdentity
      ? previous.planIdentity === planIdentity && previous.scheduleKey === previousIdentityPlanKey
      // identity가 없는 legacy 상태는 두 scheduleKey 형식 중 무엇이든 같은 계획 내용을 가리키면 이어받는다.
      : previous.scheduleKey === previousLegacyPlanKey || previous.scheduleKey === previousIdentityPlanKey
  );
  const stateSource = previousMatchesCurrentGoal
    ? previous
    : migrateExecutionState({
        planIdentity,
        completedLog: previous.completedLog,
        dailyMemories: previous.dailyMemories,
        diaryTasksByDate: previous.diaryTasksByDate,
        focusSecondsByTask: previous.focusSecondsByTask,
        goalTaskPeriods: previous.goalTaskPeriods,
        diaryGoal: previous.diaryGoal,
        diaryHasPhotos: previous.diaryHasPhotos,
        ollieGrowthState: previous.ollieGrowthState,
        lastSeenDate: previous.lastSeenDate,
      }, plan);
  if (previousMatchesCurrentGoal) {
    stateSource.planIdentity = planIdentity;
    stateSource.completedLog = normalizeCompletedLog(
      (stateSource.completedLog || []).map((item) => ({
        ...item,
        planIdentity: item.planIdentity || planIdentity,
      })),
    );
    stateSource.dailyMemories = (stateSource.dailyMemories || []).map((item) => {
      const actionReference = String(item.actionReference || "");
      return item.autoCreated && actionReference && item.id === `action:${actionReference}`
        ? { ...item, id: getActionMemoryId(planIdentity, actionReference) }
        : item;
    });
    if ((stateSource.completedOccurrences || []).length && !stateSource.completedOccurrencesPlanIdentity) {
      stateSource.completedOccurrencesPlanIdentity = planIdentity;
    }
  }
  const planText = customText ?? (String(stateSource.planText || "").trim() || getDefaultPlanText(plan));
  const requestText = revisionRequest ?? stateSource.revisionRequest ?? "";
  const detailConfig = revisionDetails ?? stateSource.revisionDetails ?? {};
  const weekConfig = weeklySchedule ?? stateSource.weeklySchedule ?? [];
  const scopedConfig = normalizeScopedRevisionState(
    scopedRevisionSchedules ?? stateSource.scopedRevisionSchedules,
    scopedRevisionIdByDay ?? stateSource.scopedRevisionIdByDay,
  );
  const schedule = buildSchedule(plan, planText, requestText, weekConfig);
  materializeScopedRevisionSchedules(
    schedule,
    plan,
    planText,
    scopedConfig.scopedRevisionSchedules,
    scopedConfig.scopedRevisionIdByDay,
  );
  const customTasksByDay = stateSource.customTasksByDay || {};
  const taskEditsByDay = stateSource.taskEditsByDay || {};
  const hiddenTaskKeysByDay = stateSource.hiddenTaskKeysByDay || {};
  prepareScheduleTasks(schedule, customTasksByDay, taskEditsByDay, hiddenTaskKeysByDay);
  const previousSchedule = reset
    ? buildSchedule(plan, stateSource.planText || getDefaultPlanText(plan), stateSource.revisionRequest || "", stateSource.weeklySchedule || [])
    : schedule;
  if (reset) {
    materializeScopedRevisionSchedules(
      previousSchedule,
      plan,
      stateSource.planText || getDefaultPlanText(plan),
      stateSource.scopedRevisionSchedules,
      stateSource.scopedRevisionIdByDay,
    );
    prepareScheduleTasks(previousSchedule, customTasksByDay, taskEditsByDay, hiddenTaskKeysByDay);
    applySchedulePreferences(previousSchedule, stateSource);
    preserveCompletedScheduleOccurrences(previousSchedule, schedule, stateSource);
  } else restoreCompletedScheduleOccurrences(schedule, stateSource);
  const checkedForSchedule = reset
    ? remapCompletedChecks(
        previousSchedule,
        schedule,
        stateSource.checkedByDay || {},
        getActiveCompletedLog(stateSource),
        getActiveCompletedOccurrences(stateSource),
      )
    : stateSource.checkedByDay || {};
  const scopedIdentity = scopedRevisionIdentity(
    scopedConfig.scopedRevisionSchedules,
    scopedConfig.scopedRevisionIdByDay,
  );
  const scheduleKey = hashText(`${planIdentity}|${scheduleGoal}|${plan.period || ""}|${planText}|${requestText}|${JSON.stringify(detailConfig)}|${JSON.stringify(weekConfig)}${scopedIdentity ? `|${scopedIdentity}` : ""}`);
  const canReuse = !reset && stateSource.scheduleKey === scheduleKey;
  const state = canReuse
    ? stateSource
    : {
        version: appStateVersion,
        planIdentity,
        scheduleKey,
        planText,
        revisionRequest: requestText,
        revisionDetails: detailConfig,
        weeklySchedule: weekConfig,
        pendingPlanText: stateSource.pendingPlanText || "",
        pendingRevisionRequest: stateSource.pendingRevisionRequest || "",
        pendingRevisionDetails: stateSource.pendingRevisionDetails || {},
        pendingRevisionSummary: stateSource.pendingRevisionSummary || {},
        pendingWeeklySchedule: stateSource.pendingWeeklySchedule || [],
        pendingRevisionAnchorDay: stateSource.pendingRevisionAnchorDay || 1,
        pendingRevisionBasePlanIdentity: stateSource.pendingRevisionBasePlanIdentity || "",
        pendingRevisionBaseScheduleKey: stateSource.pendingRevisionBaseScheduleKey || "",
        scopedRevisionSchedules: scopedConfig.scopedRevisionSchedules,
        scopedRevisionIdByDay: scopedConfig.scopedRevisionIdByDay,
        status: stateSource.scheduleKey ? stateSource.status || "AI 제안" : plan.planSource === "local-template" ? "기본 템플릿" : "AI 제안",
        selectedDay: stateSource.selectedDay || 1,
        checkedByDay: checkedForSchedule,
        customTasksByDay,
        taskEditsByDay,
        hiddenTaskKeysByDay,
        scheduleModeByDay: stateSource.scheduleModeByDay || {},
        taskOrderByDay: stateSource.taskOrderByDay || {},
        taskTimeByDay: stateSource.taskTimeByDay || {},
        checkedTaskKeysByDay: reset ? {} : stateSource.checkedTaskKeysByDay || {},
        dailyCompletionRewardedByDay: stateSource.dailyCompletionRewardedByDay || {},
        ollieGrowthState: stateSource.ollieGrowthState,
        recoveryActions: stateSource.recoveryActions || [],
        completedLog: stateSource.completedLog || [],
        completedOccurrencesPlanIdentity: stateSource.completedOccurrencesPlanIdentity || "",
        completedOccurrences: stateSource.completedOccurrences || [],
        dailyMemories: stateSource.dailyMemories || [],
        diaryTasksByDate: stateSource.diaryTasksByDate || {},
        focusSecondsByTask: stateSource.focusSecondsByTask,
        goalTaskPeriods: stateSource.goalTaskPeriods || [],
        goalWeekDraft: stateSource.goalWeekDraft || null,
        diaryGoal: stateSource.diaryGoal || "",
        diaryHasPhotos: Boolean(stateSource.diaryHasPhotos),
        lastCompletion: stateSource.lastCompletion || null,
        planStartDate: stateSource.planStartDate
          || plan.planStartDate
          || plan.scheduleContract?.startDate
          || plan.aiPreview?.scheduleContract?.startDate
          || getLocalDateKey(plan.createdAt),
        lastSeenDate: stateSource.lastSeenDate || getTodayKey(),
        rolloverNotice: stateSource.rolloverNotice || null,
        undoSnapshot: stateSource.undoSnapshot || null,
        updatedAt: new Date().toISOString(),
      };

  state.version = appStateVersion;
  state.planIdentity = planIdentity;
  state.planText = planText;
  state.revisionRequest = requestText;
  state.revisionDetails = detailConfig;
  state.weeklySchedule = weekConfig;
  state.scopedRevisionSchedules = scopedConfig.scopedRevisionSchedules;
  state.scopedRevisionIdByDay = scopedConfig.scopedRevisionIdByDay;
  state.scheduleKey = scheduleKey;
  state.selectedDay = Math.max(1, Math.min(Number(state.selectedDay) || 1, schedule.length));
  state.planStartDate = state.planStartDate
    || plan.planStartDate
    || plan.scheduleContract?.startDate
    || plan.aiPreview?.scheduleContract?.startDate
    || getLocalDateKey(plan.createdAt);
  state.customTasksByDay = state.customTasksByDay || customTasksByDay;
  state.taskEditsByDay = state.taskEditsByDay || taskEditsByDay;
  state.hiddenTaskKeysByDay = state.hiddenTaskKeysByDay || hiddenTaskKeysByDay;
  state.scheduleModeByDay = state.scheduleModeByDay || {};
  state.taskOrderByDay = state.taskOrderByDay || {};
  state.taskTimeByDay = state.taskTimeByDay || {};
  state.checkedTaskKeysByDay = state.checkedTaskKeysByDay || {};
  state.dailyCompletionRewardedByDay = state.dailyCompletionRewardedByDay || {};
  state.completedOccurrencesPlanIdentity = state.completedOccurrencesPlanIdentity || "";
  state.completedOccurrences = state.completedOccurrences || [];
  applySchedulePreferences(schedule, state, { resetChecks: reset });

  return { plan, planText, schedule, state };
}

function savePlanBundleState(state) {
  saveExecutionState({
    ...state,
    updatedAt: new Date().toISOString(),
  });
}

const companionStateKey = "omwCompanionState";
const companionEventKey = "omwCompanionEvents";
const focusSessionKey = "omwFocusSession";
const legacyOllieStorageKeys = [companionStateKey, companionEventKey];
let calendarViewDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let diarySelectedDate = "";
const diaryDrafts = new Map();
let diaryPhotoDates = new Set();
let diaryPhotoScope = "";
const memoryPaper = document.querySelector("#memoryPaper");
const diaryPapers = ["cream", "mint", "rose", "lavender"];
const stationeryChoices = document.querySelectorAll('#diaryStationery input[name="stationery"]');
const diaryPatterns = ["grid", "dots", "plain"];
function stationeryChoice() {
  return document.querySelector('#diaryStationery input:checked')?.value || "ruled";
}
function canUseDiaryStationery() {
  return Boolean(authUiState.user && planHasFeature("diaryStationery"));
}
function renderStationeryAccess() {
  const hint = document.getElementById("diaryStationeryHint");
  if (!hint) return;
  const pro = canUseDiaryStationery();
  for (const link of document.querySelectorAll("#diaryExtras .diary-preview-link")) link.hidden = pro;
  for (const radio of stationeryChoices) radio.disabled = radio.value !== "ruled" && !pro;
  for (const button of document.querySelectorAll("#diarySupplyChoices button, #diaryPhotoFrame option[value]:not([value=''])")) button.disabled = !pro;
  document.querySelector("#diarySupplyHint").textContent = pro
    ? "골라서 붙인 뒤 종이 위에서 위치와 각도를 바꿔 보세요."
    : "Pro에서 엽서와 날씨 스티커, 테이프와 우표를 붙일 수 있어요.";
  hint.textContent = pro ? "이 날짜에 쓸 무늬를 고르고 기록을 저장하세요." :
    "계절 삽화와 종이 색은 무료예요. Pro에서는 날짜마다 속지 무늬도 고를 수 있어요.";
}
const diaryView = document.querySelector("#view-memory");
const diaryExtras = document.querySelector("#diaryExtras");
const diaryStickerPreview = document.querySelector("#diaryStickerPreview");
const diaryPaperSurface = document.querySelector("#diaryPaperSurface");
const diaryPlacementTools = document.querySelector("#diaryPlacementTools");
const diaryPhotoFrame = document.querySelector("#diaryPhotoFrame");
const diaryPlacementHint = document.querySelector("#diaryPlacementHint");
const maxDiaryStickers = 12;
let diaryLayout = [];
let selectedDiaryPiece = "";
let diaryDrag = null;
let diaryLayoutSignature = "";
const diaryStickers = {
  joy: "기쁨", calm: "평온함", proud: "뿌듯함", sad: "슬픔", tired: "지침", anxious: "불안함",
  laugh: "신나요", cuddle: "포근함", love: "설렘", hug: "다정함", touched: "감동",
  cry: "눈물", angry: "화나요", sulky: "서운함", surprised: "깜짝", dazed: "멍해요", shy: "수줍음",
  sleepy: "졸려요", rest: "쉬어 가기", hungry: "배고파요", curious: "궁금함", down: "풀이 죽었어요",
  glad: "반가움", comfort: "위로",
};
const diarySupplies = {
  "supply-leaf": "새잎 테이프", "supply-rose": "장밋빛 체크 테이프", "supply-night": "별밤 테이프",
  "supply-spring": "벚꽃 우표", "supply-autumn": "낙엽 우표",
  "supply-postcard-spring": "봄 벚꽃길 엽서", "supply-postcard-summer": "여름 등대 엽서",
  "supply-postcard-autumn": "가을 단풍길 엽서", "supply-postcard-winter": "겨울 눈마을 엽서",
  "supply-weather-snow": "눈꽃", "supply-weather-rain": "빗방울", "supply-weather-sun": "햇살",
  "supply-weather-cloud": "뭉게구름", "supply-weather-rainbow": "무지개", "supply-weather-wind": "산들바람",
};
function diarySupplyGroup(key) {
  if (!Object.hasOwn(diarySupplies, key)) return "";
  if (key.startsWith("supply-postcard-")) return "postcard";
  return key.startsWith("supply-weather-") ? "weather" : "tape";
}
const diaryFrames = ["instant", "album"];
const diarySymbolStickers = {
  "🌱": "작은 시작", "⭐": "해냈다", "🌷": "나를 돌봄", "☕": "쉬어 가기", "🎯": "목표에 한 걸음",
};

function getDiaryDate() { return diarySelectedDate || getTodayKey(); }

const diaryMuseums = {
  cma: { name: "클리블랜드 미술관", collection: "https://www.clevelandart.org/art/" },
  nga: { name: "미국 국립미술관", collection: "https://www.nga.gov/artworks/" },
};

const diaryGallery = {
  "2026-12": { title: "수련 (아가판투스)", date: "1915–1926년경", museum: "cma", work: "1960.81" },
  "2027-01": { title: "빨간 스카프", date: "1868–1873년경", museum: "cma", work: "1958.39" },
  "2027-02": { title: "워털루 다리, 흐린 날", date: "1903년", museum: "nga", work: "46658-waterloo-bridge-gray-day" },
  "2027-03": { title: "봄꽃", date: "1864년", museum: "cma", work: "1953.155" },
  "2027-04": { title: "양산을 든 여인", date: "1875년", museum: "nga", work: "61379-woman-parasol-madame-monet-and-her-son" },
  "2027-05": { title: "앙티브의 정원사 집", date: "1888년", museum: "cma", work: "1916.1044" },
  "2027-06": { title: "아르장퇴유의 다리", date: "1874년", museum: "nga", work: "61374-bridge-argenteuil" },
  "2027-07": { title: "디에프 근처 푸르빌의 썰물", date: "1882년", museum: "cma", work: "1947.196" },
  "2027-08": { title: "푸르빌의 절벽", date: "1882년", museum: "nga", work: "66425-cliffs-pourville" },
  "2027-09": { title: "아르장퇴유의 화가 정원", date: "1873년", museum: "nga", work: "72138-artists-garden-argenteuil-corner-garden-dahlias" },
  "2027-10": { title: "국회의사당, 해 질 녘", date: "1903년", museum: "nga", work: "46523-houses-parliament-sunset" },
  "2027-11": { title: "지베르니의 센강", date: "1897년", museum: "nga", work: "46655-seine-giverny" },
  "2027-12": { title: "저녁 식사 후의 실내", date: "1868–1869년", museum: "nga", work: "61376-interior-after-dinner" },
};

function setDiaryIllustration(image, date) {
  const yearMonth = date.slice(0, 7);
  const month = Object.hasOwn(diaryGallery, yearMonth) ? yearMonth : "2027-" + yearMonth.slice(5);
  const work = diaryGallery[month];
  const daily = image.id === "diaryDayArt";
  const src = `assets/diary-gallery/${month}${daily ? "-detail" : ""}.webp`;
  if (image.getAttribute("src") === src) return;
  image.src = src;
  const museum = diaryMuseums[work.museum];
  const link = daily ? image.closest("a") : image.closest("figure").querySelector("figcaption a");
  link.href = museum.collection + work.work;
  link.setAttribute("aria-label", `${museum.name}에서 〈${work.title}〉 원작 보기`);
  if (daily) return;

  image.alt = `올리와 리치가 미술관에서 올리 그림체로 다시 그린 모네의 〈${work.title}〉을 바라보는 모습`;
  link.querySelector("[data-art-original]").src = `assets/diary-gallery/${month}-original.webp`;
  link.querySelector("[data-art-title]").textContent = work.title;
  link.querySelector("[data-art-date]").textContent = work.date;
  link.querySelector("[data-art-museum]").textContent = museum.name;
}

const homeDiaryArt = document.getElementById("homeDiaryArt");
if (homeDiaryArt) {
  let coverTimer;
  function refreshHomeCover() {
    clearTimeout(coverTimer);
    const now = new Date();
    setDiaryIllustration(homeDiaryArt, getLocalDateKey(now));
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    coverTimer = window.setTimeout(refreshHomeCover, midnight - now);
  }
  refreshHomeCover();
  window.addEventListener("pageshow", refreshHomeCover);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshHomeCover(); });
}

function normalizeDiaryTasks(value) {
  if (!isPlainObject(value)) return {};
  return Object.fromEntries(Object.entries(value)
    .filter(([date, tasks]) => /^\d{4}-\d{2}-\d{2}$/.test(date) && Array.isArray(tasks))
    .map(([date, tasks]) => [date, tasks.filter((task) => isPlainObject(task) && task.id && String(task.text || "").trim())
      .map((task) => ({ id: String(task.id).slice(0, 200), text: String(task.text).trim().slice(0, 160),
        time: /^([01]\d|2[0-3]):[0-5]\d$/.test(task.time) ? task.time : "", done: Boolean(task.done),
        ...(task.rewarded === true && { rewarded: true }),
        ...(task.archivedPlanTask === true && { archivedPlanTask: true }),
        ...(task.goalIdentity ? { goalIdentity: String(task.goalIdentity) } : {}) }))]));
}
function normalizeGoalTaskPeriods(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => isPlainObject(item) && item.id && item.goalIdentity && String(item.text || "").trim()
    && validLocalScheduleDateKey(item.start) && validLocalScheduleDateKey(item.end) && item.start <= item.end)
    .map((item) => ({ id: String(item.id).slice(0, 200), goalIdentity: String(item.goalIdentity),
      text: String(item.text).trim().slice(0, 160), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time) ? item.time : "",
      start: item.start, end: item.end, days: isPlainObject(item.days) ? item.days : {} }));
}
function goalTaskOnDate(period, date) {
  const change = period.days[date];
  if (date < period.start || date > period.end || change?.skip) return null;
  return { id: period.id, goalIdentity: period.goalIdentity, text: change?.text ?? period.text,
    time: change?.time ?? period.time, done: change?.done === true, ...(change?.rewarded && { rewarded: true }) };
}
function diaryTasksForDate(state, date) {
  const oneDay = state.diaryTasksByDate?.[date] || [];
  if (!state.goalTaskPeriods?.length) return oneDay;
  return oneDay.concat(state.goalTaskPeriods.map((period) => goalTaskOnDate(period, date)).filter(Boolean));
}
function changeDiaryTask(state, date, id, changes) {
  const period = state.goalTaskPeriods.find((item) => item.id === id);
  if (period && goalTaskOnDate(period, date)) {
    const change = changes ? { ...period.days[date], ...changes } : { skip: true };
    if (!change.done) delete change.done;
    if (change.text === period.text) delete change.text;
    if (change.time === period.time) delete change.time;
    if (Object.keys(change).length) period.days[date] = change;
    else delete period.days[date];
    return true;
  }
  const tasks = state.diaryTasksByDate[date] || [];
  const index = tasks.findIndex((item) => item.id === id);
  if (index < 0) return false;
  if (changes) Object.assign(tasks[index], changes);
  else tasks.splice(index, 1);
  return true;
}
function activeDiaryTasks(state, date) {
  return diaryTasksForDate(state, date).filter((task) => !task.goalIdentity || task.goalIdentity === state.planIdentity);
}
function getDiaryCompletion(dayPlan, state, date, tasks = activeDiaryTasks(state, date)) {
  const planned = dayPlan ? getDayCompletion(dayPlan, state.checkedByDay) : { total: 0, completed: 0 };
  const total = planned.total + tasks.length;
  const completed = planned.completed + tasks.filter((task) => task.done).length;
  return { total, completed, percent: total ? Math.round(completed / total * 100) : 0 };
}

// 날짜를 직접 찾아야 계획 시작 전·종료 후에 선택 중이던 다른 날이 오늘로 섞이지 않는다.
function ollieDay({ plan, schedule, state }, date = getTodayKey()) {
  const day = plan.goal ? resolvePlanDayForDate(plan, state, date, schedule.length) : 0;
  const dayPlan = day ? schedule[day - 1] : null;
  const tasks = activeDiaryTasks(state, date);
  const items = tasks.map((task) => ({
    ...task, kind: task.goalIdentity ? "goal" : "personal",
    seconds: recordedFocusSeconds(state, `diary:${date}:${task.id}`),
  }));
  dayPlan?.tasks.forEach((task, index) => {
    const key = getTaskKey(day, index, task);
    items.push({ text: task.text, time: task.time, kind: "goal", done: Boolean(state.checkedByDay[day]?.[index]),
      seconds: recordedFocusSeconds(state, focusRecordKey(date, key, state.planIdentity)) });
  });
  items.sort((a, b) => (a.time || "24:00").localeCompare(b.time || "24:00"));
  const goal = items.filter((item) => item.kind === "goal");
  const memory = state.dailyMemories.find((item) => memoryDateKey(item) === date && isDiaryEntry(item));
  return {
    ...getDiaryCompletion(dayPlan, state, date, tasks), date, dayPlan, items, memory,
    goalTotal: goal.length, goalCompleted: goal.filter((item) => item.done).length,
    seconds: items.reduce((sum, item) => sum + item.seconds, 0),
  };
}

function isDiaryEntry(memory) {
  return !memory.autoCreated && !memory.recoveryAction && Boolean(
    String(memory.note || "").trim() || memory.ink?.length || memory.decorations?.length || String(memory.nextStep || "").trim()
    || (memory.title && memory.title !== "오늘의 한 장") || (memory.mood && memory.mood !== "none"));
}

// 전체 목표 기간의 분모에는 앞으로 할 일도 포함한다. 기간 반복은 날짜를 전부 펼치지 않고
// 시작·종료일과 체크/삭제 예외만 센다. 연속 완주일에는 할 일이 없는 날을 넣지 않는다.
function ollieJourney({ plan, schedule, state }, today = getTodayKey()) {
  const identity = plan.goal ? getExecutionPlanIdentity(plan) : "";
  const activeDates = new Set();
  const goalDates = new Set();
  let lastMissed = "";
  let total = 0;
  let completed = 0;
  function addDay(date, count, done) {
    total += count;
    completed += done;
    if (date > today || !count) return;
    if (done) activeDates.add(date);
    if (count === done) goalDates.add(date);
    else if (date > lastMissed) lastMissed = date;
  }
  for (const memory of state.dailyMemories) {
    const date = memoryDateKey(memory);
    if (date && date <= today && isDiaryEntry(memory)) activeDates.add(date);
  }
  const start = getLocalDateKey(getPlanStartDate(plan, state));
  for (const day of identity ? schedule : []) {
    if (!day.tasks.length) continue;
    const summary = getDayCompletion(day, state.checkedByDay);
    addDay(shiftDateKey(start, day.day - 1), summary.total, summary.completed);
  }
  for (const [date, tasks] of Object.entries(state.diaryTasksByDate)) {
    if (date <= today && tasks.some((task) => task.done)) activeDates.add(date);
    for (const task of tasks) {
      if (identity && task.goalIdentity === identity) addDay(date, 1, Number(task.done));
    }
  }
  for (const period of state.goalTaskPeriods) {
    const current = period.goalIdentity === identity;
    if (current) total += daysBetweenDateKeys(period.start, period.end) + 1;
    for (const [date, change] of Object.entries(period.days)) {
      if (date < period.start || date > period.end) continue;
      if (change?.skip) {
        if (current) total--;
      } else if (change?.done === true) {
        if (date <= today) activeDates.add(date);
        if (!current) continue;
        completed++;
        if (date <= today) goalDates.add(date);
      }
    }
    if (!current) continue;
    let cursor = today < period.end ? today : period.end;
    while (cursor >= period.start && cursor > lastMissed) {
      const change = period.days[cursor];
      if (!change?.skip && change?.done !== true) { lastMissed = cursor; break; }
      cursor = shiftDateKey(cursor, -1);
    }
  }
  return {
    total, completed, percent: total ? Math.floor(100 * completed / total) : 0,
    activeDays: activeDates.size, streak: [...goalDates].filter((date) => date > lastMissed).length,
  };
}

function diaryScope() { return localStorage.getItem(ACCOUNT_STORAGE_SCOPE_KEY) || getAccountStorageScope(authUiState.user); }
function diaryDraftKey(date = getDiaryDate()) { return `${diaryScope()}|${date}`; }
function getDiaryContext(bundle = getPlanBundle()) {
  const date = getDiaryDate();
  const day = bundle.plan.goal ? resolvePlanDayForDate(bundle.plan, bundle.state, date, bundle.schedule.length) : 0;
  return { bundle, date, dayPlan: day ? bundle.schedule[day - 1] : null };
}
function diarySeason(month) {
  return ["winter", "spring", "summer", "autumn"][Math.floor((month % 12) / 3)] || "winter";
}
function decorateDiary(element, memory, date = memoryDateKey(memory)) {
  if (!element) return;
  element.dataset.paper = diaryPapers.includes(memory?.paper) ? memory.paper : "cream";
  element.dataset.season = diarySeason(Number(date.slice(5, 7)));
  element.dataset.stationery = diaryPatterns.includes(memory?.stationery) ? memory.stationery : "ruled";
}
function diaryStickerLabel(value) {
  if (typeof value !== "string") return "";
  if (Object.hasOwn(diarySupplies, value)) return diarySupplies[value];
  if (Object.hasOwn(diaryStickers, value)) return diaryStickers[value];
  return Object.hasOwn(diarySymbolStickers, value) ? diarySymbolStickers[value] : "";
}
const postcardTextLimit = 60;
const postcardLineLimit = 3;
function postcardCaption(value) {
  if (typeof value !== "string") return "";
  const text = value.replace(/\r\n?/g, "\n").split("\n").slice(0, postcardLineLimit).join("\n");
  return Array.from(text).slice(0, postcardTextLimit).join("");
}

function normalizePostcardWriting(piece) {
  const caption = postcardCaption(piece.caption);
  const ink = window.DiaryInk.normalize(unpackDiaryInk({ ink: piece.ink }).ink);
  return { ...(caption.trim() ? { caption } : {}), ...(ink.length ? packDiaryInk({ ink }) : {}) };
}

function postcardInkPreview(piece) {
  const svg = window.DiaryInk.preview(unpackDiaryInk({ ink: piece.ink }).ink);
  if (svg) {
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-label", "엽서에 쓴 손글씨");
  }
  return svg;
}

function createDiarySticker(value, piece) {
  const label = diaryStickerLabel(value);
  if (!label) return null;
  const group = diarySupplyGroup(value);
  if (group === "tape") {
    const supply = document.createElement("span");
    supply.className = "diary-supply";
    supply.dataset.supply = value;
    supply.setAttribute("role", "img");
    supply.setAttribute("aria-label", label);
    return supply;
  }
  if (Object.hasOwn(diarySymbolStickers, value)) {
    const symbol = document.createElement("span");
    symbol.className = "diary-sticker-symbol";
    symbol.textContent = value;
    symbol.setAttribute("role", "img");
    symbol.setAttribute("aria-label", `${label} 스티커`);
    return symbol;
  }
  const image = document.createElement("img");
  image.className = group ? "diary-stationery-art" : "diary-character-sticker";
  image.src = group ? `assets/diary-stationery/${value.slice("supply-".length)}.webp` : `assets/diary-stickers/${value}.webp`;
  image.alt = group === "postcard" ? label : `${label} 스티커`;
  image.width = 240;
  image.height = group === "postcard" ? 160 : 240;
  image.loading = "lazy";
  image.decoding = "async";
  if (group === "postcard" && (piece?.caption || piece?.ink)) {
    const face = document.createElement("span");
    face.className = "postcard-art";
    const writing = document.createElement("span");
    writing.className = "postcard-writing";
    if (piece.caption) {
      const caption = document.createElement("span");
      caption.className = "postcard-caption";
      caption.textContent = piece.caption;
      writing.append(caption);
    }
    const ink = piece.ink && postcardInkPreview(piece);
    if (ink) writing.append(ink);
    face.append(image, writing);
    return face;
  }
  return image;
}
function normalizeDiaryLayout(memory) {
  if (!Array.isArray(memory?.decorations)) {
    return diaryStickerLabel(memory?.sticker)
      ? [{ id: "legacy-sticker", sticker: memory.sticker, x: 96, y: 96, size: 18, angle: 0 }]
      : [];
  }
  const pieces = [];
  const seen = new Set();
  let stickerCount = 0;
  let photoCount = 0;
  for (const piece of memory.decorations) {
    if (!isPlainObject(piece) || typeof piece.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(piece.id) || seen.has(piece.id)) continue;
    const sticker = diaryStickerLabel(piece.sticker) ? piece.sticker : "";
    if (sticker ? stickerCount >= maxDiaryStickers : piece.photo !== true || photoCount >= 3) continue;
    seen.add(piece.id);
    if (sticker) stickerCount += 1;
    else photoCount += 1;
    pieces.push({
      id: piece.id, ...(sticker ? { sticker } : { photo: true }),
      ...(diarySupplyGroup(sticker) === "postcard" ? normalizePostcardWriting(piece) : {}),
      ...(!sticker && diaryFrames.includes(piece.frame) ? { frame: piece.frame } : {}),
      x: boundedDiaryNumber(piece.x, 0, 100, 96),
      y: boundedDiaryNumber(piece.y, 0, 100, 96),
      size: boundedDiaryNumber(piece.size, 10, 50, sticker ? 18 : 24),
      angle: boundedDiaryNumber(piece.angle, -180, 180, 0),
    });
    if (stickerCount === maxDiaryStickers && photoCount === 3) break;
  }
  return pieces;
}

function boundedDiaryNumber(value, min, max, fallback = min) {
  const number = Number.isFinite(value) ? value : fallback;
  return Math.round(Math.min(max, Math.max(min, number)) * 100) / 100;
}

function diaryCoverSticker(memory) {
  if (Array.isArray(memory?.decorations)) {
    return memory.decorations.find((item) => diaryStickerLabel(item?.sticker))?.sticker || "";
  }
  return memory?.sticker || "";
}

function createDiaryPiece(sticker, id = crypto.randomUUID(), photoIndex = 0) {
  const defaultIndex = sticker ? diaryLayout.filter((piece) => piece.sticker).length : photoIndex;
  const size = { postcard: 36, tape: 30, weather: 18 }[diarySupplyGroup(sticker)] || (sticker ? 18 : 24);
  return {
    id, ...(sticker ? { sticker } : { photo: true }),
    x: sticker ? 96 - (defaultIndex % 4) * 22 : 4 + defaultIndex * 32,
    y: sticker ? 96 - Math.floor(defaultIndex / 4) * 26 : 66,
    size, angle: 0,
  };
}

function paintDiaryPiece(button, piece) {
  button.style.setProperty("--piece-x", `${piece.x}%`);
  button.style.setProperty("--piece-y", `${piece.y}%`);
  button.style.setProperty("--piece-align-x", `${-piece.x}%`);
  button.style.setProperty("--piece-align-y", `${-piece.y}%`);
  button.style.setProperty("--piece-size", `${piece.size}cqw`);
  // 회전한 사진도 종이 안에 머물도록 대각선 길이만큼 줄인다.
  const turn = piece.angle * Math.PI / 180;
  const scale = 1 / (Math.abs(Math.sin(turn)) + Math.abs(Math.cos(turn)));
  button.style.setProperty("--piece-scale", String(scale));
  button.style.setProperty("--piece-angle", `${piece.angle}deg`);
}

function diaryPinch(points) {
  const [first, second] = points.values();
  const x = second.x - first.x;
  const y = second.y - first.y;
  return { distance: Math.max(1, Math.hypot(x, y)), angle: Math.atan2(y, x) * 180 / Math.PI };
}

function wrapDiaryAngle(angle) {
  return boundedDiaryNumber(((angle + 540) % 360) - 180, -180, 180);
}

function clearDiaryDrag(keep = false) {
  const drag = diaryDrag;
  if (!drag) return;
  diaryDrag = null;
  drag.button.classList.remove("is-dragging");
  for (const id of drag.points.keys()) {
    if (drag.button.hasPointerCapture(id)) drag.button.releasePointerCapture(id);
  }
  if (!keep) paintDiaryPiece(drag.button, drag.original);
}

function selectDiaryPiece(id = "") {
  selectedDiaryPiece = id;
  diaryPlacementTools.hidden = !id;
  const piece = id && diaryPieceFor(id);
  document.querySelector("#diaryPostcardWrite").hidden = diarySupplyGroup(piece?.sticker) !== "postcard";
  document.querySelector("#diaryFrameControl").hidden = !piece?.photo;
  diaryPhotoFrame.value = piece?.frame || "";
  for (const button of diaryStickerPreview.children) {
    button.setAttribute("aria-pressed", String(button.dataset.diaryPiece === id));
  }
}

function renderDiaryLayout() {
  if (!diaryStickerPreview) return;
  const photos = window.DiaryPhotos?.publishedPhotos(diaryScope(), getDiaryDate()) || [];
  const pieces = [...diaryLayout];
  photos.forEach((photo, index) => {
    if (!pieces.some((piece) => piece.id === photo.id)) pieces.push(createDiaryPiece("", photo.id, index));
  });
  const visible = pieces.map((piece) => ({
    piece, photo: piece.photo ? photos.find((photo) => photo.id === piece.id) : null,
  })).filter(({ piece, photo }) => piece.sticker || photo);
  const signature = JSON.stringify(visible);
  if (diaryDrag || signature === diaryLayoutSignature) return;
  diaryLayoutSignature = signature;
  const focusedId = document.activeElement?.dataset.diaryPiece;
  diaryStickerPreview.replaceChildren(...visible.map(({ piece, photo }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "diary-placement";
    button.dataset.diaryPiece = piece.id;
    let graphic;
    if (photo) {
      graphic = document.createElement("img");
      graphic.src = photo.url;
      graphic.alt = photo.label;
      button.classList.add("diary-placement-photo");
      if (piece.frame) {
        graphic.draggable = false;
        const frame = document.createElement("span");
        frame.className = "diary-framed-photo";
        frame.dataset.frame = piece.frame;
        frame.append(graphic);
        graphic = frame;
      }
    } else {
      graphic = createDiarySticker(piece.sticker, piece);
    }
    graphic.draggable = false;
    paintDiaryPiece(button, piece);
    button.append(graphic);
    return button;
  }));
  diaryStickerPreview.hidden = !visible.length;
  diaryPlacementHint.hidden = !visible.length;
  diaryPaperSurface.classList.toggle("has-placements", Boolean(visible.length));
  selectDiaryPiece(visible.some(({ piece }) => piece.id === selectedDiaryPiece) ? selectedDiaryPiece : "");
  if (focusedId) diaryStickerPreview.querySelector(`[data-diary-piece="${focusedId}"]`)?.focus({ preventScroll: true });
}

window.addEventListener("diary-photos-rendered", (event) => {
  if (event.detail.scope === diaryScope() && event.detail.date === getDiaryDate()) renderDiaryLayout();
});

function diaryPieceFor(id) {
  const saved = diaryLayout.find((piece) => piece.id === id);
  if (saved) return saved;
  const photos = window.DiaryPhotos?.publishedPhotos(diaryScope(), getDiaryDate()) || [];
  const index = photos.findIndex((photo) => photo.id === id);
  return index < 0 ? null : createDiaryPiece("", id, index);
}

function saveDiaryPiece(piece) {
  const found = diaryLayout.some((item) => item.id === piece.id);
  diaryLayout = found ? diaryLayout.map((item) => item.id === piece.id ? piece : item) : [...diaryLayout, piece];
  captureDiaryDraft();
}
function captureDiaryDraft() {
  if (!memoryForm?.dataset.draftKey || !memoryPaper) return;
  if (!diaryDrafts.has(memoryForm.dataset.draftKey)) {
    const login = document.querySelector("#diaryStorageNote button");
    if (login) login.textContent = "이 페이지 저장하고 로그인";
  }
  // 자정이 지나도 현재 표시된 날짜의 초안을 보존한다.
  diaryDrafts.set(memoryForm.dataset.draftKey, {
    id: memoryForm.dataset.editingMemoryId || "",
    mood: memoryCustomMood?.value.trim() ? "custom" : document.querySelector("[data-memory-mood].selected")?.dataset.memoryMood || "none",
    customMood: memoryCustomMood?.value || "", title: memoryTitle?.value || "",
    note: memoryNote?.value || "", obstacle: memoryObstacle?.value || "none", nextStep: memoryNextStep?.value || "",
    paper: memoryPaper.value, stationery: stationeryChoice(), decorations: diaryLayout, ink: window.DiaryInk?.get(),
  });
  decorateDiary(document.querySelector("#diaryWriteCard"), { paper: memoryPaper.value, stationery: stationeryChoice() }, getDiaryDate());
  renderDiaryLayout();
  if (memorySaveHint) {
    memorySaveHint.textContent = "저장하지 않은 변경이 있어요.";
    memorySaveHint.classList.remove("is-saved");
  }
}
function selectDiaryDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  diarySelectedDate = date === getTodayKey() ? "" : date;
  const actual = new Date(`${date}T12:00:00`);
  calendarViewDate = new Date(actual.getFullYear(), actual.getMonth(), 1);
  if (date <= getTodayKey()) dayPageKey = date === getTodayKey() ? "" : date;
  renderExecutionPage(getPlanBundle());
}
async function refreshDiaryPhotoDates() {
  const scope = diaryScope();
  diaryPhotoScope = scope;
  diaryPhotoDates = new Set();
  try {
    const dates = await window.DiaryPhotos.dates(scope);
    if (scope !== diaryScope()) return;
    diaryPhotoDates = new Set(dates);
    const { schedule, state, plan } = getPlanBundle();
    renderCalendar(schedule, state, plan);
    renderDayPage();
  } catch { /* 사진 입력 영역에서 저장소 오류를 안내한다. */ }
}
window.addEventListener("diary-photos-changed", async (event) => {
  if (event.detail.scope !== diaryScope()) return;
  // 사진만 저장한 뒤 바로 로그인해도 게스트 기록 가져오기를 제안한다.
  if (event.detail.count > 0) {
    try {
      const state = getExecutionState();
      state.diaryHasPhotos = true;
      savePlanBundleState(state);
    } catch { /* 사진 원본은 IndexedDB에 남아 있다. */ }
  }
  await refreshDiaryPhotoDates();
  if (event.detail.scope !== diaryScope()) return;
  try {
    const state = getExecutionState();
    state.diaryHasPhotos = diaryPhotoDates.size > 0;
    savePlanBundleState(state);
  } catch { /* 사진 원본은 IndexedDB에 보관되며, 글 저장에서 저장소 오류를 안내한다. */ }
});
function pendingDiaryDraft() {
  if (!diaryDrafts.size) return;
  const prefix = `${diaryScope()}|`;
  return [...diaryDrafts.keys()].find((key) => key.startsWith(prefix));
}

// 외부 로그인으로 이동하면 메모리에만 둔 다른 날짜의 초안도 사라진다.
function reviewDiaryBeforeLogin() {
  const key = pendingDiaryDraft();
  if (!key) return false;
  if (authSheet && !authSheet.hidden) setSheetOpen(authSheet, accountSheetOverlay, false);
  selectDiaryDate(key.slice(-10));
  focusDiaryWriting();
  memorySaveHint.textContent = "로그인 전에 이 페이지도 저장해 주세요.";
  showToast(memorySaveHint.textContent);
  return true;
}

function saveDiaryAndLogin() {
  const key = memoryForm.dataset.draftKey;
  if (key === diaryDraftKey() && diaryDrafts.has(key)) {
    memoryForm.requestSubmit();
    if (diaryDrafts.has(key)) {
      memorySaveHint.scrollIntoView({ block: "center" });
      return;
    }
  }
  if (!reviewDiaryBeforeLogin()) openAuthSheet();
}

window.addEventListener("beforeunload", (event) => {
  if (!pendingDiaryDraft()) return;
  event.preventDefault();
  event.returnValue = "";
});

let focusTimerInterval = null;
let focusSession = { taskKey: "", status: "idle" };

function replaceLegacyCompanionName(value) {
  if (typeof value === "string") {
    return value
      .replace(/(^|[^가-힣])모리(?=$|[\s.,!?…"'()[\]{}]|가|는|를|와|의|에게|랑|도|만|야|로|라고|였|예)/g, "$1올리")
      .replace(/\bMori\b/gi, "Ollie");
  }
  if (Array.isArray(value)) return value.map(replaceLegacyCompanionName);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceLegacyCompanionName(item)]));
  }
  return value;
}

function migrateLegacyCompanionNames() {
  legacyOllieStorageKeys.forEach((key) => {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return;
      const parsed = JSON.parse(stored);
      const migrated = replaceLegacyCompanionName(parsed);
      if (key === companionStateKey && migrated && typeof migrated === "object") migrated.name = "올리";
      const serialized = JSON.stringify(migrated);
      if (serialized !== stored) localStorage.setItem(key, serialized);
    } catch (error) {
      console.warn(`Unable to migrate legacy companion name in ${key}`, error);
    }
  });
}

migrateLegacyCompanionNames();

function getDefaultCompanionState() {
  return {
    name: "올리",
    level: 1,
    xp: 0,
    mood: "ready",
    relationship: 1,
    energy: "normal",
    touched: 0,
    recentDialogueIds: [],
    updatedAt: new Date().toISOString(),
  };
}

function getCompanionState() {
  try {
    const stored = JSON.parse(localStorage.getItem(companionStateKey)) || {};
    const state = {
      ...getDefaultCompanionState(),
      ...(isPlainObject(stored) ? stored : {}),
      name: "올리",
    };
    return replaceLegacyCompanionName({
      ...state,
      level: Math.max(1, Math.min(100, Number(state.level) || 1)),
      xp: Math.max(0, Number(state.xp) || 0),
      relationship: Math.max(1, Number(state.relationship) || 1),
      touched: Math.max(0, Number(state.touched) || 0),
      energy: ["good", "normal", "tired"].includes(state.energy) ? state.energy : "normal",
      mood: typeof state.mood === "string" ? state.mood.slice(0, 30) : "ready",
      recentDialogueIds: Array.isArray(state.recentDialogueIds) ? state.recentDialogueIds.map(String).slice(-20) : [],
    });
  } catch (error) {
    return getDefaultCompanionState();
  }
}

function saveCompanionState(state) {
  try {
    localStorage.setItem(companionStateKey, JSON.stringify({ ...state, updatedAt: new Date().toISOString() }));
  } catch (error) {
    console.warn("Unable to save companion state", error);
  }
}

function getXpRequirement(level) {
  return 40 + Math.max(0, level - 1) * 18;
}

async function requestAiPlanRevision(payload, action = "revise_plan", isCurrent = () => true) {
  if (!(await ensureAiActionAvailable(action))) {
    const error = new Error("이 변경안을 만들 수 있는 AI 크레딧과 플랜을 확인해 주세요.");
    error.code = "AI_CREDIT_UNAVAILABLE";
    throw error;
  }
  if (!isCurrent()) throw new Error("목표가 바뀌었어요. 현재 목표에서 다시 요청해 주세요.");
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 60000);
  const requestId = newAiRequestId(action);
  const endpoint = {
    revise_plan: "/api/ai/plan-revision",
    recovery_plan: "/api/ai/recovery-plan",
    reschedule_plan: "/api/ai/reschedule-plan",
  }[action] || "/api/ai/plan-revision";

  try {
    const response = await fetch(apiUrl(endpoint), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-Request-ID": requestId },
      credentials: "include",
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    if (isCurrent()) applyUsageFromApiResult(result);
    if (!response.ok) {
      const error = new Error(result.error || "AI 변경안을 만드는 중 문제가 생겼어요.");
      error.status = response.status;
      error.code = result.code || "";
      throw error;
    }
    sendFunnelEvent("ai_credit_charged");
    return result.revision || result;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("AI 변경안 작성이 길어지고 있어요. 잠시 후 다시 시도해 주세요.");
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

const companionBondLevels = [
  { level: 1, name: "새싹 친구", next: "포근한 미소와 반가운 인사", detail: "한 단계 가까워지면 올리가 더 다정한 표정과 새 인사로 맞아줘요." },
  { level: 2, name: "포근한 단짝", next: "별빛 언덕의 반짝 대사", detail: "올리가 실행을 기억하고 별빛 언덕에서만 들려주는 응원을 시작해요." },
  { level: 3, name: "반짝 단짝", next: "올리의 별꽃 정원", detail: "관계가 더 자라면 둘만의 별꽃 정원과 특별한 대화가 열려요." },
  { level: 4, name: "별꽃 메이트", next: "별꽃 정원의 계절 장식", detail: "이제 함께 쌓은 기록에 따라 정원의 꽃과 올리의 반응이 달라져요." },
];

function getCompanionBondInfo(state) {
  const level = Math.max(1, Number(state.level) || 1);
  return companionBondLevels.find((item) => item.level === Math.min(level, companionBondLevels.length)) || companionBondLevels[0];
}

function addCompanionXp(amount, mood = "happy") {
  const state = getCompanionState();
  let nextXp = Math.max(0, (state.xp || 0) + amount);
  let nextLevel = state.level || 1;

  while (nextXp >= getXpRequirement(nextLevel)) {
    nextXp -= getXpRequirement(nextLevel);
    nextLevel += 1;
  }

  const nextState = {
    ...state,
    xp: nextXp,
    level: nextLevel,
    mood,
  };
  saveCompanionState(nextState);
  renderBondProgress(nextState);
  return nextState;
}

function trackCompanionEvent(type, detail = {}) {
  try {
    const events = readCompanionEvents();
    events.push({ type, detail, dayKey: getTodayKey(), createdAt: new Date().toISOString() });
    localStorage.setItem(companionEventKey, JSON.stringify(events.slice(-80)));
  } catch (error) {
    console.warn("Unable to save companion event", error);
  }
}

function showToast(message) {
  let toast = document.querySelector(".app-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "app-toast";
    document.body.append(toast);
  }

  const [title, detail] = message.split(" · ");
  toast.innerHTML = "";
  const titleEl = document.createElement("strong");
  titleEl.textContent = title || message;
  toast.append(titleEl);
  if (detail) {
    const detailEl = document.createElement("span");
    detailEl.textContent = detail;
    toast.append(detailEl);
  }
  toast.classList.add("show");
  if (appLiveRegion) appLiveRegion.textContent = `${title || message}${detail ? `. ${detail}` : ""}`;
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function announce(message) {
  if (appLiveRegion) appLiveRegion.textContent = message;
}

function pulseCompanion() {
  if (!companionHomeImage) return;
  companionHomeImage.classList.remove("is-celebrating");
  window.requestAnimationFrame(() => {
    companionHomeImage.classList.add("is-celebrating");
    window.setTimeout(() => companionHomeImage.classList.remove("is-celebrating"), 900);
  });
}

function showOllieStarShower(taskText = "오늘의 일정") {
  if (!ollieStarShower) return;
  ollieStarShower.replaceChildren();
  ollieStarShower.setAttribute("aria-label", `${taskText} 완료. 올리의 별빛이 쏟아집니다.`);
  const colors = ["#fff3a8", "#ffffff", "#cceee5", "#ded3f5", "#f7cad6"];
  for (let index = 0; index < 34; index += 1) {
    const star = document.createElement("span");
    star.textContent = index % 4 === 0 ? "✦" : index % 3 === 0 ? "✧" : "•";
    star.style.setProperty("--star-x", `${8 + Math.random() * 84}vw`);
    star.style.setProperty("--star-delay", `${Math.random() * 0.45}s`);
    star.style.setProperty("--star-duration", `${0.9 + Math.random() * 0.8}s`);
    star.style.setProperty("--star-size", `${10 + Math.random() * 22}px`);
    star.style.setProperty("--star-color", colors[index % colors.length]);
    ollieStarShower.append(star);
  }
  ollieStarShower.classList.remove("show");
  void ollieStarShower.offsetWidth;
  ollieStarShower.classList.add("show");
  announce(`${taskText} 완료! 올리의 별빛이 쏟아집니다.`);
  window.setTimeout(() => ollieStarShower.classList.remove("show"), 2200);
}

/* ===== 완료 축하 오버레이 =====
   별빛만 쏟아지던 시절에는 축하한 주체가 화면에 없었다 — 올리의 축하는 올리 탭까지
   가야 보였다. 완료한 그 자리에서 올리가 잠깐 나타나 도장을 찍고 사라진다.
   시선은 끌되 붙잡지는 않는다: 1.8초 뒤 저절로 닫히고, 아무 데나 누르면 즉시 닫힌다. */
const OLLIE_CELEBRATION_MS = 1800;
let ollieCelebrationTimer = 0;

const LOCAL_COMPLETION_LINES = [
  "하나 끝냈어요. 이 흐름 그대로 가요.",
  "방금 그거, 어제의 나보다 한 걸음 앞이에요.",
  "체크 하나가 쌓였어요. 올리가 기억해둘게요.",
];

function hideOllieCelebration() {
  if (!ollieCelebration) return;
  window.clearTimeout(ollieCelebrationTimer);
  ollieCelebrationTimer = 0;
  ollieCelebration.hidden = true;
}

function showOllieCelebration({ stamp = "참 잘했어요", message = "", image = "assets/ollie-celebrate.webp" } = {}) {
  if (!ollieCelebration) return;
  if (ollieCelebrationStamp) ollieCelebrationStamp.textContent = stamp;
  if (ollieCelebrationMessage) ollieCelebrationMessage.textContent = message;
  setImageSource(ollieCelebrationImage, image);
  window.clearTimeout(ollieCelebrationTimer);
  ollieCelebration.hidden = false;
  ollieCelebrationTimer = window.setTimeout(hideOllieCelebration, OLLIE_CELEBRATION_MS);
  // 낭독은 이미 별빛 announce와 토스트가 맡는다. 여기서 또 읽으면 세 번 겹친다.
}

/* AI 축하는 완료보다 몇 초 늦게 도착한다. 오버레이가 아직 떠 있으면 그 문구로
   갈아 끼우고, 이미 닫혔으면 새로 띄우지 않는다 — 코치 카드에 남으므로 충분하다. */
function updateOllieCelebrationMessage(message) {
  if (!ollieCelebration || ollieCelebration.hidden || !message) return;
  if (ollieCelebrationMessage) ollieCelebrationMessage.textContent = message;
  window.clearTimeout(ollieCelebrationTimer);
  ollieCelebrationTimer = window.setTimeout(hideOllieCelebration, OLLIE_CELEBRATION_MS);
}

function celebrateCompletion({ dayCompleted = false } = {}) {
  // 오늘 치어링이 이미 와 있으면 그 문구를 쓰고, 아직이면 로컬 문구로 먼저 띄운다.
  const cheer = dayCompleted ? readCheerState().celebrate : null;
  const fallback = dayCompleted
    ? "오늘 계획을 전부 해냈어요."
    : LOCAL_COMPLETION_LINES[Math.floor(Math.random() * LOCAL_COMPLETION_LINES.length)];
  showOllieCelebration({
    stamp: dayCompleted ? "오늘 완주" : "참 잘했어요",
    message: cheer?.reply || fallback,
  });
}

ollieCelebration?.addEventListener("click", hideOllieCelebration);

function pulseBondCompanion(rewardText = "♥") {
  if (executionCompanion) {
    executionCompanion.classList.remove("is-petted");
    window.requestAnimationFrame(() => {
      executionCompanion.classList.add("is-petted");
      window.setTimeout(() => executionCompanion.classList.remove("is-petted"), 900);
    });
  }
  if (bondReaction) {
    bondReaction.textContent = rewardText;
    bondReaction.classList.remove("show");
    void bondReaction.offsetWidth;
    bondReaction.classList.add("show");
    window.setTimeout(() => bondReaction.classList.remove("show"), 1200);
  }
}

/* 기본값은 "지금 이걸 보세요"다 — 유저가 올리에게 말을 건 직후라 열려 있던 대화
   시트를 닫고 말풍선으로 시선을 옮기는 게 맞다. 치어링처럼 유저가 부르지 않았는데
   저절로 도착하는 반응은 stealFocus:false로 내용과 반짝임만 남긴다. */
function showOllieReaction(message, headline, { stealFocus = true } = {}) {
  if (message && companionMessage) companionMessage.textContent = message;
  if (headline && companionMoodLine) companionMoodLine.textContent = headline;
  if (stealFocus) closeCompanionChat();
  const speech = document.querySelector("#companionHome .companion-speech");
  window.setTimeout(() => {
    if (stealFocus) speech?.scrollIntoView({ behavior: "smooth", block: "center" });
    pulseCompanion();
    if (!speech) return;
    speech.classList.remove("is-reacting");
    void speech.offsetWidth;
    speech.classList.add("is-reacting");
    window.setTimeout(() => speech.classList.remove("is-reacting"), 1600);
  }, 80);
}

function appendRevisionRequest(text, response = "좋아요. 그 요청을 플랜 수정 요청에 넣어둘게요.", action = "revise_plan") {
  if (!text || !planRevisionRequest) return;

  pendingRevisionAction = action;
  const current = planRevisionRequest.value.trim();
  planRevisionRequest.value = current ? `${current}\n${text}` : text;
  updateRevisionButtonState();
  if (planEditorMessage) {
    planEditorMessage.textContent = "올리의 제안을 수정 요청에 담았습니다. 변경안 만들기를 누르면 적용 전 미리보기를 볼 수 있어요.";
  }
  if (companionMessage) companionMessage.textContent = response;
  announce(response);
}

let revisionDetailDraftLoaded = false;

function normalizeRevisionMinutes(value) {
  const minutes = Number(value);
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  return Math.max(10, Math.min(720, Math.round(minutes / 10) * 10));
}

const REVISION_GOAL_PROFILES = {
  general: {
    label: "기타 목표",
    intro: "원하는 결과와 쓸 수 있는 자원, 가능한 시간을 알려주세요.",
    sectionTitle: "완료 모습",
    sectionHint: "결과와 활용 자원",
    resourcesLabel: "활용할 자료·도구·사람·예산",
    resourcesPlaceholder: "예: 이미 가진 자료, 사용할 도구, 도움받을 사람, 쓸 수 있는 예산",
    outcomeLabel: "언제까지 어떤 상태가 되면 완료인가요?",
    outcomePlaceholder: "예: 4주 안에 눈으로 확인할 수 있는 결과와 수치",
    increaseLabel: "더 비중을 둘 일",
    increasePlaceholder: "예: 결과에 가장 직접 연결되는 행동",
    decreaseLabel: "줄이거나 제외할 일",
    decreasePlaceholder: "예: 지금은 미뤄도 되는 준비 작업",
    keepPlaceholder: "예: 매주 확인할 핵심 수치나 절대 빼면 안 되는 행동",
    constraintsPlaceholder: "예: 가능한 시간, 예산, 장소, 체력, 함께할 사람의 일정",
    requestPlaceholder: "예: 지금 가장 중요한 결과, 바꾸고 싶은 순서나 비중, 꼭 지켜야 할 조건을 자유롭게 적어주세요.",
    chips: [["핵심 결과에 집중", "가장 중요한 결과에 직접 연결되는 행동부터 배치해줘."], ["부담 줄이기", "하루 실행 시간을 줄이고도 이어갈 수 있게 다시 나눠줘."], ["막힌 단계 먼저", "지금 막혀 있는 단계부터 해결하도록 순서를 바꿔줘."], ["이번 주 한 가지", "이번 주에는 가장 중요한 한 가지 결과에 집중하게 해줘."]],
  },
  study: {
    label: "시험·학습", intro: "교재, 목표 범위, 점수와 가능한 시간을 알려주세요.", sectionTitle: "학습 완료 기준", sectionHint: "교재·범위·점수",
    resourcesLabel: "사용할 교재·강의·학습 자료", resourcesPlaceholder: "예: ETS 기출문제집 LC·RC, 단어장, 온라인 강의 20강",
    outcomeLabel: "시험일까지 어디까지, 어느 수준으로 끝낼까요?", outcomePlaceholder: "예: 8주 안에 기출 10회분과 오답 2회 복습, 모의고사 900점",
    increaseLabel: "더 늘릴 학습", increasePlaceholder: "예: Part 7 독해를 주 3회에서 5회로", decreaseLabel: "줄일 학습", decreasePlaceholder: "예: LC 쉐도잉을 주 5회에서 3회로",
    keepPlaceholder: "예: 매일 단어 40개와 일요일 모의고사 1회는 유지", constraintsPlaceholder: "예: 화·목 야근, 출근 전 듣기 불가",
    requestPlaceholder: "예: Part 7 속도가 느려 독해 비중을 높이고, 이미 푼 기출은 오답만 다시 보고 싶어요.",
    chips: [["취약 영역 늘리기", "현재 가장 취약한 영역의 학습 빈도와 시간을 늘려줘."], ["교재 완주 우선", "새 자료를 추가하지 말고 가지고 있는 교재를 끝내는 순서로 배치해줘."], ["복습 비중 높이기", "새 진도보다 오답과 복습 비중을 높여줘."], ["실전 점검 추가", "매주 한 번 실제 시험과 같은 완료 기준으로 점검하게 해줘."]],
  },
  startup: {
    label: "창업·사업", intro: "고객, 검증할 가설, 보유 자원과 사업 성과 기준을 알려주세요.", sectionTitle: "사업 검증 기준", sectionHint: "고객·MVP·매출",
    resourcesLabel: "활용할 자원·채널·사람·예산", resourcesPlaceholder: "예: 노션 사업계획서, 인터뷰 후보 20명, 개발자 1명, 광고비 50만원",
    outcomeLabel: "언제까지 무엇을 검증하거나 만들어낼까요?", outcomePlaceholder: "예: 4주 안에 고객 인터뷰 20건, MVP 공개, 첫 유료 고객 3명",
    increaseLabel: "더 집중할 사업 활동", increasePlaceholder: "예: 고객 인터뷰와 유료 전환 검증", decreaseLabel: "줄이거나 미룰 활동", decreasePlaceholder: "예: 로고 수정과 경쟁사 자료 조사",
    keepPlaceholder: "예: 매주 금요일 핵심 지표 확인, 기능 개발 전 고객 5명 확인", constraintsPlaceholder: "예: 예산 50만원, 평일 저녁만 가능, 개발 도움은 주말에만 가능",
    requestPlaceholder: "예: 기능 개발보다 고객 문제 검증을 먼저 하고, 이번 달에는 인터뷰 20건과 첫 결제 3건에 집중하고 싶어요.",
    chips: [["고객 검증 먼저", "기능 제작 전에 고객 인터뷰와 문제 검증부터 배치해줘."], ["첫 매출에 집중", "브랜딩보다 첫 유료 고객을 만드는 행동에 시간을 집중해줘."], ["MVP 범위 줄이기", "핵심 가설 하나만 검증하도록 MVP 기능과 일정을 줄여줘."], ["핵심 지표로 점검", "매주 고객 수, 전환, 매출 중 목표에 맞는 핵심 지표로 점검하게 해줘."]],
  },
  career: {
    label: "취업·커리어", intro: "지원할 역할, 준비 자산과 합격에 가까워지는 결과를 알려주세요.", sectionTitle: "합격 준비 기준", sectionHint: "지원·포트폴리오·면접",
    resourcesLabel: "활용할 이력서·포트폴리오·채용 정보", resourcesPlaceholder: "예: 기존 이력서, 프로젝트 3개, 관심 기업 15곳, 현직자 피드백",
    outcomeLabel: "언제까지 어떤 지원 결과를 만들까요?", outcomePlaceholder: "예: 6주 안에 포트폴리오 완성, 맞춤 지원 20건, 면접 3회",
    increaseLabel: "더 집중할 준비", increasePlaceholder: "예: 포트폴리오 사례 설명과 모의 면접", decreaseLabel: "줄이거나 미룰 준비", decreasePlaceholder: "예: 자격증 추가 공부",
    keepPlaceholder: "예: 주 3건 맞춤 지원과 주 1회 피드백", constraintsPlaceholder: "예: 현 직장 퇴근 후 1시간, 공개할 수 없는 업무 자료",
    requestPlaceholder: "예: 자격증보다 포트폴리오와 실제 지원을 늘리고, 매주 면접 답변을 한 번 점검하고 싶어요.",
    chips: [["지원 행동 늘리기", "준비만 하지 않도록 실제 지원과 네트워킹 행동을 늘려줘."], ["포트폴리오 우선", "합격 가능성을 보여주는 포트폴리오 사례부터 완성하게 해줘."], ["면접 대비 추가", "예상 질문과 모의 면접을 주간 계획에 넣어줘."], ["목표 직무에 맞춤", "목표 직무의 채용 요건에 직접 연결되는 경험부터 강조해줘."]],
  },
  fitness: {
    label: "운동·건강", intro: "현재 상태, 가능한 운동 환경과 측정할 변화를 알려주세요.", sectionTitle: "건강 변화 기준", sectionHint: "운동·회복·측정",
    resourcesLabel: "활용할 장소·기구·프로그램·도움", resourcesPlaceholder: "예: 집 근처 헬스장, 덤벨, 러닝 앱, 주 1회 PT",
    outcomeLabel: "언제까지 어떤 변화를 만들까요?", outcomePlaceholder: "예: 12주 안에 5km 30분 완주, 허리둘레 5cm 감소",
    increaseLabel: "더 늘릴 활동", increasePlaceholder: "예: 주 2회 하체 근력과 수면 7시간", decreaseLabel: "줄이거나 피할 활동", decreasePlaceholder: "예: 무릎 통증을 만드는 점프 동작",
    keepPlaceholder: "예: 수요일 휴식, 운동 전 10분 준비 운동", constraintsPlaceholder: "예: 무릎 통증, 평일 40분, 헬스장 휴무일",
    requestPlaceholder: "예: 체중보다 체력 향상에 집중하고, 무릎에 부담 없는 운동으로 주 4회 구성하고 싶어요.",
    chips: [["회복일 확보", "운동 성과를 해치지 않도록 회복일과 수면 점검을 포함해줘."], ["부상 위험 낮추기", "현재 통증과 운동 경험을 고려해 강도와 동작을 안전하게 낮춰줘."], ["측정 기준 추가", "매주 확인할 수 있는 체력이나 신체 변화 기준을 넣어줘."], ["짧은 운동으로", "바쁜 날에도 할 수 있는 최소 운동과 정상 운동을 나눠줘."]],
  },
  habit: {
    label: "습관·생활", intro: "습관을 시작할 신호, 최소 행동과 유지 기준을 알려주세요.", sectionTitle: "습관 정착 기준", sectionHint: "신호·행동·반복",
    resourcesLabel: "활용할 환경·도구·도움을 주는 사람", resourcesPlaceholder: "예: 침대 옆 책, 습관 앱, 가족 알림, 미리 준비한 운동복",
    outcomeLabel: "언제까지 어떤 빈도로 정착시키고 싶나요?", outcomePlaceholder: "예: 30일 동안 주 6일, 자기 전 10분 독서",
    increaseLabel: "더 강화할 행동", increasePlaceholder: "예: 시작 신호와 완료 기록", decreaseLabel: "줄이거나 없앨 방해", decreasePlaceholder: "예: 침대에서 휴대폰 보기",
    keepPlaceholder: "예: 힘든 날에도 2분 최소 행동은 유지", constraintsPlaceholder: "예: 야근일, 여행, 가족 일정처럼 루틴이 깨지는 상황",
    requestPlaceholder: "예: 아침 루틴은 부담스러워서 자기 전으로 옮기고, 힘든 날에는 2분만 해도 성공으로 보고 싶어요.",
    chips: [["최소 행동 만들기", "의욕이 낮은 날에도 성공할 수 있는 최소 행동을 정해줘."], ["시작 신호 붙이기", "기존 일상 행동 직후 자연스럽게 시작하도록 신호를 연결해줘."], ["방해 환경 줄이기", "습관을 막는 환경을 미리 없애는 준비 행동을 넣어줘."], ["놓친 날 복귀", "하루 놓쳐도 다음 날 바로 복귀할 수 있는 규칙을 만들어줘."]],
  },
  creative: {
    label: "콘텐츠·프로젝트", intro: "완성할 결과물, 필요한 자산과 공개 기준을 알려주세요.", sectionTitle: "결과물 완성 기준", sectionHint: "범위·마일스톤·공개",
    resourcesLabel: "활용할 초안·자료·도구·협업자", resourcesPlaceholder: "예: 기존 원고 20쪽, 촬영 장비, 디자인 템플릿, 편집 도움 1명",
    outcomeLabel: "언제까지 무엇을 어느 수준으로 공개할까요?", outcomePlaceholder: "예: 6주 안에 10분 영상 4편 제작·공개, 뉴스레터 구독자 100명",
    increaseLabel: "더 집중할 제작 단계", increasePlaceholder: "예: 초안 작성과 실제 공개", decreaseLabel: "줄이거나 미룰 단계", decreasePlaceholder: "예: 완벽한 디자인 수정과 장비 조사",
    keepPlaceholder: "예: 매주 1회 공개, 공개 전 체크리스트 5개", constraintsPlaceholder: "예: 촬영은 주말만 가능, 외부 공개 전 검토 필요",
    requestPlaceholder: "예: 자료 조사보다 초안과 공개 횟수를 늘리고, 매주 금요일에는 결과물 하나를 반드시 내보내고 싶어요.",
    chips: [["완성본 먼저", "자료 조사보다 공개 가능한 첫 완성본을 먼저 만들게 해줘."], ["범위 줄이기", "마감 안에 완성할 수 있도록 결과물의 범위를 줄여줘."], ["피드백 주기 추가", "초안, 피드백, 수정, 공개가 반복되도록 계획해줘."], ["공개 일정 고정", "완벽하지 않아도 정해진 날에 공개하도록 마감 기준을 넣어줘."]],
  },
  finance: {
    label: "재무·저축", intro: "현재 금액, 현금 흐름과 달성할 재무 수치를 알려주세요.", sectionTitle: "재무 달성 기준", sectionHint: "금액·기간·점검",
    resourcesLabel: "활용할 계좌·예산표·수입원·상환 계획", resourcesPlaceholder: "예: 월급 계좌, 비상금 100만원, 부수입, 대출 상환표",
    outcomeLabel: "언제까지 어떤 금액 또는 비율을 달성할까요?", outcomePlaceholder: "예: 6개월 안에 비상금 300만원, 카드빚 200만원 상환",
    increaseLabel: "더 늘릴 재무 행동", increasePlaceholder: "예: 자동저축과 부수입 만들기", decreaseLabel: "줄이거나 중단할 지출", decreasePlaceholder: "예: 배달비와 사용하지 않는 구독",
    keepPlaceholder: "예: 월급날 자동이체, 매주 일요일 지출 확인", constraintsPlaceholder: "예: 고정생활비, 변동 수입, 중도상환 수수료",
    requestPlaceholder: "예: 무리한 절약보다 자동저축을 우선하고, 매주 실제 지출을 확인해 다음 주 한도를 조정하고 싶어요.",
    chips: [["자동화 먼저", "의지에 기대지 않도록 저축과 상환을 자동화하는 행동부터 넣어줘."], ["고정비부터 점검", "작은 소비보다 반복되는 고정비를 먼저 검토하게 해줘."], ["주간 한도 설정", "월 목표를 지킬 수 있도록 주간 지출 한도와 점검일을 정해줘."], ["비상금 우선", "위험한 투자보다 목표 비상금을 먼저 확보하는 순서로 바꿔줘."]],
  },
};

function detectRevisionGoalType(goalText = "") {
  const goal = String(goalText).toLowerCase();
  const patterns = [
    ["startup", /창업|사업|고객|매출|판매|mvp|서비스|브랜드|스토어|마케팅|사업자/],
    ["study", /시험|토익|토플|자격증|공부|학습|점수|수능|공무원|교재|회독/],
    ["career", /취업|이직|면접|이력서|포트폴리오|채용|직무|커리어/],
    ["fitness", /운동|건강|다이어트|체중|근육|러닝|마라톤|헬스|수면|통증/],
    ["finance", /저축|투자|재무|대출|상환|비상금|지출|자산/],
    ["creative", /콘텐츠|유튜브|영상|글쓰기|출간|작품|프로젝트|개발|앱 만들|뉴스레터/],
    ["habit", /습관|루틴|매일|생활|정리|일기|독서/],
  ];
  return patterns.find(([, pattern]) => pattern.test(goal))?.[0] || "general";
}

let activeRevisionGoalType = "general";

function applyRevisionGoalProfile(selection = "auto", goalText = "") {
  const detectedType = detectRevisionGoalType(goalText);
  const effectiveType = selection === "auto" ? detectedType : selection;
  const profile = REVISION_GOAL_PROFILES[effectiveType] || REVISION_GOAL_PROFILES.general;
  activeRevisionGoalType = effectiveType;
  if (revisionGoalTypeHint) revisionGoalTypeHint.textContent = selection === "auto" ? `현재 목표를 ‘${profile.label}’ 유형으로 판단했어요. 다르면 직접 바꿔주세요.` : `‘${profile.label}’에 맞는 질문과 예시로 바꿨어요.`;
  if (revisionIntroTitle) revisionIntroTitle.textContent = `${profile.label} 계획을 더 정확하게 조정해요`;
  if (revisionIntroDescription) revisionIntroDescription.textContent = profile.intro;
  if (revisionOutcomeSectionTitle) revisionOutcomeSectionTitle.textContent = profile.sectionTitle;
  if (revisionOutcomeSectionHint) revisionOutcomeSectionHint.textContent = profile.sectionHint;
  if (revisionResourcesLabel) revisionResourcesLabel.textContent = profile.resourcesLabel;
  if (revisionResources) revisionResources.placeholder = profile.resourcesPlaceholder;
  if (revisionOutcomeLabel) revisionOutcomeLabel.textContent = profile.outcomeLabel;
  if (revisionOutcome) revisionOutcome.placeholder = profile.outcomePlaceholder;
  if (revisionIncreaseLabel) revisionIncreaseLabel.textContent = profile.increaseLabel;
  if (revisionIncreaseFocus) revisionIncreaseFocus.placeholder = profile.increasePlaceholder;
  if (revisionDecreaseLabel) revisionDecreaseLabel.textContent = profile.decreaseLabel;
  if (revisionDecreaseFocus) revisionDecreaseFocus.placeholder = profile.decreasePlaceholder;
  if (revisionKeepRules) revisionKeepRules.placeholder = profile.keepPlaceholder;
  if (revisionConstraints) revisionConstraints.placeholder = profile.constraintsPlaceholder;
  if (planRevisionRequest) planRevisionRequest.placeholder = profile.requestPlaceholder;
}

function collectRevisionDetails() {
  return {
    adjustmentScope: activePlanAdjustScope,
    goalType: activeRevisionGoalType,
    goalTypeSelection: revisionGoalType?.value || "auto",
    resources: revisionResources?.value.trim() || "",
    targetOutcome: revisionOutcome?.value.trim() || "",
    schedule: {
      weekdayMinutes: normalizeRevisionMinutes(revisionWeekdayMinutes?.value),
      weekendMinutes: normalizeRevisionMinutes(revisionWeekendMinutes?.value),
      preferredTime: revisionPreferredTime?.value || "",
      availableDays: [...revisionDayInputs].filter((input) => input.checked).map((input) => input.value),
    },
    priorityAdjustment: {
      increase: revisionIncreaseFocus?.value.trim() || "",
      decrease: revisionDecreaseFocus?.value.trim() || "",
      keepRules: revisionKeepRules?.value.trim() || "",
    },
    constraints: revisionConstraints?.value.trim() || "",
  };
}

function hasRevisionDetails(details = collectRevisionDetails()) {
  return Boolean(
    details.resources ||
      details.targetOutcome ||
      details.schedule?.weekdayMinutes ||
      details.schedule?.weekendMinutes ||
      details.schedule?.preferredTime ||
      details.schedule?.availableDays?.length ||
      details.priorityAdjustment?.increase ||
      details.priorityAdjustment?.decrease ||
      details.priorityAdjustment?.keepRules ||
      details.constraints,
  );
}

function populateRevisionDetails(details = {}, goalText = "") {
  const schedule = details.schedule || {};
  const priority = details.priorityAdjustment || details.focusAdjustment || {};
  const selection = details.goalTypeSelection || (details.goalType ? details.goalType : "auto");
  if (details.adjustmentScope) setPlanAdjustScope(details.adjustmentScope);
  if (revisionGoalType) revisionGoalType.value = selection === "auto" || REVISION_GOAL_PROFILES[selection] ? selection : "auto";
  applyRevisionGoalProfile(revisionGoalType?.value || "auto", goalText);
  if (revisionResources) revisionResources.value = details.resources || details.materials || "";
  if (revisionOutcome) revisionOutcome.value = details.targetOutcome || details.targetCoverage || "";
  if (revisionWeekdayMinutes) revisionWeekdayMinutes.value = schedule.weekdayMinutes || "";
  if (revisionWeekendMinutes) revisionWeekendMinutes.value = schedule.weekendMinutes || "";
  if (revisionPreferredTime) revisionPreferredTime.value = schedule.preferredTime || "";
  if (revisionIncreaseFocus) revisionIncreaseFocus.value = priority.increase || "";
  if (revisionDecreaseFocus) revisionDecreaseFocus.value = priority.decrease || "";
  if (revisionKeepRules) revisionKeepRules.value = priority.keepRules || "";
  if (revisionConstraints) revisionConstraints.value = details.constraints || "";
  const selectedDays = new Set(Array.isArray(schedule.availableDays) ? schedule.availableDays : []);
  revisionDayInputs.forEach((input) => {
    input.checked = selectedDays.has(input.value);
  });
}

let activeSheet = null;
let activeSheetOverlay = null;
let previousFocusElement = null;

function getFocusableElements(container) {
  if (!container) return [];
  return [...container.querySelectorAll("button, [href], input, textarea, select, [tabindex]:not([tabindex='-1'])")].filter(
    (element) => !element.disabled && !element.hidden
  );
}

function setSheetOpen(sheet, overlay, open) {
  if (!sheet || !overlay) return;

  const isSwitchingSheets = open && activeSheet && activeSheet !== sheet;
  if (isSwitchingSheets) {
    activeSheet.hidden = true;
    if (activeSheetOverlay) activeSheetOverlay.hidden = true;
    if (activeSheet === authSheet) document.body.classList.remove("account-auth-open");
    activeSheet = null;
    activeSheetOverlay = null;
  }

  sheet.hidden = !open;
  overlay.hidden = !open;
  document.body.classList.toggle("sheet-open", open);
  if (sheet === authSheet) document.body.classList.toggle("account-auth-open", open);
  if (open) {
    if (!previousFocusElement) previousFocusElement = document.activeElement;
    activeSheet = sheet;
    activeSheetOverlay = overlay;
    window.setTimeout(() => {
      const focusTarget = getFocusableElements(sheet)[0] || sheet;
      focusTarget.focus();
    }, 0);
  } else if (activeSheet === sheet) {
    activeSheet = null;
    activeSheetOverlay = null;
    const focusRestoreTarget = previousFocusElement;
    previousFocusElement = null;
    window.setTimeout(() => {
      if (focusRestoreTarget?.isConnected) focusRestoreTarget.focus({ preventScroll: true });
    }, 0);
  }
}

let activeCompletionReflectionId = "";

function syncCompletionReflectionButton() {
  if (!saveCompletionReflectionButton) return;
  const hasDifficulty = [...completionReflectionDifficultyButtons].some((button) => button.getAttribute("aria-pressed") === "true");
  saveCompletionReflectionButton.disabled = !hasDifficulty && !completionReflectionNote?.value.trim();
}

function openCompletionReflection(state, dayPlan, taskIndex, focusOrigin = null) {
  const task = dayPlan?.tasks?.[taskIndex];
  if (!task || !completionReflectionSheet) return;
  const taskKey = getTaskKey(dayPlan.day, taskIndex, task);
  const memoryId = getActionMemoryId(state.planIdentity, taskKey);
  const memory = (state.dailyMemories || []).find((entry) => entry.id === memoryId);
  if (!memory) return;
  activeCompletionReflectionId = memory.id;
  if (completionReflectionTask) completionReflectionTask.textContent = `${task.text} 완료 기록은 이미 저장됐어요. 느낌은 선택해서 덧붙일 수 있어요.`;
  completionReflectionDifficultyButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
  if (completionReflectionNote) completionReflectionNote.value = "";
  syncCompletionReflectionButton();
  if (focusOrigin instanceof HTMLElement) previousFocusElement = focusOrigin;
  setSheetOpen(completionReflectionSheet, completionReflectionOverlay, true);
}

function closeCompletionReflection() {
  activeCompletionReflectionId = "";
  setSheetOpen(completionReflectionSheet, completionReflectionOverlay, false);
}

completionReflectionDifficultyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    completionReflectionDifficultyButtons.forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });
    syncCompletionReflectionButton();
  });
});

completionReflectionNote?.addEventListener("input", syncCompletionReflectionButton);
closeCompletionReflectionButton?.addEventListener("click", closeCompletionReflection);
skipCompletionReflectionButton?.addEventListener("click", closeCompletionReflection);
completionReflectionOverlay?.addEventListener("click", closeCompletionReflection);
saveCompletionReflectionButton?.addEventListener("click", () => {
  const state = getExecutionState();
  const memoryIndex = (state.dailyMemories || []).findIndex((entry) => entry.id === activeCompletionReflectionId);
  if (memoryIndex < 0) {
    closeCompletionReflection();
    return;
  }
  const difficulty = [...completionReflectionDifficultyButtons]
    .find((button) => button.getAttribute("aria-pressed") === "true")
    ?.dataset.completionDifficulty || "";
  const mood = { easy: "proud", steady: "calm", hard: "tired" }[difficulty] || state.dailyMemories[memoryIndex].mood || "";
  state.dailyMemories[memoryIndex] = {
    ...state.dailyMemories[memoryIndex],
    difficulty,
    mood,
    note: completionReflectionNote?.value.trim() || state.dailyMemories[memoryIndex].note || "",
    updatedAt: new Date().toISOString(),
  };
  saveExecutionState(state);
  trackCompanionEvent("reflection_saved", { difficulty: difficulty || "note_only" });
  showToast("방금 느낌을 완료 기록에 덧붙였어요.");
  closeCompletionReflection();
  renderExecutionPage(getPlanBundle());
});

/* 시트 헤더는 진입 경로와 무관하게 고정이다(스펙 2장 ①) — 어느 쪽으로 들어와도
   같은 시트가 열린다. 진입 맥락은 제목 대신 입력 예시와 올리의 첫 인사로 드러낸다.
   부제를 "궁금한 게 있으면 물어보세요" 류로 쓰지 않는 이유도 스펙에 있다: 올리는
   질문 답변 도우미가 아니라 목표와 실행을 함께하는 친구다. */
const COMPANION_CHAT_ENTRIES = {
  talk: {
    placeholder: "예: 오늘은 피곤했지만 그래도 첫 일정은 끝냈어.",
    greeting: "오늘 어땠는지 한 줄만 알려줘도 돼요. 듣고 있어요.",
  },
  adjust: {
    placeholder: "예: 저녁 일정이 너무 길어. 30분 안으로 줄여줘.",
    greeting: "어디가 무거운지 말해주면 오늘 계획을 그만큼 덜어낼게요.",
  },
  continue: {
    placeholder: "예: 아까 말한 그 방법, 내일도 그대로 해볼까?",
    greeting: "아까 하던 이야기, 여기서 이어가요.",
  },
  recovery: {
    placeholder: "예: 오늘은 도저히 못 하겠어. 내일부터 다시 할래.",
    greeting: "못 한 날도 계획의 일부예요. 지금 상태만 알려주세요.",
  },
};

/* 맥락형 액션 칩(스펙 2장 ④). 상시 노출이 아니라 방금 오간 말이 그 행동을 가리킬 때만
   뜬다. 대화 결과를 계획 탭 텍스트박스에 조용히 담던 방식을 이 칩이 대체한다 —
   무엇이 어디로 갔는지 유저가 보고 직접 누른다. */
const CHAT_ACTION_CHIPS = [
  {
    id: "adjust-plan",
    label: "계획 조정하기",
    match: /계획|일정|줄이|늘리|미루|옮기|바꾸|조정|시간표/,
    run: () => {
      closeCompanionChat();
      document.querySelector("#tab-plan")?.click();
      setPlanScreen("editor", { scroll: true, focus: true });
    },
  },
  {
    id: "start-focus",
    label: "지금 5분만 시작하기",
    match: /집중|시작|5분|딱 하나|하나만|바로/,
    run: () => {
      closeCompanionChat();
      openFocusMode("timer", 5);
    },
  },
  {
    id: "write-memory",
    label: "오늘 기록 남기기",
    match: /기록|남기|일기|다이어리|돌아보/,
    run: () => {
      closeCompanionChat();
      document.querySelector("#tab-memory")?.click();
      focusDiaryWriting();
    },
  },
];

function renderChatActionChips(context = "") {
  if (!chatActionChips) return;
  const matched = context ? CHAT_ACTION_CHIPS.filter((chip) => chip.match.test(context)).slice(0, 2) : [];
  chatActionChips.replaceChildren();
  chatActionChips.hidden = matched.length === 0;
  for (const chip of matched) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.chatChip = chip.id;
    button.textContent = chip.label;
    button.addEventListener("click", () => {
      trackCompanionEvent("chat_action_chip_used", { chip: chip.id });
      chip.run();
    });
    chatActionChips.append(button);
  }
}

// 진입 경로가 정하는 올리의 첫 인사. 아직 아무 말도 오가지 않았을 때만 쓰인다.
let chatGreetingText = COMPANION_CHAT_ENTRIES.talk.greeting;

/* 한 턴을 대화 영역에 그린다. 올리는 좌측(표정 + 말풍선), 유저는 우측(단색 말풍선).
   data-emotion이 L1 모션을 고르는 열쇠다 — CSS가 이 값만 보고 연출을 바꾼다. */
function createChatTurnNode(turn) {
  const isOllie = turn.role === "ollie";
  const row = document.createElement("div");
  row.className = `chat-turn ${isOllie ? "is-ollie" : "is-user"}`;
  row.dataset.chatRole = isOllie ? "ollie" : "user";

  if (isOllie) {
    const emotion = normalizeChatEmotion(turn.emotion);
    row.dataset.emotion = emotion;
    if (turn.safety) row.classList.add("is-safety");
    const face = document.createElement("img");
    face.className = "mascot-art chat-turn-face";
    face.src = chatEmotionFace(emotion);
    face.alt = "";
    row.append(face);
  }

  const bubble = document.createElement("div");
  bubble.className = "chat-bubble";
  if (isOllie) {
    const name = document.createElement("span");
    name.textContent = "올리";
    bubble.append(name);
    if (turn.headline) {
      const headline = document.createElement("p");
      headline.className = "chat-bubble-headline";
      headline.textContent = turn.headline;
      bubble.append(headline);
    }
  }
  const text = document.createElement("p");
  text.className = "chat-bubble-text";
  text.textContent = turn.text;
  bubble.append(text);
  row.append(bubble);
  return row;
}

/* 오늘의 대화를 통째로 다시 그린다. 생각하는 중 표시는 대화 영역 안에 상주하는
   노드라 지우지 않고 항상 맨 아래로 옮긴다. */
function renderChatThread() {
  if (!chatThread) return;
  const turns = readChatTurns();
  for (const node of [...chatThread.querySelectorAll(".chat-turn:not(.is-thinking)")]) node.remove();
  const fragment = document.createDocumentFragment();
  if (!turns.length) {
    fragment.append(createChatTurnNode({
      role: "ollie",
      text: chatGreetingText,
      emotion: DEFAULT_CHAT_EMOTION,
    }));
  } else {
    for (const turn of turns) fragment.append(createChatTurnNode(turn));
  }
  chatThread.insertBefore(fragment, companionChatThinking);
  scrollChatThreadToEnd();
}

function scrollChatThreadToEnd() {
  if (!chatThread) return;
  window.requestAnimationFrame(() => {
    chatThread.scrollTop = chatThread.scrollHeight;
  });
}

/* 보낼 것이 없으면 보내기는 잠겨 있다. 빈 입력으로도 눌리게 두면 두 가지가 생긴다 —
   빈 말이 대화에 끼어들고, 더블탭의 두 번째 클릭이 첫 클릭이 비워 둔 입력창을 읽어
   답 뒤에 안내 문구를 덧붙인다. 잠긴 버튼은 클릭 이벤트 자체가 발생하지 않아 둘 다 막는다. */
let chatSendInFlight = false;

function syncChatSendState() {
  if (!sendCompanionMessage) return;
  sendCompanionMessage.disabled = chatSendInFlight || !companionChatInput?.value.trim();
}

function applyCompanionChatEntry(entry) {
  const copy = COMPANION_CHAT_ENTRIES[entry] || COMPANION_CHAT_ENTRIES.talk;
  chatGreetingText = copy.greeting;
  if (companionChatInput) companionChatInput.placeholder = copy.placeholder;
  setCompanionChatThinking(false);
  syncChatSendState();
  renderChatThread();
}

function setCompanionChatThinking(thinking) {
  if (companionChatThinking) companionChatThinking.hidden = !thinking;
  if (thinking) {
    setImageSource(companionChatOllieImage, "assets/ollie-thinking.webp");
    chatThread?.append(companionChatThinking);
    scrollChatThreadToEnd();
  }
}

/* 답이 도착하면 대화 영역에 한 턴으로 쌓고 저장한다. 실패 안내처럼 기록으로 남길
   이유가 없는 말은 persist를 꺼서 화면에만 띄운다. */
function appendCompanionChatTurn(turn, { persist = true } = {}) {
  setCompanionChatThinking(false);
  const stored = persist ? appendChatTurn(turn) : { ...turn, emotion: normalizeChatEmotion(turn.emotion) };
  chatThread?.insertBefore(createChatTurnNode(stored), companionChatThinking);
  scrollChatThreadToEnd();
  // 시트를 닫고 기록 탭으로 갔을 때 오늘 페이지가 방금 나눈 이야기를 이미 담고 있어야 한다.
  if (persist) renderDayPage();
  return stored;
}

function openCompanionChat(event) {
  if (event?.currentTarget instanceof HTMLElement) previousFocusElement = event.currentTarget;
  const entry = event?.currentTarget instanceof HTMLElement ? event.currentTarget.dataset.chatEntry : "";
  applyCompanionChatEntry(entry);
  renderChatConsent();
  renderChatActionChips("");
  setSheetOpen(companionChatSheet, chatOverlay, true);
  trackCompanionEvent("companion_chat_opened", { entry: entry || "talk" });
}

function closeCompanionChat() {
  setSheetOpen(companionChatSheet, chatOverlay, false);
}

// ===== 대화 기능 최초 사용 동의 (개인정보 정책 프레임 7장 1항) =====

/* 대화 내용·감정 기록은 민감정보에 준해 다루기로 했으므로 약관 포괄 동의에 묻지 않고
   이 기능을 처음 쓰는 시점에 따로 받는다. 동의 전에는 입력창과 대화 영역을 아예 막는다 —
   "일단 한 마디 해보고 나서 동의를 묻는" 순서면 별도 동의의 의미가 없다. */
function hasChatConsent() {
  return readStorageObject(CHAT_CONSENT_KEY, {}).agreed === true;
}

const diarySharingVersion = 2;
function hasChatDiaryConsent() {
  const consent = readStorageObject(CHAT_CONSENT_KEY, {});
  return consent.agreed === true && consent.shareDiary === true && consent.diaryVersion === diarySharingVersion;
}

document.querySelector("#chatDiaryContext")?.addEventListener("change", (event) => {
  if (!hasChatConsent()) return;
  writeStorageObject(CHAT_CONSENT_KEY, { ...readStorageObject(CHAT_CONSENT_KEY, {}),
    shareDiary: event.target.checked, diaryVersion: diarySharingVersion });
  document.querySelector("#diaryConsentUpdate").hidden = true;
});

function renderChatConsent() {
  const agreed = hasChatConsent();
  const toggle = document.querySelector("#chatDiaryContext");
  if (toggle) toggle.checked = hasChatDiaryConsent();
  const previous = readStorageObject(CHAT_CONSENT_KEY, {});
  const update = document.querySelector("#diaryConsentUpdate");
  if (update) update.hidden = !previous.shareDiary || previous.diaryVersion === diarySharingVersion;
  if (chatConsent) chatConsent.hidden = agreed || aiUsageState?.plan !== "pro";
  if (chatBody) chatBody.hidden = !agreed;
  if (chatComposer) chatComposer.hidden = !agreed || chatComposer.dataset.rechargeMode === "true";
  renderChatEnergy();
}

function agreeToChatConsent() {
  writeStorageObject(CHAT_CONSENT_KEY, { agreed: true, agreedAt: new Date().toISOString(), version: 1 });
  renderChatConsent();
  renderChatThread();
  trackCompanionEvent("chat_consent_agreed");
  companionChatInput?.focus({ preventScroll: true });
}

// ===== 에너지 상시 표시와 소진 안내 (스펙 2장 ①·⑤) =====

// 충전 안내는 세션당 한 번만 알린다. 같은 말을 반복하면 재촉으로 읽힌다.
let chatRechargeAnnounced = false;

function renderChatEnergy() {
  if (!chatEnergyBalance) return;
  const bucket = aiUsageState?.monthly;
  if (!authUiState.user) {
    chatEnergyBalance.textContent = "로그인 필요";
    if (chatComposer) chatComposer.hidden = true;
    if (chatRecharge) chatRecharge.hidden = false;
    if (chatRechargeMessage) chatRechargeMessage.textContent = "올리와의 AI 대화는 Pro에서 이용할 수 있어요.";
    chatEnergyBadge?.classList.remove("is-low");
    return;
  }
  if (!bucket) {
    chatEnergyBalance.textContent = aiUsageState?.degraded ? "확인 불가" : "확인 중";
    if (chatComposer) chatComposer.hidden = true;
    if (chatRecharge) chatRecharge.hidden = true;
    return;
  }
  const remaining = Math.max(0, Number(bucket.remaining) || 0);
  const daily = Math.max(0, Number(aiUsageState?.daily?.remaining) || 0);
  const pro = aiUsageState?.plan === "pro";
  const available = pro ? Math.min(remaining, daily) : 0;
  chatEnergyBalance.textContent = pro ? String(remaining) : "Pro 전용";
  chatEnergyBadge?.setAttribute("aria-label", `남은 에너지 ${remaining} · 안내 열기`);
  chatEnergyBadge?.classList.toggle("is-low", available <= 0 || remaining <= 3);

  /* 보낼 수 없는 상태면 입력창을 충전 안내로 바꾼다. 죄책감을 만드는 문구를 쓰지 않고,
     무엇이 얼마에 들어 있는지만 밝힌다. */
  const empty = available <= 0;
  if (chatComposer) {
    chatComposer.dataset.rechargeMode = empty ? "true" : "false";
    chatComposer.hidden = empty || !hasChatConsent();
  }
  if (chatRecharge) chatRecharge.hidden = !empty || (pro && !hasChatConsent());
  if (empty && chatRechargeMessage) {
    chatRechargeMessage.textContent = !pro ? "올리와의 AI 대화는 Pro에서 이용할 수 있어요." : remaining <= 0
      ? "이번 기간 에너지를 모두 썼어요. 다음 제공일에 다시 채워져요."
      : "오늘 쓸 수 있는 에너지를 모두 썼어요. 내일 다시 이야기해요.";
  }
  if (empty && !chatRechargeAnnounced && companionChatSheet?.hidden === false) {
    chatRechargeAnnounced = true;
    announce(chatRechargeMessage?.textContent || "");
  }
}

function openEnergyCharge() {
  renderOllieEnergy();
  setSheetOpen(energyChargeSheet, energyChargeOverlay, true);
  trackCompanionEvent("energy_info_opened");
  sendFunnelEvent("usage_details_opened");
}

function closeEnergyCharge() {
  setSheetOpen(energyChargeSheet, energyChargeOverlay, false);
}

function openAddSchedule() {
  const context = requireCurrentRenderedToday();
  if (!context?.dayPlan) return;
  const { dayPlan } = context;
  const isPriorityMode = dayPlan?.scheduleMode === "priority";
  if (addScheduleModeHint) {
    addScheduleModeHint.textContent = isPriorityMode
      ? "시간 없이 추가한 뒤 길게 눌러 원하는 우선순위에 놓을 수 있어요."
      : "시간을 정하면 오늘 일정에 시간순으로 배치돼요.";
  }
  if (newScheduleTimeField) newScheduleTimeField.classList.toggle("is-optional", isPriorityMode);
  if (newScheduleTime) {
    newScheduleTime.required = false;
    if (isPriorityMode) newScheduleTime.value = "";
    else if (!newScheduleTime.value) newScheduleTime.value = "18:00";
  }
  setSheetOpen(addScheduleSheet, addScheduleOverlay, true);
}

function closeAddSchedule() {
  setSheetOpen(addScheduleSheet, addScheduleOverlay, false);
}

function showPlanUndo(message) {
  if (planUndoMessage) planUndoMessage.textContent = message;
  if (planUndoBanner) planUndoBanner.hidden = false;
}

const executionUndoFieldsByKind = Object.freeze({
  "task-edit": Object.freeze([
    "taskEditsByDay",
    "hiddenTaskKeysByDay",
    "customTasksByDay",
    "status",
  ]),
  "task-skip": Object.freeze([
    "hiddenTaskKeysByDay",
    "status",
  ]),
  "ai-plan-apply": Object.freeze([
    "planText",
    "revisionRequest",
    "revisionDetails",
    "weeklySchedule",
    "scopedRevisionSchedules",
    "scopedRevisionIdByDay",
    "scheduleKey",
    "status",
    "selectedDay",
    "pendingPlanText",
    "pendingRevisionRequest",
    "pendingRevisionDetails",
    "pendingRevisionSummary",
    "pendingWeeklySchedule",
    "pendingRevisionAnchorDay",
    "pendingRevisionBasePlanIdentity",
    "pendingRevisionBaseScheduleKey",
  ]),
  "direct-edit": Object.freeze([
    "taskEditsByDay",
    "hiddenTaskKeysByDay",
    "customTasksByDay",
    "status",
  ]),
});

function snapshotExecutionState(state, kind = "direct-edit") {
  const fields = executionUndoFieldsByKind[kind] || executionUndoFieldsByKind["direct-edit"];
  const snapshotState = {};
  fields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(state || {}, field)) {
      snapshotState[field] = safeJsonParse(JSON.stringify(state[field]), state[field]);
    }
  });
  return {
    kind,
    createdAt: Date.now(),
    planIdentity: String(state?.planIdentity || ""),
    baseScheduleKey: String(state?.scheduleKey || ""),
    state: snapshotState,
  };
}

function normalizeExecutionUndoSnapshot(value) {
  if (!isPlainObject(value) || !isPlainObject(value.state)) return null;
  const kind = Object.prototype.hasOwnProperty.call(executionUndoFieldsByKind, value.kind)
    ? value.kind
    : "direct-edit";
  const normalized = snapshotExecutionState(value.state, kind);
  normalized.createdAt = Math.max(0, Number(value.createdAt) || normalized.createdAt);
  normalized.planIdentity = String(value.planIdentity || value.state.planIdentity || "").slice(0, 220);
  normalized.baseScheduleKey = String(value.baseScheduleKey || value.state.scheduleKey || "").slice(0, 120);
  return normalized;
}

function openTaskEditor(day, taskKey) {
  const bundle = getPlanBundle();
  const dayPlan = bundle.schedule[Number(day) - 1];
  const taskIndex = dayPlan?.tasks.findIndex((item) => item._taskKey === taskKey) ?? -1;
  const task = dayPlan?.tasks[taskIndex];
  const checked = bundle.state.checkedByDay[String(day)] || [];
  if (!task) return;
  if (checked[taskIndex]) {
    showToast("완료한 일정은 기록 보호를 위해 수정할 수 없어요.");
    return;
  }
  if (taskEditDay) taskEditDay.value = String(day);
  if (taskEditKey) taskEditKey.value = taskKey;
  if (taskEditTargetDay) {
    const planStart = getPlanStartDate(bundle.plan, bundle.state);
    taskEditTargetDay.replaceChildren();
    bundle.schedule.forEach((scheduleDay) => {
      const option = document.createElement("option");
      const date = new Date(planStart.getFullYear(), planStart.getMonth(), planStart.getDate() + scheduleDay.day - 1);
      option.value = String(scheduleDay.day);
      option.textContent = `${date.toLocaleDateString("ko-KR", { month: "numeric", day: "numeric", weekday: "short" })}${scheduleDay.day === Number(day) ? " · 현재" : ""}`;
      taskEditTargetDay.append(option);
    });
    taskEditTargetDay.value = String(day);
  }
  if (taskEditName) taskEditName.value = task.text || "";
  if (taskEditTime) taskEditTime.value = /^([01]\d|2[0-3]):[0-5]\d$/.test(task.time || "") ? task.time : "";
  if (taskEditDuration) taskEditDuration.value = String(getSuggestedFocusMinutes(task));
  if (taskEditRange) taskEditRange.value = task.quantityOrRange || "";
  if (taskEditRule) taskEditRule.value = task.completionRule || "정한 분량을 끝내면 완료";
  taskEditScopeInputs.forEach((input) => {
    input.checked = input.value === "task";
    if (input.value === "recurrence") input.disabled = !task.recurrenceGroupId;
  });
  resetTaskEditPreview();
  syncTaskEditScopeHint();
  setSheetOpen(taskEditSheet, taskEditOverlay, true);
}

function closeTaskEditor() {
  setSheetOpen(taskEditSheet, taskEditOverlay, false);
}

function selectedTaskEditScope() {
  return [...taskEditScopeInputs].find((input) => input.checked)?.value || "task";
}

let taskEditPreviewSignature = "";
let taskEditMutationPending = false;

function resetTaskEditPreview() {
  taskEditPreviewSignature = "";
  if (taskEditPreview) taskEditPreview.hidden = true;
  if (taskEditPreviewMessage) taskEditPreviewMessage.textContent = "";
  if (taskEditSubmitButton) taskEditSubmitButton.textContent = "수정 내용 적용";
}

function syncTaskEditScopeHint() {
  if (!taskEditScopeHint) return;
  const scope = selectedTaskEditScope();
  taskEditScopeHint.textContent = scope === "recurrence"
    ? "완료하지 않은 같은 반복 일정의 현재 회차부터 함께 바뀌어요."
    : scope === "remaining"
      ? "남은 계획 전체는 바로 적용하지 않고 조정 범위와 방법을 다시 확인해요."
      : "이 일정 하나만 바뀌며 다른 날짜는 그대로예요.";
}

let activePlanAdjustScope = "remaining";
let activePlanAdjustAnchorDay = 1;
function setPlanAdjustScope(scope = "remaining") {
  activePlanAdjustScope = ["today", "week", "remaining"].includes(scope) ? scope : "remaining";
  planAdjustScopeButtons.forEach((button) => {
    const active = button.dataset.planAdjustScope === activePlanAdjustScope;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function resolvePlanAdjustAnchorDay(bundle, scope) {
  const selectedDay = Math.max(1, Math.min(bundle.schedule.length, Number(bundle.state.selectedDay) || 1));
  if (scope !== "today") return selectedDay;
  return resolveTodayPlanDay(bundle);
}

function openPlanAdjust(scope = "remaining", focusOrigin = null) {
  const bundle = getPlanBundle();
  activePlanAdjustAnchorDay = resolvePlanAdjustAnchorDay(bundle, scope);
  setPlanAdjustScope(scope);
  if (!activeSheet && focusOrigin instanceof HTMLElement) previousFocusElement = focusOrigin;
  setSheetOpen(planAdjustSheet, planAdjustOverlay, true);
}

function closePlanAdjust() {
  setSheetOpen(planAdjustSheet, planAdjustOverlay, false);
}

function getSuggestedFocusMinutes(task) {
  const explicitDuration = Number(task?.durationMinutes);
  if (Number.isFinite(explicitDuration) && explicitDuration > 0) return Math.max(1, Math.min(180, explicitDuration));
  const match = String(task?.text || "").match(/(\d+)\s*분/);
  return Math.max(1, Math.min(180, Number(match?.[1]) || 15));
}

function formatFocusTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.ceil(totalSeconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function focusRecordKey(date, taskKey, planIdentity) {
  return taskKey.startsWith("diary:") ? taskKey : date + "|" + planIdentity + "|" + taskKey;
}

function recordedFocusSeconds(state, key) {
  return Math.max(0, Number(state.focusSecondsByTask?.[key]) || 0);
}

function appendRecordedFocus(element, state, key) {
  const seconds = recordedFocusSeconds(state, key);
  if (seconds) element.append(" · 집중 " + formatFocusTime(seconds));
}

function elapsedFocusMs() {
  const accumulated = focusSession.elapsedMs || 0;
  if (focusSession.status !== "running") return accumulated;
  const until = focusSession.mode === "timer" ? Math.min(Date.now(), focusSession.endAt) : Date.now();
  return accumulated + Math.max(0, until - focusSession.startedAt);
}

function restoreFocusSession() {
  clearFocusTimerInterval();
  const stored = readStorageObject(focusSessionKey, {});
  if (!stored?.taskKey || (stored.scope && stored.scope !== diaryScope())) {
    focusSession = { taskKey: "", status: "idle" };
    return;
  }
  focusSession = { mode: "timer", ...stored };
  // Older countdowns only stored the deadline and the minutes remaining at the last start.
  if (focusSession.elapsedMs == null) {
    focusSession.elapsedMs = Math.max(0, (stored.durationSeconds - stored.remainingSeconds) * 1000) || 0;
    if (stored.status === "running") focusSession.startedAt = stored.endAt - stored.remainingSeconds * 1000;
  }
  if (focusSession.status === "running") {
    focusTimerInterval = window.setInterval(tickFocusTimer, 250);
    tickFocusTimer();
  }
}

function recordFocusTime(bundle) {
  if (!focusSession.taskKey || (focusSession.scope && focusSession.scope !== diaryScope())) return 0;
  const { state } = bundle;
  const { taskKey, date = getTodayKey(), planIdentity = state.planIdentity } = focusSession;
  if (taskKey.startsWith("diary:")) {
    if (!diaryTasksForDate(state, date).some((task) => taskKey === "diary:" + date + ":" + task.id)) return 0;
  } else if (planIdentity !== state.planIdentity) return 0;
  const key = focusRecordKey(date, taskKey, planIdentity);
  const total = Math.max(recordedFocusSeconds(state, key), (focusSession.baseSeconds || 0) + Math.floor(elapsedFocusMs() / 1000));
  if (total) {
    state.focusSecondsByTask ??= {};
    state.focusSecondsByTask[key] = total;
  }
  return total;
}

function saveFocusSession() {
  try {
    localStorage.setItem(focusSessionKey, JSON.stringify(focusSession));
  } catch (error) {
    console.warn("Unable to save focus session", error);
  }
}

function clearFocusTimerInterval() {
  if (focusTimerInterval) window.clearInterval(focusTimerInterval);
  focusTimerInterval = null;
}

function renderFocusTimer() {
  const stopwatch = focusSession.mode === "stopwatch";
  if (!stopwatch && focusSession.status === "running" && focusSession.endAt) {
    focusSession.remainingSeconds = Math.max(0, Math.ceil((focusSession.endAt - Date.now()) / 1000));
  }
  if (focusTimer) focusTimer.textContent = formatFocusTime(stopwatch ? Math.floor(elapsedFocusMs() / 1000) : focusSession.remainingSeconds);
  document.querySelector("#focusTimeAdjust").hidden = stopwatch;
  if (!stopwatch && focusMinutesInput && document.activeElement !== focusMinutesInput) {
    focusMinutesInput.value = String(Math.max(1, Math.ceil(focusSession.remainingSeconds / 60)));
  }
  if (focusTimerStartButton) {
    focusTimerStartButton.disabled = focusSession.status === "running";
    focusTimerStartButton.textContent = focusSession.status === "paused" ? "계속하기" : focusSession.status === "finished" ? "다시 시작" : focusSession.status === "running" ? "집중하는 중" : "집중 시작";
  }
  if (focusTimerPauseButton) focusTimerPauseButton.disabled = focusSession.status !== "running";
  if (focusModeKicker) {
    focusModeKicker.textContent = focusSession.status === "running" ? "올리랑 똑딱, 함께 집중하는 중" : focusSession.status === "paused" ? "올리도 잠깐 숨 고르는 중" : focusSession.status === "finished" ? "올리와 함께한 집중 시간 완료!" : "올리랑 똑딱, 집중할 시간";
  }
  focusMode?.classList.toggle("is-running", focusSession.status === "running");
  focusMode?.classList.toggle("is-paused", focusSession.status === "paused");
  focusMode?.classList.toggle("is-finished", focusSession.status === "finished");
  if (focusTimeupMessage) focusTimeupMessage.hidden = focusSession.status !== "finished";
}

function notifyFocusFinished() {
  clearFocusTimerInterval();
  focusSession.elapsedMs = elapsedFocusMs();
  focusSession.status = "finished";
  focusSession.remainingSeconds = 0;
  focusSession.endAt = null;
  saveFocusSession();
  renderFocusTimer();
  showToast("집중 시간이 끝났어요 · 올리가 기다리고 있어요. 완료 여부를 알려주세요");
  announce("집중 시간이 끝났습니다. 이 일정을 완료했는지 선택해 주세요.");
  if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification("올리와의 집중 시간 완료", { body: "약속한 시간이 끝났어요. 앱에서 일정을 완료해 주세요." }); }
    catch { /* 일부 모바일 브라우저에서는 화면 안의 종료 알림만 표시한다. */ }
  }
  trackCompanionEvent("focus_timer_finished", { taskKey: focusSession.taskKey });
}

function tickFocusTimer() {
  if (focusSession.status !== "running") return;
  if (focusSession.mode === "timer" && focusSession.endAt <= Date.now()) {
    notifyFocusFinished();
    return;
  }
  renderFocusTimer();
}

function startFocusTimer() {
  if (!focusSession.taskKey || focusSession.status === "running") return;
  const countdown = focusSession.mode === "timer";
  if (countdown && (focusSession.status === "finished" || focusSession.remainingSeconds <= 0)) {
    focusSession.remainingSeconds = focusSession.durationSeconds;
  }
  focusSession.status = "running";
  focusSession.startedAt = Date.now();
  focusSession.endAt = countdown ? focusSession.startedAt + focusSession.remainingSeconds * 1000 : null;
  saveFocusSession();
  clearFocusTimerInterval();
  focusTimerInterval = window.setInterval(tickFocusTimer, 250);
  renderFocusTimer();
  if (countdown && "Notification" in window && Notification.permission === "default") {
    try {
      const permissionRequest = Notification.requestPermission();
      permissionRequest?.catch?.(() => {});
    } catch (error) {
      console.warn("Unable to request focus notification permission", error);
    }
  }
  trackCompanionEvent("focus_timer_started", { taskKey: focusSession.taskKey, mode: focusSession.mode });
  trackCompanionEvent("first_action_started", { taskKey: focusSession.taskKey });
  updateFocusChoice();
}

function pauseFocusTimer() {
  if (focusSession.status !== "running") return;
  if (focusSession.mode === "timer") {
    if (focusSession.endAt <= Date.now()) { notifyFocusFinished(); return; }
    focusSession.remainingSeconds = Math.ceil((focusSession.endAt - Date.now()) / 1000);
  }
  focusSession.elapsedMs = elapsedFocusMs();
  focusSession.status = "paused";
  focusSession.endAt = null;
  clearFocusTimerInterval();
  saveFocusSession();
  renderFocusTimer();
  persistFocusTime(getPlanBundle());
  updateFocusChoice();
  trackCompanionEvent("focus_timer_paused", { taskKey: focusSession.taskKey, mode: focusSession.mode });
}

function setFocusMinutes(minutes) {
  if (focusSession.mode !== "timer") return;
  const safeMinutes = Math.max(1, Math.min(180, Number(minutes) || 1));
  if (focusSession.status === "running") {
    focusSession.elapsedMs = elapsedFocusMs();
    focusSession.startedAt = Date.now();
    focusSession.endAt = focusSession.startedAt + safeMinutes * 60000;
  }
  focusSession.durationSeconds = safeMinutes * 60;
  focusSession.remainingSeconds = safeMinutes * 60;
  if (focusSession.status === "finished") focusSession.status = "idle";
  saveFocusSession();
  renderFocusTimer();
}

function adjustFocusMinutes(delta) {
  const currentMinutes = Math.max(1, Math.ceil(focusSession.remainingSeconds / 60));
  setFocusMinutes(currentMinutes + delta);
}

function diaryFocusChoices(dayPlan, state, date) {
  const choices = [];
  const checked = state.checkedByDay[String(dayPlan?.day)] || [];
  dayPlan?.tasks.forEach((task, index) => {
    const key = getTaskKey(dayPlan.day, index, task);
    const position = dayPlan.scheduleMode === "priority" ? String(index + 1) + "순위" : task.time || "시간 자유";
    choices.push({ key, task, position, group: "목표를 위한 할 일", done: checked[index], planned: true });
  });
  for (const task of activeDiaryTasks(state, date)) {
    choices.push({ key: "diary:" + date + ":" + task.id, task, position: task.time || "시간 자유",
      group: task.goalIdentity ? "목표를 위한 할 일" : "개인 일정", done: task.done });
  }
  return choices.filter((choice) => !choice.done || matchesFocusSession(choice.key, date, state.planIdentity));
}

function matchesFocusSession(key, date, planIdentity) {
  return focusSession.taskKey === key && (!focusSession.date || focusSession.date === date)
    && (!focusSession.scope || focusSession.scope === diaryScope())
    && (key.startsWith("diary:") || !focusSession.planIdentity || focusSession.planIdentity === planIdentity);
}

function persistFocusTime(bundle) {
  try {
    if (recordFocusTime(bundle)) savePlanBundleState(bundle.state);
    return true;
  } catch (error) {
    showToast(error.message || "집중 시간을 저장하지 못했어요. 다시 눌러 주세요.");
    return false;
  }
}

function openFocusMode(mode = "stopwatch", minutes) {
  const { date, dayPlan, bundle } = getDiaryContext();
  if (date !== calendarDayDetail.dataset.date) return;
  const selectedKey = focusTaskSelect.value;
  restoreFocusSession();
  const item = diaryFocusChoices(dayPlan, bundle.state, date).find((choice) => choice.key === selectedKey);
  if (!item) { renderExecutionPage(bundle); return; }
  const { state } = bundle;
  if (!matchesFocusSession(item.key, date, state.planIdentity) || focusSession.mode !== mode) {
    if (!persistFocusTime(bundle)) return;
    clearFocusTimerInterval();
    const duration = (minutes || getSuggestedFocusMinutes(item.task)) * 60;
    const key = focusRecordKey(date, item.key, state.planIdentity);
    focusSession = { taskKey: item.key, scope: diaryScope(), planIdentity: state.planIdentity, date, mode, status: "idle",
      durationSeconds: duration, remainingSeconds: duration, elapsedMs: 0, baseSeconds: recordedFocusSeconds(state, key) };
    saveFocusSession();
  }
  focusModeTitle.textContent = item.task.text;
  const dayLabel = date === getTodayKey() ? "" : formatDayPageDate(date) + " · ";
  focusCriteria.textContent = dayLabel + item.position + " · " + (mode === "stopwatch" ? "스톱워치" : "카운트다운 타이머");
  if (mode === "stopwatch" && focusSession.status !== "running") startFocusTimer();
  else renderFocusTimer();
  updateFocusChoice();
  setSheetOpen(focusMode, focusModeOverlay, true);
  trackCompanionEvent("focus_opened", { day: dayPlan?.day || 0, source: item.planned ? "plan" : "diary" });
}

function closeFocusMode(refresh = true) {
  setSheetOpen(focusMode, focusModeOverlay, false);
  if (refresh) {
    const bundle = getPlanBundle();
    renderCalendarDayDetail(bundle.schedule, bundle.state, bundle.plan);
  }
}

function getTaskKey(day, taskIndex, task) {
  return `${day}:${task?._taskKey || taskIndex}`;
}

function getActionMemoryId(planIdentity, taskKey) {
  return `action:${String(planIdentity || "")}:${taskKey}`;
}

function setTaskCheckedState(state, dayPlan, taskIndex, isChecked) {
  const dayKey = String(dayPlan.day);
  const task = dayPlan.tasks[taskIndex];
  if (!task) return;
  const nextChecked = Boolean(isChecked);
  const checked = [...(state.checkedByDay[dayKey] || Array(dayPlan.tasks.length).fill(false))];
  checked[taskIndex] = nextChecked;
  state.checkedByDay[dayKey] = checked;
  const checkedTaskKeysByDay = { ...(state.checkedTaskKeysByDay || {}) };
  checkedTaskKeysByDay[dayKey] = {
    ...(checkedTaskKeysByDay[dayKey] || {}),
    [task._taskKey]: nextChecked,
  };
  state.checkedTaskKeysByDay = checkedTaskKeysByDay;
  if (!nextChecked) {
    const taskKey = getTaskKey(dayPlan.day, taskIndex, task);
    const uncompletedAt = new Date().toISOString();
    state.completedLog = normalizeCompletedLog((state.completedLog || []).map((item) =>
      item.planIdentity === state.planIdentity && item.taskKey === taskKey
        ? { ...item, completionActive: false, uncompletedAt }
        : item));
    if (state.completedOccurrencesPlanIdentity === state.planIdentity) {
      state.completedOccurrences = (state.completedOccurrences || []).filter((entry) =>
        !(entry.day === dayPlan.day && entry.taskKey === task._taskKey));
    }
  }
}

function recordTaskCompletion(state, dayPlan, taskIndex, { actualMinutes = 0 } = {}) {
  const task = dayPlan.tasks[taskIndex];
  if (!task) return false;
  const taskKey = getTaskKey(dayPlan.day, taskIndex, task);
  const planIdentity = String(state.planIdentity || "");
  const existingLogIndex = (state.completedLog || []).findIndex((item) =>
    item.planIdentity === planIdentity && item.taskKey === taskKey);
  const autoDiaryId = getActionMemoryId(planIdentity, taskKey);
  const existingDiary = (state.dailyMemories || []).some((entry) => entry.id === autoDiaryId);
  const newlyRecorded = existingLogIndex < 0 && !existingDiary;
  const completedAt = new Date().toISOString();
  if (existingLogIndex >= 0) {
    state.completedLog = normalizeCompletedLog((state.completedLog || []).map((item, index) => {
      if (index !== existingLogIndex) return item;
      const { uncompletedAt, ...historicalCompletion } = item;
      return { ...historicalCompletion, completionActive: true };
    }));
  } else {
    state.completedLog = normalizeCompletedLog([
      ...(state.completedLog || []),
      {
        planIdentity,
        taskKey,
        day: dayPlan.day,
        taskIndex,
        time: task.time,
        text: task.text,
        completedAt,
        completionActive: true,
      },
    ]);
  }
  const activeOccurrences = state.completedOccurrencesPlanIdentity === planIdentity
    ? state.completedOccurrences || []
    : [];
  state.completedOccurrencesPlanIdentity = planIdentity;
  state.completedOccurrences = normalizeCompletedOccurrences([
    ...activeOccurrences.filter((entry) =>
      !(entry.day === dayPlan.day && entry.taskKey === task._taskKey)),
    {
      day: dayPlan.day,
      taskKey: task._taskKey,
      ...task,
    },
  ], planIdentity);
  if (newlyRecorded) {
    // ledger decode가 재구성하는 기본 auto 메모리와 동일한 필드 구성으로 만들어 저장 왕복을 보장한다.
    state.dailyMemories = [
      ...(state.dailyMemories || []),
      defaultAutoMemoryForCompletion({
        planIdentity,
        day: dayPlan.day,
        taskKey: task._taskKey,
        task,
        completedAt,
        actualMinutes,
      }),
    ];
  }
  syncOllieGrowthState(state, { newAction: newlyRecorded });
  state.lastCompletion = { taskKey, day: dayPlan.day, taskIndex, text: task.text };
  return newlyRecorded;
}

function claimDailyCompletionBonus(bundle, date) {
  const { state } = bundle;
  const day = ollieDay(bundle, date);
  if (!day.goalTotal || day.goalCompleted !== day.goalTotal) return 0;
  // 이전 실행 계획의 숫자 키도 확인한다. 새 보상은 계획 길이가 달라져도 같은 날짜에 한 번만 준다.
  const dayKey = date;
  if (state.dailyCompletionRewardedByDay?.[dayKey] ||
      (day.dayPlan && state.dailyCompletionRewardedByDay?.[day.dayPlan.day])) return 0;
  state.dailyCompletionRewardedByDay = { ...(state.dailyCompletionRewardedByDay || {}), [dayKey]: true };
  const now = new Date().toISOString();
  const previous = date === getTodayKey() && ollieDay(bundle, shiftDateKey(date, -1));
  const resumed = previous && previous.goalCompleted < previous.goalTotal;
  syncOllieGrowthState(state, { milestoneAt: now, recoveredAt: resumed ? now : "" });
  return 8;
}

function saveDiaryCheck(bundle, date, id, done, { focus = false } = {}) {
  const { state, plan } = bundle;
  const task = diaryTasksForDate(state, date).find((item) => item.id === id);
  if (!task) return false;
  const currentGoal = Boolean(plan.goal && task.goalIdentity === getExecutionPlanIdentity(plan));
  const active = !task.goalIdentity || currentGoal;
  const justChecked = done && !task.done;
  const firstCheck = active && justChecked && !task.rewarded;
  const changes = { done, ...(active && (task.done || done) && { rewarded: true }) };
  changeDiaryTask(state, date, id, changes);
  if (focus) recordFocusTime(bundle);
  syncOllieGrowthState(state, { newAction: firstCheck });
  const bonus = currentGoal && justChecked ? claimDailyCompletionBonus(bundle, date) : 0;
  savePlanBundleState(state);
  const xp = (firstCheck ? 10 : 0) + bonus;
  if (xp) {
    addCompanionXp(xp);
    trackCompanionEvent("ollie_growth_changed", { source: currentGoal ? "goal" : "personal", completionBonus: bonus });
    showToast(`실천을 기록했어요 · 올리와의 관계 +${xp} XP`);
  } else if (focus) showToast("다이어리의 할 일을 완료했어요.");
  return true;
}

function finishFocusSession() {
  clearFocusTimerInterval();
  try {
    localStorage.removeItem(focusSessionKey);
  } catch (error) {
    console.warn("Unable to clear focus session", error);
  }
  focusSession = { taskKey: "", status: "idle" };
  closeFocusMode(false);
}

function completeFocusTask() {
  if (!focusSession.taskKey || (focusSession.scope && focusSession.scope !== diaryScope())) {
    closeFocusMode();
    showToast("다이어리가 바뀌었어요. 현재 날짜의 할 일을 다시 선택해 주세요.");
    return;
  }
  const bundle = getPlanBundle();
  const date = focusSession.date || getTodayKey();
  if (focusSession.taskKey.startsWith("diary:")) {
    const id = focusSession.taskKey.slice(`diary:${date}:`.length);
    try {
      if (!saveDiaryCheck(bundle, date, id, true, { focus: true })) showToast("집중하던 할 일이 바뀌었어요.");
    } catch (error) { showToast(error.message || "할 일을 저장하지 못했어요."); return; }
    finishFocusSession();
    renderExecutionPage(bundle);
    return;
  }
  const day = resolvePlanDayForDate(bundle.plan, bundle.state, date, bundle.schedule.length);
  const dayPlan = bundle.schedule[day - 1];
  if (!dayPlan || (focusSession.planIdentity && focusSession.planIdentity !== bundle.state.planIdentity)) {
    finishFocusSession();
    showToast("집중하던 계획이 바뀌었어요. 일정을 다시 선택해 주세요.");
    return;
  }
  const focusDayPrefix = `${dayPlan.day}:`;
  if (!String(focusSession.taskKey || "").startsWith(focusDayPrefix)) {
    closeFocusMode();
    showToast("날짜가 바뀌어 이전 집중 일정을 닫았어요 · 오늘 일정에서 다시 시작해 주세요");
    return;
  }
  const storedTaskKey = String(focusSession.taskKey).slice(focusDayPrefix.length);
  const taskIndex = dayPlan.tasks.findIndex((task) => task._taskKey === storedTaskKey);
  if (taskIndex < 0) {
    closeFocusMode();
    showToast("집중하던 일정이 변경되어 완료하지 않았어요 · 오늘 일정에서 다시 시작해 주세요");
    return;
  }
  const dayKey = String(dayPlan.day);
  const checked = bundle.state.checkedByDay[dayKey] || Array(dayPlan.tasks.length).fill(false);
  const wasUnchecked = !checked[taskIndex];

  setTaskCheckedState(bundle.state, dayPlan, taskIndex, true);
  const elapsedMinutes = Math.max(1, Math.round(recordFocusTime(bundle) / 60));
  const newlyRecorded = wasUnchecked && recordTaskCompletion(bundle.state, dayPlan, taskIndex, { actualMinutes: elapsedMinutes });
  const completionBonus = wasUnchecked ? claimDailyCompletionBonus(bundle, date) : 0;
  try { savePlanBundleState(bundle.state); }
  catch (error) { showToast(error.message || "할 일을 저장하지 못했어요."); return; }
  if (newlyRecorded || completionBonus) addCompanionXp((newlyRecorded ? 10 : 0) + completionBonus, "happy");
  if (newlyRecorded) {
    trackCompanionEvent("first_action_completed", { day: dayPlan.day, actualMinutes: elapsedMinutes });
    trackCompanionEvent("diary_created", { source: "action_completion" });
    trackCompanionEvent("ollie_growth_changed", { source: "action_completion" });
  }
  finishFocusSession();
  pulseCompanion();
  if (newlyRecorded) showOllieStarShower(dayPlan.tasks[taskIndex]?.text);
  if (newlyRecorded || completionBonus) celebrateCompletion({ dayCompleted: Boolean(completionBonus) && date === getTodayKey() && ollieDay(bundle).percent === 100 });
  showToast(newlyRecorded ? `일정 하나를 완료했어요 · 올리가 ${10 + completionBonus} XP를 받았어요` : completionBonus ? "오늘 계획을 모두 완료했어요 · 올리가 8 XP를 받았어요" : wasUnchecked ? "완료 상태를 다시 표시했어요 · XP는 중복 지급되지 않아요" : "이미 완료된 일정이에요");
  trackCompanionEvent("focus_completed", { day: dayPlan.day, taskIndex, rewarded: Boolean(newlyRecorded || completionBonus), completionBonus });
  if (completionBonus && date === getTodayKey()) cheerCompletedDay(bundle);
  renderExecutionPage(bundle);
  if (newlyRecorded) openCompletionReflection(bundle.state, dayPlan, taskIndex, startFocusButton.closest("[hidden]") ? calendarDayDetailTitle : startFocusButton);
}

function renderFocusTask(dayPlan, state, date) {
  const action = document.querySelector("#diaryFocusAction");
  const choices = diaryFocusChoices(dayPlan, state, date);
  const context = JSON.stringify([diaryScope(), date, state.planIdentity]);
  const previousKey = focusTaskSelect.dataset.context === context ? focusTaskSelect.value : "";
  const selected = choices.find((item) => item.key === previousKey)
    || choices.find((item) => matchesFocusSession(item.key, date, state.planIdentity)) || choices[0];
  action.hidden = !selected;
  focusTaskSelect.replaceChildren();
  focusTaskSelect.dataset.context = context;
  if (!selected) return;
  for (const label of ["목표를 위한 할 일", "개인 일정"]) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (const { task, position, key, planned } of choices.filter((item) => item.group === label)) {
      const option = new Option(task.text + (task.time ? " · " + task.time : ""), key);
      option.dataset.title = task.text;
      option.dataset.meta = position + (planned ? " · 예상 " + getSuggestedFocusMinutes(task) + "분" : "");
      group.append(option);
    }
    if (group.children.length) focusTaskSelect.append(group);
  }
  focusTaskSelect.value = selected.key;
  updateFocusChoice();
}

function updateFocusChoice() {
  const option = focusTaskSelect?.selectedOptions[0];
  if (!option) return;
  focusTaskTitle.textContent = option.dataset.title;
  focusTaskMeta.textContent = option.dataset.meta;
  const [, date, identity] = JSON.parse(focusTaskSelect.dataset.context);
  const active = matchesFocusSession(option.value, date, identity);
  const stopwatch = active && focusSession.mode === "stopwatch";
  startFocusButton.textContent = !stopwatch ? "스톱워치 시작" : focusSession.status === "running" ? "스톱워치 보기" : "스톱워치 이어하기";
  openFocusCountdown.textContent = active && focusSession.mode === "timer" ? "타이머 보기" : "타이머 설정";
}

function getTaskPeriod(time) {
  const hour = Number(String(time || "").match(/\d{1,2}/)?.[0] || 12);
  if (hour < 12) return { label: "아침", icon: "☀", theme: "morning" };
  if (hour < 17) return { label: "오후", icon: "◉", theme: "afternoon" };
  if (hour < 21) return { label: "저녁 루틴", icon: "☾", theme: "evening" };
  return { label: "마무리", icon: "✦", theme: "night" };
}

function getTaskEndTime(time, durationMinutes) {
  const match = String(time || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return "";
  const totalMinutes = Number(match[1]) * 60 + Number(match[2]) + getSuggestedFocusMinutes({ durationMinutes });
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function renderChecklist(dayPlan, state, date) {
  if (!executionChecklist) return;

  executionChecklist.innerHTML = "";
  executionChecklist.dataset.planDay = String(dayPlan.day);
  executionChecklist.dataset.mode = dayPlan.scheduleMode || "time";
  const checked = state.checkedByDay[String(dayPlan.day)] || [];
  const firstPendingIndex = dayPlan.tasks.findIndex((_, index) => !checked[index]);
  executionChecklist.classList.toggle("is-expanded", executionChecklist.dataset.expanded === "true");

  if (!dayPlan.tasks.length) {
    if (scheduleListToggle) scheduleListToggle.hidden = true;
    const rest = document.createElement("div");
    rest.className = "plan-rest-day";
    rest.innerHTML = "<strong>오늘은 계획된 휴식일이에요</strong><span>선택한 학습 가능 요일에 맞춰 일정이 비워져 있습니다.</span>";
    executionChecklist.append(rest);
    return;
  }

  dayPlan.tasks.forEach((task, index) => {
    const period = getTaskPeriod(task.time);
    const row = document.createElement("article");
    const checkbox = document.createElement("input");
    const content = document.createElement("span");
    const time = document.createElement("span");
    const startTime = document.createElement("strong");
    const endTime = document.createElement("small");
    const text = document.createElement("label");
    const head = document.createElement("span");
    const periodBadge = document.createElement("span");
    const orderControl = document.createElement(dayPlan.scheduleMode === "priority" ? "button" : "i");

    row.className = `task-row task-${period.theme}`;
    row.dataset.taskKey = task._taskKey;
    row.dataset.taskIndex = String(index);
    row.classList.toggle("is-complete", Boolean(checked[index]));
    row.classList.toggle("is-next", index === firstPendingIndex);
    row.setAttribute("aria-label", `${index + 1}번째 일정, ${task.text}`);
    checkbox.className = "execution-check";
    checkbox.type = "checkbox";
    checkbox.dataset.taskIndex = String(index);
    checkbox.checked = Boolean(checked[index]);
    checkbox.id = `executionTask-${dayPlan.day}-${index}`;
    checkbox.setAttribute("aria-label", `${task.text} 완료 표시`);
    content.className = "task-content";
    time.className = "task-time";
    head.className = "task-row-head";
    periodBadge.className = "task-period";
    orderControl.className = dayPlan.scheduleMode === "priority" ? "task-drag-handle" : "task-timeline-node";

    if (dayPlan.scheduleMode === "priority") {
      startTime.textContent = `${index + 1}순위`;
      endTime.textContent = "길게 눌러 이동";
      orderControl.type = "button";
      orderControl.dataset.taskHandle = "";
      orderControl.textContent = "⠿";
      orderControl.setAttribute("aria-label", `${task.text} 순서 이동. 위아래 화살표 키로 조정할 수 있어요.`);
      time.append(startTime, endTime);
    } else {
      const timeInput = document.createElement("input");
      const timeMatch = String(task.time || "").match(/^(\d{1,2}):(\d{2})$/);
      const validTime = timeMatch ? `${String(Number(timeMatch[1])).padStart(2, "0")}:${timeMatch[2]}` : "";
      startTime.className = "task-time-value";
      startTime.textContent = validTime || "시간 설정";
      timeInput.type = "time";
      timeInput.value = validTime;
      timeInput.dataset.taskTime = task._taskKey;
      timeInput.setAttribute("aria-label", `${task.text} 시작 시간`);
      endTime.textContent = validTime ? `${getTaskEndTime(validTime, task.durationMinutes)} 종료` : "시간 미정";
      time.append(startTime, endTime, timeInput);
    }
    periodBadge.textContent = `${period.icon} ${period.label}`;
    text.textContent = task.text;
    text.htmlFor = checkbox.id;

    const minimum = document.createElement("small");
    minimum.className = "minimum-action";
    minimum.textContent = task.completionRule
      ? `예상 ${getSuggestedFocusMinutes(task)}분 · 완료: ${task.completionRule}`
      : `예상 ${getSuggestedFocusMinutes(task)}분`;
    appendRecordedFocus(minimum, state, focusRecordKey(date, getTaskKey(dayPlan.day, index, task), state.planIdentity));

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "task-edit-button";
    editButton.dataset.editTask = task._taskKey;
    editButton.dataset.editDay = String(dayPlan.day);
    if (task.scheduledAt) editButton.dataset.scheduledAt = task.scheduledAt;
    editButton.textContent = "수정";
    editButton.disabled = Boolean(checked[index]);
    editButton.setAttribute("aria-label", `${task.text} 일정 수정`);

    head.append(periodBadge, editButton);
    content.append(head, text, minimum);
    row.append(time, orderControl, content, checkbox);
    executionChecklist.append(row);
  });

  const supportItems = [
    ...(dayPlan.reviews || []).map((item) => ({ ...item, label: "REVIEW", copy: "확인" })),
    ...(dayPlan.tips || []).map((item) => ({ ...item, label: "TIP", copy: "팁" })),
  ];
  if (supportItems.length) {
    const support = document.createElement("aside");
    support.className = "today-plan-support";
    support.setAttribute("aria-label", "오늘 계획 참고 정보");
    supportItems.forEach((item) => {
      const row = document.createElement("p");
      row.innerHTML = `<b>${item.copy}</b><span>${escapeAccountText(item.title || item.task || item.text || "")}</span>`;
      support.append(row);
    });
    executionChecklist.append(support);
  }

  if (scheduleListToggle) {
    const extraCount = Math.max(0, dayPlan.tasks.length - 3);
    const expanded = executionChecklist.dataset.expanded === "true";
    scheduleListToggle.hidden = extraCount === 0;
    scheduleListToggle.setAttribute("aria-expanded", String(expanded));
    scheduleListToggle.textContent = expanded ? "다시 접기" : `남은 일정 ${extraCount}개 모두 보기`;
  }
}

function getPlanStartDate(plan, state) {
  const source = state?.planStartDate
    || plan?.planStartDate
    || plan?.scheduleContract?.startDate
    || plan?.aiPreview?.scheduleContract?.startDate
    || plan?.createdAt
    || getTodayKey();
  const parsed = new Date(source);
  const safeDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  return new Date(safeDate.getFullYear(), safeDate.getMonth(), safeDate.getDate());
}

function getCalendarDayDifference(date, startDate) {
  const dateUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const startUtc = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  return Math.round((dateUtc - startUtc) / 86400000);
}

function resolvePlanDayForDate(plan, state, date, scheduleLength) {
  const calendarDate = date instanceof Date
    ? date
    : /^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))
      ? new Date(
          Number(String(date).slice(0, 4)),
          Number(String(date).slice(5, 7)) - 1,
          Number(String(date).slice(8, 10)),
        )
      : new Date(date);
  if (Number.isNaN(calendarDate.getTime())) return 0;
  const planDay = getCalendarDayDifference(calendarDate, getPlanStartDate(plan, state)) + 1;
  const lastPlanDay = Math.max(1, Number(scheduleLength) || Number(plan?.period) || 1);
  return planDay >= 1 && planDay <= lastPlanDay ? planDay : 0;
}

function resolveTodayPlanDay(bundle, date = new Date()) {
  const scheduleLength = Array.isArray(bundle?.schedule) ? bundle.schedule.length : 0;
  if (!scheduleLength) return 1;
  const selectedDay = Math.max(1, Math.min(scheduleLength, Number(bundle.state?.selectedDay) || 1));
  return resolvePlanDayForDate(bundle.plan, bundle.state, date, scheduleLength) || selectedDay;
}

function getTodayPlanContext(bundle = getPlanBundle(), date = new Date()) {
  const day = resolveTodayPlanDay(bundle, date);
  return {
    bundle,
    day,
    dayPlan: bundle.schedule[day - 1] || bundle.schedule[0] || null,
  };
}

function requireCurrentRenderedToday(bundle = getPlanBundle()) {
  const context = getTodayPlanContext(bundle);
  const date = getTodayKey();
  if (getDiaryDate() !== date || !bundle.plan.goal || !resolvePlanDayForDate(bundle.plan, bundle.state, date, bundle.schedule.length)) return null;
  const renderedDay = Number(executionChecklist?.dataset.planDay || 0);
  if (calendarDayDetail?.dataset.date !== date || (renderedDay && context.dayPlan && renderedDay !== context.dayPlan.day)) {
    renderExecutionPage(bundle);
    showToast("날짜가 바뀌어 오늘 일정을 새로 불러왔어요 · 다시 눌러 주세요");
    return null;
  }
  return context;
}

function isSameCalendarDate(first, second) {
  return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth() && first.getDate() === second.getDate();
}

// 한국천문연구원 월력요항의 양력 날짜 (설날, 부처님오신날, 추석 순서).
const koreanLunarHolidayDates = {
  2022: ["02-01", "05-08", "09-10"], 2023: ["01-22", "05-27", "09-29"],
  2024: ["02-10", "05-15", "09-17"], 2025: ["01-29", "05-05", "10-06"],
  2026: ["02-17", "05-24", "09-25"], 2027: ["02-07", "05-13", "09-15"],
  2028: ["01-27", "05-02", "10-03"],
};
const koreanSpecialHolidays = {
  "2014-06-04": "전국동시지방선거", "2015-08-14": "임시공휴일",
  "2016-04-13": "국회의원선거", "2016-05-06": "임시공휴일",
  "2017-05-09": "대통령선거", "2017-10-02": "임시공휴일", "2018-06-13": "전국동시지방선거",
  "2020-04-15": "국회의원선거", "2020-08-17": "임시공휴일",
  "2022-03-09": "대통령선거", "2022-06-01": "전국동시지방선거", "2023-10-02": "임시공휴일",
  "2024-04-10": "국회의원선거", "2024-10-01": "국군의 날 임시공휴일",
  "2025-01-27": "임시공휴일", "2025-06-03": "대통령선거", "2026-06-03": "전국동시지방선거",
  "2028-04-12": "국회의원선거",
};
const koreanHolidayYears = new Map();

function lunarHolidaysForYear(year) {
  if (koreanLunarHolidayDates[year]) return koreanLunarHolidayDates[year];
  const calendar = new Intl.DateTimeFormat("en-u-ca-dangi", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric" });
  if (calendar.resolvedOptions().calendar !== "dangi") return [];
  const wanted = ["1-1", "4-8", "8-15"];
  const result = [];
  const date = new Date(Date.UTC(year, 0, 20, 3));
  while (date.getUTCMonth() < 10 && result.filter(Boolean).length < wanted.length) {
    const parts = calendar.formatToParts(date);
    const month = parts.find((part) => part.type === "month")?.value;
    const day = parts.find((part) => part.type === "day")?.value;
    const index = wanted.indexOf(month + "-" + day);
    if (index >= 0 && !result[index]) result[index] = date.toISOString().slice(5, 10);
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return result;
}

function koreanHolidaysForYear(year) {
  if (koreanHolidayYears.has(year)) return koreanHolidayYears.get(year);
  const labels = new Map();
  if (year < 2014) return labels;
  const days = new Map();
  const dayMs = 86400000;
  function add(monthDay, name, substitute = "", offset = 0, reason = name) {
    if (!monthDay) return;
    const time = Date.parse(year + "-" + monthDay + "T00:00:00Z") + offset * dayMs;
    if (!days.has(time)) days.set(time, []);
    days.get(time).push({ name, substitute, reason });
  }
  add("01-01", "신정");
  add("03-01", "삼일절", year >= 2022 ? "weekend" : "");
  if (year >= 2026) add("05-01", "노동절", "weekend");
  add("05-05", "어린이날", "weekend");
  add("06-06", "현충일");
  if (year >= 2026) add("07-17", "제헌절", "weekend");
  for (const [date, name] of [["08-15", "광복절"], ["10-03", "개천절"], ["10-09", "한글날"]]) {
    add(date, name, year >= 2021 ? "weekend" : "");
  }
  add("12-25", "성탄절", year >= 2023 ? "weekend" : "");
  const [seollal, buddha, chuseok] = lunarHolidaysForYear(year);
  add(buddha, "부처님오신날", year >= 2023 ? "weekend" : "");
  for (const [date, name] of [[seollal, "설날"], [chuseok, "추석"]]) {
    for (const offset of [-1, 0, 1]) add(date, offset ? name + " 연휴" : name, "sunday", offset, name);
  }
  for (const [date, name] of Object.entries(koreanSpecialHolidays)) {
    if (Number(date.slice(0, 4)) === year) add(date.slice(5), name);
  }
  // 연휴의 토요일과 신정·현충일에는 주말 대체가 없다. 같은 날 겹친 명절은 함께 표시한다.
  const substitutes = [];
  for (const [time, events] of [...days].sort(([a], [b]) => a - b)) {
    const weekday = new Date(time).getUTCDay();
    const reasons = events.filter(({ substitute }) => substitute && (weekday === 0
      || (weekday === 6 ? substitute === "weekend" : events.length > 1))).map((event) => event.reason);
    if (reasons.length) substitutes.push({ time, reasons });
    labels.set(new Date(time).toISOString().slice(0, 10), events.map((event) => event.name).join(" · "));
  }
  for (const { time, reasons } of substitutes) {
    let next = new Date(time);
    do { next.setUTCDate(next.getUTCDate() + 1); }
    while ([0, 6].includes(next.getUTCDay()) || labels.has(next.toISOString().slice(0, 10)));
    labels.set(next.toISOString().slice(0, 10), "대체공휴일 (" + reasons.join("·") + ")");
  }
  koreanHolidayYears.set(year, labels);
  return labels;
}

function renderCalendar(schedule, state, plan) {
  if (!scheduleCalendar) return;
  if (!plan.goal) schedule = [];

  scheduleCalendar.replaceChildren();
  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();
  const holidays = koreanHolidaysForYear(year);
  const planStartDate = getPlanStartDate(plan, state);
  const today = new Date();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const monthCompletions = [];

  diaryCalendarYear.textContent = `${year}년`;
  diaryCalendarMonth.textContent = `${month + 1}월`;
  setDiaryIllustration(document.getElementById("diaryMonthArt"), getLocalDateKey(calendarViewDate));

  for (let index = 0; index < firstDayOffset; index += 1) {
    const empty = document.createElement("span");
    empty.className = "calendar-empty";
    empty.setAttribute("aria-hidden", "true");
    scheduleCalendar.append(empty);
  }

  for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
    const actualDate = new Date(year, month, dayNumber);
    const planDayNumber = getCalendarDayDifference(actualDate, planStartDate) + 1;
    const dayPlan = planDayNumber >= 1 && planDayNumber <= schedule.length ? schedule[planDayNumber - 1] : null;
    const date = getLocalDateKey(actualDate);
    const diaryTasks = activeDiaryTasks(state, date);
    const personal = diaryTasks.filter((task) => !task.goalIdentity)
      .sort((a, b) => (a.time || "24:00").localeCompare(b.time || "24:00"));
    const completion = getDiaryCompletion(dayPlan, state, date, diaryTasks);
    const taskCount = completion.total;
    const personalDone = personal.filter((task) => task.done).length;
    const goalTotal = taskCount - personal.length;
    const goalDone = completion.completed - personalDone;
    const button = document.createElement("button");
    const day = document.createElement("strong");
    const planLabel = document.createElement("small");

    button.type = "button";
    button.className = "calendar-day";
    button.disabled = false;
    if (dayPlan) button.dataset.day = String(dayPlan.day);
    button.dataset.date = date;
    button.style.setProperty("--day-progress", `${completion.percent}%`);
    button.classList.toggle("selected", button.dataset.date === getDiaryDate());
    button.setAttribute("aria-pressed", String(button.dataset.date === getDiaryDate()));
    button.setAttribute("aria-controls", "calendarDayDetail");
    button.classList.toggle("has-schedule", taskCount > 0);
    button.classList.toggle("today", isSameCalendarDate(actualDate, today));
    button.classList.toggle("saturday", actualDate.getDay() === 6);
    button.classList.toggle("sunday", actualDate.getDay() === 0);
    button.classList.toggle("done", Boolean(taskCount && completion.percent === 100));
    button.classList.toggle("partial", Boolean(taskCount && completion.percent > 0 && completion.percent < 100));
    button.classList.toggle("outside-plan", !taskCount);

    day.textContent = String(dayNumber);
    planLabel.textContent = isSameCalendarDate(actualDate, today) ? "오늘" : "";
    const memory = (state.dailyMemories || []).find((item) => !item.autoCreated && memoryDateKey(item) === button.dataset.date);
    const marks = document.createElement("span");
    marks.className = "diary-calendar-marks";
    const coverSticker = diaryCoverSticker(memory);
    const sticker = createDiarySticker(coverSticker);
    if (sticker) marks.append(sticker);
    else if (memory) marks.textContent = getMemoryMoodDisplay(memory).icon;
    if (diaryPhotoDates.has(date)) marks.append(" ▧");
    marks.setAttribute("aria-hidden", "true");
    if (memory) decorateDiary(button, memory);
    const labels = [`${year}년 ${month + 1}월 ${dayNumber}일`];
    if (!taskCount) labels.push("일정 없음");
    if (personal.length) {
      labels.push(`개인 일정 ${personal.length}개, ${personalDone}개 완료`, ...personal.map((task) => [task.time, task.text].filter(Boolean).join(" ")));
    }
    if (goalTotal) labels.push(`목표 할 일 ${goalTotal}개 중 ${goalDone}개 완료`);
    button.setAttribute("aria-label", labels.join(", "));
    if (memory || diaryPhotoDates.has(date)) {
      const record = memory ? ", 기록 있음" : "";
      const handwriting = memory?.ink?.length ? ", 손글씨 있음" : "";
      const decoration = sticker ? `, ${diaryStickerLabel(coverSticker)} 스티커` : "";
      const photo = diaryPhotoDates.has(date) ? ", 사진 있음" : "";
      button.setAttribute("aria-label", `${button.getAttribute("aria-label")}${record}${handwriting}${decoration}${photo}`);
    }
    button.append(day);
    const holiday = holidays.get(date);
    if (holiday) {
      button.classList.add("is-holiday");
      const label = document.createElement("span");
      label.className = "diary-calendar-holiday";
      label.textContent = holiday;
      button.title = holiday;
      button.setAttribute("aria-label", button.getAttribute("aria-label") + ", " + holiday);
      button.append(label);
    }
    if (planLabel.textContent) button.append(planLabel);
    const previews = personal.slice(0, 2);
    for (const task of previews) {
      const preview = document.createElement("span");
      preview.className = "diary-calendar-personal";
      preview.classList.toggle("is-complete", task.done);
      preview.title = [task.time, task.text].filter(Boolean).join(" ");
      if (task.time) {
        const time = document.createElement("time");
        time.dateTime = time.textContent = task.time;
        preview.append(time, " ");
      }
      preview.append(task.text);
      button.append(preview);
    }
    if (personal.length > previews.length) {
      const more = document.createElement("span");
      more.className = "diary-calendar-more";
      more.textContent = `+${personal.length - previews.length}건`;
      button.append(more);
    }
    if (goalTotal) {
      const goal = document.createElement("span");
      goal.className = "diary-calendar-goal";
      goal.textContent = `목표 ${goalDone}/${goalTotal}`;
      button.append(goal);
    }
    if (marks.hasChildNodes()) button.append(marks);
    scheduleCalendar.append(button);
    if (taskCount) monthCompletions.push(completion);
  }

  const usedCells = firstDayOffset + daysInMonth;
  const trailingCells = (7 - (usedCells % 7)) % 7;
  for (let index = 0; index < trailingCells; index += 1) {
    const empty = document.createElement("span");
    empty.className = "calendar-empty";
    empty.setAttribute("aria-hidden", "true");
    scheduleCalendar.append(empty);
  }

  const monthTasks = monthCompletions.reduce((sum, day) => sum + day.total, 0);
  const monthProgress = monthTasks ? Math.round(monthCompletions.reduce((sum, day) => sum + day.completed, 0) / monthTasks * 100) : 0;
  const completedDays = monthCompletions.filter((day) => day.percent === 100).length;
  if (monthlyCompletion) monthlyCompletion.textContent = `${monthProgress}%`;
  document.querySelector(".calendar-progress-badge")?.toggleAttribute("hidden", !monthTasks);
  if (calendarSummary) {
    calendarSummary.textContent = monthCompletions.length
      ? `일정 있는 날 ${monthCompletions.length}일 · 완료한 날 ${completedDays}일`
      : "날짜마다 나의 이야기와 할 일을 적어보세요";
  }

  renderCalendarDayDetail(schedule, state, plan);
}

function renderCalendarDayDetail(schedule, state, plan) {
  if (!calendarDayDetail) return;
  const date = getDiaryDate();
  const focusedCheck = calendarDayDetail.dataset.date === date
    ? document.activeElement?.closest(".diary-task-list input[type=checkbox]")
    : null;
  const day = resolvePlanDayForDate(plan, state, date, schedule.length);
  const dayPlan = day ? schedule[day - 1] : null;
  const completion = getDiaryCompletion(dayPlan, state, date);
  const checked = state.checkedByDay[String(day)] || [];
  const isToday = date === getTodayKey();
  const tasks = diaryTasksForDate(state, date);
  const identity = getExecutionPlanIdentity(plan);
  const showPlanTools = Boolean(isToday && dayPlan && (dayPlan.tasks.length || plan.planSource !== "diary-manual"));
  document.querySelector("#diaryGoalSchedule").hidden = !plan.goal && !tasks.some((task) => task.goalIdentity);
  document.querySelector("#diaryScheduleGoalName").textContent = plan.goal || "";
  document.querySelector("#diaryAddGoalTask").hidden = !plan.goal || showPlanTools;
  const plannedRegion = document.querySelector("#view-today");
  plannedRegion.hidden = !showPlanTools;
  const focusedPlanKey = document.activeElement?.closest("#executionChecklist .task-row")?.dataset.taskKey;
  const restorePlanCheck = focusedPlanKey && document.activeElement.matches(".execution-check");
  if (showPlanTools) {
    renderChecklist(dayPlan, state, date);
    if (restorePlanCheck) executionChecklist.querySelector(`[data-task-key="${CSS.escape(focusedPlanKey)}"] .execution-check`)?.focus({ preventScroll: true });
  } else {
    executionChecklist.replaceChildren();
    delete executionChecklist.dataset.planDay;
  }
  renderFocusTask(dayPlan, state, date);
  const progress = document.querySelector("#diaryTaskProgress");
  progress.hidden = !completion.total;
  progress.max = completion.total || 1;
  progress.value = completion.completed;
  calendarDayDetail.dataset.date = date;
  document.querySelector("#diaryTaskDate").textContent = isToday ? "오늘 " : `${formatDayPageDate(date)} `;
  document.querySelector("#diaryDayHoliday").textContent = koreanHolidaysForYear(Number(date.slice(0, 4))).get(date) || "";
  calendarDayDetailMeta.textContent = completion.total
    ? `일정 ${completion.total}개 · ${completion.completed}개 완료`
    : "";
  if (tasks.some((task) => task.goalIdentity && task.goalIdentity !== identity)) {
    calendarDayDetailMeta.textContent += completion.total ? " · 이전 목표 제외" : "이전 목표의 기록";
  }
  document.querySelector("#diaryScheduleEmpty").hidden = tasks.some((task) => !task.goalIdentity);
  const taskForm = document.querySelector("#diaryTaskForm");
  const goalEdit = document.querySelector("#diaryGoalTaskEdit");
  for (const form of [taskForm, goalEdit]) {
    if (form.dataset.date !== date || form.dataset.scope !== diaryScope()
        || (form.dataset.editingId && !tasks.some((task) => task.id === form.dataset.editingId))) {
      form.reset();
      delete form.dataset.editingId;
      if (form === goalEdit) form.hidden = true;
      else form.querySelector("button[type=submit]").textContent = "추가";
      document.querySelector("#diaryTaskStatus").textContent = "";
    }
    form.dataset.date = date;
    form.dataset.scope = diaryScope();
  }
  calendarDayDetailList.replaceChildren();
  diaryGoalTaskList.replaceChildren();
  const datedTasks = showPlanTools ? [] : dayPlan?.tasks || [];
  datedTasks.forEach((task, index) => {
    const item = document.createElement("li");
    item.classList.toggle("is-complete", Boolean(checked[index]));
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = Boolean(checked[index]);
    check.dataset.diaryTask = String(index);
    check.dataset.taskKey = task._taskKey;
    const copy = document.createElement("span");
    const time = document.createElement("small");
    time.textContent = dayPlan.scheduleMode === "priority" ? `${index + 1}순위` : task.time || "시간 미정";
    appendRecordedFocus(time, state, focusRecordKey(date, getTaskKey(dayPlan.day, index, task), state.planIdentity));
    const text = document.createElement("strong");
    text.textContent = task.text;
    copy.append(time, text);
    label.append(check, copy);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "수정";
    edit.disabled = Boolean(checked[index]);
    edit.addEventListener("click", () => openTaskEditor(dayPlan.day, task._taskKey));
    item.append(label, edit);
    diaryGoalTaskList.append(item);
  });
  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.classList.toggle("is-complete", task.done);
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.dataset.diaryQuickTask = task.id;
    const copy = document.createElement("span");
    const time = document.createElement("small");
    time.textContent = [task.goalIdentity && task.goalIdentity !== identity ? "이전 목표" : "", task.time || "시간 자유"].filter(Boolean).join(" · ");
    appendRecordedFocus(time, state, "diary:" + date + ":" + task.id);
    const title = document.createElement("strong");
    title.textContent = task.text;
    copy.append(time, title);
    label.append(check, copy);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "삭제";
    remove.dataset.diaryRemoveTask = task.id;
    remove.setAttribute("aria-label", `${task.text} 삭제`);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "수정";
    edit.addEventListener("click", () => {
      const form = task.goalIdentity ? goalEdit : taskForm;
      form.dataset.editingId = task.id;
      form.hidden = false;
      form.elements.namedItem("text").value = task.text;
      form.elements.namedItem("time").value = task.time;
      form.querySelector("button[type=submit]").textContent = "수정 저장";
      form.elements.namedItem("text").focus();
    });
    item.append(label, edit, remove);
    (task.goalIdentity ? diaryGoalTaskList : calendarDayDetailList).append(item);
  });
  const replacement = [...calendarDayDetail.querySelectorAll(".diary-task-list input")].find((check) =>
    focusedCheck?.dataset.diaryQuickTask
      ? check.dataset.diaryQuickTask === focusedCheck.dataset.diaryQuickTask
      : focusedCheck?.dataset.taskKey && check.dataset.taskKey === focusedCheck.dataset.taskKey);
  replacement?.focus({ preventScroll: true });
}

function showGoalEditor(mode, value = "") {
  const form = document.querySelector("#diaryGoalForm");
  form.dataset.mode = mode;
  document.querySelector("#goalEditorCard").hidden = !mode;
  document.querySelector("#goalCancelButton").hidden = mode === "first";
  document.querySelector("#goalReplaceNote").hidden = mode !== "new";
  const editing = mode === "edit";
  document.querySelector("#diaryGoalTitle label").textContent = editing ? "목표 이름 수정" : "새 목표 설정";
  document.querySelector("#diaryGoalInput").value = value;
  renderGoalWeekAccess();
}

function renderGoalWeekAccess() {
  const form = document.getElementById("diaryGoalForm");
  if (!form) return;
  const editing = form.dataset.mode === "edit";
  const pro = Boolean(authUiState.user && pricingPolicy?.allowsProOnlyFeature(aiUsageState?.plan || authUiState.user.plan));
  const cost = aiCreditCost("revise_plan");
  const recommend = pro && cost > 0;
  const save = document.getElementById("goalSaveButton");
  save.dataset.recommend = String(recommend && !editing);
  save.textContent = editing ? "변경 저장" : recommend ? `목표 저장하고 추천받기 · ${cost}크레딧` : "목표 저장";
  document.getElementById("goalSaveOnly").hidden = editing || !recommend;
  const request = document.getElementById("goalWeekRequest");
  request.hidden = !recommend || !document.getElementById("goalWeekForm").hidden;
  request.disabled = Boolean(goalWeekRequestKey && goalWeekRequestKey === goalWeekKey(readExecutionPlan()));
  request.textContent = request.disabled ? "추천받는 중…" : `7일 일정 추천받기 · ${cost}크레딧`;
}

function goalWeekKey(plan) {
  return JSON.stringify([diaryScope(), getExecutionPlanIdentity(plan), plan.goal]);
}

function renderGoalWeekDraft(plan, draft) {
  const form = document.getElementById("goalWeekForm");
  const key = goalWeekKey(plan);
  if (form.dataset.owner !== key) document.getElementById("goalWeekStatus").textContent = "";
  form.dataset.owner = key;
  const visible = Boolean(draft?.id && draft.goal === plan.goal && Array.isArray(draft.rows) && draft.rows.length);
  form.hidden = !visible;
  const id = visible ? draft.id : "";
  if (form.dataset.draft !== id) {
    form.dataset.draft = id;
    const rows = document.getElementById("goalWeekRows");
    rows.replaceChildren();
    if (visible) {
      for (const task of draft.rows) {
        const row = document.getElementById("goalWeekRow").content.firstElementChild.cloneNode(true);
        row.dataset.id = task.id;
        for (const field of ["text", "date", "time"]) row.querySelector(`[name="${field}"]`).value = task[field];
        rows.append(row);
      }
    }
  }
  document.getElementById("goalWeekHint").textContent = visible
    ? "날짜·시간·할 일을 고치거나 빼고, 마음에 드는 일정을 목표에 추가하세요."
    : "Pro에서는 오늘부터 7일간 실천할 일정을 목표 한 줄로 추천받을 수 있어요.";
  renderGoalWeekAccess();
}

async function recommendGoalWeek() {
  const { plan, state } = getPlanBundle();
  const key = goalWeekKey(plan);
  if (!plan.goal || state.goalWeekDraft?.goal === plan.goal || goalWeekRequestKey === key) return;
  const current = () => key === goalWeekKey(readExecutionPlan());
  const status = document.getElementById("goalWeekStatus");
  goalWeekRequestKey = key;
  status.textContent = "올리가 목표에 맞는 7일 일정을 짜고 있어요…";
  status.focus();
  renderGoalWeekAccess();
  try {
    const revision = await requestAiPlanRevision({ mode: "goal_week", goal: plan.goal, scheduleStartDate: getTodayKey() }, "revise_plan", current);
    if (!current()) return;
    const rows = (revision.scheduleOccurrences || []).flatMap((day) =>
      (day.items || []).filter((item) => item.type === "ACTION" && item.title?.trim() && validLocalScheduleDateKey(day.date))
        .map((item) => ({ id: crypto.randomUUID(), text: item.title.trim().slice(0, 160), date: day.date, time: item.time || "" })));
    if (!rows.length) throw new Error("추천할 일정을 받지 못했어요. 다시 시도해 주세요.");
    const latest = getPlanBundle();
    if (latest.state.goalWeekDraft?.goal !== plan.goal) {
      latest.state.goalWeekDraft = { id: crypto.randomUUID(), goal: plan.goal, rows };
      savePlanBundleState(latest.state);
    }
    renderGoalWeekDraft(plan, latest.state.goalWeekDraft);
    status.textContent = "추천안이 준비됐어요. 마음에 맞게 수정해 보세요.";
  } catch (error) {
    if (current()) status.textContent = error.message || "일정 추천을 받지 못했어요. 다시 시도해 주세요.";
  } finally {
    if (goalWeekRequestKey === key) goalWeekRequestKey = "";
    renderGoalWeekAccess();
  }
}

function goalDraftRows() {
  return [...document.getElementById("goalWeekRows").children].map((row) => ({
    id: row.dataset.id,
    text: row.querySelector('[name="text"]').value.trim(),
    date: row.querySelector('[name="date"]').value,
    time: row.querySelector('[name="time"]').value,
  }));
}

function updateGoalWeekDraft(action) {
  const bundle = getPlanBundle();
  const form = document.getElementById("goalWeekForm");
  const draft = bundle.state.goalWeekDraft;
  const status = document.getElementById("goalWeekStatus");
  if (!draft || draft.id !== form.dataset.draft || form.dataset.owner !== goalWeekKey(bundle.plan)) {
    renderGoalWeekDraft(bundle.plan, draft);
    return;
  }
  const rows = goalDraftRows();
  let added = 0;
  if (action === "apply") {
    if (!rows.length || rows.some((row) => !row.text || !validLocalScheduleDateKey(row.date))) {
      status.textContent = "추가할 할 일과 날짜를 확인해 주세요.";
      return;
    }
    const goalIdentity = getExecutionPlanIdentity(bundle.plan);
    for (const { date, ...row } of rows) {
      const tasks = bundle.state.diaryTasksByDate[date] ||= [];
      const day = resolvePlanDayForDate(bundle.plan, bundle.state, date, bundle.schedule.length);
      const same = (task) => task.text === row.text && task.time === row.time;
      if (diaryTasksForDate(bundle.state, date).some((task) => task.id === row.id || (task.goalIdentity === goalIdentity && same(task)))
          || bundle.schedule[day - 1]?.tasks.some(same)) continue;
      tasks.push({ ...row, goalIdentity, done: false });
      added++;
    }
  }
  bundle.state.goalWeekDraft = action === "edit" && rows.length ? { ...draft, rows } : null;
  try { savePlanBundleState(bundle.state); }
  catch (error) { status.textContent = error.message || "추천안을 저장하지 못했어요."; return; }
  if (bundle.state.goalWeekDraft) return;
  renderExecutionPage(bundle);
  status.textContent = action === "apply"
    ? (added ? `목표 할 일 ${added}개를 다이어리에 추가했어요.` : "이미 같은 일정이 목표에 있어요.")
    : "추천안을 닫았어요.";
  status.focus({ preventScroll: true });
}

document.getElementById("goalWeekRequest")?.addEventListener("click", recommendGoalWeek);
document.getElementById("goalWeekForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  updateGoalWeekDraft("apply");
});
document.getElementById("goalWeekForm")?.addEventListener("change", () => updateGoalWeekDraft("edit"));
document.getElementById("goalWeekRows")?.addEventListener("click", (event) => {
  const row = event.target.closest("[data-omit]")?.closest(".goal-week-row");
  if (row) { row.remove(); updateGoalWeekDraft("edit"); }
});
document.getElementById("goalWeekDiscard")?.addEventListener("click", () => updateGoalWeekDraft("discard"));

function resetGoalTaskForm(date = getTodayKey()) {
  const form = document.getElementById("goalTaskForm");
  form.reset();
  delete form.dataset.editId;
  delete form.dataset.editDate;
  document.getElementById("goalTaskText").readOnly = false;
  document.getElementById("goalTaskTime").disabled = false;
  document.getElementById("goalTaskDate").value = date;
  document.getElementById("goalTaskEnd").min = date;
  document.getElementById("goalTaskEnd").setCustomValidity("");
  form.querySelector("button").textContent = "할 일 추가";
  document.getElementById("goalTaskPeriodCancel").hidden = true;
}

function renderGoalTasks(plan, state, schedule) {
  const identity = getExecutionPlanIdentity(plan);
  const form = document.querySelector("#goalTaskForm");
  document.querySelector("#openPlanReset").hidden = !(plan.goal || state.diaryGoal
    || state.goalTaskPeriods.length || Object.values(state.diaryTasksByDate).some((tasks) => tasks.length) || guestPlansForReset(diaryScope()).length);
  if (form.dataset.identity !== identity || form.dataset.scope !== diaryScope()) {
    goalTaskLimit = 14;
    resetGoalTaskForm();
    form.dataset.scope = diaryScope();
    form.dataset.identity = identity;
    document.querySelector("#goalTaskStatus").textContent = "";
    document.querySelector("#diaryGoalStatus").textContent = "";
    showGoalEditor(plan.goal ? "" : "first", state.diaryGoal);
  }
  renderGoalWeekDraft(plan, state.goalWeekDraft);
  const rows = [];
  const today = getTodayKey();
  for (const period of state.goalTaskPeriods) {
    if (period.goalIdentity !== identity) continue;
    const date = today < period.start ? period.start : today > period.end ? period.end : today;
    const task = goalTaskOnDate(period, date);
    rows.push({ ...(task || period), date, period, skipped: !task });
  }
  for (const [date, tasks] of Object.entries(state.diaryTasksByDate)) {
    for (const task of tasks) {
      if (task.goalIdentity !== identity) continue;
      rows.push({ ...task, date });
    }
  }
  const start = getLocalDateKey(getPlanStartDate(plan, state));
  for (const day of plan.goal ? schedule : []) {
    const date = shiftDateKey(start, day.day - 1);
    day.tasks.forEach((task, index) => rows.push({
      planTask: task._taskKey, day: day.day, text: task.text, time: task.time, date,
      done: Boolean(state.checkedByDay[day.day]?.[index]),
    }));
  }
  rows.sort((a, b) => {
    const pastA = a.date < today;
    const pastB = b.date < today;
    return Number(pastA) - Number(pastB) || (pastA ? -1 : 1) * a.date.localeCompare(b.date)
      || (a.time || "").localeCompare(b.time || "");
  });
  const items = document.createDocumentFragment();
  const manualItems = document.createDocumentFragment();
  rows.forEach((task, index) => {
    if (index >= goalTaskLimit && task.planTask) return;
    const row = document.createElement("li");
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.disabled = Boolean(task.skipped);
    if (task.planTask) {
      check.dataset.goalPlanTask = task.planTask;
      check.dataset.day = String(task.day);
    } else check.dataset.goalTask = task.id;
    check.dataset.date = task.date;
    const copy = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = task.text;
    const when = document.createElement("small");
    if (task.period) {
      const dayLabel = task.skipped ? "이날 제외" : task.date === today ? "오늘" : task.date === task.period.start ? "첫날" : "마지막 날";
      when.textContent = [`${task.period.start} ~ ${task.period.end} 매일`, dayLabel, task.time].filter(Boolean).join(" · ");
    } else when.textContent = [task.date, task.time].filter(Boolean).join(" · ");
    copy.append(title, when);
    label.append(check, copy);
    row.append(label);
    if (!task.planTask) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "goal-period-edit";
      edit.dataset.periodTask = task.id;
      edit.dataset.taskDate = task.date;
      edit.textContent = task.period ? "기간 변경" : "기간 설정";
      edit.setAttribute("aria-label", task.text + " " + edit.textContent);
      row.append(edit);
    }
    if (!task.planTask) manualItems.append(row.cloneNode(true));
    if (index < goalTaskLimit) items.append(row);
  });
  document.querySelector("#goalMoreTasks").hidden = rows.length <= goalTaskLimit;
  document.querySelector("#plannedGoalTaskList").replaceChildren(manualItems);
  document.querySelector("#goalTaskList").replaceChildren(items);
}

document.getElementById("goalMoreTasks")?.addEventListener("click", () => {
  goalTaskLimit += 28;
  const { plan, state, schedule } = getPlanBundle();
  renderGoalTasks(plan, state, schedule);
});
document.getElementById("view-plan")?.addEventListener("click", (event) => {
  const edit = event.target.closest("[data-period-task]");
  if (!edit) return;
  const { state, plan } = getPlanBundle();
  const id = edit.dataset.periodTask;
  const date = edit.dataset.taskDate;
  const period = state.goalTaskPeriods.find((item) => item.id === id);
  const task = period || state.diaryTasksByDate[date]?.find((item) => item.id === id);
  if (!task || task.goalIdentity !== getExecutionPlanIdentity(plan)) return;
  openPlanHomePage("goal");
  resetGoalTaskForm(period?.start || date);
  const form = document.getElementById("goalTaskForm");
  form.dataset.editId = id;
  form.dataset.editDate = date;
  document.getElementById("goalTaskText").value = task.text;
  document.getElementById("goalTaskText").readOnly = true;
  document.getElementById("goalTaskTime").value = task.time;
  document.getElementById("goalTaskTime").disabled = true;
  document.getElementById("goalTaskEnd").value = period?.end || "";
  form.querySelector("button").textContent = "기간 저장";
  document.getElementById("goalTaskPeriodCancel").hidden = false;
  document.getElementById("goalTaskStatus").textContent = "";
  document.getElementById("goalTaskEnd").focus();
});
document.getElementById("goalTaskPeriodCancel")?.addEventListener("click", () => {
  resetGoalTaskForm();
  document.getElementById("goalTaskStatus").textContent = "";
  document.getElementById("goalTaskText").focus();
});
document.getElementById("goalTaskForm")?.addEventListener("input", () => {
  const end = document.getElementById("goalTaskEnd");
  end.min = document.getElementById("goalTaskDate").value;
  end.setCustomValidity(end.value && end.value < end.min ? "종료일은 시작일과 같거나 뒤여야 해요." : "");
});

function renderPlanOverview(plan, schedule, state) {
  renderGoalTasks(plan, state, schedule);
  const weekStart = Math.max(0, Number(state.selectedDay || 1) - 1);
  const week = schedule.slice(weekStart, weekStart + 7);
  const activeDays = week.filter((dayPlan) => dayPlan.tasks.length > 0).length;
  const taskCount = week.reduce((sum, dayPlan) => sum + dayPlan.tasks.length, 0);
  if (planOverviewGoal) planOverviewGoal.textContent = plan.goal || "나의 목표";
  const planHeadGoal = document.querySelector("#planHeadGoal");
  if (planHeadGoal) planHeadGoal.textContent = plan.goal || "진행 중인 계획을 한눈에 봐요.";
  if (planOverviewStatus) {
    planOverviewStatus.textContent = state.pendingPlanText ? "변경안 확인 필요" : state.status === "적용 완료" ? "최신 계획" : "진행 중";
    planOverviewStatus.classList.toggle("has-pending", Boolean(state.pendingPlanText));
  }
  if (planOverviewPeriod) planOverviewPeriod.textContent = `${schedule.length}일`;
  if (planOverviewWeek) planOverviewWeek.textContent = `${activeDays}일 · ${taskCount}개`;
  if (planOverviewRhythm) planOverviewRhythm.textContent = plan.routineTime ? `${plan.routineTime} 중심` : "유연하게";
  if (planCriteriaMaterial) {
    planCriteriaMaterial.textContent = plan.material?.hasMaterial
      ? `${plan.material.name || "자료"} · ${plan.material.targetRange || "범위 확인"}`
      : "정해진 자료 없음";
  }
  if (planCriteriaAvailability) {
    const days = Array.isArray(plan.availability?.availableDays) ? plan.availability.availableDays : [];
    planCriteriaAvailability.textContent = `${days.join("·") || "요일 유연"} · 회당 ${Number(plan.availability?.sessionMinutes) || 25}분`;
  }
  if (planCriteriaIntensity) planCriteriaIntensity.textContent = plan.availability?.intensity || "균형 있게";
  renderPlanScheduleList(schedule, plan, state);
}

function renderPlanScheduleList(schedule, plan, state) {
  if (!planScheduleList) return;
  const startIndex = activePlanRange === "week" ? Math.max(0, Number(state.selectedDay || 1) - 1) : 0;
  const visible = activePlanRange === "week" ? schedule.slice(startIndex, startIndex + 7) : schedule;
  const planStart = getPlanStartDate(plan, state);
  planScheduleList.replaceChildren();
  for (let offset = 0; offset < visible.length; offset += 7) {
    const group = document.createElement("details");
    const summary = document.createElement("summary");
    const list = document.createElement("div");
    const days = visible.slice(offset, offset + 7);
    group.open = activePlanRange === "week" || offset === 0;
    summary.textContent = activePlanRange === "week" ? "선택한 주 일정" : `${Math.floor(offset / 7) + 1}주차`;
    list.className = "plan-schedule-week";
    days.forEach((dayPlan) => {
      const date = new Date(planStart.getFullYear(), planStart.getMonth(), planStart.getDate() + dayPlan.day - 1);
      const dayBlock = document.createElement("section");
      const heading = document.createElement("h3");
      heading.textContent = `${date.toLocaleDateString("ko-KR", { month: "numeric", day: "numeric", weekday: "short" })} · ${dayPlan.tasks.length ? `${dayPlan.tasks.length}개` : "휴식"}`;
      dayBlock.append(heading);
      dayPlan.tasks.forEach((task) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.editTask = task._taskKey;
        button.dataset.editDay = String(dayPlan.day);
        if (task.scheduledAt) button.dataset.scheduledAt = task.scheduledAt;
        button.innerHTML = `<span><strong>${escapeAccountText(task.text)}</strong><small>${escapeAccountText(task.time || "시간 미정")} · ${getSuggestedFocusMinutes(task)}분</small></span><b aria-hidden="true">수정</b>`;
        dayBlock.append(button);
      });
      list.append(dayBlock);
    });
    group.append(summary, list);
    planScheduleList.append(group);
  }
}

function renderWeeklyPlan(schedule, plan, state) {
  if (!weeklyPlanList) return;
  const startIndex = Math.max(0, Number(state?.selectedDay || 1) - 1);
  const upcomingWindow = schedule.slice(startIndex, startIndex + 10);
  const picks = upcomingWindow.filter((dayPlan) => dayPlan.tasks.length > 0).slice(0, 3);
  const planStartDate = getPlanStartDate(plan, state);
  const weekdayFormatter = new Intl.DateTimeFormat("ko-KR", { weekday: "short" });

  weeklyPlanList.innerHTML = "";
  if (!picks.length) {
    const rest = document.createElement("li");
    rest.innerHTML = "<span>쉼</span><strong>다가오는 일정이 없어요</strong><p>계획된 휴식도 목표를 이어가는 과정이에요.</p>";
    weeklyPlanList.append(rest);
    return;
  }

  picks.forEach((dayPlan) => {
    const item = document.createElement("li");
    const day = document.createElement("span");
    const title = document.createElement("strong");
    const detail = document.createElement("p");
    const firstTask = dayPlan.tasks[0];
    const date = new Date(planStartDate.getFullYear(), planStartDate.getMonth(), planStartDate.getDate() + dayPlan.day - 1);
    const timing = dayPlan.scheduleMode === "priority" ? "1순위" : firstTask.time || "시간 미정";
    const extraCount = Math.max(0, dayPlan.tasks.length - 1);

    day.textContent = weekdayFormatter.format(date).replace("요일", "");
    title.textContent = firstTask.text;
    detail.textContent = `${timing} · 예상 ${getSuggestedFocusMinutes(firstTask)}분${extraCount ? ` · 외 ${extraCount}개` : ""}`;
    item.append(day, title, detail);
    weeklyPlanList.append(item);
  });
}

const journeyStops = [
  { title: "작은 방", shortTitle: "방", threshold: 0, icon: "⌂", theme: "room", story: "첫 마음을 심고, 아주 작은 시작을 준비하는 포근한 공간이에요." },
  { title: "집 앞 산책길", shortTitle: "산책길", threshold: 25, icon: "✿", theme: "path", story: "반복이 발걸음이 되어 올리와 천천히 밖으로 나왔어요." },
  { title: "작은 숲", shortTitle: "숲", threshold: 50, icon: "♧", theme: "forest", story: "절반을 지나며 루틴이 나무처럼 단단하게 자라고 있어요." },
  { title: "별빛 언덕", shortTitle: "별빛 언덕", threshold: 75, icon: "✦", theme: "hill", story: "쌓아 온 시간을 내려다보며 마지막 걸음을 준비하는 곳이에요." },
  { title: "올리의 별꽃 정원", shortTitle: "별꽃 정원", threshold: 100, icon: "❀", theme: "garden", story: "올리와 함께 쌓은 작은 성공이 별꽃처럼 피어나 오래 기억되는 둘만의 정원이에요." },
];

function getCompanionStage(progress) {
  return journeyStops.reduce((current, stop) => progress >= stop.threshold ? stop : current);
}

function getCompanionCopy(day, journey, tired) {
  const { memory, total, completed, goalTotal, goalCompleted, seconds } = day;
  const next = day.items.find((task) => !task.done);
  const focus = seconds >= 60 ? `${Math.floor(seconds / 60)}분 집중` : seconds ? `${seconds}초 집중` : "";
  const activity = [
    goalTotal && `목표 ${goalCompleted}/${goalTotal}`,
    total > goalTotal && `개인 일정 ${completed - goalCompleted}/${total - goalTotal}`,
    focus, memory && "일기 기록함",
  ].filter(Boolean).join(" · ");
  const complete = total > 0 && completed === total;
  let line = memory ? "오늘 이야기를 한 장 남겼네요." : "오늘은 어떤 하루를 보내고 있어요?";
  let message = memory ? "기억해 두고 싶은 순간이 있었나요?" : "다이어리에 오늘의 기분을 한 줄 남겨 볼까요?";
  if (complete) {
    line = `오늘 할 일 ${total}개를 모두 해냈어요!`;
    message = goalTotal && journey.streak > 1 ? `목표 할 일을 ${journey.streak}번 연속으로 모두 해냈어요.`
      : memory ? "일기까지 남겼네요. 오늘 가장 뿌듯했던 순간은 언제였어요?" : "오늘 해낸 일 중 하나를 일기에도 남겨 볼까요?";
  } else if (next) {
    const name = next.text.length > 32 ? next.text.slice(0, 31) + "…" : next.text;
    line = completed ? `오늘 ${total}개 중 ${completed}개를 해냈어요.` : `오늘 할 일은 ${total}개예요.`;
    message = `${next.kind === "goal" ? "다음 목표 할 일" : "다음 개인 일정"} · ${next.time ? next.time + " " : ""}${name}`;
  }
  if (tired) message = "오늘 좀 힘들었군요. 지금은 쉬어 가도 괜찮아요.";
  return { line, message, activity, mood: tired ? "위로" : complete ? "뿌듯함" : total ? "응원" : "평온" };
}

function renderJourneyMap({ percent: overallProgress, total, completed }, goal) {
  if (!journeyMap) return;
  const stops = journeyStops;
  const currentIndex = stops.indexOf(getCompanionStage(overallProgress));
  const currentStop = stops[currentIndex];
  const nextStop = stops[currentIndex + 1];
  const segmentStart = currentStop.threshold;
  const segmentEnd = nextStop?.threshold ?? 100;
  const exactProgress = total ? 100 * completed / total : 0;
  const segmentProgress = nextStop ? (exactProgress - segmentStart) / (segmentEnd - segmentStart) * 100 : 100;

  journeyMap.innerHTML = "";
  stops.forEach((stop, index) => {
    const item = document.createElement("article");
    item.className = `journey-stop journey-${stop.theme}`;
    item.classList.toggle("done", overallProgress >= stop.threshold);
    item.classList.toggle("current", index === currentIndex);
    item.classList.toggle("locked", overallProgress < stop.threshold);
    if (index === currentIndex) item.style.setProperty("--ollie-position", `${8 + segmentProgress * 0.58}%`);
    if (index === currentIndex) item.setAttribute("aria-current", "step");
    item.setAttribute("aria-label", `${stop.title}, ${index === currentIndex ? "현재 장소" : overallProgress >= stop.threshold ? "지나온 장소" : `${stop.threshold}%에 열림`}`);
    item.innerHTML = `
      <div class="journey-scene" aria-hidden="true">
        <span class="scene-sun"></span>
        <span class="scene-cloud scene-cloud-one"></span>
        <span class="scene-cloud scene-cloud-two"></span>
        <span class="scene-landmark">${stop.icon}</span>
        <span class="scene-ground"></span>
        ${index === currentIndex ? '<span class="journey-ollie"><img src="assets/ollie-celebrate.webp" alt=""><b>여기!</b></span>' : ""}
      </div>
      <div class="journey-stop-copy">
        <small>STEP ${index + 1}</small>
        <strong>${stop.shortTitle}</strong>
        <em>${stop.threshold === 0 ? "출발" : `${stop.threshold}%`}</em>
      </div>`;
    journeyMap.append(item);
  });

  revealCurrentStop();

  if (journeyBadge) journeyBadge.textContent = total ? overallProgress + "%" : "출발";
  if (journeyPlaceSummary) journeyPlaceSummary.textContent = currentStop.title;
  if (journeyNextSummary) journeyNextSummary.textContent = total
    ? `${goal} · 목표 할 일 ${completed}/${total}개 완료`
    : goal ? "이 목표에 할 일을 추가하면 여정이 시작돼요." : "첫 목표와 할 일을 정하면 여정이 시작돼요.";
  if (journeyPlaceTitle) journeyPlaceTitle.textContent = currentStop.title;
  if (journeyPlaceStory) journeyPlaceStory.textContent = currentStop.story;
  const goalLink = document.querySelector("#journeyGoalLink");
  if (goalLink) goalLink.textContent = total ? "목표 할 일 보기" : goal ? "목표 할 일 추가하기" : "첫 목표 정하기";
  const pricingLink = document.querySelector("#journeyMapCard .journey-pro-link");
  if (pricingLink) pricingLink.hidden = (aiUsageState?.plan || authUiState.user?.plan) === "pro";
  const label = document.querySelector("#journeyNextLabel");
  if (label) label.textContent = nextStop ? `다음 장소 · ${nextStop.threshold}%` : "목표 달성";
  if (journeyNextText) journeyNextText.textContent = !nextStop ? "별꽃 정원에 도착했어요!"
    : total ? `${nextStop.shortTitle}까지 ${Math.ceil(total * nextStop.threshold / 100) - completed}개 남았어요`
    : "첫 목적지는 산책길이에요";
  if (journeyNextBar) {
    journeyNextBar.style.width = overallProgress + "%";
    journeyNextBar.parentElement.setAttribute("aria-valuenow", String(overallProgress));
  }
}

function revealCurrentStop() {
  const current = journeyMap?.querySelector(".current");
  if (!current || !journeyMap.clientWidth) return;
  journeyMap.scrollLeft = Math.max(0, current.offsetLeft - (journeyMap.clientWidth - current.offsetWidth) / 2);
}

document.querySelector("#matePanel")?.addEventListener("toggle", revealCurrentStop);

const memoryMoodMeta = {
  none: { label: "감정 미입력", icon: "📝", echo: "기분도 남기고 싶다면 하나 골라보세요." },
  happy: { label: "기쁨", icon: "😊", echo: "웃음이 머문 하루였네요. 그 순간을 아래에 남겨볼까요?" },
  excited: { label: "설렘", icon: "🌸", echo: "두근거림이 있던 하루군요. 무엇이 마음을 설레게 했나요?" },
  proud: { label: "뿌듯함", icon: "✨", echo: "스스로 해낸 마음이에요. 오래 기억할 가치가 있어요." },
  grateful: { label: "고마움", icon: "🍀", echo: "고마운 마음이 든 순간, 누구 덕분이었는지 남겨두면 더 오래 남아요." },
  calm: { label: "평온함", icon: "🌿", echo: "잔잔한 하루도 소중한 기록이 돼요." },
  tired: { label: "지침", icon: "🌙", echo: "애쓴 만큼 지친 거예요. 오늘은 짧게 적어도 충분해요." },
  regret: { label: "아쉬움", icon: "🍂", echo: "아쉬움이 남는 하루였군요. 내일 다시 이어가면 돼요." },
  heavy: { label: "답답함", icon: "☁️", echo: "답답한 마음은 글로 풀어내면 조금 가벼워져요." },
  anxious: { label: "불안함", icon: "🌫️", echo: "불안했던 마음, 걱정을 한 줄로 적어보면 조금 또렷해져요." },
  sad: { label: "슬픔", icon: "🌧️", echo: "슬펐던 마음도 올리가 함께 기억할게요. 천천히 적어보세요." },
  light: { label: "가벼움", icon: "😊", echo: "가벼운 마음으로 보낸 하루네요." },
  steady: { label: "보통", icon: "🌿", echo: "잔잔한 하루도 소중한 기록이 돼요." },
  custom: { label: "나만의 마음", icon: "✏️", echo: "직접 적은 마음이 가장 정확해요. 올리가 그대로 기억할게요." },
};

const lowEnergyMoods = new Set(["tired", "heavy", "anxious", "sad"]);

function isLowMemoryMood(mood) {
  return lowEnergyMoods.has(normalizeMemoryMood(mood));
}

function normalizeMemoryMood(mood) {
  return { light: "happy", steady: "calm" }[mood] || mood || "calm";
}

function updateMemoryMoodEcho(mood, customText) {
  if (!memoryMoodEcho) return;
  if (customText) {
    memoryMoodEcho.textContent = `「${customText}」 — 그 마음 그대로 올리가 소중히 기억할게요.`;
    return;
  }
  const meta = memoryMoodMeta[normalizeMemoryMood(mood)] || memoryMoodMeta.calm;
  memoryMoodEcho.textContent = meta.echo;
}

function getObjectParticle(word) {
  const code = String(word || "").charCodeAt(String(word || "").length - 1);
  if (code < 0xac00 || code > 0xd7a3) return "을";
  return (code - 0xac00) % 28 ? "을" : "를";
}

function getMemoryMoodDisplay(memory) {
  if (memory.mood === "custom" && memory.customMood) return { label: memory.customMood, icon: "✏️" };
  return memoryMoodMeta[memory.mood] || memoryMoodMeta.steady;
}

function applyMoodSelectionToForm(memory) {
  const isCustom = memory?.mood === "custom" && memory?.customMood;
  const selectedMood = isCustom ? "" : normalizeMemoryMood(memory?.mood || "none");
  memoryMoodButtons.forEach((button) => {
    const selected = button.dataset.memoryMood === selectedMood;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  });
  if (memoryCustomMood) memoryCustomMood.value = isCustom ? memory.customMood : "";
  updateMemoryMoodEcho(selectedMood, isCustom ? memory.customMood : "");
}

const memoryObstacleMeta = {
  none: "특별한 방해 없음",
  time: "시간 부족",
  energy: "에너지 부족",
  difficulty: "과제가 너무 큼",
  focus: "집중이 흐트러짐",
};

function getLatestCompanionDialogue(todayKey = getTodayKey()) {
  const events = readCompanionEvents();
  return [...events]
    .reverse()
    .find((event) => event.type === "companion_dialogue" && (event.dayKey || String(event.createdAt || "").slice(0, 10)) === todayKey);
}

function buildMemorySuggestion({ mood, obstacle, completion, nextStep }) {
  if (nextStep) return `내일 첫 행동을 "${nextStep}"로 시작하도록 계획에 반영해줘.`;
  if (obstacle === "time") return "내일 계획은 가능한 시간을 먼저 정하고, 핵심 행동 한 가지만 그 시간에 배치해줘.";
  if (mood === "anxious") return "내일 첫 행동은 시작 시간을 정확히 정하고, 시작 전에 준비할 것 한 가지만 적어 걱정을 줄여줘.";
  if (obstacle === "energy" || isLowMemoryMood(mood)) return "내일 첫 행동은 5분짜리 최소 성공 기준으로 줄이고, 나머지는 선택 행동으로 바꿔줘.";
  if (obstacle === "difficulty") return "내일 과제는 지금 크기의 절반 이하로 나누고, 완료 기준을 한 문장으로 선명하게 적어줘.";
  if (obstacle === "focus") return "내일 계획은 한 번에 한 과제만 보이게 하고, 시작 알림과 10분 타이머를 연결해줘.";
  if (completion >= 80) return "오늘 잘 된 시간과 실행 크기를 내일도 유지하고, 난이도는 올리지 말아줘.";
  return "내일은 오늘보다 더 작은 첫 행동 하나만 먼저 보이도록 계획을 조정해줘.";
}

function formatMemoryDate(value) {
  const date = new Date(value || Date.now());
  return date.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
}

// ===== 하루 페이지 · 회고 뷰 (스펙 2장 다이어리 통합 · 7장 4항 부분 삭제) =====

/* 보고 있는 날짜. 빈 값이면 "오늘"이라는 뜻이다 — 오늘을 날짜 문자열로 굳혀 두면
   자정을 넘긴 탭이 어제에 머문다. */
let dayPageKey = "";
let dayPageChatOpen = false;
/* 되돌릴 수 없는 삭제라 확인 단계를 거친다. 어느 날짜에 대해 물었는지까지 기억해야
   날짜를 넘긴 뒤 남아 있던 "네, 지울게요"가 엉뚱한 날을 지우지 않는다. */
let dayPageEraseArmed = "";
// renderMemoryCards가 넘겨주는 오늘의 완료율. 날짜만 넘길 때 전체 렌더를 다시 돌리지 않으려고 둔다.
let dayPageCompletion = null;

function getDayPageKey() {
  return dayPageKey || getTodayKey();
}

function memoryDateKey(memory) {
  return String(memory?.diaryDate || memory?.id || "").slice(0, 10);
}

/* 기록이 있는 날들. 넘겨보기의 경계이자 "가장 가까운 기록"의 후보다. 경계를 두지 않으면
   유저가 아무것도 없는 과거로 끝없이 넘어가게 된다. */
function collectDayPageKeys() {
  const keys = new Set(diaryPhotoDates);
  for (const memory of getExecutionState().dailyMemories || []) {
    const key = memoryDateKey(memory);
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) keys.add(key);
  }
  for (const [key, turns] of Object.entries(readChatLog().days)) {
    if (Array.isArray(turns) && turns.length) keys.add(key);
  }
  return [...keys].sort();
}

// 오름차순으로 훑으므로 거리가 같으면 지난 날이 이긴다 — 회고는 대개 뒤로 넘긴다.
function findNearestDayPageKey(dateKey, keys) {
  let nearest = "";
  let best = Infinity;
  for (const key of keys) {
    const distance = Math.abs(daysBetweenDateKeys(key, dateKey));
    if (distance < best) {
      best = distance;
      nearest = key;
    }
  }
  return nearest;
}

function formatDayPageDate(dateKey) {
  // 보관 상한이 90일이라 연도까지 쓸 일이 거의 없다. 기록 목록(formatMemoryDate)과 같은 모양으로 맞춘다.
  return chatDateFromKey(dateKey).toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
}

function describeDayPageOffset(dateKey, todayKey = getTodayKey()) {
  const offset = daysBetweenDateKeys(dateKey, todayKey);
  if (offset <= 0) return "오늘";
  if (offset === 1) return "어제";
  if (offset === 2) return "그저께";
  return `${offset}일 전`;
}

/* 보관 상한에 걸려 사라질 기록을 미리 알린다. 보고 있는 날이 만료 대상이면 그 날 이야기를,
   아니면 가장 먼저 사라질 날을 알린다. 턴 상한은 날짜와 무관하므로 마지막에 본다. */
function buildDayPageRetentionNotice(dateKey, todayKey = getTodayKey()) {
  const status = readChatRetentionStatus(readChatLog(), todayKey);
  const describeWhen = (remainingDays) => (remainingDays <= 0 ? "곧" : `${remainingDays}일 뒤`);

  const viewing = status.expiring.find((day) => day.key === dateKey);
  if (viewing) {
    return {
      text: `이 날의 대화 ${viewing.turns}마디는 ${describeWhen(viewing.remainingDays)} 보관 기간(${CHAT_LOG_MAX_DAYS}일)이 끝나 사라져요.`,
      jumpKey: "",
      bookMonthKey: dateKey,
    };
  }
  const [soonest] = status.expiring;
  if (soonest) {
    return {
      text: `${formatDayPageDate(soonest.key)}의 대화가 ${describeWhen(soonest.remainingDays)} 보관 기간(${CHAT_LOG_MAX_DAYS}일)이 끝나 사라져요.`,
      jumpKey: soonest.key,
      bookMonthKey: soonest.key,
    };
  }
  if (status.nearTurnCap) {
    return {
      text: `올리와 나눈 대화가 ${status.totalTurns}마디예요. ${CHAT_LOG_MAX_TURNS}마디를 넘으면 오래된 날의 대화부터 정리돼요.`,
      jumpKey: status.oldestKey,
      bookMonthKey: status.oldestKey,
    };
  }
  return null;
}

function renderDayPageRetention(notice) {
  if (!dayPageRetention) return;
  dayPageRetention.replaceChildren();
  dayPageRetention.hidden = !notice;
  if (!notice) return;
  const text = document.createElement("span");
  // 사라진다는 말만 남기면 유저가 할 수 있는 일이 없다. 간직하는 길을 바로 옆에 둔다.
  text.textContent = `${notice.text} 대화를 보관하려면 원본을 내보내세요. 다이어리 북은 자동 저장되지 않아요.`;
  dayPageRetention.append(text);

  /* 만료가 걸린 그 달을 그대로 책 만들기로 넘긴다(스펙 4장 만료 흐름). 어느 날이 문제인지
     아는 화면이 어느 달을 만들지도 정해 주는 것이 유저가 덜 헤매는 길이다. */
  const bookMonth = diaryBookMonthOf(notice.bookMonthKey || notice.jumpKey || "");
  if (bookMonth) {
    const book = document.createElement("button");
    book.type = "button";
    book.dataset.dayPageBook = bookMonth;
    book.textContent = "한 권으로 만들기";
    dayPageRetention.append(book);
  }
  if (notice.jumpKey) {
    const jump = document.createElement("button");
    jump.type = "button";
    jump.className = "is-quiet";
    jump.dataset.dayPageJump = notice.jumpKey;
    jump.textContent = "그 날 보기";
    dayPageRetention.append(jump);
  }
}

function createDayPageStat(label, value) {
  const cell = document.createElement("div");
  const caption = document.createElement("small");
  caption.textContent = label;
  const text = document.createElement("strong");
  text.textContent = value;
  cell.append(caption, text);
  return cell;
}

function describeDayPageCompletion({ memory, dateKey, todayKey }) {
  if (memory && dateKey === todayKey && dayPageCompletion?.total) return `${dayPageCompletion.percent}% 완료`;
  if (memory) return `${Number(memory.completion || 0)}% 완료`;
  // 오늘은 아직 저장 전이어도 지금 진행률을 보여 준다 — 하루 페이지는 오늘도 하루다.
  if (dateKey === todayKey && dayPageCompletion) return `${dayPageCompletion.percent}% 완료 · 저장 전`;
  return "기록 없음";
}

/* 대화는 접어 둔다. 하루 페이지의 주인공은 그날의 마음과 한 줄이고, 대화는 펼쳐서 보는
   부록이다. 펼침 상태는 같은 날짜를 다시 그릴 때만 유지한다. */
function createDayPageChat(turns) {
  if (!turns.length) {
    const none = document.createElement("p");
    none.className = "day-page-chat-none";
    none.textContent = "이 날은 올리와 이야기하지 않았어요.";
    return none;
  }
  const details = document.createElement("details");
  details.className = "day-page-chat";
  details.open = dayPageChatOpen;
  const summary = document.createElement("summary");
  const label = document.createElement("span");
  label.textContent = `올리와의 대화 ${turns.length}마디`;
  const hint = document.createElement("b");
  hint.textContent = details.open ? "접기" : "펼쳐보기";
  summary.append(label, hint);
  details.addEventListener("toggle", () => {
    dayPageChatOpen = details.open;
    hint.textContent = details.open ? "접기" : "펼쳐보기";
  });
  const thread = document.createElement("div");
  thread.className = "day-page-chat-thread";
  for (const turn of turns) thread.append(createChatTurnNode(turn));
  details.append(summary, thread);
  return details;
}

function createDayPageEntry({ dateKey, memory, turns, todayKey }) {
  const entry = document.createElement("div");
  entry.className = "day-page-entry";
  entry.dataset.dayPageDate = dateKey;
  decorateDiary(entry, memory, dateKey);

  const mood = memory ? getMemoryMoodDisplay(memory) : null;
  const stats = document.createElement("div");
  stats.className = "day-page-stats";
  stats.append(
    createDayPageStat("그날의 마음", mood ? `${mood.icon} ${mood.label}` : "감정 기록 없음"),
    createDayPageStat("실행", describeDayPageCompletion({ memory, dateKey, todayKey })),
  );
  entry.append(stats);

  if (memory?.title && memory.title !== "오늘의 한 장") {
    const title = document.createElement("h3");
    title.className = "day-page-entry-title";
    title.textContent = memory.title;
    entry.append(title);
  }

  const note = String(memory?.note || "").trim();
  const ink = window.DiaryInk?.preview(memory?.ink);
  const stickers = normalizeDiaryLayout(memory).filter((piece) => piece.sticker);
  const hasPostcardWriting = stickers.some((piece) => piece.caption || piece.ink);
  const noteBlock = document.createElement("div");
  noteBlock.className = note || ink || hasPostcardWriting ? "day-page-note" : "day-page-note is-empty";
  // 다이어리를 아예 쓰지 않은 날에는 "한 줄 기록" 딱지를 붙이지 않는다 — 없는 것에 이름표를 달면 빈 칸처럼 읽힌다.
  if (memory) {
    const noteLabel = document.createElement("small");
    noteLabel.textContent = ink ? (note ? "글과 손글씨" : "손글씨") : (!note && hasPostcardWriting ? "엽서에 남긴 글" : "한 줄 기록");
    noteBlock.append(noteLabel);
  }
  if (note || (!ink && !hasPostcardWriting)) {
    const noteText = document.createElement("p");
    noteText.textContent = note
      || (memory ? "이 날은 마음만 남겼어요." : "이 날은 다이어리를 쓰지 않았어요. 올리와 나눈 이야기만 남아 있어요.");
    noteBlock.append(noteText);
  }
  if (ink) noteBlock.append(ink);
  if (stickers.length) {
    const strip = document.createElement("div");
    strip.className = "day-page-stickers";
    strip.append(...stickers.map((piece) => createDiarySticker(piece.sticker, piece)));
    noteBlock.append(strip);
  }
  if (diaryPhotoDates.has(dateKey)) {
    const photos = document.createElement("button");
    photos.type = "button";
    photos.className = "day-page-photo-link";
    photos.textContent = "이날의 사진 보기";
    photos.addEventListener("click", () => {
      document.querySelector("#tab-memory")?.click();
      selectDiaryDate(dateKey);
      showDiaryPage("day");
      openDiaryPhotos();
    });
    entry.append(photos);
  }
  entry.append(noteBlock, createDayPageChat(turns));
  return entry;
}

/* 빈 상태가 이 화면의 절반이다 — 기록이 쌓일수록 가치가 커지는 화면이라, 아무것도 없는
   날과 아직 아무것도 없는 유저는 서로 다른 말을 들어야 한다. */
function createDayPageEmptyState({ dateKey, keys, todayKey }) {
  const empty = document.createElement("div");
  empty.className = "day-page-empty";
  empty.dataset.dayPageDate = dateKey;
  const image = document.createElement("img");
  image.alt = "";
  image.loading = "lazy";
  const title = document.createElement("strong");
  const text = document.createElement("p");
  const actions = document.createElement("div");
  actions.className = "day-page-empty-actions";

  if (!keys.length) {
    empty.classList.add("is-first");
    image.src = "assets/ollie-action.webp";
    title.textContent = "아직 펼칠 페이지가 없어요";
    text.textContent = "오늘의 마음 하나만 남겨도 여기에 첫 페이지가 생겨요. 기록이 쌓이면 지난 날을 넘겨보며 그때의 나를 다시 만날 수 있어요.";
    const compose = document.createElement("button");
    compose.type = "button";
    compose.dataset.dayPageCompose = "true";
    compose.textContent = "오늘의 한 장 남기기";
    const talk = document.createElement("button");
    talk.type = "button";
    talk.className = "is-quiet";
    talk.dataset.dayPageTalk = "true";
    talk.dataset.chatEntry = "talk";
    talk.textContent = "올리와 이야기하기";
    actions.append(compose, talk);
  } else if (dateKey === todayKey) {
    image.src = "assets/ollie-action.webp";
    title.textContent = "오늘 페이지는 아직 비어 있어요";
    text.textContent = "지금 마음 한 줄만 남겨도 오늘의 페이지가 채워져요.";
    const compose = document.createElement("button");
    compose.type = "button";
    compose.dataset.dayPageCompose = "true";
    compose.textContent = "오늘의 한 장 남기기";
    actions.append(compose);
  } else {
    image.src = "assets/ollie-comfort.webp";
    title.textContent = "이 날은 조용히 지나갔어요";
    text.textContent = "기록이 없는 날도 하루의 일부예요. 비어 있는 날을 굳이 채우지 않아도 괜찮아요.";
  }

  const nearest = keys.length ? findNearestDayPageKey(dateKey, keys) : "";
  if (nearest && nearest !== dateKey) {
    const jump = document.createElement("button");
    jump.type = "button";
    jump.className = "is-quiet";
    jump.dataset.dayPageJump = nearest;
    jump.textContent = `기록이 있는 가장 가까운 날 · ${formatDayPageDate(nearest)}`;
    actions.append(jump);
  }

  const copy = document.createElement("div");
  copy.append(title, text);
  if (actions.childElementCount) copy.append(actions);
  empty.append(image, copy);
  return empty;
}

function renderDayPageErase({ dateKey, memory, turns, hasRecord }) {
  if (!dayPageErase) return;
  dayPageErase.hidden = !hasRecord;
  const armed = hasRecord && dayPageEraseArmed === dateKey;
  if (dayPageEraseStart) dayPageEraseStart.hidden = armed;
  if (dayPageEraseConfirm) dayPageEraseConfirm.hidden = !armed;
  if (dayPageEraseDetail) {
    const parts = [];
    if (memory) parts.push("다이어리 기록");
    if (diaryPhotoDates.has(dateKey)) parts.push("이 브라우저의 사진");
    if (turns.length) parts.push(`올리와의 대화 ${turns.length}마디`);
    const summary = parts.join("과 ");
    dayPageEraseDetail.textContent = summary
      ? `${formatDayPageDate(dateKey)}의 ${summary}${getObjectParticle(summary)} 지워요. 되돌릴 수 없어요.`
      : "";
  }
}

function renderDayPage({ selectedCompletion } = {}) {
  if (!dayPage || !dayPageBody) return;
  if (selectedCompletion) dayPageCompletion = selectedCompletion;

  const todayKey = getTodayKey();
  const keys = collectDayPageKeys();
  const earliestKey = keys[0] || todayKey;

  // 기록이 있는 범위 밖으로 나가 있으면(삭제·자정 경과 등) 조용히 안으로 데려온다.
  let dateKey = getDayPageKey();
  if (dateKey > todayKey) dateKey = todayKey;
  if (dateKey < earliestKey) dateKey = earliestKey;
  if (dateKey !== getDayPageKey()) dayPageChatOpen = false;
  dayPageKey = dateKey === todayKey ? "" : dateKey;
  if (dayPageEraseArmed && dayPageEraseArmed !== dateKey) dayPageEraseArmed = "";

  const records = getExecutionState().dailyMemories || [];
  const memory = records.find((item) => !item.autoCreated && memoryDateKey(item) === dateKey) || records.find((item) => memoryDateKey(item) === dateKey) || null;
  const turns = readChatTurns(dateKey);
  const hasRecord = Boolean(memory) || turns.length > 0 || diaryPhotoDates.has(dateKey);

  if (dayPageDateLabel) dayPageDateLabel.textContent = formatDayPageDate(dateKey);
  if (dayPageDateRelative) dayPageDateRelative.textContent = describeDayPageOffset(dateKey, todayKey);
  if (dayPagePrev) dayPagePrev.disabled = dateKey <= earliestKey;
  if (dayPageNext) dayPageNext.disabled = dateKey >= todayKey;

  renderDayPageRetention(buildDayPageRetentionNotice(dateKey, todayKey));
  dayPageBody.replaceChildren(
    hasRecord
      ? createDayPageEntry({ dateKey, memory, turns, todayKey })
      : createDayPageEmptyState({ dateKey, keys, todayKey }),
  );
  renderDayPageErase({ dateKey, memory, turns, hasRecord });
}

function setDayPageKey(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || ""))) return;
  dayPageKey = dateKey === getTodayKey() ? "" : dateKey;
  dayPageChatOpen = false;
  dayPageEraseArmed = "";
  renderDayPage();
}

function stepDayPage(delta) {
  const todayKey = getTodayKey();
  const keys = collectDayPageKeys();
  const earliestKey = keys[0] || todayKey;
  const next = shiftDateKey(getDayPageKey(), delta);
  if (next > todayKey || next < earliestKey) return;
  setDayPageKey(next);
}

/* 대화 원문이 남을 수 있는 이벤트까지 함께 지운다. 이 저장소는 서버 동기화 대상이라,
   그날의 대화를 지웠는데 여기 남아 있으면 삭제가 삭제가 아니게 된다. */
function removeCompanionDialogueEvents(dateKey) {
  try {
    const events = readCompanionEvents();
    const kept = events.filter((event) => {
      const key = event.dayKey || String(event.createdAt || "").slice(0, 10);
      return !(event.type === "companion_dialogue" && key === dateKey);
    });
    if (kept.length !== events.length) localStorage.setItem(companionEventKey, JSON.stringify(kept));
    return events.length - kept.length;
  } catch (error) {
    console.warn("Unable to erase companion dialogue events", error);
    return 0;
  }
}

async function eraseDayPageRecords(dateKey) {
  const scope = diaryScope();
  await window.DiaryPhotos.removeDay(scope, dateKey);
  if (scope !== diaryScope()) throw new Error("계정이 바뀌어 기록 삭제를 멈췄어요.");
  diaryDrafts.delete(diaryDraftKey(dateKey));
  const state = getExecutionState();
  const memories = state.dailyMemories || [];
  const removedIds = new Set(memories.filter((item) => memoryDateKey(item) === dateKey).map((item) => item.id));
  if (removedIds.size || diaryTasksForDate(state, dateKey).length) {
    state.dailyMemories = memories.filter((item) => !removedIds.has(item.id));
    delete state.diaryTasksByDate[dateKey];
    for (const period of state.goalTaskPeriods) {
      if (goalTaskOnDate(period, dateKey)) period.days[dateKey] = { skip: true };
    }
    savePlanBundleState(state);
    if (memoryForm?.dataset.editingMemoryId && removedIds.has(memoryForm.dataset.editingMemoryId)) {
      delete memoryForm.dataset.editingMemoryId;
    }
  }

  const log = readChatLog();
  const removedTurns = Array.isArray(log.days[dateKey]) ? log.days[dateKey].length : 0;
  if (removedTurns) {
    delete log.days[dateKey];
    writeStorageObject(CHAT_LOG_KEY, log);
  }

  return { removedMemories: removedIds.size, removedTurns, removedEvents: removeCompanionDialogueEvents(dateKey) };
}

dayPagePrev?.addEventListener("click", () => stepDayPage(-1));
dayPageNext?.addEventListener("click", () => stepDayPage(1));

dayPage?.addEventListener("click", (event) => {
  const book = event.target.closest("[data-day-page-book]");
  if (book) {
    focusDiaryBookMonth(book.dataset.dayPageBook);
    return;
  }
  const jump = event.target.closest("[data-day-page-jump]");
  if (jump) {
    setDayPageKey(jump.dataset.dayPageJump);
    return;
  }
  const talk = event.target.closest("[data-day-page-talk]");
  if (talk) {
    openCompanionChat({ currentTarget: talk });
    return;
  }
  if (!event.target.closest("[data-day-page-compose]")) return;
  selectDiaryDate(getDayPageKey());
  focusDiaryWriting();
});

dayPageEraseStart?.addEventListener("click", () => {
  dayPageEraseArmed = getDayPageKey();
  renderDayPage();
  // 되돌릴 수 없는 쪽에 포커스를 두지 않는다 — 엔터가 두 번 눌리는 것만으로 지워지면 안 된다.
  dayPageEraseCancel?.focus({ preventScroll: true });
});

dayPageEraseCancel?.addEventListener("click", () => {
  dayPageEraseArmed = "";
  renderDayPage();
  dayPageEraseStart?.focus({ preventScroll: true });
});

dayPageEraseCommit?.addEventListener("click", async () => {
  const dateKey = getDayPageKey();
  // 확인을 물은 날짜와 지금 보고 있는 날짜가 다르면 아무것도 하지 않는다.
  if (dayPageEraseArmed !== dateKey) return;
  dayPageEraseCommit.disabled = true;
  let removed;
  try { removed = await eraseDayPageRecords(dateKey); }
  catch (error) { showToast(error.message || "기록을 지우지 못했어요. 다시 시도해 주세요."); return; }
  finally { dayPageEraseCommit.disabled = false; }
  const { removedMemories, removedTurns } = removed;
  window.DiaryPhotos.show(diaryScope(), getDiaryDate(), { refresh: true });
  dayPageEraseArmed = "";
  // 지운 내용은 남기지 않는다. 개수만 있어야 삭제가 삭제로 끝난다.
  trackCompanionEvent("day_page_erased", { removedMemories, removedTurns });
  showToast(`${formatDayPageDate(dateKey)}의 기록을 지웠어요`);
  renderExecutionPage(getPlanBundle());
  dayPageBody?.focus({ preventScroll: true });
});

// ===== 다이어리 북 — 한 달을 한 권으로 (스펙 4장) =====

/* 서버 AI가 쓰는 것은 머리말과 편지 두 글뿐이고, 나머지 조판과 PDF 변환은 여기서 한다.
   Workers에서 PDF를 렌더링하면 서버 비용이 붙고, 새 라이브러리를 넣으려면 번들러 없는
   이 앱에 수 MB짜리 한글 폰트까지 함께 들여야 한다. 브라우저 인쇄 파이프라인은 앱의
   실제 폰트를 벡터로 뽑고 용지·여백 선택권도 유저에게 준다. */
const DIARY_BOOK_HIGHLIGHTS = 8;
const DIARY_BOOK_CONVERSATIONS = 5;

// 마지막으로 만든 책. "다시 저장하기"와 "원본 정리"가 이 값을 본다.
let lastDiaryBook = null;
let diaryBookInFlight = false;
let diaryBookTidyArmed = "";

function diaryBookMonthOf(dateKey) {
  return String(dateKey || "").slice(0, 7);
}

function formatDiaryBookMonth(monthKey) {
  const [year, month] = String(monthKey || "").split("-");
  return year && month ? `${year}년 ${Number(month)}월` : "";
}

/* 책으로 묶을 수 있는 달들. 기록이든 대화든 하나라도 있으면 한 권이 된다 —
   대화만 있는 달을 빼면 90일 만료를 앞둔 대화가 갈 곳이 없어진다. */
function collectDiaryBookMonths() {
  const months = new Map();
  const bucketFor = (monthKey) => {
    if (!/^\d{4}-\d{2}$/.test(monthKey)) return null;
    if (!months.has(monthKey)) months.set(monthKey, { monthKey, entryCount: 0, chatDayCount: 0, chatTurnCount: 0 });
    return months.get(monthKey);
  };

  for (const memory of getExecutionState().dailyMemories || []) {
    const bucket = bucketFor(diaryBookMonthOf(memoryDateKey(memory)));
    if (bucket) bucket.entryCount += 1;
  }
  for (const [dateKey, turns] of Object.entries(readChatLog().days)) {
    if (!Array.isArray(turns) || !turns.length) continue;
    const bucket = bucketFor(diaryBookMonthOf(dateKey));
    if (!bucket) continue;
    bucket.chatDayCount += 1;
    bucket.chatTurnCount += turns.length;
  }
  return [...months.values()].sort((a, b) => b.monthKey.localeCompare(a.monthKey));
}

// 목록에서 고르게 n개를 뽑는다. 앞쪽만 자르면 올리가 그 달의 초반만 기억하게 된다.
function spreadSample(items, count) {
  if (items.length <= count) return [...items];
  const step = (items.length - 1) / (count - 1);
  return Array.from({ length: count }, (_, index) => items[Math.round(index * step)]);
}

function buildDiaryBookSummary(days) {
  const entries = days.filter((day) => day.memory);
  const completions = entries.map((day) => Number(day.memory.completion || 0));
  const moodCounts = new Map();
  for (const day of entries) {
    const label = getMemoryMoodDisplay(day.memory).label;
    moodCounts.set(label, (moodCounts.get(label) || 0) + 1);
  }

  // 그 달 안에서 가장 길게 이어간 기록. 전체 연속일과 달리 이 책이 다루는 범위의 사실이다.
  let longestRun = 0;
  let currentRun = 0;
  let previousKey = "";
  for (const day of entries) {
    currentRun = previousKey && daysBetweenDateKeys(previousKey, day.dateKey) === 1 ? currentRun + 1 : 1;
    previousKey = day.dateKey;
    longestRun = Math.max(longestRun, currentRun);
  }

  const withNotes = entries.filter((day) => String(day.memory.note || "").trim());
  const withChat = days.filter((day) => day.turns.length);

  return {
    entryCount: entries.length,
    chatDayCount: withChat.length,
    chatTurnCount: withChat.reduce((sum, day) => sum + day.turns.length, 0),
    averageCompletion: completions.length ? Math.round(completions.reduce((sum, value) => sum + value, 0) / completions.length) : 0,
    bestCompletion: completions.length ? Math.max(...completions) : 0,
    streakDays: longestRun,
    moods: [...moodCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, count]) => ({ label, count })),
    highlights: spreadSample(withNotes, DIARY_BOOK_HIGHLIGHTS).map((day) => ({
      date: day.dateKey,
      mood: getMemoryMoodDisplay(day.memory).label,
      note: String(day.memory.note || "").slice(0, 140),
    })),
    conversations: spreadSample(withChat, DIARY_BOOK_CONVERSATIONS).map((day) => ({
      date: day.dateKey,
      user: String(day.turns.find((turn) => turn.role === "user")?.text || "").slice(0, 140),
      ollie: String(day.turns.find((turn) => turn.role === "ollie")?.text || "").slice(0, 140),
    })),
  };
}

function collectDiaryBookData(monthKey) {
  const memoriesByDate = new Map();
  for (const memory of getExecutionState().dailyMemories || []) {
    const key = memoryDateKey(memory);
    if (diaryBookMonthOf(key) === monthKey && (!memory.autoCreated || !memoriesByDate.has(key))) {
      memoriesByDate.set(key, memory);
    }
  }
  const chatByDate = new Map();
  for (const [dateKey, turns] of Object.entries(readChatLog().days)) {
    if (diaryBookMonthOf(dateKey) !== monthKey) continue;
    if (Array.isArray(turns) && turns.length) chatByDate.set(dateKey, turns);
  }

  const days = [...new Set([...memoriesByDate.keys(), ...chatByDate.keys()])]
    .sort()
    .map((dateKey) => ({ dateKey, memory: memoriesByDate.get(dateKey) || null, turns: chatByDate.get(dateKey) || [] }));

  return {
    monthKey,
    goal: getPlanBundle().plan?.goal || "",
    days,
    summary: buildDiaryBookSummary(days),
  };
}

/* 북은 플랜과 무관하게 항상 정가다. 무료 권은 폐지됐으므로 값을 깎을 조건이 없다. */
function diaryBookCost() {
  return aiCreditCost("diary_book");
}

/* 이 계정이 북을 만들 수 있는가. 판정은 서버가 한다(usage.diaryBook.allowed는
   resolveEffectivePlan === "pro" 결과다). 클라이언트가 플랜 문자열로 스스로 판단하면
   서버와 갈라져 "버튼은 눌리는데 403"이 된다.

   usage를 못 읽었을 때는 잠근 것으로 본다. 열어 두면 체험 계정이 생성을 눌러 403을 받는데,
   그 실패가 유저에게는 고장으로 보인다 — 잠긴 화면은 이유를 말해 준다. */
function canCreateDiaryBook() {
  return aiUsageState?.diaryBook?.allowed === true;
}

/* ===== 샘플 북 =====
   고정 콘텐츠라 AI를 부르지 않는다. 실제 북과 같은 조판 함수로 그린다.
   "샘플"임은 감싸는 화면이 밝힌다 — 본인 기록으로 만든 것처럼 보이면 표시광고법 문제가 된다. */
function sampleDiaryBook() {
  const book = window.OMW_SAMPLE_DIARY_BOOK;
  return book && Array.isArray(book.days) && book.days.length ? book : null;
}

let sampleBookReturnFocus = null;
let displayedBook = null;

/* 북 뷰어. 샘플과 **내가 만든 책**이 같은 화면을 쓴다.
   DOM id·클래스가 `sampleBook*`인 것은 이 화면이 샘플 전용으로 태어났기 때문이다.
   인쇄가 사라지면서(2026-08-04) 만든 책을 보는 유일한 경로가 됐고, 그래서 배지·설명·
   푸터만 모드에 따라 바뀐다. 조판은 어느 쪽이든 buildDiaryBookPages 하나가 한다.

   "샘플"임을 밝히는 배지와 푸터의 Pro 유도는 **샘플일 때만** 보여야 한다 —
   내 기록으로 만든 책에 "가상의 예시"라고 적히면 거짓이 되고, 이미 Pro인 사람에게
   Pro 시작하기를 권하는 것도 어긋난다. */
function openBookViewer(book, { trigger = null, sample = false } = {}) {
  if (!book || !sampleBookDialog || !sampleBookPages) return;
  // 다른 달의 책을 만들어도 이전 달의 본문이 남지 않게 한다.
  if (displayedBook !== book || !sampleBookPages.childElementCount) {
    sampleBookPages.replaceChildren(buildDiaryBookPages(book));
    displayedBook = book;
  }
  if (sampleBookBadge) sampleBookBadge.hidden = !sample;
  if (sampleBookFoot) sampleBookFoot.hidden = !sample || canCreateDiaryBook();
  if (sampleBookTitle) {
    sampleBookTitle.textContent = sample ? "올리 다이어리 북 샘플" : book.title || "올리 다이어리 북";
  }
  if (sampleBookNote) {
    sampleBookNote.textContent = sample
      ? "가상 인물 올리버의 한 달 기록이에요. 내 기록으로 만든 책이 아니에요."
      : `${formatDiaryBookMonth(book.monthKey)}의 기록으로 만든 한 권이에요.`;
  }
  if (sampleBookClose) sampleBookClose.setAttribute("aria-label", sample ? "샘플 닫기" : "책 닫기");
  sampleBookReturnFocus = trigger instanceof HTMLElement ? trigger : null;
  sampleBookDialog.hidden = false;
  sampleBookDialog.focus({ preventScroll: true });
}

function openSampleBook(trigger) {
  openBookViewer(sampleDiaryBook(), { trigger, sample: true });
}

function closeSampleBook() {
  if (!sampleBookDialog || sampleBookDialog.hidden) return;
  sampleBookDialog.hidden = true;
  sampleBookReturnFocus?.focus({ preventScroll: true });
  sampleBookReturnFocus = null;
}

function describeDiaryBookContents(month) {
  if (!month) return "";
  const parts = [];
  if (month.entryCount) parts.push(`${month.entryCount}일의 기록`);
  if (month.chatTurnCount) parts.push(`올리와 나눈 ${month.chatTurnCount}마디`);
  return parts.length ? `${formatDiaryBookMonth(month.monthKey)} · ${parts.join(" · ")}가 담겨요.` : "";
}

function renderDiaryBookCard() {
  if (!diaryBookCard || !diaryBookMonth) return;
  const months = collectDiaryBookMonths();
  const hasMonths = months.length > 0;
  const allowed = canCreateDiaryBook();
  const hasSample = Boolean(sampleDiaryBook());

  /* PRO가 아니면 생성 폼 대신 잠금 안내를 보여 준다. 기록이 없어도 잠금이 먼저다 —
     "만들 수 없는 이유"가 둘일 때 결제가 필요하다는 쪽을 먼저 말해야 한다. */
  if (diaryBookLocked) {
    diaryBookLocked.hidden = allowed;
    if (diaryBookLockedReason) {
      diaryBookLockedReason.textContent = aiUsageState?.diaryBook?.lockReason
        || "PRO로 전환하면 내 기록으로 만들 수 있어요.";
    }
    if (diaryBookSampleOpen) diaryBookSampleOpen.hidden = !hasSample;
  }
  if (!allowed) {
    if (diaryBookForm) diaryBookForm.hidden = true;
    if (diaryBookEmpty) diaryBookEmpty.hidden = true;
    if (diaryBookDone) diaryBookDone.hidden = true;
    return;
  }

  if (diaryBookForm) diaryBookForm.hidden = !hasMonths;
  if (diaryBookEmpty) diaryBookEmpty.hidden = hasMonths;
  if (!hasMonths) {
    if (diaryBookDone) diaryBookDone.hidden = true;
    return;
  }

  // 고르고 있던 달은 유지한다. 저장할 때마다 목록이 첫 줄로 튀면 무엇을 만드는지 잃는다.
  const previous = diaryBookMonth.value;
  diaryBookMonth.replaceChildren();
  for (const month of months) {
    const option = document.createElement("option");
    option.value = month.monthKey;
    option.textContent = formatDiaryBookMonth(month.monthKey);
    diaryBookMonth.append(option);
  }
  diaryBookMonth.value = months.some((month) => month.monthKey === previous) ? previous : months[0].monthKey;

  const selected = months.find((month) => month.monthKey === diaryBookMonth.value);
  if (diaryBookContents) diaryBookContents.textContent = describeDiaryBookContents(selected);
  if (diaryBookCostLabel) diaryBookCostLabel.textContent = `${diaryBookCost()}크레딧`;
  if (diaryBookCreate) diaryBookCreate.disabled = diaryBookInFlight;
  renderDiaryBookDone();
}

async function requestDiaryBookText(book) {
  const requestId = newAiRequestId("diary_book");
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 60_000);
  try {
    const response = await fetch(apiUrl("/api/ai/diary-book"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-Request-ID": requestId },
      credentials: "include",
      body: JSON.stringify({ monthKey: book.monthKey, goal: book.goal, summary: book.summary }),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    applyUsageFromApiResult(result);
    if (!response.ok) {
      const error = new Error(result.error || "올리가 책을 쓰지 못했어요.");
      error.status = response.status;
      error.code = result.code || "";
      throw error;
    }
    return {
      title: String(result.title || "").trim(),
      foreword: String(result.foreword || "").trim(),
      letter: String(result.letter || "").trim(),
      chargedCredits: Number(result.chargedCredits || 0),
      entitlement: String(result.entitlement || ""),
    };
  } catch (error) {
    if (error.name === "AbortError") throw new Error("책 만들기가 늦어지고 있어요. 잠시 후 다시 시도해 주세요.");
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function createBookPage(className) {
  const page = document.createElement("section");
  page.className = `book-page ${className}`;
  return page;
}

function appendBookLine(parent, tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  parent.append(node);
  return node;
}

/* 한 권을 조판한다. 표지·머리말·그 달의 숫자·날짜별 본문·올리의 편지 순서다.
   일러스트는 기존 에셋을 쓴다(표정 8종 제작은 D트랙).

   조판을 프래그먼트로 분리해 둔 이유: 샘플 북 미리보기가 같은 함수를 쓴다. 두 조판이
   갈라지면 "샘플과 똑같은 것이 나온다"는 약속이 조용히 거짓이 된다. */
function buildDiaryBookPages(book) {
  const monthLabel = formatDiaryBookMonth(book.monthKey);
  const pages = document.createDocumentFragment();

  const cover = createBookPage("book-cover");
  const coverArt = document.createElement("img");
  coverArt.src = "assets/ollie-celebrate.webp";
  coverArt.alt = "";
  appendBookLine(cover, "small", "book-cover-brand", "올리 다이어리 북");
  cover.append(coverArt);
  appendBookLine(cover, "h1", "book-cover-title", book.title || monthLabel);
  appendBookLine(cover, "p", "book-cover-month", monthLabel);
  if (book.goal) appendBookLine(cover, "p", "book-cover-goal", book.goal);
  pages.append(cover);

  const foreword = createBookPage("book-foreword");
  const forewordArt = document.createElement("img");
  forewordArt.src = "assets/ollie-action.webp";
  forewordArt.alt = "";
  appendBookLine(foreword, "h2", "", "올리의 머리말");
  foreword.append(forewordArt);
  appendBookLine(foreword, "p", "book-body-text", book.foreword);
  pages.append(foreword);

  const stats = createBookPage("book-stats");
  appendBookLine(stats, "h2", "", `${monthLabel}의 기록`);
  const statList = document.createElement("dl");
  const statRows = [
    ["기록한 날", `${book.summary.entryCount}일`],
    ["올리와 이야기한 날", `${book.summary.chatDayCount}일 · ${book.summary.chatTurnCount}마디`],
    ["평균 실행률", `${book.summary.averageCompletion}%`],
    ["가장 길게 이어간 날", `${book.summary.streakDays}일`],
  ];
  for (const [label, value] of statRows) {
    appendBookLine(statList, "dt", "", label);
    appendBookLine(statList, "dd", "", value);
  }
  stats.append(statList);
  if (book.summary.moods.length) {
    const moods = document.createElement("p");
    moods.className = "book-moods";
    moods.textContent = book.summary.moods.map((mood) => `${mood.label} ${mood.count}일`).join(" · ");
    stats.append(moods);
  }
  pages.append(stats);

  const body = createBookPage("book-days");
  appendBookLine(body, "h2", "", "그날의 이야기");
  for (const day of book.days) {
    const entry = document.createElement("article");
    entry.className = "book-day";
    const head = document.createElement("header");
    appendBookLine(head, "strong", "", formatDayPageDate(day.dateKey));
    if (day.memory) {
      const mood = getMemoryMoodDisplay(day.memory);
      appendBookLine(head, "span", "", `${mood.icon} ${mood.label} · 실행 ${Number(day.memory.completion || 0)}%`);
    }
    entry.append(head);
    if (day.memory?.title && day.memory.title !== "오늘의 한 장") appendBookLine(entry, "h3", "", day.memory.title);
    const note = String(day.memory?.note || "").trim();
    if (note) appendBookLine(entry, "p", "book-day-note", note);
    const ink = window.DiaryInk?.preview(day.memory?.ink);
    if (ink) entry.append(ink);
    for (const piece of normalizeDiaryLayout(day.memory)) {
      if (piece.caption || piece.ink) entry.append(createDiarySticker(piece.sticker, piece));
    }
    if (day.turns.length) {
      const talk = document.createElement("div");
      talk.className = "book-day-talk";
      for (const turn of day.turns) {
        const line = document.createElement("p");
        line.className = turn.role === "ollie" ? "book-turn is-ollie" : "book-turn is-user";
        appendBookLine(line, "b", "", turn.role === "ollie" ? "올리" : "나");
        line.append(document.createTextNode(` ${turn.text}`));
        talk.append(line);
      }
      entry.append(talk);
    }
    body.append(entry);
  }
  pages.append(body);

  const letter = createBookPage("book-letter");
  const letterArt = document.createElement("img");
  letterArt.src = "assets/ollie-comfort.webp";
  letterArt.alt = "";
  appendBookLine(letter, "h2", "", "올리가 보내는 편지");
  letter.append(letterArt);
  appendBookLine(letter, "p", "book-body-text", book.letter);
  appendBookLine(letter, "p", "book-letter-sign", "— 올리 드림");
  pages.append(letter);

  return pages;
}

/* 만든 책을 연다. PRO 판정은 생성 경로가 이미 했지만 여기서도 본다 —
   "다시 보기"는 생성과 다른 시점이고, 그 사이에 플랜이 만료됐을 수 있다. */
function openMyDiaryBook(book, trigger = null) {
  if (!book) return;
  if (!canCreateDiaryBook()) {
    showToast("만든 책 열람은 Pro 전용이에요. 기록은 무료로 텍스트(.md)로 내보낼 수 있어요.");
    return;
  }
  openBookViewer(book, { trigger });
}

async function ensureDiaryBookAvailable() {
  if (!authUiState.user) {
    showToast("로그인하면 다이어리 북을 만들 수 있어요.");
    if (authSheet) openAuthSheet();
    return false;
  }
  await loadAiUsage().catch(() => null);
  /* PRO 전용 게이트. 서버가 어차피 403으로 막지만 여기서 먼저 멈추는 이유는, 체험 계정이
     "만들기"를 눌러 실패 메시지를 받는 경험 자체를 없애기 위해서다. 진입점은 샘플만 연다. */
  if (!canCreateDiaryBook()) {
    renderDiaryBookCard();
    openSampleBook(diaryBookSampleOpen);
    return false;
  }
  return ensureAiActionAvailable("diary_book");
}

function setDiaryBookStatus(message, tone = "") {
  if (!diaryBookStatus) return;
  diaryBookStatus.textContent = message;
  diaryBookStatus.dataset.tone = tone;
}

async function createDiaryBook(monthKey) {
  if (diaryBookInFlight) return;
  const book = collectDiaryBookData(monthKey);
  if (!book.days.length) {
    setDiaryBookStatus("이 달에는 아직 묶을 기록이 없어요.", "warn");
    return;
  }

  diaryBookInFlight = true;
  if (diaryBookCreate) diaryBookCreate.disabled = true;
  setDiaryBookStatus("올리가 그 달의 머리말과 편지를 쓰고 있어요…");
  try {
    if (!(await ensureDiaryBookAvailable())) {
      setDiaryBookStatus("");
      return;
    }
    const text = await requestDiaryBookText(book);
    if (text.chargedCredits > 0) sendFunnelEvent("ai_credit_charged");
    lastDiaryBook = { ...book, ...text };
    trackCompanionEvent("diary_book_created", {
      monthKey,
      days: book.days.length,
      chargedCredits: text.chargedCredits,
      free: text.entitlement ? 1 : 0,
    });
    setDiaryBookStatus(`한 권이 완성됐어요. AI 크레딧 ${text.chargedCredits}개를 사용했어요.`, "done");
    openMyDiaryBook(lastDiaryBook);
    renderDiaryBookCard();
  } catch (error) {
    // 실패한 요청은 서버가 스스로 원복한다. 유저에게도 그 사실을 밝힌다.
    setDiaryBookStatus(`${error.message || "책을 만들지 못했어요."} 실패한 요청은 AI 크레딧이 확정 차감되지 않아요.`, "warn");
  } finally {
    diaryBookInFlight = false;
    if (diaryBookCreate) diaryBookCreate.disabled = false;
  }
}

/* 원본 정리는 개인정보 최소보유에 부합하지만 강요하지 않는다(스펙 4장). 책을 만든
   달에 대해서만 제안하고, 지우는 것은 그 달의 대화 로그다 — 다이어리 기록은 앱 안에서
   계속 쓰이므로 남긴다. 날짜별 완전 삭제는 하루 페이지가 따로 제공한다. */
function tidyDiaryBookMonth(monthKey) {
  const log = readChatLog();
  let removedDays = 0;
  let removedTurns = 0;
  for (const dateKey of Object.keys(log.days)) {
    if (diaryBookMonthOf(dateKey) !== monthKey) continue;
    removedTurns += Array.isArray(log.days[dateKey]) ? log.days[dateKey].length : 0;
    delete log.days[dateKey];
    removedDays += 1;
  }
  if (removedDays) writeStorageObject(CHAT_LOG_KEY, log);
  return { removedDays, removedTurns };
}

function renderDiaryBookDone() {
  if (!diaryBookDone) return;
  const monthKey = diaryBookMonth?.value || "";
  const ready = Boolean(lastDiaryBook) && lastDiaryBook.monthKey === monthKey;
  diaryBookDone.hidden = !ready;
  if (!ready) return;
  if (diaryBookDoneText) {
    diaryBookDoneText.textContent = `${formatDiaryBookMonth(monthKey)} 「${lastDiaryBook.title}」 완성! 이 페이지를 떠나거나 새로고침하거나 새 책을 만들기 전까지 다시 볼 수 있어요.`;
  }
  const armed = diaryBookTidyArmed === monthKey;
  if (diaryBookTidyStart) diaryBookTidyStart.hidden = armed;
  if (diaryBookTidy) diaryBookTidy.hidden = !armed;
  if (diaryBookTidyDetail) {
    const turns = lastDiaryBook.summary.chatTurnCount;
    diaryBookTidyDetail.textContent = turns
      ? `이 기기에 남아 있는 ${formatDiaryBookMonth(monthKey)}의 대화 ${turns}마디를 지워요. 되돌릴 수 없어요. 보관할 대화는 먼저 원본으로 내보내세요.`
      : "이 달에는 지울 대화가 없어요.";
  }
}

/* 만료 안내에서 넘어온 진입. 그 달을 골라 두고 책 카드로 데려간다 — 무엇을 만들지
   유저가 다시 고르게 하면 안내가 이어지지 않는다. */
function focusDiaryBookMonth(monthKey) {
  if (!diaryBookMonth) return;
  document.querySelector("#diaryBookDetails").open = true;
  renderDiaryBookCard();
  if ([...diaryBookMonth.options].some((option) => option.value === monthKey)) {
    diaryBookMonth.value = monthKey;
    diaryBookTidyArmed = "";
    renderDiaryBookCard();
  }
  diaryBookCard?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => diaryBookCreate?.focus({ preventScroll: true }), 320);
}

document.querySelector("#exportDiaryRecords")?.addEventListener("click", exportRecordsFile);
const PRO_CTA_SELECTOR = "[data-pro-purchase]";

document.addEventListener("click", (event) => {
  if (!paymentsEnabled) return;
  const cta = event.target.closest?.(PRO_CTA_SELECTOR);
  if (!cta) return;
  event.preventDefault();
  if (cta.dataset.busy === "1") return;
  cta.dataset.busy = "1";
  // 웹과 앱 모두 회원·체험 상태를 확인하는 공통 입구를 거쳐 각 결제 수단으로 연결한다.
  handleProPricingCta().finally(() => {
    delete cta.dataset.busy;
  });
});

const heroStoreCta = document.querySelector("#heroStoreCta");
if (heroStoreCta) heroStoreCta.hidden = Boolean(nativeBilling);

diaryBookSampleOpen?.addEventListener("click", () => openSampleBook(diaryBookSampleOpen));
sampleBookClose?.addEventListener("click", closeSampleBook);
sampleBookDialog?.addEventListener("click", (event) => {
  // 바깥을 누르면 닫는다. 카드 안쪽 클릭은 통과시킨다.
  if (event.target === sampleBookDialog) closeSampleBook();
});
sampleBookDialog?.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSampleBook();
});

diaryBookMonth?.addEventListener("change", () => {
  diaryBookTidyArmed = "";
  renderDiaryBookCard();
});

diaryBookCreate?.addEventListener("click", async () => {
  const monthKey = diaryBookMonth?.value || "";
  if (!monthKey) return;
  diaryBookTidyArmed = "";
  await createDiaryBook(monthKey);
});

diaryBookOpenAgain?.addEventListener("click", () => {
  openMyDiaryBook(lastDiaryBook, diaryBookOpenAgain);
});

diaryBookTidyStart?.addEventListener("click", () => {
  diaryBookTidyArmed = diaryBookMonth?.value || "";
  renderDiaryBookDone();
  // 되돌릴 수 없는 쪽에 포커스를 두지 않는다.
  diaryBookTidyCancel?.focus({ preventScroll: true });
});

diaryBookTidyCancel?.addEventListener("click", () => {
  diaryBookTidyArmed = "";
  renderDiaryBookDone();
  diaryBookTidyStart?.focus({ preventScroll: true });
});

diaryBookTidyCommit?.addEventListener("click", () => {
  const monthKey = diaryBookMonth?.value || "";
  if (diaryBookTidyArmed !== monthKey) return;
  const { removedDays, removedTurns } = tidyDiaryBookMonth(monthKey);
  diaryBookTidyArmed = "";
  trackCompanionEvent("diary_book_tidied", { removedDays, removedTurns });
  showToast(removedTurns ? `${formatDiaryBookMonth(monthKey)}의 대화 ${removedTurns}마디를 정리했어요` : "정리할 대화가 없었어요");
  renderExecutionPage(getPlanBundle());
});

function renderMemoryCards({ selectedCompletion }) {
  if (!memoryList) return;
  const state = getExecutionState();
  const memories = [...(state.dailyMemories || [])].sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
  const date = getDiaryDate();
  const editingId = memoryForm?.dataset.draftKey === diaryDraftKey() ? memoryForm?.dataset.editingMemoryId : "";
  const selectedMemory = memories.find((item) => item.id === editingId && memoryDateKey(item) === date)
    || memories.find((item) => !item.autoCreated && memoryDateKey(item) === date);
  const latestDialogue = getLatestCompanionDialogue(date);
  const conversation = String(latestDialogue?.detail?.reply || "").trim();
  if (memoryConversation) memoryConversation.textContent = conversation;
  if (memoryConversationSummary) memoryConversationSummary.hidden = !conversation;
  if (memoryCount) memoryCount.textContent = `${memories.length}장`;
  document.querySelector("#diaryComposeYear").textContent = `${date.slice(0, 4)}년`;
  document.querySelector("#diaryComposeDate").textContent = formatDayPageDate(date);
  setDiaryIllustration(document.getElementById("diaryDayArt"), date);
  const storageNote = document.querySelector("#diaryStorageNote");
  storageNote.replaceChildren(document.createTextNode(authUiState.user ? "글과 손글씨, 할 일은 내 계정에 저장돼요. 사진은 이 브라우저에 보관돼요." : "지금 쓴 기록은 이 브라우저에 저장돼요. "));
  if (!authUiState.user) {
    const login = document.createElement("button");
    login.type = "button";
    login.textContent = diaryDrafts.has(diaryDraftKey()) ? "이 페이지 저장하고 로그인" : "로그인해서 내 계정에 보관하기";
    login.addEventListener("click", saveDiaryAndLogin);
    storageNote.append(login);
  }

  const draft = diaryDrafts.get(diaryDraftKey());
  const formMemory = draft || selectedMemory;
  const draftKey = diaryDraftKey();
  if (memoryForm.dataset.draftKey !== draftKey) {
    clearDiaryDrag();
    if (postcardEditor?.open) postcardEditor.close();
    selectedDiaryPiece = "";
  }
  memoryForm.dataset.draftKey = draftKey;
  if (formMemory?.id) memoryForm.dataset.editingMemoryId = formMemory.id;
  else delete memoryForm.dataset.editingMemoryId;
  applyMoodSelectionToForm(formMemory);
  if (memoryTitle) memoryTitle.value = formMemory?.title || "";
  if (memoryNote) memoryNote.value = formMemory?.note || "";
  window.DiaryInk?.set(formMemory?.ink, draftKey);
  if (memoryObstacle) memoryObstacle.value = formMemory?.obstacle || "none";
  if (memoryNextStep) memoryNextStep.value = formMemory?.nextStep || "";
  memoryPaper.value = diaryPapers.includes(formMemory?.paper) ? formMemory.paper : "cream";
  const pattern = diaryPatterns.includes(formMemory?.stationery) ? formMemory.stationery : "ruled";
  for (const radio of stationeryChoices) radio.checked = radio.value === pattern;
  renderStationeryAccess();
  diaryLayout = normalizeDiaryLayout(formMemory);
  decorateDiary(document.querySelector("#diaryWriteCard"), { paper: memoryPaper.value, stationery: stationeryChoice() }, getDiaryDate());
  if (!draft && memoryOptionalDetails) memoryOptionalDetails.open = Boolean(
    (formMemory?.title && formMemory.title !== "오늘의 한 장") || (formMemory?.obstacle && formMemory.obstacle !== "none") || formMemory?.nextStep,
  );
  const saveLabel = memorySaveButton?.querySelector("span");
  if (saveLabel) saveLabel.textContent = selectedMemory ? "수정 저장" : "기록 저장";
  if (memorySaveHint) {
    memorySaveHint.classList.remove("is-saved");
    memorySaveHint.textContent = draft ? "저장하지 않은 변경이 있어요." : "";
  }
  window.DiaryPhotos?.show(diaryScope(), date);
  renderDiaryLayout();
  if (diaryPhotoScope !== diaryScope()) refreshDiaryPhotoDates();

  memoryList.replaceChildren();
  if (!memories.length) {
    const empty = document.createElement("article");
    empty.className = "memory-empty-state";
    const image = document.createElement("img");
    image.src = "assets/ollie-comfort.webp";
    image.alt = "";
    const copy = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = "첫 번째 다이어리를 써볼까요?";
    const text = document.createElement("p");
    text.textContent = "하루 페이지에 쓴 기록이 여기에 모여요.";
    copy.append(title, text);
    empty.append(image, copy);
    memoryList.append(empty);
  } else {
    memories.slice(0, 30).forEach((memory) => {
      const mood = getMemoryMoodDisplay(memory);
      const item = document.createElement("article");
      item.className = `daily-memory-item diary-entry mood-${normalizeMemoryMood(memory.mood)}`;
      item.dataset.mood = normalizeMemoryMood(memory.mood);
      decorateDiary(item, memory);

      const head = document.createElement("header");
      head.className = "daily-memory-head";
      const date = document.createElement("div");
      date.className = "daily-memory-date";
      const small = document.createElement("small");
      small.textContent = `DAY ${memory.day || 1}`;
      const dateStrong = document.createElement("strong");
      dateStrong.textContent = formatMemoryDate(memory.diaryDate || memory.createdAt);
      date.append(small, dateStrong);
      const moodBadge = document.createElement("span");
      moodBadge.className = "memory-mood-badge";
      moodBadge.textContent = `${mood.icon} ${mood.label}`;
      const sticker = createDiarySticker(diaryCoverSticker(memory));
      if (sticker) moodBadge.append(sticker);
      head.append(date, moodBadge);

      const diaryTitle = document.createElement("h4");
      diaryTitle.className = "diary-entry-title";
      diaryTitle.textContent = memory.title || `${mood.label}${getObjectParticle(mood.label)} 기억한 하루`;

      const metrics = document.createElement("div");
      metrics.className = "memory-metrics";
      const completion = document.createElement("span");
      completion.textContent = `실행 ${memory.completion || 0}%`;
      const obstacle = document.createElement("span");
      obstacle.textContent = memoryObstacleMeta[memory.obstacle] || memoryObstacleMeta.none;
      metrics.append(completion, obstacle);

      const note = document.createElement("p");
      note.className = "memory-note";
      note.textContent = memory.note || (memory.ink?.length ? "손글씨 기록" : memory.autoSummary || "글로 남기지는 않았지만, 오늘의 감정과 실행을 한 장의 기억으로 저장했어요.");

      const nextStep = document.createElement("div");
      nextStep.className = "diary-next-step";
      const nextStepLabel = document.createElement("span");
      nextStepLabel.textContent = "내일의 첫 장면";
      const nextStepText = document.createElement("strong");
      nextStepText.textContent = memory.nextStep || "내일의 나에게 맡겨둘게요.";
      nextStep.append(nextStepLabel, nextStepText);

      const dialogue = document.createElement("div");
      dialogue.className = "memory-dialogue";
      const dialogueLabel = document.createElement("span");
      dialogueLabel.textContent = "올리와의 대화";
      const dialogueText = document.createElement("p");
      dialogueText.textContent = memory.conversation || "오늘 올리가 건넨 응원을 함께 기억하고 있어요.";
      dialogue.append(dialogueLabel, dialogueText);

      const action = document.createElement("footer");
      action.className = "daily-memory-footer";
      const suggestion = document.createElement("div");
      const suggestionLabel = document.createElement("small");
      suggestionLabel.textContent = "내일을 위한 올리의 제안";
      const suggestionText = document.createElement("strong");
      suggestionText.textContent = memory.suggestion;
      suggestion.append(suggestionLabel, suggestionText);
      const applyButton = document.createElement("button");
      applyButton.type = "button";
      applyButton.className = "apply-memory-insight";
      applyButton.dataset.memoryApply = memory.id;
      applyButton.textContent = "내일 계획에 반영";
      action.append(suggestion, applyButton);

      const diaryActions = document.createElement("div");
      diaryActions.className = "diary-entry-actions";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.dataset.memoryEdit = memory.id;
      editButton.textContent = "다시 쓰기";
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.dataset.memoryDelete = memory.id;
      deleteButton.textContent = "기록 지우기";
      diaryActions.append(editButton, deleteButton);

      item.append(head, diaryTitle, metrics, note, nextStep);
      if (memory.hasDialogue && memory.conversation) item.append(dialogue);
      item.append(action, diaryActions);
      memoryList.append(item);
    });
  }

  renderDayPage({ selectedCompletion });
  renderDiaryBookCard();
  renderPatternCards(state);
}

function renderPatternCards(state) {
  if (!patternList) return;
  const memories = state.dailyMemories || [];
  const completedLog = state.completedLog || [];
  const eveningCount = completedLog.filter((item) => Number(String(item.time).slice(0, 2)) >= 18).length;
  const averageCompletion = memories.length ? Math.round(memories.reduce((sum, item) => sum + Number(item.completion || 0), 0) / memories.length) : 0;
  const tiredRecords = memories.filter((item) => isLowMemoryMood(item.mood));
  const obstacleCounts = memories.reduce((counts, item) => {
    if (item.obstacle && item.obstacle !== "none") counts[item.obstacle] = (counts[item.obstacle] || 0) + 1;
    return counts;
  }, {});
  const commonObstacle = Object.entries(obstacleCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const dialogueCount = memories.filter((item) => item.hasDialogue).length;

  const patterns = [
    { icon: "↗", title: "나의 실행 페이스", detail: memories.length ? `${memories.length}일 평균 실행률은 ${averageCompletion}%예요. 기록이 더 쌓이면 요일별 차이도 알려드릴게요.` : "첫 다이어리를 저장하면 실행 페이스 분석이 시작돼요." },
    { icon: "◌", title: "기분과 실행", detail: tiredRecords.length ? `지쳤다고 기록한 날이 ${tiredRecords.length}일 있어요. 그날의 실행률을 비교해 최소 행동 크기를 조정할 수 있어요.` : "기분을 기록하면 컨디션에 맞는 계획 강도를 찾을 수 있어요." },
    { icon: "◇", title: "자주 막히는 지점", detail: commonObstacle ? `${memoryObstacleMeta[commonObstacle]}이 가장 자주 나타났어요. 다음 계획에서 이 지점을 먼저 줄여볼 수 있어요.` : eveningCount >= 2 ? "저녁 실행 기록이 많아요. 저녁 중심 루틴이 잘 맞을 가능성이 있어요." : "방해 요인을 기록하면 올리가 반복되는 막힘을 찾아드려요." },
    { icon: "✦", title: "올리와의 대화 효과", detail: dialogueCount ? `올리와 대화한 기록이 ${dialogueCount}일 있어요. 대화한 날의 실행률 변화를 함께 살펴볼 수 있어요.` : "올리와 나눈 대화도 다이어리에 담아 어떤 응원이 도움이 됐는지 찾아드려요." },
  ];

  patternList.replaceChildren();
  patterns.forEach((pattern) => {
    const item = document.createElement("article");
    const icon = document.createElement("span");
    icon.textContent = pattern.icon;
    const copy = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = pattern.title;
    const detail = document.createElement("p");
    detail.textContent = pattern.detail;
    copy.append(title, detail);
    item.append(icon, copy);
    patternList.append(item);
  });
}

memoryMoodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    memoryMoodButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    if (memoryCustomMood) memoryCustomMood.value = "";
    updateMemoryMoodEcho(button.dataset.memoryMood);
    captureDiaryDraft();
  });
});

memoryCustomMood?.addEventListener("input", () => {
  const text = memoryCustomMood.value.trim();
  if (text) {
    memoryMoodButtons.forEach((item) => {
      item.classList.remove("selected");
      item.setAttribute("aria-pressed", "false");
    });
    updateMemoryMoodEcho("", text);
  } else {
    memoryMoodButtons.forEach((item) => {
      const selected = item.dataset.memoryMood === "calm";
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    updateMemoryMoodEcho("calm");
  }
});

function openDiaryExtras() {
  renderStationeryAccess();
  if (diaryExtras && !diaryExtras.open) diaryExtras.showModal();
}
function openDiaryPhotos() {
  openDiaryExtras();
  const options = document.querySelector("#diaryPhotoOptions");
  options.open = true;
  document.querySelector("#diaryPhotosTitle").focus({ preventScroll: true });
  options.scrollIntoView({ block: "center", behavior: "instant" });
}
if (diaryExtras) {
  const choices = document.querySelector("#diaryStickerChoices");
  const more = document.querySelector("#diaryExtraStickerChoices");
  const supplyGroups = {
    tape: document.querySelector("#diaryTapeChoices"),
    postcard: document.querySelector("#diaryPostcardChoices"),
    weather: document.querySelector("#diaryWeatherChoices"),
  };
  const allStickers = [...Object.entries(diaryStickers), ...Object.entries(diarySymbolStickers), ...Object.entries(diarySupplies)];
  allStickers.forEach(([key, label], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.diarySticker = key;
    const graphic = createDiarySticker(key);
    graphic.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = label;
    button.append(graphic, text);
    const group = diarySupplyGroup(key);
    if (group) {
      button.disabled = !canUseDiaryStationery();
      supplyGroups[group].append(button);
    } else {
      (index < 6 ? choices : more).append(button);
    }
  });
  const opener = document.querySelector("#diaryOpenExtras");
  const stickerStatus = document.querySelector("#diaryStickerStatus");
  opener.addEventListener("click", () => {
    stickerStatus.textContent = "";
    openDiaryExtras();
  });
  document.querySelector("#diaryCloseExtras").addEventListener("click", () => diaryExtras.close());
  diaryExtras.addEventListener("close", () => {
    if (document.activeElement === document.body) opener.focus({ preventScroll: true });
  });
  diaryExtras.addEventListener("click", (event) => {
    const button = event.target.closest("[data-diary-sticker]");
    if (button) stickerStatus.textContent = placeDiarySticker(button.dataset.diarySticker);
  });
  diaryExtras.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.matches("input[type=text]")) event.preventDefault();
  });
}

function placeDiarySticker(key) {
  if (memoryForm?.dataset.draftKey !== diaryDraftKey()) return "";
  if (Object.hasOwn(diarySupplies, key) && !canUseDiaryStationery()) return "";
  if (diaryLayout.filter((piece) => piece.sticker).length >= maxDiaryStickers) {
    return `한 날짜에 스티커는 ${maxDiaryStickers}장까지 붙일 수 있어요.`;
  }
  const piece = createDiaryPiece(key);
  diaryLayout = [...diaryLayout, piece];
  selectedDiaryPiece = piece.id;
  captureDiaryDraft();
  return `${diaryStickerLabel(key)}${diarySupplyGroup(key) === "postcard" ? "를" : " 스티커를"} 붙였어요.`;
}

function resumeDiaryPreview() {
  if (!memoryForm || document.body.dataset.activeView !== "memory") return;
  if (location.hash.startsWith("#sticker=")) {
    const key = location.hash.slice("#sticker=".length);
    history.replaceState(null, "", location.pathname + location.search);
    if (Object.hasOwn(diaryStickers, key) && getDiaryDate() === getTodayKey()) {
      const message = placeDiarySticker(key);
      if (message) showToast(message);
    }
  } else if (location.hash === "#photos") {
    history.replaceState(null, "", location.pathname + location.search);
    if (getDiaryDate() !== getTodayKey() || readPendingPlanChoice() || document.querySelector("dialog[open]")) return;
    openDiaryPhotos();
    try {
      if (!sessionStorage.getItem("omwPhotoStart")) {
        sessionStorage.setItem("omwPhotoStart", "open");
        sendFunnelEvent("photo_start");
      }
    } catch { /* 사진 선택은 집계 없이도 쓸 수 있다. */ }
  } else if (location.hash === "#sample-book") {
    history.replaceState(null, "", location.pathname + location.search);
    if (sampleDiaryBook()) openSampleBook(memoryNote);
    else showToast("샘플 북을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
}

diaryStickerPreview?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-diary-piece]");
  if (button) selectDiaryPiece(button.dataset.diaryPiece);
});
// iOS의 기본 화면 확대가 다이어리 위의 두 손가락 입력을 가져가지 않게 한다.
for (const type of ["touchstart", "touchmove"]) {
  diaryPaperSurface?.addEventListener(type, (event) => {
    if (event.cancelable && (diaryDrag?.type === "touch" || event.target.closest("[data-diary-piece]"))) {
      event.preventDefault();
    }
  }, { passive: false });
}
diaryPaperSurface?.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || memoryForm.dataset.draftKey !== diaryDraftKey()) return;
  const point = { x: event.clientX, y: event.clientY };
  if (diaryDrag) {
    const drag = diaryDrag;
    if (drag.type !== "touch" || event.pointerType !== "touch" || drag.points.size !== 1 || drag.points.has(event.pointerId)) return;
    event.preventDefault();
    drag.button.setPointerCapture(event.pointerId);
    drag.points.set(event.pointerId, point);
    drag.base = drag.next;
    drag.pinch = diaryPinch(drag.points);
    return;
  }
  const button = event.target.closest("[data-diary-piece]");
  if (!button || !event.isPrimary) return;
  const piece = diaryPieceFor(button.dataset.diaryPiece);
  if (!piece) return;
  if (event.pointerType === "touch") event.preventDefault();
  selectDiaryPiece(piece.id);
  diaryDrag = {
    button, original: piece, base: piece, next: piece, key: diaryDraftKey(), type: event.pointerType,
    points: new Map([[event.pointerId, point]]), start: point, scroll: window.scrollY, pinch: null,
  };
  button.setPointerCapture(event.pointerId);
  button.classList.add("is-dragging");
});
diaryStickerPreview?.addEventListener("pointermove", (event) => {
  const drag = diaryDrag;
  if (!drag?.points.has(event.pointerId) || drag.key !== diaryDraftKey()) return;
  drag.points.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (drag.pinch) {
    const pinch = diaryPinch(drag.points);
    drag.next = {
      ...drag.base,
      size: boundedDiaryNumber(drag.base.size * pinch.distance / drag.pinch.distance, 10, 50),
      angle: wrapDiaryAngle(drag.base.angle + pinch.angle - drag.pinch.angle),
    };
  } else {
    const width = Math.max(1, diaryPaperSurface.clientWidth - drag.button.offsetWidth);
    const height = Math.max(1, diaryPaperSurface.clientHeight - drag.button.offsetHeight);
    drag.next = {
      ...drag.base,
      x: boundedDiaryNumber(drag.base.x + (event.clientX - drag.start.x) / width * 100, 0, 100),
      y: boundedDiaryNumber(drag.base.y + (event.clientY - drag.start.y + window.scrollY - drag.scroll) / height * 100, 0, 100),
    };
  }
  paintDiaryPiece(drag.button, drag.next);
});
function endDiaryDrag(event) {
  const drag = diaryDrag;
  if (!drag?.points.has(event.pointerId)) return;
  drag.points.delete(event.pointerId);
  const keep = event.type === "pointerup" && drag.key === diaryDraftKey();
  if (keep && drag.points.size) {
    // 손가락 하나를 떼도 현재 배치에서 자연스럽게 이동을 이어간다.
    drag.base = drag.next;
    [drag.start] = drag.points.values();
    drag.scroll = window.scrollY;
    drag.pinch = null;
    return;
  }
  clearDiaryDrag(keep);
  const moved = ["x", "y", "size", "angle"].some((key) => drag.next[key] !== drag.original[key]);
  if (keep && moved) saveDiaryPiece(drag.next);
  else renderDiaryLayout();
}
["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => {
  diaryStickerPreview?.addEventListener(type, endDiaryDrag);
});
diaryStickerPreview?.addEventListener("keydown", (event) => {
  const button = event.target.closest("[data-diary-piece]");
  if (!button || memoryForm.dataset.draftKey !== diaryDraftKey()) return;
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const direction = directions[event.key];
  if (!direction) return;
  const piece = diaryPieceFor(button.dataset.diaryPiece);
  if (!piece) return;
  event.preventDefault();
  selectDiaryPiece(piece.id);
  saveDiaryPiece({
    ...piece,
    x: boundedDiaryNumber(piece.x + direction[0] * 4, 0, 100),
    y: boundedDiaryNumber(piece.y + direction[1] * 4, 0, 100),
  });
});
const postcardEditor = document.getElementById("postcardEditor");
const postcardInput = document.getElementById("postcardText");
function updatePostcardCount() {
  document.getElementById("postcardTextCount").textContent = `${Array.from(postcardInput.value).length} / ${postcardTextLimit}자 · 최대 ${postcardLineLimit}줄`;
}
function openPostcardEditor(piece) {
  if (diarySupplyGroup(piece.sticker) !== "postcard") return;
  const editorInk = window.DiaryInk.postcard;
  postcardEditor.dataset.key = diaryDraftKey();
  postcardEditor.dataset.piece = piece.id;
  document.getElementById("postcardHeading").textContent = diaryStickerLabel(piece.sticker) + "에 쓰기";
  document.getElementById("postcardArt").src = createDiarySticker(piece.sticker).src;
  postcardInput.value = postcardCaption(piece.caption);
  updatePostcardCount();
  editorInk.set(unpackDiaryInk({ ink: piece.ink }).ink, piece.id);
  postcardEditor.showModal();
  if (piece.ink && !piece.caption) document.getElementById("postcardPen").click();
  else postcardInput.focus({ preventScroll: true });
}
function updatePostcardText() {
  const text = postcardCaption(postcardInput.value);
  if (text !== postcardInput.value) postcardInput.value = text;
  updatePostcardCount();
}
postcardInput?.addEventListener("input", (event) => {
  if (!event.isComposing) updatePostcardText();
});
postcardInput?.addEventListener("beforeinput", (event) => {
  if (event.inputType !== "insertLineBreak" && event.inputType !== "insertParagraph") return;
  const remaining = postcardInput.value.slice(0, postcardInput.selectionStart) + postcardInput.value.slice(postcardInput.selectionEnd);
  if (remaining.split("\n").length >= postcardLineLimit) event.preventDefault();
});
postcardInput?.addEventListener("compositionend", updatePostcardText);
document.getElementById("postcardCancel")?.addEventListener("click", () => postcardEditor.close());
document.getElementById("postcardApply")?.addEventListener("click", () => {
  const piece = diaryPieceFor(postcardEditor.dataset.piece);
  if (postcardEditor.dataset.key !== diaryDraftKey() || memoryForm.dataset.draftKey !== diaryDraftKey()
    || diarySupplyGroup(piece?.sticker) !== "postcard") {
    postcardEditor.close();
    return;
  }
  const updated = { ...piece };
  delete updated.caption;
  delete updated.ink;
  Object.assign(updated, normalizePostcardWriting({ caption: postcardInput.value, ink: window.DiaryInk.postcard.get() }));
  saveDiaryPiece(updated);
  postcardEditor.close();
});
postcardEditor?.addEventListener("close", () => {
  if (postcardEditor.open) return;
  window.DiaryInk.postcard.set([], null);
  postcardInput.value = "";
  delete postcardEditor.dataset.piece;
  delete postcardEditor.dataset.key;
});

diaryPlacementTools?.addEventListener("click", async (event) => {
  const action = event.target.closest("[data-placement-action]")?.dataset.placementAction;
  if (!action || memoryForm.dataset.draftKey !== diaryDraftKey()) return;
  const piece = diaryPieceFor(selectedDiaryPiece);
  if (!piece) return;
  if (action === "write") {
    openPostcardEditor(piece);
  } else if (action === "remove") {
    if (piece.photo) {
      const savedKey = diaryDraftKey();
      const removed = await window.DiaryPhotos.removePhoto(diaryScope(), getDiaryDate(), piece.id);
      if (!removed || savedKey !== diaryDraftKey()) return;
    }
    diaryLayout = diaryLayout.filter((item) => item.id !== piece.id);
    selectDiaryPiece();
    captureDiaryDraft();
    document.querySelector("#diaryOpenExtras").focus({ preventScroll: true });
  } else if (action === "smaller" || action === "larger") {
    const size = boundedDiaryNumber(piece.size + (action === "smaller" ? -4 : 4), 10, 50);
    saveDiaryPiece({ ...piece, size });
  } else if (action === "left" || action === "right") {
    const angle = piece.angle + (action === "left" ? -15 : 15);
    saveDiaryPiece({ ...piece, angle: wrapDiaryAngle(angle) });
  }
});
diaryPhotoFrame?.addEventListener("change", () => {
  if (memoryForm.dataset.draftKey !== diaryDraftKey()) return;
  const piece = diaryPieceFor(selectedDiaryPiece);
  if (!piece?.photo) return;
  const frame = diaryPhotoFrame.value;
  if (frame && (!diaryFrames.includes(frame) || !canUseDiaryStationery())) return;
  const updated = { ...piece };
  if (frame) updated.frame = frame;
  else delete updated.frame;
  saveDiaryPiece(updated);
});
memoryNote?.addEventListener("focus", () => selectDiaryPiece());

memoryForm?.addEventListener("input", captureDiaryDraft);
memoryForm?.addEventListener("change", captureDiaryDraft);
memoryForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (memoryForm.dataset.draftKey !== diaryDraftKey()) {
    renderExecutionPage(getPlanBundle());
    showToast("날짜 또는 계정이 바뀌었어요. 기록할 날짜를 확인한 뒤 다시 저장해 주세요.");
    return;
  }
  const { bundle, date, dayPlan } = getDiaryContext();
  const completion = getDiaryCompletion(dayPlan, bundle.state, date).percent;
  const customMood = memoryCustomMood?.value.trim() || "";
  const mood = customMood ? "custom" : document.querySelector("[data-memory-mood].selected")?.dataset.memoryMood || "none";
  const obstacle = memoryObstacle?.value || "none";
  const nextStep = memoryNextStep?.value.trim() || "";
  const editingId = memoryForm.dataset.editingMemoryId;
  const existing = bundle.state.dailyMemories.find((item) => item.id === editingId && memoryDateKey(item) === date)
    || bundle.state.dailyMemories.find((item) => !item.autoCreated && memoryDateKey(item) === date);
  const latestDialogue = getLatestCompanionDialogue(date);
  const memory = {
    ...existing,
    id: existing?.id || date, diaryDate: date, day: dayPlan?.day || 0,
    title: memoryTitle?.value.trim() || "오늘의 한 장", mood, customMood,
    completion, obstacle, note: memoryNote?.value.trim() || "", nextStep,
    paper: diaryPapers.includes(memoryPaper.value) ? memoryPaper.value : "cream",
    decorations: normalizeDiaryLayout({ decorations: diaryLayout }),
    conversation: latestDialogue?.detail?.reply || existing?.conversation || "",
    hasDialogue: Boolean(latestDialogue || existing?.hasDialogue), autoCreated: false,
    suggestion: buildMemorySuggestion({ mood, obstacle, completion, nextStep }),
    createdAt: existing?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  // A saved design remains editable after a downgrade. Only Pro can apply a new one.
  const choice = stationeryChoice();
  if (choice === "ruled") delete memory.stationery;
  else if (diaryPatterns.includes(choice) && canUseDiaryStationery()) memory.stationery = choice;
  if (!canUseDiaryStationery() && pricingPolicy?.keepOwnedDiaryDecorations) {
    memory.decorations = pricingPolicy.keepOwnedDiaryDecorations(memory.decorations, existing?.decorations);
  }
  delete memory.sticker;
  if (window.DiaryInk) {
    const ink = window.DiaryInk.get();
    if (ink.length) memory.ink = ink;
    else delete memory.ink;
  }
  const firstDiary = bundle.state.dailyMemories.every((item) => item.autoCreated);
  const growth = normalizeOllieGrowthState(bundle.state);
  const writingReward = date === getTodayKey() && growth.lastWritingDate !== date &&
    isDiaryEntry(memory) && (!existing || !isDiaryEntry(existing));
  if (writingReward) bundle.state.ollieGrowthState = { ...growth, lastWritingDate: date };
  bundle.state.dailyMemories = [...bundle.state.dailyMemories.filter((item) => item.id !== memory.id), memory];
  try { savePlanBundleState(bundle.state); }
  catch (error) {
    memorySaveHint.textContent = error.message || "저장하지 못했어요. 작성한 내용은 그대로 두었으니 다시 시도해 주세요.";
    memorySaveHint.focus({ preventScroll: true });
    return;
  }
  diaryDrafts.delete(diaryDraftKey());
  delete memoryForm.dataset.editingMemoryId;
  trackCompanionEvent("daily_memory_saved", { day: memory.day, mood, completion, obstacle });
  if (firstDiary) sendFunnelEvent(`first_diary_${visitSource}`);
  if (writingReward) addCompanionXp(3, "ready");
  showToast(writingReward ? "다이어리를 저장했어요 · 올리와의 관계 +3 XP" : "다이어리를 저장했어요");
  renderExecutionPage(getPlanBundle());
  memorySaveHint.textContent = "저장 완료";
  memorySaveHint.classList.add("is-saved");
  memorySaveHint.focus({ preventScroll: true });
});

memoryList?.addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-memory-edit]");
  const deleteButton = event.target.closest("[data-memory-delete]");
  if (editButton) {
    const state = getExecutionState();
    const memory = (state.dailyMemories || []).find((item) => item.id === editButton.dataset.memoryEdit);
    if (!memory) return;
    const key = diaryDraftKey(memoryDateKey(memory));
    if (!diaryDrafts.has(key)) diaryDrafts.set(key, { ...memory });
    selectDiaryDate(memoryDateKey(memory));
    if (memoryOptionalDetails) memoryOptionalDetails.open = true;
    focusDiaryWriting();
    showToast("기록을 다시 펼쳤어요 · 고친 뒤 저장하면 같은 날짜에 업데이트돼요");
    return;
  }
  if (deleteButton) {
    const state = getExecutionState();
    const memory = (state.dailyMemories || []).find((item) => item.id === deleteButton.dataset.memoryDelete);
    if (!memory || !window.confirm(`“${memory.title || formatMemoryDate(memory.createdAt)}”${memory.ink?.length ? " 글·손글씨·감정 기록" : " 글·감정 기록"}을 지울까요? 사진은 사진 영역에서 별도로 지울 수 있어요.`)) return;
    state.dailyMemories = (state.dailyMemories || []).filter((item) => item.id !== memory.id);
    try { savePlanBundleState(state); }
    catch (error) { showToast(error.message || "기록을 지우지 못했어요."); return; }
    diaryDrafts.delete(diaryDraftKey(memoryDateKey(memory)));
    if (memoryForm.dataset.editingMemoryId === memory.id) delete memoryForm.dataset.editingMemoryId;
    showToast("다이어리 기록을 지웠어요");
    renderExecutionPage(getPlanBundle());
    return;
  }
  const button = event.target.closest("[data-memory-apply]");
  if (!button) return;
  const state = getExecutionState();
  const memory = (state.dailyMemories || []).find((item) => item.id === button.dataset.memoryApply);
  if (!memory?.suggestion) return;
  appendRevisionRequest(memory.suggestion, "추억 카드에서 찾은 단서를 계획 수정 요청에 담았어요.");
  trackCompanionEvent("memory_insight_applied", { memoryId: memory.id });
  showToast("추억 카드의 제안을 옮겼어요 · AI 변경안 만들기를 눌러 확인해 주세요");
  setPlanScreen("editor", { scroll: false, focus: false });
  document.querySelector("#tab-plan")?.click();
  window.setTimeout(() => {
    const editor = document.querySelector("#journeyPlanEditor");
    editor?.scrollIntoView({ behavior: "smooth", block: "start" });
    editor?.classList.add("memory-revision-arrival");
    planRevisionRequest?.focus({ preventScroll: true });
    window.setTimeout(() => editor?.classList.remove("memory-revision-arrival"), 1800);
  }, 140);
});

function renderRecoveryPrompt(state, selectedCompletion) {
  if (!recoveryCard) return;
  const notice = state.rolloverNotice;
  const shouldShow = Boolean(notice && selectedCompletion.percent < 100);
  recoveryCard.hidden = !shouldShow;
  if (recoverySummary && notice) {
    recoverySummary.textContent = "원래 계획을 다 하지 않아도 괜찮아요. 지금 가능한 크기로 다시 이어가요.";
  }
  // 놓친 일정이 보이는 날에는 올리가 하루 한 번 먼저 위로를 건넨다 (자책 방지 · 재시작 유도)
  if (shouldShow) triggerOllieCheer("comfort", { missedCount: notice.missedCount });
}

function renderCompanionExperience(bundle, day = ollieDay(bundle)) {
  const journey = ollieJourney(bundle, day.date);
  const stage = getCompanionStage(journey.percent);
  const companionState = getCompanionState();
  const touchedToday = companionState.lastTouchedDate === day.date;
  const tired = companionState.lastEnergyCheckInDate === day.date
    ? companionState.energy === "tired" : isLowMemoryMood(day.memory?.mood);
  const copy = getCompanionCopy(day, journey, tired);
  const growthState = normalizeOllieGrowthState(bundle.state);
  ollieGrowthMilestones.forEach((milestone) => {
    const reached = milestone.hasAttribute("data-growth-milestone")
      ? Boolean(growthState.firstFruitAt || journey.streak)
      : milestone.hasAttribute("data-growth-recovery")
        ? Boolean(growthState.recoveredAt)
        : growthState.completedActionCount >= Number(milestone.dataset.growthCount || 0);
    milestone.classList.toggle("is-grown", reached);
    milestone.setAttribute("aria-current", reached ? "step" : "false");
  });

  const ollieMoodImage = tired ? "assets/ollie-comfort.webp"
    : day.completed && day.completed === day.total ? "assets/ollie-celebrate.webp"
    : touchedToday || day.memory ? "assets/ollie-happy.webp" : "assets/ollie-action.webp";
  if (companionName) companionName.textContent = companionState.name || "올리";
  setImageSource(companionHomeImage, ollieMoodImage);
  setImageSource(executionCompanion, ollieMoodImage);
  if (companionMoodLine) companionMoodLine.textContent = copy.line;
  if (companionMessage) companionMessage.textContent = copy.message;
  renderBondProgress(companionState);
  if (companionStage) companionStage.textContent = stage.title;
  if (companionMood) companionMood.textContent = copy.mood;
  if (companionDays) companionDays.textContent = `${journey.activeDays}일`;
  if (bondUnlockDescription) bondUnlockDescription.textContent = "일기와 할 일로 관계가 자라요. 아래 지도는 지금 목표의 전체 할 일을 기준으로 움직여요.";
  if (touchCompanionButton) touchCompanionButton.textContent = touchedToday ? "한 번 더 쓰다듬기" : "오늘 쓰다듬기 · XP +5";
  if (executionCompanionText) executionCompanionText.textContent = copy.activity || copy.message;
  if (executionCompanionPath) executionCompanionPath.textContent = journey.streak
    ? `목표 ${journey.streak}회 연속 실천 · ${stage.title}` : "작은 방 → 산책길 → 숲 → 별빛 언덕 → 별꽃 정원";
  renderJourneyMap(journey, bundle.plan.goal);
}

function renderBondProgress(companionState) {
  const xpNeed = getXpRequirement(companionState.level);
  const xpPercent = Math.min(100, Math.round(companionState.xp / xpNeed * 100));
  const bondInfo = getCompanionBondInfo(companionState);
  const nextBond = getCompanionBondInfo({ level: companionState.level + 1 });
  if (companionLevel) companionLevel.textContent = `Lv. ${companionState.level}`;
  if (companionXpBar) companionXpBar.style.width = xpPercent + "%";
  if (executionCompanionTitle) executionCompanionTitle.textContent = `${bondInfo.name} 올리`;
  if (companionNextGrowth) companionNextGrowth.textContent = bondInfo.name;
  if (bondLevelName) bondLevelName.textContent = bondInfo.name;
  if (bondXpText) bondXpText.textContent = `${companionState.xp} / ${xpNeed} XP`;
  if (bondXpBar) bondXpBar.style.width = xpPercent + "%";
  if (bondNextUnlock) bondNextUnlock.textContent = nextBond === bondInfo
    ? `레벨 ${companionState.level + 1}까지 ${xpNeed - companionState.xp} XP`
    : `${nextBond.name}까지 ${xpNeed - companionState.xp} XP`;
}

function renderPlanPreview(planText, pendingPlanText = "", pendingRevisionSummary = {}) {
  if (!planPreviewList) return;

  const tasks = parsePlanText(planText, "오늘 첫 행동 정하기").slice(0, 6);
  const pendingTasks = pendingPlanText ? parsePlanText(pendingPlanText, "오늘 첫 행동 정하기").slice(0, 10) : [];
  planPreviewList.innerHTML = "";

  if (pendingTasks.length) {
    const summary = document.createElement("article");
    summary.className = "proposal-summary";
    const label = document.createElement("span");
    const title = document.createElement("strong");
    const detail = document.createElement("p");

    label.textContent = "변경안";
    title.textContent = "올리가 이렇게 바꿔봤어요";
    detail.textContent = pendingTasks.map((task) => task.replace(/^수정 요청 반영:\s*/, "")).slice(0, 3).join(" · ");
    summary.append(label, title, detail);

    const summaryItems = [
      ["목표 연결", pendingRevisionSummary.goalAlignment],
      ["자원·진행", pendingRevisionSummary.resourcePlan || pendingRevisionSummary.materialPlan],
      ["시간 배분", pendingRevisionSummary.timePlan],
      ["주간 리듬", pendingRevisionSummary.weeklyRule],
    ].filter(([, value]) => String(value || "").trim());
    if (summaryItems.length) {
      const list = document.createElement("ul");
      list.className = "proposal-detail-grid";
      summaryItems.forEach(([itemLabel, value]) => {
        const item = document.createElement("li");
        const small = document.createElement("small");
        const copy = document.createElement("b");
        small.textContent = itemLabel;
        copy.textContent = value;
        item.append(small, copy);
        list.append(item);
      });
      summary.append(list);
    }
    planPreviewList.append(summary);
  }

  const displayedTasks = pendingTasks.length ? pendingTasks : tasks;
  displayedTasks.forEach((task, index) => {
    const item = document.createElement("article");
    const day = document.createElement("span");
    const title = document.createElement("strong");
    const detail = document.createElement("p");

    day.textContent = pendingTasks.length ? `새 ${index + 1}` : `D${index + 1}`;
    title.textContent = task.replace(/^수정 요청 반영:\s*/, "요청 반영");
    detail.textContent = pendingTasks.length
      ? "적용 예정 항목입니다. 아래 적용하기를 누르기 전까지 현재 계획은 바뀌지 않아요."
      : index === 0
        ? "AI가 가장 먼저 반영할 실행 기준입니다."
        : "완료 기준과 최소 성공 기준을 함께 잡습니다.";
    item.append(day, title, detail);
    planPreviewList.append(item);
  });
}

function renderPlanRoadmap(plan) {
  if (!planRoadmapList) return;
  const phases = Array.isArray(plan?.fullSchedule)
    ? plan.fullSchedule
    : Array.isArray(plan?.aiPreview?.fullSchedule)
      ? plan.aiPreview.fullSchedule
      : [];
  const visible = phases.slice(0, 5);
  if (!visible.length) {
    const item = document.createElement("li");
    const marker = document.createElement("b");
    const title = document.createElement("strong");
    const detail = document.createElement("small");
    marker.textContent = "지금 여기";
    title.textContent = plan?.firstAction || "오늘의 첫 행동";
    detail.textContent = "현재 실행부터 시작해 큰 길을 이어가요.";
    item.append(marker, title, detail);
    planRoadmapList.replaceChildren(item);
    return;
  }
  planRoadmapList.replaceChildren(...visible.map((phase, index) => {
    const item = document.createElement("li");
    const marker = document.createElement("b");
    const title = document.createElement("strong");
    const detail = document.createElement("small");
    marker.textContent = index === 0 ? "지금 여기" : String(phase.days || `${index + 1}단계`);
    title.textContent = String(phase.focus || phase.phase || `${index + 1}단계`);
    detail.textContent = String(phase.successMetric || "완료 기준을 확인해요.");
    item.classList.toggle("is-current", index === 0);
    item.append(marker, title, detail);
    return item;
  }));
}

function updateRevisionButtonState() {
  if (!regeneratePlanButton || !planRevisionRequest) return;

  const hasRequest = planRevisionRequest.value.trim().length > 0 || hasRevisionDetails();
  regeneratePlanButton.disabled = !hasRequest;
  if (planEditorMessage && !hasRequest) {
    planEditorMessage.textContent = "바꾸고 싶은 내용을 한 가지 이상 적으면 적용 전 변경안을 만들 수 있어요.";
  }
}

function renderDailyCoach(state, selectedCompletion) {
  if (!dailyCoachTitle || !dailyCoachMessage) return;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = yesterday.toLocaleDateString("en-CA");
  const memories = Array.isArray(state.dailyMemories) ? state.dailyMemories : [];
  const yesterdayMemory = [...memories]
    .reverse()
    .find((memory) => memory.diaryDate === yesterdayKey || String(memory.id || "").startsWith(yesterdayKey));

  const dailyMessages = [
    { title: "오늘의 첫 체크가 이번 주의 방향을 만들어요.", message: "가장 먼저 보이는 일정 하나를 끝내고, 나머지는 그다음에 생각해도 충분해요.", image: "assets/ollie-action.webp" },
    { title: "시작한 순간부터 오늘 계획은 이미 움직이고 있어요.", message: "완벽한 시간보다 정해둔 시간에 첫 일정을 여는 것이 더 중요해요.", image: "assets/ollie-thinking.webp" },
    { title: "중간에 속도가 달라도, 체크한 기록은 사라지지 않아요.", message: "지금 가능한 일정부터 완료하고 어려웠던 항목은 올리에게 알려주세요.", image: "assets/ollie-comfort.webp" },
    { title: "오늘의 한 번이 목표까지 가는 리듬을 만들어요.", message: "타이머를 켜고 첫 일정에만 집중하면 다음 행동이 훨씬 선명해져요.", image: "assets/ollie-action.webp" },
    { title: "이번 주에 쌓은 실행을 오늘 한 칸 더 이어가요.", message: "남은 일정 수보다 지금 체크할 수 있는 한 가지를 먼저 골라보세요.", image: "assets/ollie-celebrate.webp" },
    { title: "오늘은 유지하는 것만으로도 충분히 좋은 실행이에요.", message: "가장 중요한 일정 하나를 지키고, 다음 주에 이어갈 기록을 남겨보세요.", image: "assets/ollie-comfort.webp" },
    { title: "오늘의 기록이 다음 주 계획을 더 정확하게 만들어요.", message: "완료 여부와 기분을 남기면 올리가 다음 스케줄의 시간과 난이도를 맞출게요.", image: "assets/ollie-thinking.webp" },
  ];

  let copy = dailyMessages[new Date().getDay()];
  let kicker = "OLLIE COACH · 오늘의 응원";

  if (yesterdayMemory) {
    kicker = "OLLIE COACH · 어제 기록을 읽었어요";
    const nextStep = String(yesterdayMemory.nextStep || "").trim();
    const obstacle = yesterdayMemory.obstacle || "none";

    if (nextStep) {
      copy = {
        title: `어제 정한 “${nextStep}”부터 시작해 볼까요?`,
        message: `어제의 실행률은 ${Number(yesterdayMemory.completion || 0)}%였어요. 오늘은 스케줄의 첫 행동으로 연결해 흐름을 이어가요.`,
        image: "assets/ollie-action.webp",
      };
    } else if (obstacle === "time") {
      copy = { title: "어제 시간이 부족했으니, 오늘은 중요한 일정부터 지켜요.", message: "첫 일정에 타이머를 맞추고 끝낸 뒤 남은 시간에 따라 다음 일정을 선택해도 괜찮아요.", image: "assets/ollie-thinking.webp" };
    } else if (obstacle === "energy" || isLowMemoryMood(yesterdayMemory.mood)) {
      copy = { title: "어제 마음이 무거웠던 만큼, 오늘은 첫 일정 하나에 집중해요.", message: "컨디션을 확인하면서 한 가지를 완료하고, 힘이 남으면 다음 일정으로 넘어가요.", image: "assets/ollie-comfort.webp" };
    } else if (obstacle === "difficulty") {
      copy = { title: "어제 어려웠던 일은 오늘 완료 기준부터 확인해요.", message: "한 번에 전부 하려 하지 말고, 스케줄에 적힌 시간과 분량까지만 끝내보세요.", image: "assets/ollie-thinking.webp" };
    } else if (Number(yesterdayMemory.completion || 0) >= 80) {
      copy = { title: "어제 만든 좋은 흐름을 오늘도 같은 순서로 이어가요.", message: "잘 맞았던 실행 시간과 순서를 유지하면 오늘의 체크도 자연스럽게 쌓일 거예요.", image: "assets/ollie-celebrate.webp" };
    } else {
      copy = { title: "어제 남긴 기록 덕분에 오늘의 시작점이 선명해졌어요.", message: "가장 먼저 보이는 일정 하나부터 가볍게 체크해보세요.", image: "assets/ollie-action.webp" };
    }
  }

  if (!selectedCompletion.total) {
    kicker = "OLLIE COACH · 계획된 휴식일";
    copy = { title: "오늘은 쉬어도 계획대로 가고 있어요.", message: "선택한 학습 가능 요일에 맞춰 비워둔 날이에요. 다음 학습일에 사용할 교재만 확인해 두세요.", image: "assets/ollie-comfort.webp" };
  } else if (selectedCompletion.completed === selectedCompletion.total) {
    kicker = "OLLIE COACH · 오늘 일정 완료";
    copy = { title: "오늘 스케줄을 모두 해냈어요. 이 흐름을 올리가 기억할게요!", message: "오늘의 기분과 잘된 점을 추억 카드에 남기면 내일 계획을 더 정확하게 맞출 수 있어요.", image: "assets/ollie-celebrate.webp" };
  }

  // 오늘 이미 전한 올리의 축하·위로가 있으면 코치 카드에 유지한다 (새로고침·재렌더에도 사라지지 않게)
  const cheerState = readCheerState();
  const activeCheerType =
    selectedCompletion.total && selectedCompletion.completed === selectedCompletion.total && cheerState.celebrate
      ? "celebrate"
      : state.rolloverNotice && selectedCompletion.percent < 100 && cheerState.comfort
        ? "comfort"
        : "";
  if (activeCheerType) {
    kicker = cheerKicker(activeCheerType);
    copy = {
      title: cheerState[activeCheerType].headline,
      message: cheerState[activeCheerType].reply,
      image: cheerImage(activeCheerType),
    };
  }

  if (dailyCoachKicker) dailyCoachKicker.textContent = kicker;
  dailyCoachTitle.textContent = copy.title;
  dailyCoachMessage.textContent = copy.message;
  setImageSource(dailyCoachImage, copy.image);
}

let renderedTodayDateKey = "";

function renderExecutionPage(bundle) {
  if (!executionGoal) return;

  const { plan, planText, schedule, state } = bundle;
  document.body.dataset.hasPlan = String(Boolean(plan.goal));
  document.body.dataset.manualGoal = String(plan.planSource === "diary-manual" && !planText.trim() && !schedule.some((day) => day.tasks.length));
  renderPlanPage(selectedPlanPage || (plan.goal && plan.planSource !== "diary-manual" ? "schedule" : "goal"));
  const { dayPlan: todayDayPlan } = getTodayPlanContext(bundle);
  if (!todayDayPlan) return;
  const todayCompletion = getDayCompletion(todayDayPlan, state.checkedByDay);
  const today = ollieDay(bundle);
  renderedTodayDateKey = getTodayKey();

  if (planEditor && planEditor.value !== planText) planEditor.value = planText;
  renderPlanRoadmap(plan);
  renderPlanPreview(planText, state.pendingPlanText || "", state.pendingRevisionSummary || {});
  const visibleRevisionRequest = state.pendingRevisionRequest || state.revisionRequest || "";
  if (planRevisionRequest && document.activeElement !== planRevisionRequest && planRevisionRequest.value !== visibleRevisionRequest) {
    planRevisionRequest.value = visibleRevisionRequest;
  }
  if (!revisionDetailDraftLoaded) {
    populateRevisionDetails(Object.keys(state.pendingRevisionDetails || {}).length ? state.pendingRevisionDetails : state.revisionDetails, plan.goal);
    revisionDetailDraftLoaded = true;
  }
  updateRevisionButtonState();
  if (planStatusBadge) planStatusBadge.textContent = state.pendingPlanText ? "변경안 대기" : state.status || "AI 제안";
  if (acceptPlanButton) acceptPlanButton.disabled = !state.pendingPlanText;
  if (keepPlanButton) keepPlanButton.disabled = !state.pendingPlanText;
  if (reviseAgainButton) reviseAgainButton.disabled = false;
  if (planReviewStep) planReviewStep.hidden = !state.pendingPlanText;
  executionGoal.textContent = plan.goal;
  const isRestDay = todayDayPlan.tasks.length === 0;
  scheduleModeButtons.forEach((button) => {
    const isActive = button.dataset.scheduleMode === todayDayPlan.scheduleMode;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
    button.disabled = isRestDay;
  });
  if (todayOrderHint) {
    todayOrderHint.textContent = todayDayPlan.scheduleMode === "priority"
      ? "✣ 일정을 길게 누르거나 이동 손잡이를 끌어 우선순위를 바꿔보세요."
      : "✣ 시작 시간을 눌러 오늘 상황에 맞게 바로 조정할 수 있어요.";
  }
  if (completeTodayButton) {
    const isDayComplete = !isRestDay && todayCompletion.percent === 100;
    completeTodayButton.disabled = isRestDay || isDayComplete;
    completeTodayButton.textContent = isRestDay ? "오늘은 계획된 휴식일" : isDayComplete ? "오늘 계획 완료" : "오늘 계획 한 번에 완료";
  }

  renderCalendar(schedule, state, plan);
  renderPlanOverview(plan, schedule, state);
  renderWeeklyPlan(schedule, plan, state);
  renderDailyCoach(state, today);
  renderRecoveryPrompt(state, today);
  renderCompanionExperience(bundle, today);
  renderMemoryCards({ selectedCompletion: { total: today.total, completed: today.completed, percent: today.percent } });
}

const themes = {
  buddy: {
    title: "목표 메이트 올리",
    path: "작은 방 → 산책길 → 숲 → 별빛 언덕",
    text: "올리는 계획이 커졌을 때 다시 시작할 수 있는 크기로 줄여주는 여정 파트너입니다.",
    image: "assets/ollie-action.webp",
    alt: "목표 메이트 올리",
  },
};

function applyExecutionTheme(themeName) {
  const theme = themes[themeName] || themes.buddy;
  executionThemeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.theme === themeName);
  });

  if (executionCompanion) {
    setImageSource(executionCompanion, theme.image);
    executionCompanion.alt = theme.alt;
  }
  if (executionCompanionTitle) executionCompanionTitle.textContent = theme.title;
  if (executionCompanionPath) executionCompanionPath.textContent = theme.path;
  if (executionCompanionText) {
    executionCompanionText.textContent = `${theme.text} 오늘 계획을 모두 완료하면 내일 모습이 조금 더 달라집니다.`;
  }

  try {
    localStorage.setItem("omwExecutionTheme", themeName);
  } catch (error) {
    console.warn("Unable to save execution theme", error);
  }
}

function initializeExecutionPage() {
  if (!executionGoal) return;

  restoreFocusSession();
  delete focusTaskSelect.dataset.context;
  const bundle = getPlanBundle();
  renderExecutionPage(bundle);

  let savedTheme = "buddy";
  try {
    savedTheme = localStorage.getItem("omwExecutionTheme") || "buddy";
  } catch (error) {
    savedTheme = "buddy";
  }
  if (savedTheme !== "buddy") savedTheme = "buddy";
  applyExecutionTheme(savedTheme);

}

function refreshTodayAfterDateChange() {
  const todayKey = getTodayKey();
  if (!renderedTodayDateKey || renderedTodayDateKey === todayKey) return;
  renderExecutionPage(getPlanBundle());
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshTodayAfterDateChange();
});
window.addEventListener("focus", refreshTodayAfterDateChange);

planOpenDetailButton?.addEventListener("click", () => {
  setPlanScreen("detail");
  trackCompanionEvent("plan_detail_opened");
});

planOpenEditorButton?.addEventListener("click", (event) => {
  openPlanAdjust("remaining", event.currentTarget);
  trackCompanionEvent("plan_adjust_opened");
});

openPlanAdjustButton?.addEventListener("click", (event) => openPlanAdjust("today", event.currentTarget));
closePlanAdjustButton?.addEventListener("click", closePlanAdjust);
planAdjustOverlay?.addEventListener("click", closePlanAdjust);
planAdjustScopeButtons.forEach((button) => button.addEventListener("click", () => setPlanAdjustScope(button.dataset.planAdjustScope)));
planAiAdjustButton?.addEventListener("click", () => {
  closePlanAdjust();
  setPlanScreen("editor");
  document.querySelector("#tab-plan")?.click();
  trackCompanionEvent("plan_editor_opened");
});
planDirectAdjustButton?.addEventListener("click", () => {
  const bundle = getPlanBundle();
  if (activePlanAdjustScope === "today") {
    const day = activePlanAdjustAnchorDay;
    const dayPlan = bundle.schedule[day - 1];
    const checked = bundle.state.checkedByDay[String(day)] || [];
    const nextIndex = dayPlan?.tasks.findIndex((task, index) => !checked[index]) ?? -1;
    if (nextIndex >= 0) {
      openTaskEditor(day, dayPlan.tasks[nextIndex]._taskKey);
      trackCompanionEvent("plan_direct_edit_opened", { scope: activePlanAdjustScope });
      return;
    }
  }
  closePlanAdjust();
  activePlanRange = activePlanAdjustScope === "remaining" ? "all" : "week";
  planRangeButtons.forEach((button) => {
    const active = button.dataset.planRange === activePlanRange;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderPlanScheduleList(bundle.schedule, bundle.plan, bundle.state);
  // 일정 목록은 이제 '전체 일정' 서브뷰에 있다.
  setPlanScreen("detail");
  document.querySelector("#tab-plan")?.click();
  trackCompanionEvent("plan_direct_edit_opened", { scope: activePlanAdjustScope });
});

planRangeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activePlanRange = button.dataset.planRange === "all" ? "all" : "week";
    planRangeButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    const bundle = getPlanBundle();
    renderPlanScheduleList(bundle.schedule, bundle.plan, bundle.state);
  });
});

[executionChecklist, planScheduleList].forEach((container) => {
  container?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-task][data-edit-day]");
    if (button) openTaskEditor(button.dataset.editDay, button.dataset.editTask);
  });
});

closeTaskEditButton?.addEventListener("click", closeTaskEditor);
taskEditOverlay?.addEventListener("click", closeTaskEditor);
taskEditScopeInputs.forEach((input) => input.addEventListener("change", () => {
  resetTaskEditPreview();
  syncTaskEditScopeHint();
}));
taskEditForm?.addEventListener("input", (event) => {
  if (event.target?.name === "taskEditScope") return;
  resetTaskEditPreview();
});
taskEditForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (taskEditMutationPending) return;
  const day = String(taskEditDay?.value || "");
  const key = String(taskEditKey?.value || "");
  const targetDay = String(taskEditTargetDay?.value || day);
  const scope = selectedTaskEditScope();
  const bundle = getPlanBundle();
  const dayPlan = bundle.schedule[Number(day) - 1];
  const taskIndex = dayPlan?.tasks.findIndex((task) => task._taskKey === key) ?? -1;
  if (!dayPlan || taskIndex < 0 || (bundle.state.checkedByDay[day] || [])[taskIndex]) {
    showToast("완료되었거나 찾을 수 없는 일정은 수정하지 않았어요.");
    return;
  }
  if (scope === "remaining") {
    openPlanAdjust("remaining");
    return;
  }
  if (targetDay !== day && scope !== "task") {
    showToast("날짜 이동은 ‘이 일정만’ 범위에서 먼저 적용해 주세요.");
    return;
  }
  const sourceTask = dayPlan.tasks[taskIndex];
  const editValues = {
    text: taskEditName?.value.trim() || sourceTask.text,
    time: taskEditTime?.value || sourceTask.time,
    durationMinutes: Math.max(5, Math.min(360, Number(taskEditDuration?.value) || 15)),
    sourceReference: sourceTask.sourceReference || "",
    quantityOrRange: taskEditRange?.value.trim() || "",
    completionRule: taskEditRule?.value.trim() || "정한 분량을 끝내면 완료",
    recurrenceGroupId: sourceTask.recurrenceGroupId || "",
  };
  const recurrenceTargets = [];
  if (scope === "recurrence" && sourceTask.recurrenceGroupId) {
    bundle.schedule.slice(Math.max(0, Number(day) - 1)).forEach((candidateDay) => {
      const checked = bundle.state.checkedByDay[String(candidateDay.day)] || [];
      candidateDay.tasks.forEach((candidate, index) => {
        if (candidate.recurrenceGroupId === sourceTask.recurrenceGroupId && !checked[index]) {
          recurrenceTargets.push({ day: candidateDay.day, key: candidate._taskKey });
        }
      });
    });
    const previewSignature = JSON.stringify({ day, key, scope, editValues, recurrenceTargets });
    if (taskEditPreviewSignature !== previewSignature) {
      taskEditPreviewSignature = previewSignature;
      if (taskEditPreviewMessage) {
        taskEditPreviewMessage.textContent = `완료하지 않은 같은 반복 일정 ${recurrenceTargets.length}개를 현재 회차부터 바꿉니다. 완료 기록은 변경하지 않습니다.`;
      }
      if (taskEditPreview) taskEditPreview.hidden = false;
      if (taskEditSubmitButton) taskEditSubmitButton.textContent = "확인한 변경 적용";
      return;
    }
  }
  taskEditMutationPending = true;
  if (taskEditSubmitButton) {
    taskEditSubmitButton.disabled = true;
    taskEditSubmitButton.setAttribute("aria-busy", "true");
  }
  try {
    const editsByDay = { ...(bundle.state.taskEditsByDay || {}) };
    bundle.state.undoSnapshot = snapshotExecutionState(bundle.state, "task-edit");
    if (targetDay !== day) {
      const hiddenByDay = { ...(bundle.state.hiddenTaskKeysByDay || {}) };
      hiddenByDay[day] = [...new Set([...(hiddenByDay[day] || []), key])];
      const customByDay = { ...(bundle.state.customTasksByDay || {}) };
      customByDay[targetDay] = [
        ...(customByDay[targetDay] || []),
        { ...editValues, id: `moved-${key}-${Date.now()}`, custom: true, movedFromDay: Number(day) },
      ];
      bundle.state.hiddenTaskKeysByDay = hiddenByDay;
      bundle.state.customTasksByDay = customByDay;
    } else if (scope === "recurrence" && sourceTask.recurrenceGroupId) {
      recurrenceTargets.forEach((target) => {
        const dayKey = String(target.day);
        editsByDay[dayKey] = { ...(editsByDay[dayKey] || {}), [target.key]: editValues };
      });
    } else {
      editsByDay[day] = { ...(editsByDay[day] || {}), [key]: editValues };
    }
    bundle.state.taskEditsByDay = editsByDay;
    bundle.state.status = "직접 편집";
    savePlanBundleState(bundle.state);
    resetTaskEditPreview();
    closeTaskEditor();
    const refreshed = getPlanBundle();
    renderExecutionPage(refreshed);
    await saveAccountStateToServer();
    showPlanUndo(targetDay !== day
      ? "일정을 다른 날짜로 옮겼어요. 완료 기록은 그대로 유지됩니다."
      : scope === "recurrence"
        ? "같은 반복 일정의 남은 회차를 수정했어요."
        : "이 일정만 수정했어요. 다른 날짜는 그대로예요.");
  } finally {
    taskEditMutationPending = false;
    if (taskEditSubmitButton) {
      taskEditSubmitButton.disabled = false;
      taskEditSubmitButton.removeAttribute("aria-busy");
    }
  }
});

skipTaskButton?.addEventListener("click", async () => {
  const day = String(taskEditDay?.value || "");
  const key = String(taskEditKey?.value || "");
  const bundle = getPlanBundle();
  const dayPlan = bundle.schedule[Number(day) - 1];
  const taskIndex = dayPlan?.tasks.findIndex((task) => task._taskKey === key) ?? -1;
  if (!dayPlan || taskIndex < 0 || (bundle.state.checkedByDay[day] || [])[taskIndex]) {
    showToast("완료되었거나 찾을 수 없는 일정은 건너뛰지 않았어요.");
    return;
  }
  bundle.state.undoSnapshot = snapshotExecutionState(bundle.state, "task-skip");
  const hiddenByDay = { ...(bundle.state.hiddenTaskKeysByDay || {}) };
  hiddenByDay[day] = [...new Set([...(hiddenByDay[day] || []), key])];
  bundle.state.hiddenTaskKeysByDay = hiddenByDay;
  bundle.state.status = "일정 건너뜀";
  savePlanBundleState(bundle.state);
  closeTaskEditor();
  renderExecutionPage(getPlanBundle());
  await saveAccountStateToServer();
  showPlanUndo("이 일정만 건너뛰었어요. 다른 날짜 일정은 그대로예요.");
});

planUndoButton?.addEventListener("click", async () => {
  const state = getExecutionState();
  const snapshot = state.undoSnapshot;
  if (!snapshot?.state) return;
  if (snapshot.planIdentity && snapshot.planIdentity !== state.planIdentity) {
    if (planUndoBanner) planUndoBanner.hidden = true;
    showToast("다른 계획의 변경은 되돌릴 수 없어요.");
    return;
  }
  saveExecutionState({ ...state, ...snapshot.state, undoSnapshot: null });
  if (planUndoBanner) planUndoBanner.hidden = true;
  const bundle = getPlanBundle();
  renderExecutionPage(bundle);
  await saveAccountStateToServer();
  showToast("직전 변경을 되돌렸어요.");
});

planBackButtons.forEach((button) => {
  button.addEventListener("click", () => setPlanScreen("home"));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || activePlanScreen === "home" || document.querySelector("#planSchedulePanel")?.hidden || document.querySelector("#view-plan")?.hidden) return;
  setPlanScreen("home");
});

scheduleModeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const context = requireCurrentRenderedToday();
    if (!context?.dayPlan?.tasks.length) return;
    const { bundle, dayPlan } = context;
    const dayKey = String(dayPlan.day);
    const nextMode = button.dataset.scheduleMode === "priority" ? "priority" : "time";
    if (dayPlan.scheduleMode === nextMode) return;

    bundle.state.scheduleModeByDay = {
      ...(bundle.state.scheduleModeByDay || {}),
      [dayKey]: nextMode,
    };
    if (nextMode === "priority" && !Array.isArray(bundle.state.taskOrderByDay?.[dayKey])) {
      bundle.state.taskOrderByDay = {
        ...(bundle.state.taskOrderByDay || {}),
        [dayKey]: dayPlan.tasks.map((task) => task._taskKey),
      };
    }
    savePlanBundleState(bundle.state);
    renderExecutionPage(getPlanBundle());
    showToast(nextMode === "priority" ? "우선순위 모드 · 길게 눌러 순서를 바꿀 수 있어요" : "시간순 모드 · 시작 시간을 직접 조정할 수 있어요");
    trackCompanionEvent("today_schedule_mode_changed", { day: dayPlan.day, mode: nextMode });
  });
});

function persistPriorityOrderFromDom({ focusTaskKey = "", announce = true } = {}) {
  if (!executionChecklist) return;
  const orderedKeys = [...executionChecklist.querySelectorAll(".task-row[data-task-key]")].map((row) => row.dataset.taskKey);
  if (!orderedKeys.length) return;
  const context = requireCurrentRenderedToday();
  if (!context?.dayPlan) return;
  const { bundle, dayPlan } = context;
  const dayKey = String(dayPlan.day);
  bundle.state.scheduleModeByDay = { ...(bundle.state.scheduleModeByDay || {}), [dayKey]: "priority" };
  bundle.state.taskOrderByDay = { ...(bundle.state.taskOrderByDay || {}), [dayKey]: orderedKeys };
  savePlanBundleState(bundle.state);
  renderExecutionPage(getPlanBundle());
  if (focusTaskKey) {
    [...executionChecklist.querySelectorAll(".task-row")]
      .find((row) => row.dataset.taskKey === focusTaskKey)
      ?.querySelector(".task-drag-handle")
      ?.focus();
  }
  if (announce) showToast("우선순위를 저장했어요 · 첫 번째 일정부터 시작해보세요");
  trackCompanionEvent("today_schedule_reordered", { day: dayPlan.day, taskCount: orderedKeys.length });
}

let priorityDragState = null;

function clearPriorityDragState({ restore = false } = {}) {
  if (!priorityDragState) return;
  window.clearTimeout(priorityDragState.timer);
  priorityDragState.row?.classList.remove("is-dragging");
  executionChecklist?.classList.remove("is-reordering");
  const shouldRestore = restore && priorityDragState.active;
  priorityDragState = null;
  if (shouldRestore) renderExecutionPage(getPlanBundle());
}

executionChecklist?.addEventListener("pointerdown", (event) => {
  if (executionChecklist.dataset.mode !== "priority" || event.button > 0) return;
  const row = event.target.closest(".task-row");
  if (!row) return;
  const handle = event.target.closest(".task-drag-handle");
  if (!handle && event.target.closest("input, button, select, textarea")) return;

  clearPriorityDragState();
  const activate = () => {
    if (!priorityDragState) return;
    priorityDragState.active = true;
    row.classList.add("is-dragging");
    executionChecklist.classList.add("is-reordering");
    try {
      row.setPointerCapture(event.pointerId);
    } catch (error) {
      // Pointer capture is an enhancement; reordering still works without it.
    }
    if (navigator.vibrate) navigator.vibrate(18);
  };
  priorityDragState = {
    row,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    active: false,
    moved: false,
    timer: window.setTimeout(activate, handle ? 0 : 460),
  };
});

executionChecklist?.addEventListener("pointermove", (event) => {
  const drag = priorityDragState;
  if (!drag || drag.pointerId !== event.pointerId) return;
  const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
  if (!drag.active) {
    if (distance > 10) clearPriorityDragState();
    return;
  }

  event.preventDefault();
  const targetRow = document.elementFromPoint(event.clientX, event.clientY)?.closest(".task-row");
  if (!targetRow || targetRow === drag.row || targetRow.parentElement !== executionChecklist) return;
  const targetRect = targetRow.getBoundingClientRect();
  if (event.clientY < targetRect.top + targetRect.height / 2) targetRow.before(drag.row);
  else targetRow.after(drag.row);
  drag.moved = true;
});

executionChecklist?.addEventListener("pointerup", (event) => {
  const drag = priorityDragState;
  if (!drag || drag.pointerId !== event.pointerId) return;
  const shouldPersist = drag.active && drag.moved;
  const focusTaskKey = drag.row.dataset.taskKey;
  clearPriorityDragState();
  if (shouldPersist) persistPriorityOrderFromDom({ focusTaskKey });
});

executionChecklist?.addEventListener("pointercancel", () => clearPriorityDragState({ restore: true }));
executionChecklist?.addEventListener("contextmenu", (event) => {
  if (executionChecklist.dataset.mode === "priority" && event.target.closest(".task-row")) event.preventDefault();
});

executionChecklist?.addEventListener("keydown", (event) => {
  const handle = event.target.closest(".task-drag-handle");
  if (!handle || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
  event.preventDefault();
  const row = handle.closest(".task-row");
  const sibling = event.key === "ArrowUp" ? row.previousElementSibling : row.nextElementSibling;
  if (!sibling) return;
  if (event.key === "ArrowUp") sibling.before(row);
  else sibling.after(row);
  persistPriorityOrderFromDom({ focusTaskKey: row.dataset.taskKey, announce: false });
});

executionChecklist?.addEventListener("change", (event) => {
  const timeInput = event.target.closest("[data-task-time]");
  if (timeInput) {
    const context = requireCurrentRenderedToday();
    if (!context?.dayPlan) return;
    const { bundle, dayPlan } = context;
    const dayKey = String(dayPlan.day);
    bundle.state.taskTimeByDay = { ...(bundle.state.taskTimeByDay || {}) };
    bundle.state.taskTimeByDay[dayKey] = {
      ...(bundle.state.taskTimeByDay[dayKey] || {}),
      [timeInput.dataset.taskTime]: timeInput.value,
    };
    savePlanBundleState(bundle.state);
    renderExecutionPage(getPlanBundle());
    showToast(timeInput.value ? `${timeInput.value}로 시간을 바꿨어요` : "시간을 비워두었어요 · 시간 미정으로 표시됩니다");
    trackCompanionEvent("today_task_time_changed", { day: dayPlan.day, hasTime: Boolean(timeInput.value) });
    return;
  }

  if (!event.target.classList.contains("execution-check")) return;

  const context = requireCurrentRenderedToday();
  if (!context?.dayPlan) return;
  const { bundle, dayPlan } = context;
  const selectedDay = String(dayPlan.day);
  const taskIndex = Number(event.target.dataset.taskIndex);
  const checked = bundle.state.checkedByDay[selectedDay] || Array(dayPlan.tasks.length).fill(false);
  const wasUnchecked = !checked[taskIndex];
  setTaskCheckedState(bundle.state, dayPlan, taskIndex, event.target.checked);
  const newlyRecorded = event.target.checked && wasUnchecked && recordTaskCompletion(bundle.state, dayPlan, taskIndex);
  const completionBonus = event.target.checked && wasUnchecked ? claimDailyCompletionBonus(bundle, getTodayKey()) : 0;
  savePlanBundleState(bundle.state);
  if (newlyRecorded || completionBonus) {
    addCompanionXp((newlyRecorded ? 10 : 0) + completionBonus, "happy");
    pulseCompanion();
    showOllieStarShower(dayPlan.tasks[taskIndex]?.text);
    celebrateCompletion({ dayCompleted: Boolean(completionBonus) && ollieDay(bundle).percent === 100 });
    showToast(`일정 하나를 완료했어요 · 올리가 ${(newlyRecorded ? 10 : 0) + completionBonus} XP를 받았어요`);
    trackCompanionEvent("task_completed", { day: dayPlan.day, taskIndex, completionBonus });
    if (newlyRecorded) {
      trackCompanionEvent("diary_created", { source: "action_completion" });
      trackCompanionEvent("ollie_growth_changed", { source: "action_completion" });
    }
  } else if (event.target.checked && wasUnchecked) {
    showToast("완료 상태를 다시 표시했어요 · XP는 중복 지급되지 않아요");
  }
  if (completionBonus) cheerCompletedDay(bundle);
  renderExecutionPage(bundle);
});

scheduleListToggle?.addEventListener("click", () => {
  if (!executionChecklist) return;
  executionChecklist.dataset.expanded = executionChecklist.dataset.expanded === "true" ? "false" : "true";
  renderExecutionPage(getPlanBundle());
});

completeTodayButton?.addEventListener("click", () => {
  const context = requireCurrentRenderedToday();
  if (!context?.dayPlan) return;
  const { bundle, dayPlan } = context;
  const selectedDay = String(dayPlan.day);
  const current = bundle.state.checkedByDay[selectedDay] || [];
  let newlyCompleted = 0;
  let restoredCompleted = 0;
  dayPlan.tasks.forEach((_, index) => {
    setTaskCheckedState(bundle.state, dayPlan, index, true);
    if (!current[index]) {
      if (recordTaskCompletion(bundle.state, dayPlan, index)) newlyCompleted += 1;
      else restoredCompleted += 1;
    }
  });
  const completionBonus = claimDailyCompletionBonus(bundle, getTodayKey());
  savePlanBundleState(bundle.state);
  if (newlyCompleted > 0 || completionBonus > 0) {
    const xpEarned = newlyCompleted * 10 + completionBonus;
    addCompanionXp(xpEarned, "happy");
    pulseCompanion();
    showOllieStarShower("오늘의 AI 스케줄");
    celebrateCompletion({ dayCompleted: Boolean(completionBonus) && ollieDay(bundle).percent === 100 });
    showToast(`실행 계획을 체크했어요 · 올리가 ${xpEarned} XP를 얻었어요`);
    trackCompanionEvent("all_day_completed", { day: dayPlan.day, newlyCompleted, completionBonus });
    if (newlyCompleted > 0) {
      trackCompanionEvent("diary_created", { source: "action_completion", count: newlyCompleted });
      trackCompanionEvent("ollie_growth_changed", { source: "action_completion", count: newlyCompleted });
    }
  } else if (restoredCompleted > 0) {
    showToast("오늘 계획의 완료 상태를 복원했어요 · XP는 중복 지급되지 않아요");
  }
  if (completionBonus) cheerCompletedDay(bundle);
  renderExecutionPage(bundle);
});

todayNotificationButton?.addEventListener("click", () => {
  showToast("새 알림이 없어요 · 오늘 일정에 집중해볼까요?");
});

addTodayScheduleButton?.addEventListener("click", openAddSchedule);
closeAddScheduleButton?.addEventListener("click", closeAddSchedule);
addScheduleOverlay?.addEventListener("click", closeAddSchedule);

addScheduleForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (addScheduleForm.dataset.submitting === "true") return;
  if (!addScheduleForm.reportValidity()) return;

  const context = requireCurrentRenderedToday();
  if (!context?.dayPlan) return;
  const { bundle, dayPlan: currentDayPlan } = context;
  const dayKey = String(currentDayPlan.day);
  const customTasksByDay = { ...(bundle.state.customTasksByDay || {}) };
  const tasks = Array.isArray(customTasksByDay[dayKey]) ? [...customTasksByDay[dayKey]] : [];
  const taskText = newScheduleName?.value.trim() || "";
  const taskTime = newScheduleTime?.value || "";
  if (!taskText) {
    showToast("일정 제목을 입력해 주세요");
    newScheduleName?.focus();
    return;
  }
  const isDuplicate = tasks.some(
    (task) => String(task.text || "").trim().toLocaleLowerCase("ko-KR") === taskText.toLocaleLowerCase("ko-KR") && String(task.time || "") === taskTime,
  );
  if (isDuplicate) {
    showToast("같은 시간에 같은 일정이 이미 있어요 · 제목이나 시간을 바꿔 주세요");
    newScheduleName?.focus();
    return;
  }
  const newTask = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    time: taskTime,
    durationMinutes: Math.max(5, Number(newScheduleDuration?.value) || 20),
    text: taskText,
    completionRule: newScheduleMemo?.value.trim() || "정한 시간만큼 실행하면 완료",
    custom: true,
  };
  addScheduleForm.dataset.submitting = "true";
  tasks.push(newTask);
  customTasksByDay[dayKey] = tasks;
  bundle.state.customTasksByDay = customTasksByDay;
  bundle.state.checkedTaskKeysByDay = { ...(bundle.state.checkedTaskKeysByDay || {}) };
  bundle.state.checkedTaskKeysByDay[dayKey] = {
    ...(bundle.state.checkedTaskKeysByDay[dayKey] || {}),
    [newTask.id]: false,
  };
  if (currentDayPlan.scheduleMode === "priority") {
    bundle.state.taskOrderByDay = { ...(bundle.state.taskOrderByDay || {}) };
    bundle.state.taskOrderByDay[dayKey] = [
      ...(bundle.state.taskOrderByDay[dayKey] || currentDayPlan.tasks.map((task) => task._taskKey)),
      newTask.id,
    ];
  }
  savePlanBundleState(bundle.state);
  closeAddSchedule();
  addScheduleForm.reset();
  renderExecutionPage(getPlanBundle());
  showToast("오늘 일정에 새 항목을 추가했어요");
  window.setTimeout(() => delete addScheduleForm.dataset.submitting, 0);
});

scheduleCalendar?.addEventListener("click", (event) => {
  const button = event.target.closest(".calendar-day");
  if (!button?.dataset.date) return;
  selectDiaryDate(button.dataset.date);
  focusDiaryTasks();
});

function focusDiaryTasks() {
  calendarDayDetailTitle?.focus({ preventScroll: true });
  calendarDayDetail?.scrollIntoView({ block: matchMedia("(max-width: 759px)").matches ? "start" : "nearest", behavior: "instant" });
}

function openDiaryTodayTasks() {
  if (getDiaryDate() !== getTodayKey()) selectDiaryDate(getTodayKey());
  showDiaryPage("day", { scroll: false });
  focusDiaryTasks();
}
document.querySelector("#diaryJumpToday")?.addEventListener("click", openDiaryTodayTasks);

function showDiaryPage(page, { scroll = true } = {}) {
  if (!diaryView) return;
  diaryView.dataset.diaryPage = page;
  diaryView.querySelectorAll("[data-diary-panel]").forEach((panel) => {
    panel.hidden = !panel.dataset.diaryPanel.split(" ").includes(page);
  });
  diaryView.querySelectorAll(".diary-page-nav button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.diaryPage === page));
  });
  if (scroll) window.scrollTo({ top: 0, behavior: "instant" });
}
function focusDiaryWriting() {
  if (diaryView?.hidden) document.querySelector("#tab-memory")?.click();
  showDiaryPage("day");
  memoryNote?.focus({ preventScroll: true });
}
diaryView?.querySelectorAll(".diary-page-nav button").forEach((button) => {
  button.addEventListener("click", () => showDiaryPage(button.dataset.diaryPage));
});
diaryView?.querySelectorAll("[data-diary-day-step]").forEach((button) => {
  button.addEventListener("click", () => selectDiaryDate(shiftDateKey(getDiaryDate(), Number(button.dataset.diaryDayStep))));
});
document.querySelector("#diaryOpenToday")?.addEventListener("click", () => {
  selectDiaryDate(getTodayKey());
  showDiaryPage("day");
});
document.querySelector("#diaryWriteSelected")?.addEventListener("click", focusDiaryWriting);
document.querySelector("[data-open-diary-calendar]")?.addEventListener("click", () => {
  window.requestAnimationFrame(() => {
    showDiaryPage("calendar");
    document.querySelector("#diaryOpenCalendar").focus({ preventScroll: true });
  });
});
document.querySelectorAll("button[data-plan-page], [data-plan-page-link]").forEach((button) => {
  button.addEventListener("click", () => {
    const page = button.dataset.planPage || button.dataset.planPageLink;
    openPlanHomePage(page);
    if (button.dataset.planPageLink) {
      document.querySelector(`button[data-plan-page="${page}"]`)?.focus();
    }
  });
});

function openLinkedPlanPage() {
  if (!diaryView) return;
  const page = { "#diaryGoalDetails": "goal", "#recordsPanel": "records" }[location.hash];
  if (page) openPlanHomePage(page);
}
window.addEventListener("DOMContentLoaded", openLinkedPlanPage);
window.addEventListener("hashchange", openLinkedPlanPage);

function retainPreviousPlanDays({ plan, schedule, state }) {
  if (!plan.goal) return;
  const start = getLocalDateKey(getPlanStartDate(plan, state));
  const today = getTodayKey();
  for (const day of schedule) {
    const date = shiftDateKey(start, day.day - 1);
    const checks = state.checkedByDay[day.day] || [];
    day.tasks.forEach((task, index) => {
      if (date >= today && !checks[index] && !task.custom) return;
      const tasks = state.diaryTasksByDate[date] ||= [];
      tasks.push({ id: crypto.randomUUID(), goalIdentity: getExecutionPlanIdentity(plan), archivedPlanTask: true,
        text: task.text, time: task.time, done: Boolean(checks[index]) });
    });
  }
}

function startGoalEditor(mode) {
  const plan = readExecutionPlan();
  const draft = getExecutionState().diaryGoal;
  const nextDraft = draft === plan.goal ? "" : draft;
  showGoalEditor(mode, mode === "edit" ? plan.goal : nextDraft);
  document.querySelector("#diaryGoalStatus").textContent = "";
  document.querySelector("#diaryGoalInput").focus();
}

document.querySelector("#editActiveGoalButton")?.addEventListener("click", () => startGoalEditor("edit"));
document.querySelector("#startNewGoalButton")?.addEventListener("click", () => startGoalEditor("new"));
function guestPlansForReset(scope) {
  if (!scope.startsWith("user:")) return [];
  const guestScopes = new Set([getAccountStorageScope(null)]);
  const pending = readPendingPlanChoice();
  if (pending?.targetScope === scope && pending.guestScope?.startsWith("anonymous:")) guestScopes.add(pending.guestScope);
  const targets = [];
  for (const guestScope of guestScopes) {
    for (const key of [accountSnapshotKey(guestScope), LEGACY_ACCOUNT_STORAGE_SNAPSHOT_PREFIX + guestScope]) {
      const raw = localStorage.getItem(key);
      const snapshot = safeJsonParse(raw, null);
      if (!isPlainObject(snapshot)) continue;
      const plan = describePlanForChoice(snapshot.omwExecutionPlan);
      const shadow = describePlanForChoice(snapshot[EXECUTION_LEDGER_PLAN_KEY]);
      let goal = plan?.goal || shadow?.goal;
      if (!goal) {
        const state = safeJsonParse(snapshot.omwExecutionState, null);
        const hasGoalTasks = state?.goalTaskPeriods?.length || Object.values(state?.diaryTasksByDate || {}).some((tasks) =>
          Array.isArray(tasks) && tasks.some((task) => task?.goalIdentity));
        goal = state?.diaryGoal || (hasGoalTasks && "이전 목표에 연결된 할 일");
      }
      if (goal) targets.push({ guestScope, key, raw, snapshot, goal, identity: plan?.identity || shadow?.identity || goal });
    }
  }
  return targets;
}

function diaryAfterPlanReset(state, keepPersonalTasks) {
  const diaryTasksByDate = {};
  const focusSecondsByTask = {};
  if (keepPersonalTasks) {
    for (const [date, tasks] of Object.entries(state.diaryTasksByDate)) {
      const personal = tasks.filter((task) => !task.goalIdentity);
      if (personal.length) diaryTasksByDate[date] = personal;
      for (const task of personal) {
        const key = "diary:" + date + ":" + task.id;
        const seconds = recordedFocusSeconds(state, key);
        if (seconds) focusSecondsByTask[key] = seconds;
      }
    }
  }
  return {
    dailyMemories: state.dailyMemories, diaryHasPhotos: state.diaryHasPhotos, diaryTasksByDate, focusSecondsByTask,
    completedLog: state.completedLog, ollieGrowthState: state.ollieGrowthState, lastSeenDate: state.lastSeenDate,
  };
}

function guestSnapshotAfterPlanReset(snapshot) {
  const next = { ...snapshot };
  if (snapshot.omwExecutionState != null) {
    const stored = JSON.parse(snapshot.omwExecutionState);
    if (!isPlainObject(stored)) throw new Error("로그인 전 다이어리를 읽지 못해 계획을 보관했어요.");
    const plan = decodeExecutionPlanFromStorage(JSON.parse(snapshot.omwExecutionPlan ?? "{}"));
    const state = decodeStoredExecutionState(stored, plan, () => JSON.parse(snapshot[EXECUTION_LEDGER_PLAN_KEY] ?? "null"));
    const diary = diaryAfterPlanReset(state, true);
    next.omwExecutionState = serializeExecutionState({ ...diary, updatedAt: new Date().toISOString() }, {});
    const focus = safeJsonParse(next[focusSessionKey], null);
    if (!Object.entries(diary.diaryTasksByDate).some(([date, tasks]) =>
      tasks.some((task) => focus?.taskKey === "diary:" + date + ":" + task.id))) delete next[focusSessionKey];
  } else {
    delete next[focusSessionKey];
  }
  delete next.omwExecutionPlan;
  delete next[EXECUTION_LEDGER_PLAN_KEY];
  return JSON.stringify(next);
}

function guestPlanSelection(targets) {
  return JSON.stringify(targets.map(({ key, identity, goal }) => [key, identity, goal]));
}

const planResetDialog = document.querySelector("#planResetDialog");
document.querySelector("#openPlanReset")?.addEventListener("click", () => {
  const plan = readExecutionPlan();
  planResetDialog.dataset.scope = diaryScope();
  planResetDialog.dataset.identity = getExecutionPlanIdentity(plan);
  document.querySelector("#planResetSummary").textContent = plan.goal
    ? "현재 목표 ‘" + plan.goal + "’와 이전 목표의 일정을 정리해요."
    : "다이어리에 남아 있는 이전 목표와 일정을 정리해요.";
  document.querySelector("#resetDiaryTasks").checked = false;
  const targets = guestPlansForReset(planResetDialog.dataset.scope);
  planResetDialog.dataset.guestPlans = guestPlanSelection(targets);
  const guestCheck = document.querySelector("#resetGuestPlan");
  guestCheck.checked = false;
  guestCheck.disabled = !targets.length;
  document.querySelector("#resetGuestOption").hidden = !targets.length;
  document.querySelector("#resetGuestPlanName").textContent = [...new Set(targets.map((target) => target.goal))].join(" · ");
  planResetDialog.showModal();
});
document.querySelector("#cancelPlanReset")?.addEventListener("click", () => planResetDialog.close());
document.querySelector("#confirmPlanReset")?.addEventListener("click", async () => {
  const scope = diaryScope();
  const status = document.querySelector("#diaryGoalStatus");
  planResetDialog.close();
  if (scope !== planResetDialog.dataset.scope || getExecutionPlanIdentity(readExecutionPlan()) !== planResetDialog.dataset.identity) {
    renderExecutionPage(getPlanBundle());
    status.textContent = "계정이나 목표가 바뀌었어요. 현재 목표를 확인해 주세요.";
    return;
  }
  const includeGuest = document.querySelector("#resetGuestPlan").checked;
  const targets = guestPlansForReset(scope);
  if (includeGuest && guestPlanSelection(targets) !== planResetDialog.dataset.guestPlans) {
    renderExecutionPage(getPlanBundle());
    status.textContent = "로그인 전 계획이 바뀌었어요. 지울 계획을 다시 확인해 주세요.";
    return;
  }
  const state = getExecutionState();
  const keepPersonalTasks = !document.querySelector("#resetDiaryTasks").checked;
  const diary = diaryAfterPlanReset(state, keepPersonalTasks);
  const { diaryTasksByDate } = diary;
  const oldPlan = localStorage.getItem("omwExecutionPlan");
  const written = [];
  try {
    const changes = includeGuest ? targets.map((target) => ({ ...target, next: guestSnapshotAfterPlanReset(target.snapshot) })) : [];
    localStorage.removeItem("omwExecutionPlan");
    for (const change of changes) {
      if (localStorage.getItem(change.key) !== change.raw) throw new Error("로그인 전 기록이 바뀌었어요. 다시 확인해 주세요.");
      localStorage.setItem(change.key, change.next);
      written.push(change);
    }
    savePlanBundleState(diary);
  } catch (error) {
    for (const { key, raw } of written.reverse()) localStorage.setItem(key, raw);
    if (oldPlan !== null) localStorage.setItem("omwExecutionPlan", oldPlan);
    status.textContent = error.message || "계획을 비우지 못했어요. 다시 시도해 주세요.";
    return;
  }
  const pending = readPendingPlanChoice();
  if (scope.startsWith("user:")) {
    const source = pending?.targetScope === scope ? pending : { targetScope: scope, guestScope: getAccountStorageScope(null) };
    const guestPlan = describePlanForChoice(readAccountSnapshot(source.guestScope).omwExecutionPlan);
    if (guestPlan) rememberPlanChoice(source, guestPlan);
    if (source === pending && (guestPlan || (includeGuest && targets.some((target) => target.guestScope === source.guestScope)))) clearPendingPlanChoice();
  }
  clearManualPlanHandoff();
  if (readManualPlanAuthIntent()) clearPendingFullPlanAuthIntent();
  const personalFocusKeys = new Set(Object.entries(diaryTasksByDate)
    .flatMap(([date, tasks]) => tasks.map((task) => "diary:" + date + ":" + task.id)));
  if (!personalFocusKeys.has(focusSession.taskKey)) {
    clearFocusTimerInterval();
    focusSession = { taskKey: "", status: "idle" };
  }
  if (!personalFocusKeys.has(readStorageObject(focusSessionKey, {})?.taskKey)) localStorage.removeItem(focusSessionKey);
  revisionDetailDraftLoaded = false;
  selectPlanPage("goal");
  renderExecutionPage(getPlanBundle());
  showGoalEditor("first");
  status.textContent = includeGuest ? "로그인 전에 만든 계획까지 비웠어요. 일기와 사진은 보관했어요." : "계획을 비웠어요. 새 목표를 적어보세요.";
  document.querySelector("#diaryGoalInput").focus();
  if (authUiState.user) {
    const result = await saveAccountStateToServer({ timeoutMs: 8000 });
    if (scope !== diaryScope()) return;
    if (result === ACCOUNT_SYNC_RESULT.CONFLICT_APPLIED) {
      renderExecutionPage(getPlanBundle());
      status.textContent = "다른 기기의 변경사항을 불러왔어요. 현재 계획을 확인하고 다시 비워 주세요.";
    } else if (result === ACCOUNT_SYNC_RESULT.FAILED && !readExecutionPlan().goal) {
      status.textContent = "이 기기의 계획을 비웠어요. 연결되면 계정에 동기화해요.";
    }
  }
});
document.querySelector("#goalCancelButton")?.addEventListener("click", () => {
  showGoalEditor("");
  document.querySelector("#editActiveGoalButton").focus();
});
document.querySelector("#diaryAddGoalTask")?.addEventListener("click", () => {
  const date = getDiaryDate();
  openPlanHomePage("goal");
  resetGoalTaskForm(date);
  document.querySelector("#goalTaskText").focus();
});
document.querySelector("#diaryGoalForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#diaryGoalInput");
  const goal = input.value.trim();
  if (!goal) { input.focus(); return; }
  const bundle = getPlanBundle();
  const guard = document.querySelector("#goalTaskForm").dataset;
  if (guard.scope !== diaryScope() || guard.identity !== getExecutionPlanIdentity(bundle.plan)) {
    renderExecutionPage(bundle);
    return;
  }
  const editing = event.currentTarget.dataset.mode === "edit";
  const recommend = !editing && event.submitter?.id === "goalSaveButton" && event.submitter.dataset.recommend === "true";
  const previousPlan = localStorage.getItem("omwExecutionPlan");
  let wrotePlan = false;
  try {
    if (editing) {
      const renamed = { ...bundle.plan, goal, scheduleGoal: bundle.plan.scheduleGoal || bundle.plan.goal };
      writeExecutionPlan(renamed);
      wrotePlan = true;
      if (goal !== bundle.plan.goal) savePlanBundleState({ ...bundle.state, goalWeekDraft: null,
        diaryGoal: bundle.state.diaryGoal === bundle.plan.goal ? goal : bundle.state.diaryGoal });
    } else {
      const plan = { goal, planId: crypto.randomUUID(), createdAt: new Date().toISOString(), planStartDate: getTodayKey(), planSource: "diary-manual" };
      retainPreviousPlanDays(bundle);
      bundle.state.diaryGoal = goal;
      writeExecutionPlan(plan);
      wrotePlan = true;
      resetExecutionStateForActivatedPlan(plan, bundle.state);
    }
  } catch (error) {
    // The state write may hit quota after the plan was written. Restore the matching plan.
    if (wrotePlan) {
      if (previousPlan === null) localStorage.removeItem("omwExecutionPlan");
      else localStorage.setItem("omwExecutionPlan", previousPlan);
    }
    document.querySelector("#diaryGoalStatus").textContent = error.message || "목표를 저장하지 못했어요.";
    return;
  }
  showGoalEditor("");
  selectPlanPage("goal");
  renderExecutionPage(getPlanBundle());
  document.querySelector("#diaryGoalStatus").textContent = editing ? "목표 이름을 변경했어요." : "목표를 시작했어요.";
  if (recommend) recommendGoalWeek();
  else document.querySelector("#goalTaskText").focus();
});
function setGoalTaskPeriod(state, task, start, end, editId, editDate) {
  const period = editId && state.goalTaskPeriods.find((item) => item.id === editId && item.goalIdentity === task.goalIdentity);
  const original = editId && state.diaryTasksByDate[editDate]?.find((item) =>
    item.id === editId && item.goalIdentity === task.goalIdentity);
  if (editId && !period && !original) throw new Error("할 일이 바뀌었어요. 목록에서 다시 선택해 주세요.");
  if (original) task = { ...task, text: original.text, time: original.time };
  if (period) task = { ...task, text: period.text, time: period.time };
  const same = (item) => item.goalIdentity === task.goalIdentity && item.text === task.text && item.time === task.time;
  if (state.goalTaskPeriods.some((item) => item !== period && same(item) && item.start <= end && item.end >= start)) {
    throw new Error("같은 할 일의 기간이 겹쳐요. 목록에서 ‘기간 변경’을 눌러주세요.");
  }
  const existing = Object.entries(state.diaryTasksByDate)
    .filter(([date]) => date >= start && date <= end)
    .flatMap(([date, tasks]) => tasks.filter(same).map((item) => ({ date, item })));
  if (!editId && start === end && existing.length) throw new Error("같은 날짜와 시간에 이미 추가한 할 일이에요.");
  if (original?.done && (editDate < start || editDate > end)) {
    throw new Error("체크한 날짜를 기간에 포함해 주세요. 완료 기록을 그대로 이어갈 수 있어요.");
  }
  if (!period && start === end && !existing.length && !original) {
    (state.diaryTasksByDate[start] ||= []).push({ ...task, done: false });
    return;
  }
  if (period) {
    for (const [date, change] of Object.entries(period.days)) {
      if (date >= start && date <= end) continue;
      const previous = goalTaskOnDate(period, date);
      if (previous && (change.done || change.text !== undefined || change.time !== undefined)) {
        (state.diaryTasksByDate[date] ||= []).push({ ...previous, id: crypto.randomUUID() });
      }
      delete period.days[date];
    }
  }
  const updated = period || { ...task, days: {} };
  updated.start = start;
  updated.end = end;
  for (const { date, item } of existing) {
    if (updated.days[date]?.skip) delete updated.days[date];
    if (item.done || item.rewarded) updated.days[date] = { ...updated.days[date], ...(item.done && { done: true }), rewarded: true };
    state.diaryTasksByDate[date] = state.diaryTasksByDate[date].filter((other) => other.id !== item.id);
  }
  if (original && (editDate < start || editDate > end)) {
    state.diaryTasksByDate[editDate] = state.diaryTasksByDate[editDate].filter((item) => item.id !== editId);
  }
  if (start === end) {
    if (period) state.goalTaskPeriods = state.goalTaskPeriods.filter((item) => item !== period);
    const single = goalTaskOnDate(updated, start);
    if (single) (state.diaryTasksByDate[start] ||= []).push(single);
  } else if (!period) state.goalTaskPeriods.push(updated);
}

document.querySelector("#goalTaskForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const bundle = getPlanBundle();
  const form = event.currentTarget;
  const input = document.querySelector("#goalTaskText");
  const text = input.value.trim();
  const date = validLocalScheduleDateKey(document.querySelector("#goalTaskDate").value);
  const endValue = document.querySelector("#goalTaskEnd").value;
  const end = endValue ? validLocalScheduleDateKey(endValue) : date;
  const time = document.querySelector("#goalTaskTime").value;
  const goalIdentity = getExecutionPlanIdentity(bundle.plan);
  if (!bundle.plan.goal || form.dataset.identity !== goalIdentity || form.dataset.scope !== diaryScope()) {
    renderExecutionPage(bundle);
    return;
  }
  if (!text || !date) { input.focus(); return; }
  const status = document.querySelector("#goalTaskStatus");
  if (!end || end < date) {
    status.textContent = "종료일은 시작일과 같거나 뒤여야 해요.";
    document.querySelector("#goalTaskEnd").focus();
    return;
  }
  const editId = form.dataset.editId;
  try {
    setGoalTaskPeriod(bundle.state, { id: editId || crypto.randomUUID(), goalIdentity, text, time }, date, end, editId, form.dataset.editDate);
    savePlanBundleState(bundle.state);
  }
  catch (error) { status.textContent = error.message || "할 일을 저장하지 못했어요."; return; }
  if (editId) resetGoalTaskForm(date);
  input.value = "";
  renderExecutionPage(bundle);
  status.textContent = date === end ? `${date} 다이어리에 목표 할 일을 저장했어요.` : `${date}부터 ${end}까지 매일 다이어리에서 체크할 수 있어요.`;
  input.focus();
});
document.querySelector("#view-plan")?.addEventListener("change", (event) => {
  const check = event.target.closest("input[data-goal-task], input[data-goal-plan-task]");
  if (!check) return;
  const bundle = getPlanBundle();
  if (document.querySelector("#goalTaskForm").dataset.identity !== getExecutionPlanIdentity(bundle.plan)
      || document.querySelector("#goalTaskForm").dataset.scope !== diaryScope()) { renderExecutionPage(bundle); return; }
  if (check.dataset.goalPlanTask) {
    const dayPlan = bundle.schedule[Number(check.dataset.day) - 1];
    const index = dayPlan?.tasks.findIndex((task) => task._taskKey === check.dataset.goalPlanTask) ?? -1;
    if (index < 0) { renderExecutionPage(bundle); return; }
    toggleDatedPlanTask(bundle, dayPlan, index, check);
    document.querySelector(`#goalTaskList [data-day="${dayPlan.day}"][data-goal-plan-task="${CSS.escape(check.dataset.goalPlanTask)}"]`)?.focus({ preventScroll: true });
    return;
  }
  const task = diaryTasksForDate(bundle.state, check.dataset.date).find((item) =>
    item.id === check.dataset.goalTask && item.goalIdentity === getExecutionPlanIdentity(bundle.plan));
  if (task) {
    try { saveDiaryCheck(bundle, check.dataset.date, task.id, check.checked); }
    catch (error) { showToast(error.message || "할 일을 저장하지 못했어요."); }
  }
  const list = check.closest("ul");
  renderExecutionPage(getPlanBundle());
  [...list.querySelectorAll("input")].find((item) => item.dataset.goalTask === check.dataset.goalTask)?.focus({ preventScroll: true });
});
function saveDiaryTaskForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const date = getDiaryDate();
  if (form.dataset.date !== date || form.dataset.scope !== diaryScope()) return;
  const input = form.elements.namedItem("text");
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  const state = getExecutionState();
  const existing = diaryTasksForDate(state, date).find((task) => task.id === form.dataset.editingId);
  const goalEdit = form.id === "diaryGoalTaskEdit";
  if ((form.dataset.editingId && !existing) || goalEdit !== Boolean(existing?.goalIdentity)) {
    renderExecutionPage(getPlanBundle());
    return;
  }
  const task = { ...existing, id: existing?.id || crypto.randomUUID(), text, time: form.elements.namedItem("time").value, done: existing?.done || false };
  if (existing) changeDiaryTask(state, date, existing.id, { text, time: task.time });
  else (state.diaryTasksByDate[date] ||= []).push(task);
  try { savePlanBundleState(state); }
  catch (error) { document.querySelector("#diaryTaskStatus").textContent = error.message || "할 일을 저장하지 못했어요."; return; }
  form.reset();
  delete form.dataset.editingId;
  if (goalEdit) form.hidden = true;
  else form.querySelector("button[type=submit]").textContent = "추가";
  renderExecutionPage(getPlanBundle());
  document.querySelector("#diaryTaskStatus").textContent = existing ? "할 일을 수정했어요." : "할 일을 적어두었어요.";
  if (goalEdit) diaryGoalTaskList.querySelector(`[data-diary-quick-task="${CSS.escape(task.id)}"]`)?.focus({ preventScroll: true });
  else input.focus({ preventScroll: true });
}
document.querySelector("#diaryTaskForm")?.addEventListener("submit", saveDiaryTaskForm);
document.querySelector("#diaryGoalTaskEdit")?.addEventListener("submit", saveDiaryTaskForm);
document.querySelector("#cancelDiaryGoalTaskEdit")?.addEventListener("click", () => {
  const form = document.querySelector("#diaryGoalTaskEdit");
  const id = form.dataset.editingId;
  form.hidden = true;
  delete form.dataset.editingId;
  diaryGoalTaskList.querySelector(`[data-diary-quick-task="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
});
function updateDiaryQuickTask(id, change) {
  const date = getDiaryDate();
  const form = document.querySelector("#diaryTaskForm");
  if (form.dataset.date !== date || form.dataset.scope !== diaryScope()) return;
  const bundle = getPlanBundle();
  try {
    if (change) saveDiaryCheck(bundle, date, id, change.done);
    else if (changeDiaryTask(bundle.state, date, id, null)) savePlanBundleState(bundle.state);
  }
  catch (error) { document.querySelector("#diaryTaskStatus").textContent = error.message || "할 일을 저장하지 못했어요."; }
  renderExecutionPage(getPlanBundle());
}
calendarDayDetail?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-diary-remove-task]");
  if (button) updateDiaryQuickTask(button.dataset.diaryRemoveTask, null);
});
calendarDayDetail?.addEventListener("change", (event) => {
  const check = event.target.closest("[data-diary-quick-task]");
  if (!check) return;
  updateDiaryQuickTask(check.dataset.diaryQuickTask, { done: check.checked });
});

diaryGoalTaskList?.addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-diary-task]");
  if (!checkbox) return;
  const { bundle, date, dayPlan } = getDiaryContext();
  const index = Number(checkbox.dataset.diaryTask);
  if (!dayPlan || calendarDayDetail.dataset.date !== date || dayPlan.tasks[index]?._taskKey !== checkbox.dataset.taskKey) {
    renderExecutionPage(bundle);
    showToast("일정이 바뀌었어요. 날짜와 일정을 확인한 뒤 다시 체크해 주세요.");
    return;
  }
  toggleDatedPlanTask(bundle, dayPlan, index, checkbox);
});

function toggleDatedPlanTask(bundle, dayPlan, index, checkbox) {
  const wasChecked = Boolean(bundle.state.checkedByDay[String(dayPlan.day)]?.[index]);
  setTaskCheckedState(bundle.state, dayPlan, index, checkbox.checked);
  const newlyRecorded = checkbox.checked && !wasChecked && recordTaskCompletion(bundle.state, dayPlan, index);
  const date = shiftDateKey(getLocalDateKey(getPlanStartDate(bundle.plan, bundle.state)), dayPlan.day - 1);
  const bonus = checkbox.checked && !wasChecked ? claimDailyCompletionBonus(bundle, date) : 0;
  try { savePlanBundleState(bundle.state); }
  catch (error) { checkbox.checked = wasChecked; showToast(error.message || "완료 상태를 저장하지 못했어요."); return; }
  if (newlyRecorded || bonus) {
    addCompanionXp((newlyRecorded ? 10 : 0) + bonus, "happy");
    trackCompanionEvent("task_completed", { day: dayPlan.day, taskIndex: index, completionBonus: bonus });
  }
  renderExecutionPage(getPlanBundle());
  showToast(checkbox.checked ? "실천을 기록했어요." : "완료 체크를 해제했어요.");
}

previousCalendarMonth?.addEventListener("click", () => {
  calendarViewDate = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1);
  renderExecutionPage(getPlanBundle());
});

currentCalendarMonth?.addEventListener("click", () => selectDiaryDate(getTodayKey()));

nextCalendarMonth?.addEventListener("click", () => {
  calendarViewDate = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1);
  renderExecutionPage(getPlanBundle());
});

revisionChipButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!planRevisionRequest) return;

    const chipText = button.dataset.revisionChip || "";
    const selected = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(selected));
    const selectedTexts = [...revisionChipButtons]
      .filter((item) => item.getAttribute("aria-pressed") === "true")
      .map((item) => item.dataset.revisionChip || "");
    const typedLines = planRevisionRequest.value.split("\n").filter((line) => ![...revisionChipButtons].some((item) => item.dataset.revisionChip === line.trim()));
    planRevisionRequest.value = [...selectedTexts, ...typedLines].filter(Boolean).join("\n");
    planRevisionRequest.focus();
    updateRevisionButtonState();
  });
});

planRevisionRequest?.addEventListener("input", updateRevisionButtonState);
revisionGoalType?.addEventListener("change", () => {
  const goalText = readExecutionPlan()?.goal || "";
  applyRevisionGoalProfile(revisionGoalType.value, goalText);
  updateRevisionButtonState();
});
[...revisionDetailInputs, ...revisionDayInputs].forEach((input) => {
  input.addEventListener("input", updateRevisionButtonState);
  input.addEventListener("change", updateRevisionButtonState);
});

companionActionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.companionAction;
    const actionText = {
      light: "오늘은 최소 성공 기준만 보이도록 가장 작은 행동으로 줄여줘.",
      steady: "오늘은 기본 계획대로 진행할 수 있게 집중 순서만 정리해줘.",
      hard: "오늘은 조금 힘들어서 가장 중요한 한 가지 과제만 남기고 나머지는 내일로 옮겨줘.",
    }[action];

    if (!actionText) return;
    const state = getCompanionState();
    const todayKey = getTodayKey();
    const shouldReward = state.lastEnergyCheckInDate !== todayKey;
    saveCompanionState({
      ...state,
      energy: action === "hard" ? "tired" : action === "light" ? "normal" : "good",
      mood: "thinking",
      lastEnergyCheckInDate: todayKey,
    });
    appendRevisionRequest(actionText, "좋아요. 올리가 그 요청을 기준으로 새 스케줄 제안을 준비할게요.");
    if (shouldReward) addCompanionXp(2, "thinking");
    trackCompanionEvent("energy_selected", { action, rewarded: shouldReward });
  });
});

openCompanionChatButton?.addEventListener("click", openCompanionChat);
openCompanionChatPrimaryButton?.addEventListener("click", openCompanionChat);
openCompanionChatTriggers.forEach((button) => {
  button.addEventListener("click", openCompanionChat);
});
closeCompanionChatButton?.addEventListener("click", closeCompanionChat);
chatOverlay?.addEventListener("click", closeCompanionChat);

openEnergyChargeButton?.addEventListener("click", openEnergyCharge);
warningChargeButton?.addEventListener("click", openEnergyCharge);
closeEnergyChargeButton?.addEventListener("click", closeEnergyCharge);
energyChargeOverlay?.addEventListener("click", closeEnergyCharge);
document.querySelectorAll(".energy-pro-link").forEach((link) => {
  link.addEventListener("click", closeEnergyCharge);
});

touchCompanionButton?.addEventListener("click", () => {
  const state = getCompanionState();
  const todayKey = getTodayKey();

  if (state.lastTouchedDate === todayKey) {
    pulseCompanion();
    pulseBondCompanion("♥ 포근");
    showToast("올리가 눈을 꼭 감고 좋아해요 · 오늘의 관계 XP는 이미 받았어요");
    if (companionMessage) companionMessage.textContent = "한 번 더 쓰다듬어 줬네요. 올리가 포근한 기분을 오래 기억할게요.";
    if (executionCompanionText) executionCompanionText.textContent = "올리가 눈을 꼭 감고 손길을 즐기고 있어요. XP와 관계없이 언제든 다시 쓰다듬을 수 있어요.";
    trackCompanionEvent("companion_touched_again", { touched: state.touched || 0 });
    return;
  }

  const previousLevel = state.level || 1;
  const nextState = {
    ...state,
    relationship: (state.relationship || 1) + 1,
    touched: (state.touched || 0) + 1,
    mood: "happy",
    lastTouchedDate: todayKey,
  };
  saveCompanionState(nextState);
  const rewardedState = addCompanionXp(5, "happy");
  pulseCompanion();
  pulseBondCompanion(rewardedState.level > previousLevel ? "♥ LEVEL UP" : "♥ +5 XP");
  showToast(
    rewardedState.level > previousLevel
      ? `올리와 한 단계 더 가까워졌어요 · ${getCompanionBondInfo(rewardedState).name}이 되었어요`
      : "올리의 마음이 포근해졌어요 · 관계 XP 5를 얻었어요",
  );
  if (companionMessage) companionMessage.textContent = "고마워요. 오늘의 손길을 기억하고 더 다정한 표정으로 곁에 있을게요.";
  trackCompanionEvent("companion_touched", { touched: nextState.touched });
  renderExecutionPage(getPlanBundle());
});

/* ② 기분 칩. AI를 부르지 않으므로 에너지가 들지 않는다(스펙 2장). 고른 기분은
   companionState에 남아 이후 대화 컨텍스트로 함께 나가고, 올리의 첫 반응이 달라진다. */
energyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const energy = button.dataset.energy;
    const state = getCompanionState();
    const todayKey = getTodayKey();
    const shouldReward = state.lastEnergyCheckInDate !== todayKey;
    const copy = {
      good: { headline: "기분 좋은 날이네요.", message: "오늘 기분이 좋다니 저도 반가워요. 무슨 일 있었어요?", emotion: "기쁨" },
      normal: { headline: "편하게 얘기해요.", message: "그렇군요. 특별한 일이 없어도 그냥 수다 떨어도 좋아요.", emotion: "평온" },
      tired: { headline: "오늘 좀 힘들었군요.", message: "오늘 좀 힘들었군요. 하고 싶은 얘기가 있으면 들을게요.", emotion: "피곤위로" },
    }[energy];
    if (!copy) return;

    saveCompanionState({ ...state, energy, mood: energy === "tired" ? "caring" : "ready", lastEnergyCheckInDate: todayKey });
    energyButtons.forEach((item) => item.classList.toggle("active", item === button));
    appendCompanionChatTurn({ role: "ollie", text: copy.message, emotion: copy.emotion });
    renderChatActionChips(copy.message);
    if (companionMessage) companionMessage.textContent = copy.message;
    if (companionMoodLine) companionMoodLine.textContent = copy.headline;
    pulseCompanion();
    if (shouldReward) addCompanionXp(2, "ready");
    trackCompanionEvent("chat_energy_selected", { energy, rewarded: shouldReward });
  });
});

chatConsentAgree?.addEventListener("click", agreeToChatConsent);
chatConsentDecline?.addEventListener("click", () => {
  trackCompanionEvent("chat_consent_declined");
  closeCompanionChat();
});
chatEnergyBadge?.addEventListener("click", openEnergyCharge);

/* 멀티턴 전송. 유저 말 → 대기 표시 → 올리의 답 순서로 한 줄씩 쌓이고, 오간 말은
   omwChatLog에 그대로 남아 기록 탭의 하루 페이지가 된다. */
companionChatInput?.addEventListener("input", syncChatSendState);

sendCompanionMessage?.addEventListener("click", async () => {
  if (sendCompanionMessage.disabled) return;
  const message = companionChatInput?.value.trim() || "";
  if (!message) return;
  if (!hasChatConsent()) {
    renderChatConsent();
    return;
  }

  // 잠금은 await보다 먼저다. 전송 준비가 끝난 뒤에 잠그면 그 틈으로 두 번째 클릭이 들어온다.
  chatSendInFlight = true;
  const senderScope = diaryScope();
  const toggle = document.querySelector("#chatDiaryContext");
  if (toggle) toggle.disabled = true;
  syncChatSendState();
  try {
    if (!(await ensureAiActionAvailable("companion_chat"))) return;
    if (diaryScope() !== senderScope) return;

    companionChatInput.value = "";
    // 이번 말을 쌓기 전의 대화가 "이전 대화"다. 순서를 바꾸면 방금 한 말이 두 번 실린다.
    const useDiary = hasChatDiaryConsent();
    const history = collectChatHistory(useDiary);
    appendCompanionChatTurn({ role: "user", text: message, usedDiary: useDiary });
    renderChatActionChips("");
    /* stealFocus를 켜면 showOllieReaction이 이 시트를 닫고 올리 탭으로 시선을 옮긴다.
       말을 건 사람은 여기 있는데 반응만 다른 탭에서 일어나던 원인이 이거였다. */
    showOllieReaction(undefined, "음, 잠깐만요…", { stealFocus: false });
    setCompanionChatThinking(true);
    addCompanionXp(3, "thinking");
    trackCompanionEvent("custom_revision_requested", { length: message.length });

    const { reply, headline, emotion, safety } = await requestCompanionReply(message, { history, useDiary, scope: senderScope });
    if (diaryScope() !== senderScope) return;
    appendCompanionChatTurn({ role: "ollie", text: reply, headline, emotion, safety, usedDiary: useDiary });
    // 위기 응답에는 다음 행동을 권하지 않는다. 지금 필요한 것은 실행 제안이 아니다.
    renderChatActionChips(safety ? "" : `${message} ${reply}`);
    if (memoryConversation) memoryConversation.textContent = reply;
    if (memoryConversationSummary) memoryConversationSummary.hidden = false;
    showOllieReaction(reply, headline || "올리의 대답이에요.", { stealFocus: false });
    trackCompanionEvent("companion_dialogue", {
      userLength: message.length,
      replyLength: reply.length,
      emotion,
      safety: safety || "",
    });
  } catch (error) {
    if (diaryScope() !== senderScope) return;
    const fallback = `${error.message || "지금은 답을 만들지 못했어요."} 실패한 요청은 에너지로 확정 차감되지 않아요.`;
    // 실패 안내는 대화 기록으로 남길 말이 아니라 화면에만 띄운다.
    setCompanionChatThinking(false);
    appendCompanionChatTurn({ role: "ollie", text: fallback, emotion: "피곤위로" }, { persist: false });
    showOllieReaction(fallback, "잠시 생각을 고르고 있어요.", { stealFocus: false });
  } finally {
    setCompanionChatThinking(false);
    chatSendInFlight = false;
    if (toggle) toggle.disabled = false;
    syncChatSendState();
  }
});

focusTaskSelect?.addEventListener("change", updateFocusChoice);
startFocusButton?.addEventListener("click", () => openFocusMode("stopwatch"));
openFocusCountdown?.addEventListener("click", () => openFocusMode("timer"));
document.querySelector("#saveFocusTime")?.addEventListener("click", () => {
  const bundle = getPlanBundle();
  if (!persistFocusTime(bundle)) return;
  finishFocusSession();
  renderCalendarDayDetail(bundle.schedule, bundle.state, bundle.plan);
  showToast("집중 시간을 기록했어요.");
});
window.addEventListener("storage", (event) => {
  if (!focusTaskSelect || (event.key !== focusSessionKey && event.key !== ACCOUNT_STORAGE_SCOPE_KEY)) return;
  const previous = focusSession;
  restoreFocusSession();
  if (!focusMode.hidden && (previous.taskKey !== focusSession.taskKey || previous.scope !== focusSession.scope ||
      previous.date !== focusSession.date || previous.planIdentity !== focusSession.planIdentity || previous.mode !== focusSession.mode)) {
    closeFocusMode();
  } else {
    if (!focusMode.hidden) renderFocusTimer();
    updateFocusChoice();
  }
});
focusModeOverlay?.addEventListener("click", () => closeFocusMode());
closeFocusModeButton?.addEventListener("click", () => closeFocusMode());
finishFocusButton?.addEventListener("click", completeFocusTask);
focusTimerStartButton?.addEventListener("click", startFocusTimer);
focusTimerPauseButton?.addEventListener("click", pauseFocusTimer);
decreaseFocusTime?.addEventListener("click", () => adjustFocusMinutes(-5));
increaseFocusTime?.addEventListener("click", () => adjustFocusMinutes(5));
focusMinutesInput?.addEventListener("change", () => setFocusMinutes(focusMinutesInput.value));

recoveryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.recoveryAction;
    if (action === "talk") {
      openCompanionChat({ currentTarget: button });
      trackCompanionEvent("recovery_selected", { action });
      return;
    }
    const context = requireCurrentRenderedToday();
    if (!context?.dayPlan) return;
    const { bundle, dayPlan } = context;
    const checked = bundle.state.checkedByDay[String(dayPlan.day)] || [];
    const task = dayPlan.tasks.find((_, index) => !checked[index]);
    if (!task) {
      showToast("다시 시작할 미완료 행동이 없어요.");
      return;
    }
    const dayKey = String(dayPlan.day);
    if (action === "five") {
      bundle.state.taskEditsByDay = { ...(bundle.state.taskEditsByDay || {}) };
      bundle.state.taskEditsByDay[dayKey] = {
        ...(bundle.state.taskEditsByDay[dayKey] || {}),
        [task._taskKey]: { text: task.text, time: task.time, durationMinutes: 5, completionRule: "5분 동안 시작하면 완료" },
      };
    } else if (action === "time") {
      bundle.state.taskTimeByDay = { ...(bundle.state.taskTimeByDay || {}) };
      bundle.state.taskTimeByDay[dayKey] = { ...(bundle.state.taskTimeByDay[dayKey] || {}), [task._taskKey]: "19:00" };
    } else if (action === "skip") {
      bundle.state.hiddenTaskKeysByDay = { ...(bundle.state.hiddenTaskKeysByDay || {}) };
      bundle.state.hiddenTaskKeysByDay[dayKey] = [...new Set([...(bundle.state.hiddenTaskKeysByDay[dayKey] || []), task._taskKey])];
    } else if (action === "tomorrow") {
      const nextDay = Math.min(bundle.schedule.length, dayPlan.day + 1);
      const nextKey = String(nextDay);
      bundle.state.customTasksByDay = { ...(bundle.state.customTasksByDay || {}) };
      bundle.state.customTasksByDay[nextKey] = [
        ...(bundle.state.customTasksByDay[nextKey] || []),
        { id: `recovery-${task._taskKey}`, text: task.text, time: task.time || "09:00", durationMinutes: getSuggestedFocusMinutes(task), completionRule: task.completionRule || "정한 분량을 마치면 완료" },
      ];
      bundle.state.hiddenTaskKeysByDay = { ...(bundle.state.hiddenTaskKeysByDay || {}) };
      bundle.state.hiddenTaskKeysByDay[dayKey] = [...new Set([...(bundle.state.hiddenTaskKeysByDay[dayKey] || []), task._taskKey])];
    }
    const request = {
      tomorrow: "내일 첫 행동으로 옮겼어요.",
      five: "5분짜리 첫 걸음으로 줄였어요.",
      skip: "이번 주에서는 잠시 내려놓았어요.",
      time: "저녁 7시로 옮겼어요.",
    }[action] || "다시 시작할 수 있게 바꿨어요.";
    const createdAt = new Date().toISOString();
    bundle.state.recoveryActions = [
      ...(bundle.state.recoveryActions || []),
      { action, request, createdAt: new Date().toISOString(), notice: bundle.state.rolloverNotice },
    ].slice(-30);
    bundle.state.dailyMemories = [
      ...(bundle.state.dailyMemories || []),
      {
        id: `recovery:${createdAt}`,
        diaryDate: getTodayKey(),
        day: dayPlan.day,
        title: "다시 걷기",
        note: request,
        mood: "",
        obstacle: "none",
        nextStep: task.text,
        completion: getDayCompletion(dayPlan, bundle.state.checkedByDay).percent,
        recoveryAction: action,
        createdAt,
        updatedAt: createdAt,
      },
    ].slice(-365);
    syncOllieGrowthState(bundle.state, { recoveredAt: createdAt });
    bundle.state.rolloverNotice = null;
    savePlanBundleState(bundle.state);
    showToast(request);
    trackCompanionEvent("recovery_selected", { action });
    trackCompanionEvent("diary_created", { source: "recovery" });
    trackCompanionEvent("ollie_growth_changed", { source: "recovery" });
    renderExecutionPage(getPlanBundle());
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && activeSheet) {
    event.preventDefault();
    if (activeSheet === authSheet) closeAuthSheet();
    else if (activeSheet === completionReflectionSheet) closeCompletionReflection();
    else setSheetOpen(activeSheet, activeSheetOverlay, false);
  }

  if (event.key !== "Tab" || !activeSheet) return;
  const focusable = getFocusableElements(activeSheet);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

acceptPlanButton?.addEventListener("click", async () => {
  const current = getPlanBundle();
  if (!current.state.pendingPlanText) {
    if (planEditorMessage) planEditorMessage.textContent = "먼저 변경안 만들기를 눌러 적용할 내용을 확인해 주세요.";
    return;
  }
  const stalePlan = current.state.pendingRevisionBasePlanIdentity
    && current.state.pendingRevisionBasePlanIdentity !== current.state.planIdentity;
  const staleSchedule = current.state.pendingRevisionBaseScheduleKey
    && current.state.pendingRevisionBaseScheduleKey !== current.state.scheduleKey;
  if (stalePlan || staleSchedule) {
    if (planEditorMessage) planEditorMessage.textContent = "계획이 변경된 뒤 만든 제안이라 바로 적용할 수 없어요. 현재 계획에서 변경안을 다시 만들어 주세요.";
    showToast("현재 계획과 기준이 다른 변경안이에요. 변경안을 다시 만들어 주세요.");
    return;
  }
  const pendingRevisionDetails = Object.keys(current.state.pendingRevisionDetails || {}).length
    ? current.state.pendingRevisionDetails
    : collectRevisionDetails();
  const adjustmentScope = ["today", "week"].includes(pendingRevisionDetails.adjustmentScope)
    ? pendingRevisionDetails.adjustmentScope
    : "remaining";
  let bundle;
  if (adjustmentScope === "today" || adjustmentScope === "week") {
    const scoped = buildScopedRevisionState(
      current,
      current.state.pendingWeeklySchedule || [],
      adjustmentScope,
      current.state.pendingRevisionAnchorDay,
    );
    if (!scoped) {
      if (planEditorMessage) planEditorMessage.textContent = "적용할 날짜별 변경안을 확인하지 못했어요. 변경안을 다시 만들어 주세요.";
      showToast("날짜별 변경안을 확인하지 못했어요.");
      return;
    }
    bundle = getPlanBundle({
      reset: true,
      customText: current.state.planText,
      revisionRequest: current.state.revisionRequest,
      revisionDetails: current.state.revisionDetails,
      weeklySchedule: current.state.weeklySchedule,
      scopedRevisionSchedules: scoped.scopedRevisionSchedules,
      scopedRevisionIdByDay: scoped.scopedRevisionIdByDay,
    });
  } else {
    bundle = getPlanBundle({
      reset: true,
      customText: current.state.pendingPlanText,
      revisionRequest: current.state.pendingRevisionRequest || planRevisionRequest?.value.trim() || "",
      revisionDetails: pendingRevisionDetails,
      weeklySchedule: current.state.pendingWeeklySchedule || [],
      scopedRevisionSchedules: {},
      scopedRevisionIdByDay: {},
    });
  }
  bundle.state.pendingPlanText = "";
  bundle.state.pendingRevisionRequest = "";
  bundle.state.pendingRevisionDetails = {};
  bundle.state.pendingRevisionSummary = {};
  bundle.state.pendingWeeklySchedule = [];
  bundle.state.pendingRevisionAnchorDay = 1;
  bundle.state.pendingRevisionBasePlanIdentity = "";
  bundle.state.pendingRevisionBaseScheduleKey = "";
  bundle.state.status = "적용 완료";
  bundle.state.undoSnapshot = snapshotExecutionState(current.state, "ai-plan-apply");
  savePlanBundleState(bundle.state);
  if (planEditorMessage) planEditorMessage.textContent = "변경안을 적용했어요. 오늘 일정도 함께 업데이트했습니다.";
  showToast("변경안을 적용했어요 · 완료한 일정은 그대로 보호했어요");
  renderExecutionPage(bundle);
  setPlanScreen("home");
  await saveAccountStateToServer();
  showPlanUndo("AI 변경안을 적용했어요. 직전 계획으로 되돌릴 수 있어요.");
});

let planRevisionRequestPending = false;
regeneratePlanButton?.addEventListener("click", async () => {
  const currentBundle = getPlanBundle();
  const baseText = planEditor?.value.trim() || currentBundle.state.planText || getDefaultPlanText(readExecutionPlan());
  const revisionRequest = planRevisionRequest?.value.trim() || "";
  const revisionDetails = collectRevisionDetails();
  if (!revisionRequest && !hasRevisionDetails(revisionDetails)) {
    updateRevisionButtonState();
    return;
  }
  if (planRevisionRequestPending) return;
  planRevisionRequestPending = true;
  const buttonMarkup = regeneratePlanButton.innerHTML;
  regeneratePlanButton.disabled = true;
  const revisionAction = pendingRevisionAction || "revise_plan";
  if (!(await ensureAiActionAvailable(revisionAction))) {
    planRevisionRequestPending = false;
    regeneratePlanButton.innerHTML = buttonMarkup;
    updateRevisionButtonState();
    return;
  }
  const revisionCost = aiCreditCost(revisionAction);

  const plan = currentBundle.plan || readExecutionPlan();
  const revisionAnchorDay = activePlanAdjustAnchorDay;
  const revisionBasePlanIdentity = currentBundle.state.planIdentity;
  const revisionBaseScheduleKey = currentBundle.state.scheduleKey;
  regeneratePlanButton.textContent = "올리가 AI 변경안을 만들고 있어요…";
  if (planEditorMessage) planEditorMessage.textContent = "추억과 실행 기록을 읽고 목표에 맞는 변경안을 설계하고 있어요.";
  trackCompanionEvent("ai_plan_revision_requested", {
    credits: revisionCost,
    action: revisionAction,
    requestLength: revisionRequest.length,
    goalType: revisionDetails.goalType,
    hasResources: Boolean(revisionDetails.resources),
    hasSchedule: Boolean(revisionDetails.schedule.weekdayMinutes || revisionDetails.schedule.weekendMinutes || revisionDetails.schedule.availableDays.length),
  });

  try {
    const revision = await requestAiPlanRevision({
      goal: plan.goal || "나의 목표",
      periodDays: Number(plan.period) || currentBundle.schedule.length || 30,
      currentState: plan.currentState || "현재 계획을 실행 중",
      planningStyle: plan.style || "실행 중심형",
      routine: {
        readiness: plan.routineReadiness || DEFAULT_ROUTINE_READINESS,
        preferredTime: plan.routineTime || "아침",
        existingRoutine: plan.currentRoutine || "기존 루틴",
      },
      currentPlanText: baseText,
      revisionRequest,
      revisionDetails,
      currentAvailability: plan.availability || {},
      completedTasks: getActiveCompletedLog(currentBundle.state).map((item) => item.text),
    }, revisionAction);

    const revisedTasks = Array.isArray(revision.revisedTasks) ? revision.revisedTasks.map((task) => String(task).trim()).filter(Boolean) : [];
    if (revisedTasks.length < 3) throw new Error("AI 변경안의 실행 항목이 충분하지 않아요. 다시 시도해 주세요.");
    if (!Array.isArray(revision.weeklySchedule) || revision.weeklySchedule.length !== 7) {
      throw new Error("요일별 변경안을 모두 확인하지 못했어요. 다시 시도해 주세요.");
    }

    const customText = revisedTasks.map((task) => `- ${task}`).join("\n");
    const bundle = getPlanBundle();
    bundle.state.pendingPlanText = customText;
    bundle.state.pendingRevisionRequest = revisionRequest;
    bundle.state.pendingRevisionDetails = revisionDetails;
    bundle.state.pendingRevisionSummary = revision.revisionSummary || {};
    bundle.state.pendingWeeklySchedule = Array.isArray(revision.weeklySchedule) ? revision.weeklySchedule.slice(0, 7) : [];
    bundle.state.pendingRevisionAnchorDay = revisionAnchorDay;
    bundle.state.pendingRevisionBasePlanIdentity = revisionBasePlanIdentity;
    bundle.state.pendingRevisionBaseScheduleKey = revisionBaseScheduleKey;
    bundle.state.status = "AI 변경안 대기";
    savePlanBundleState(bundle.state);
    if (planEditorMessage) {
      const changes = Array.isArray(revision.changes) ? revision.changes.slice(0, 2).join(" · ") : "요청한 조건을 반영했어요.";
      const assumptions = Array.isArray(revision.revisionSummary?.assumptions) && revision.revisionSummary.assumptions.length
        ? ` 가정: ${revision.revisionSummary.assumptions.slice(0, 2).join(" · ")}`
        : "";
      planEditorMessage.textContent = `${revision.ollieMessage || "올리가 AI 변경안을 만들었어요."} ${changes}${assumptions} 아직 적용 전이며, 아래에서 확인 후 승인할 수 있어요.`;
    }
    showToast("AI 변경안이 준비됐어요 · 확인 후 적용하기를 눌러 주세요");
    trackCompanionEvent("ai_plan_revision_ready", { credits: revisionCost, action: revisionAction, taskCount: revisedTasks.length });
    renderExecutionPage(bundle);
  } catch (error) {
    if (planEditorMessage) planEditorMessage.textContent = `${error.message || "AI 변경안을 만들지 못했어요."} 실패한 요청은 AI 크레딧으로 확정 차감되지 않아요.`;
    showToast("AI 변경안을 만들지 못했어요 · 실패한 요청은 확정 차감되지 않아요");
    trackCompanionEvent("ai_plan_revision_failed", { message: String(error.message || error).slice(0, 160) });
  } finally {
    planRevisionRequestPending = false;
    pendingRevisionAction = "revise_plan";
    regeneratePlanButton.innerHTML = buttonMarkup;
    updateRevisionButtonState();
  }
});

weeklyOptimizeButton?.addEventListener("click", async () => {
  if (!(await ensureAiActionAvailable("reschedule_plan"))) return;
  appendRevisionRequest(
    "이번 주 완료율과 남은 일정을 기준으로 다음 7일의 실행 순서와 난이도를 최적화해줘.",
    "이번 주 흐름을 살펴보고, 무리 없이 이어갈 수 있는 변경안을 준비했어요.",
    "reschedule_plan",
  );
  setPlanScreen("editor");
  showToast("전체 일정 재조정 요청을 담았어요 · 생성 시 AI 크레딧 4개");
  trackCompanionEvent("weekly_optimization_requested", { credits: aiCreditCost("reschedule_plan") });
});

reviseAgainButton?.addEventListener("click", () => {
  planRevisionRequest?.focus();
  if (planEditorMessage) planEditorMessage.textContent = "원하는 조건을 더 적으면 변경안을 다시 만들 수 있어요.";
});

keepPlanButton?.addEventListener("click", () => {
  const bundle = getPlanBundle();
  bundle.state.pendingPlanText = "";
  bundle.state.pendingRevisionRequest = "";
  bundle.state.pendingRevisionDetails = {};
  bundle.state.pendingRevisionSummary = {};
  bundle.state.pendingWeeklySchedule = [];
  bundle.state.pendingRevisionAnchorDay = 1;
  bundle.state.pendingRevisionBasePlanIdentity = "";
  bundle.state.pendingRevisionBaseScheduleKey = "";
  bundle.state.status = "기존 계획 유지";
  savePlanBundleState(bundle.state);
  if (planEditorMessage) planEditorMessage.textContent = "기존 계획을 유지했어요. 변경안은 적용하지 않았습니다.";
  renderExecutionPage(bundle);
  setPlanScreen("home");
});

executionThemeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyExecutionTheme(button.dataset.theme);
  });
});

function markAppReady() {
  if (!document.body?.classList.contains("execution-page")) return;
  if (document.body.dataset.appReady === "true") return;
  if (document.body.dataset.authReady !== "true" || !["anonymous", "member"].includes(document.body.dataset.authState)) return;
  if (document.body.dataset.pricingState !== "ready") return;
  /* 로드마다 다른 토큰을 남긴다. data-app-ready는 한 번 true가 되면 되돌아가지
     않으므로, 앱이 스스로 location.reload()를 부르는 흐름에서 "새로고침 전 화면"과
     "새로고침 뒤 화면"을 구분할 방법이 없었다. 테스트가 그 둘을 구분하지 못해
     리로드 도중에 localStorage를 읽다 실행 컨텍스트가 날아간 적이 있다. */
  document.body.dataset.appReadyToken = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  document.body.dataset.appReady = "true";
  window.dispatchEvent(new CustomEvent("omw:app-ready"));
}

accountExperienceReady
  .then((ready) => {
    if (ready) {
      /* resumeGoal 파라미터는 handleAuthQueryParams가 이 시점 전에 URL에서 지운다.
         그래서 첫 복귀 뒤 새로고침하면 resumedPendingGoal은 항상 false가 된다.
         체험 시작이 한 번 실패했을 때 새로고침으로 다시 시도할 수 있도록,
         넘겨둔 계획이 남아 있으면 파라미터 없이도 이어가기를 부른다. 실제 판정은
         resumeFullPlanActivationAfterAuth가 로그인 여부·의도·계획으로 다시 한다. */
      if (!document.body?.classList.contains("execution-page") && (resumedPendingGoal || pendingManualPlanHandoff())) {
        void resumeFullPlanActivationAfterAuth();
      }
      initializeExecutionPage();
      resumeDiaryPreview();
      if (designGoal && new URLSearchParams(location.search).get("from") === "diary" && !designGoal.value) {
        designGoal.value = getExecutionState().diaryGoal || "";
        designGoal.dispatchEvent(new Event("input", { bubbles: true }));
      }
      /* 계획 선택은 계정 상태 동기화가 끝난 뒤에 묻는다 — 그 전에는 화면의 계획이
         서버 값으로 한 번 더 바뀔 수 있어서, 유저가 방금 본 것과 다른 걸 고르게 된다. */
      maybeAskPlanChoice();
      markAppReady();
    }
  })
  .catch((error) => {
    console.error("Unable to initialize the account experience", error);
    document.documentElement.classList.remove("account-storage-pending");
    initializeExecutionPage();
    /* 부트스트랩이 실패해도 물어보기는 한다. 이 호출을 .then에만 두면 그 세션 내내
       유저는 옛 계획이 이긴 것으로 보게 된다. 로그인 확인이 안 된 경우는
       maybeAskPlanChoice가 표식을 남긴 채 조용히 물러난다. */
    maybeAskPlanChoice();
    markAppReady();
  });
