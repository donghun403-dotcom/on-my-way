import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  AI_ACTION_LABELS,
  AI_CREDIT_COSTS,
  CREDIT_POLICY_VERSION,
  DEFAULT_TIME_ZONE,
  PAYMENT_FAILURE_GRACE_MS,
  PLAN_CONFIG,
  PRO_ONLY_AI_ACTIONS,
  allowsProOnlyFeature,
  getAiCreditCost,
  getPlanConfig,
  isHardPaywallEnabled,
  isProOnlyAiAction,
  resolveEffectivePlan,
  resolveTrialEndsAt,
} from "./plan-policy.mjs";

const HOUR = 60 * 60 * 1_000;
const DAY = 24 * HOUR;

test("무료 다이어리와 Pro의 정책 및 이전 계정 호환", () => {
  assert.deepEqual(Object.keys(PLAN_CONFIG), ["free", "pro"]);
  assert.equal(PLAN_CONFIG.free.features.basicRecords, true);
  assert.equal(PLAN_CONFIG.free.priceKRW, 0);
  for (const plan of ["free", "expired", "trial", "trial_pending"]) assert.equal(getPlanConfig(plan), PLAN_CONFIG.free);
  assert.equal(PLAN_CONFIG.pro.priceKRW, 3900);
  assert.equal(getPlanConfig("unknown"), null);
  assert.ok(Object.isFrozen(PLAN_CONFIG.free.features));
});

/* www와 android는 검증용 Capacitor 셸이 만드는 생성물이다(mobile/scripts/prepare.mjs).
   www에는 제품 파일의 **사본**이 들어 있어서, 빼지 않으면 모든 폐지 스캔이 같은 위반을
   두 번 세고 오래된 로컬 번들 하나가 초록 브랜치를 빨갛게 만든다. 커밋되지 않는
   디렉터리라 CI에서는 보이지도 않는데 로컬에서만 깨지는 것이 더 나쁘다. */
const SKIP_DIRECTORIES = new Set(["node_modules", ".git", "test-results", "playwright-report", "output", "outputs", "tmp", "_to_delete", "www", "android"]);

/* 폐지된 이름을 인용해 "없어졌다"를 검사하는 파일들. 이 스캔에서 제외해야 한다 —
   제외하지 않으면 폐지를 확인하는 테스트가 폐지 위반으로 잡힌다. 여기 파일을 더 넣을 때는
   그 파일이 정말 "없어졌음을 확인하는" 목적인지 보라. 구현 파일은 절대 들어오면 안 된다. */
const REMOVAL_GUARD_FILES = new Set([
  "./plan-policy.test.mjs",
  // reserveEnergy가 trial_letter를 INVALID_AI_ACTION으로 거절하는지 실제로 부른다.
  "./energy-ledger.test.mjs",
  // 폐지된 라우트가 404인지 실제로 부른다.
  "./worker-energy-ledger.test.mjs",
]);

/* 저장소 전체를 훑어 폐지한 것의 잔재를 찾는다. */
function findSourceOffenders(checks) {
  const offenders = [];
  const walk = (directory) => {
    for (const entry of readdirSync(new URL(directory, import.meta.url), { withFileTypes: true })) {
      if (entry.name.startsWith(".") || SKIP_DIRECTORIES.has(entry.name)) continue;
      const path = `${directory}${entry.name}`;
      if (entry.isDirectory()) {
        walk(`${path}/`);
        continue;
      }
      if (!/\.(mjs|js|cjs|html)$/.test(entry.name)) continue;
      if (REMOVAL_GUARD_FILES.has(path)) continue;
      const source = readFileSync(new URL(path, import.meta.url), "utf8");
      for (const [label, pattern] of checks) {
        if (pattern.test(source)) offenders.push(label ? `${path} (${label})` : path);
      }
    }
  };
  walk("./");
  return offenders;
}

/* 폐지한 것이 이름만 남고 값이 살아 있으면 폐지가 아니다. 소스에 PLAN_CONFIG.free 참조가
   하나라도 남으면 여기서 걸린다 — 남은 참조는 런타임에 undefined 접근으로 터진다. */
test("체험 종료 편지와 무료 북 자격의 잔재가 소스에 하나도 없다", () => {
  assert.deepEqual(findSourceOffenders([
    ["trial_letter", /\btrial_letter\b/],
    ["trialLetter", /\btrialLetter[A-Za-z]*\b/],
    ["/api/ai/trial-letter", /api\/ai\/trial-letter/],
    ["ai-trial-letter 모듈", /ai-trial-letter/],
    ["freeDiaryBookMonthKey", /\bfreeDiaryBookMonthKey\b/],
    ["monthly_diary_book 자격", /monthly_diary_book/],
    ["hasMonthlyFreeDiaryBook", /\bhasMonthlyFreeDiaryBook\b/],
    ["MONTHLY_FREE_DIARY_BOOK_PLANS", /\bMONTHLY_FREE_DIARY_BOOK_PLANS\b/],
  ]), []);
});

/* 위 검사는 식별자만 본다. 그래서 화면에 그대로 찍히는 한글 문구는 빠져나간다 —
   실제로 admin.html의 데모 표에 "체험 종료 편지 미열람"이 남아 폐지된 기능 이름이
   관리자 화면에 보이고 있었다.

   .js를 함께 보지 않는 이유: 폐지를 설명하는 주석과 "이 문구가 없어야 한다"는 음성
   단언이 전부 걸린다. 그 둘은 지우면 안 되는 것들이다. 마크업만 본다. */
test("폐지한 기능 이름이 화면 마크업에 남아 있지 않다", () => {
  const offenders = [];
  for (const entry of readdirSync(new URL("./", import.meta.url), { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
    const source = readFileSync(new URL(`./${entry.name}`, import.meta.url), "utf8");
    for (const [label, pattern] of [
      ["체험 종료 편지", /체험 종료 편지/],
      ["월 1권 무료", /월 1권 무료|월 1회 무료/],
      ["올리의 편지가 도착", /올리의 편지가 도착/],
      // 출생지 수집 폐지. 아래 식별자 스캔이 못 보는 라벨 텍스트를 여기서 잡는다.
      ["출생지", /출생지/],
    ]) {
      if (pattern.test(source)) offenders.push(`${entry.name} (${label})`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("every AI action has the exact server-side cost and a user-facing label", () => {
  // 라우트가 있는 행동만 값을 가진다 — 값이 붙어 있으면 UI가 없는 기능을 광고하게 된다.
  assert.deepEqual(AI_CREDIT_COSTS, {
    companion_chat: 1,
    revise_plan: 2,
    recovery_plan: 3,
    reschedule_plan: 4,
    diary_book: 10,
  });
  assert.deepEqual(AI_ACTION_LABELS, {
    companion_chat: "올리와 지금 대화",
    revise_plan: "계획 일부 수정",
    recovery_plan: "회복 계획 생성",
    reschedule_plan: "전체 일정 재조정",
    diary_book: "다이어리 북 만들기",
  });
  assert.equal(getAiCreditCost("recovery_plan"), 3);
  assert.equal(getAiCreditCost("not_real"), null);
  assert.ok(Object.isFrozen(AI_CREDIT_COSTS));
  // 체험 종료 편지는 폐지됐다. 값도 라벨도 남아 있으면 UI가 없는 기능을 광고하게 된다.
  assert.equal(getAiCreditCost("trial_letter"), null);
  assert.equal(AI_ACTION_LABELS.trial_letter, undefined);
});

/* 체험 크레딧은 15에서 올리지 않는다. 체험은 시간으로 끝나므로 에너지는 벽이 아니고,
   예산은 창을 채울 만큼이 아니라 루프를 한 번 보여줄 만큼이면 된다. 전환하지 않는 사람 몫까지
   전부 마케팅 비용이고 다중 provider 우회를 막지 않으므로 1인당 최대 4배로 증폭된다. */
test("모든 AI 기능은 Pro 전용이며 사용량은 기존 한도를 따른다", () => {
  assert.deepEqual(PRO_ONLY_AI_ACTIONS, Object.keys(AI_CREDIT_COSTS));
  assert.ok(PRO_ONLY_AI_ACTIONS.every(isProOnlyAiAction));
  assert.equal(PLAN_CONFIG.free.dailyCreditLimit, 0);
  assert.equal(PLAN_CONFIG.free.monthlyCredits, 0);
  assert.equal(PLAN_CONFIG.pro.dailyCreditLimit, 30);
  assert.equal(PLAN_CONFIG.pro.monthlyCredits, 250);
});

/* ---------- 체험 종료 경계 ---------- */

const KST = (text) => Date.parse(`${text}+09:00`);

test("체험은 가입 다음 날 23:59:59.999 KST에 끝난다", () => {
  // 아침 가입 — 약 38시간
  assert.equal(resolveTrialEndsAt(KST("2026-07-29T10:00:00.000")), KST("2026-07-30T23:59:59.999"));
  // 자정 직후 가입 — 가장 긴 48시간
  assert.equal(resolveTrialEndsAt(KST("2026-07-29T00:00:00.000")), KST("2026-07-30T23:59:59.999"));
  // 자정 직전 가입 — 가장 짧은 24시간. "가입 + 24시간"이면 한 시간짜리 체험이 됐을 자리다.
  assert.equal(resolveTrialEndsAt(KST("2026-07-29T23:59:59.000")), KST("2026-07-30T23:59:59.999"));
  // 월·연 경계를 넘어가도 달력이 맞는다.
  assert.equal(resolveTrialEndsAt(KST("2026-07-31T22:00:00.000")), KST("2026-08-01T23:59:59.999"));
  assert.equal(resolveTrialEndsAt(KST("2026-12-31T09:00:00.000")), KST("2027-01-01T23:59:59.999"));
  assert.equal(resolveTrialEndsAt(0), 0);
  assert.equal(resolveTrialEndsAt(null), 0);
});

test("체험 종료일이나 저장된 라벨과 무관하게 비구독 계정은 무료다", () => {
  for (const plan of ["free", "trial", "trial_pending", "expired"]) {
    assert.equal(resolveEffectivePlan({ plan, trialExpiresAt: Date.now() + DAY }), "free");
    assert.equal(allowsProOnlyFeature(plan), false);
  }
});

test("해지한 PRO는 결제 기간 끝까지 PRO이고 그 뒤 만료다", () => {
  const now = Date.parse("2026-07-29T01:00:00.000Z");
  const canceled = { plan: "pro", subscriptionStatus: "canceled", currentPeriodEnd: now + 5 * DAY };
  assert.equal(resolveEffectivePlan(canceled, now), "pro", "해지해도 이미 낸 기간은 PRO다");
  assert.equal(resolveEffectivePlan(canceled, now + 5 * DAY), "free", "기간이 끝나면 크론을 기다리지 않고 만료다");

  // 관리자 제공(complimentary)은 기간이 없다. 0을 "이미 지났다"로 읽으면 안 된다.
  assert.equal(resolveEffectivePlan({ plan: "pro", subscriptionStatus: "complimentary" }, now), "pro");
});

test("결제 실패는 3일 유예 뒤에 만료된다", () => {
  const failedAt = Date.parse("2026-07-29T01:00:00.000Z");
  const graceUntil = failedAt + PAYMENT_FAILURE_GRACE_MS;
  const pastDue = { plan: "pro", subscriptionStatus: "past_due", paymentGraceUntil: graceUntil, currentPeriodEnd: failedAt };

  assert.equal(PAYMENT_FAILURE_GRACE_MS, 3 * DAY);
  assert.equal(resolveEffectivePlan(pastDue, failedAt), "pro", "카드 만료로 정상 유저가 즉시 잠기지 않는다");
  assert.equal(resolveEffectivePlan(pastDue, graceUntil - 1), "pro", "유예 마지막 순간까지 PRO");
  assert.equal(resolveEffectivePlan(pastDue, graceUntil), "free", "유예가 끝나면 만료");

  // 재시도를 다 쓴 뒤에도 유예가 남아 있으면 PRO다 — 차단 시점은 유예 창이 정한다.
  const failed = { ...pastDue, subscriptionStatus: "payment_failed" };
  assert.equal(resolveEffectivePlan(failed, graceUntil - 1), "pro");
  assert.equal(resolveEffectivePlan(failed, graceUntil), "free");

  // 유예 창이 없는 예전 레코드는 유예를 받은 적이 없으므로 즉시 만료다.
  assert.equal(resolveEffectivePlan({ plan: "pro", subscriptionStatus: "payment_failed" }, failedAt), "free");
});

test("차단은 기본값이 꺼짐이고 문자열 \"true\"에서만 켜진다", () => {
  assert.equal(isHardPaywallEnabled(undefined), false);
  assert.equal(isHardPaywallEnabled({}), false);
  assert.equal(isHardPaywallEnabled({ HARD_PAYWALL_ENABLED: "false" }), false);
  assert.equal(isHardPaywallEnabled({ HARD_PAYWALL_ENABLED: "1" }), false, "실수로 켜지지 않게 값을 좁게 본다");
  assert.equal(isHardPaywallEnabled({ HARD_PAYWALL_ENABLED: "true" }), true);
  assert.equal(isHardPaywallEnabled({ HARD_PAYWALL_ENABLED: "TRUE" }), true);
});

/* 차단이 꺼져 있는 동안은 아무도 잠기지 않아야 한다. 그 한도가 폐지 전 Free와 같은지
   확인한다 — 값이 달라지면 "플래그를 꺼도 동작이 같다"는 약속이 깨진다. */
test("출생지·생년월일·만세력 수집의 잔재가 소스에 하나도 없다", () => {
  assert.deepEqual(findSourceOffenders([
    ["profile.birthPlace 접근", /\.birthPlace\b/],
    ["birthPlace 객체 키", /\bbirthPlace\s*:/],
    ["profileBirthPlace 입력", /\bprofileBirthPlace\b/],
    ["birthDate/birthTime 접근", /\.birth(?:Date|Time)\b/],
    ["birthDate/birthTime 객체 키", /\bbirth(?:Date|Time)\s*:/],
    ["profileBirthDate/Time 입력", /\bprofileBirth(?:Date|Time)\b/],
    ["만세력 계산", /\bcalculateSimpleManse\b/],
    ["MBTI 해석", /\banalyzeMbti\b/],
    ["만세력 기반 스타일 결정", /\bdecidePlanningStyle\b/],
    ["mbti 객체 키", /\bmbti\s*:/],
    ["성향 시트", /\bpersonalitySheet\b/],
  ]), []);
});

/* 위 스캔은 "이름이 없다"만 본다. 이미 저장된 값이 지워지는지는 다른 질문이라
   tests/e2e/storage-recovery.spec.js가 실제 브라우저에서 잰다. 둘 다 있어야 한다 —
   이름만 지우면 기기와 서버에 남은 값은 그대로다.

   값 하나를 걷어내던 시절에는 동기화 길목 양쪽에 필터가 필요했다. 키째 없어진 지금은
   **동기화 목록이 곧 필터다** — 목록에 없으면 올라가지도 내려오지도 않는다. 그래서
   검사 대상이 "길목 필터 둘"에서 "목록에 없다 + 부팅 때 지운다"로 바뀐다. */
test("폐지한 성향 키의 정리 경로가 걸려 있고 동기화 목록에도 없다", () => {
  const client = readFileSync(new URL("./script.js", import.meta.url), "utf8");
  assert.match(client, /const RETIRED_PERSONALITY_KEY = "omwPersonalityProfile"/);
  assert.match(client, /^purgeRetiredPersonalityProfile\(\);$/m, "시작할 때 로컬과 스냅샷을 훑는다");
  const syncList = client.match(/const SERVER_SYNC_STORAGE_KEYS = \[[^\]]*\]/s)?.[0] || "";
  assert.ok(syncList, "동기화 목록을 찾지 못했다");
  assert.ok(!syncList.includes("omwPersonalityProfile"), "서버 동기화 목록에 폐지 키가 남아 있다");
  const scopedList = client.match(/const ACCOUNT_SCOPED_STORAGE_KEYS = \[[^\]]*\]/s)?.[0] || "";
  assert.ok(scopedList, "계정 스코프 목록을 찾지 못했다");
  assert.ok(!scopedList.includes("omwPersonalityProfile"), "계정 스코프 목록에 폐지 키가 남아 있다");
});

/* 스토어 상품 ID는 Play Console에서 **만든 뒤 바꿀 수 없다.** 코드와 콘솔이 어긋나면
   구매가 조용히 실패한다 — 결제창이 뜨지도 않고 PRODUCT_NOT_FOUND로 끝나서, 기기에서
   눌러 봐야 안다. 그래서 값을 런북(콘솔에 실제로 넣은 기록)과 대조해 묶어 둔다. */
test("스토어 상품 ID가 콘솔에 등록한 값과 같다", () => {
  const client = readFileSync(new URL("./script.js", import.meta.url), "utf8");
  const runbook = readFileSync(new URL("./docs/play-console-runbook.md", import.meta.url), "utf8");

  const productId = client.match(/const STORE_PRODUCT_ID = "([^"]+)"/)?.[1];
  const basePlanId = client.match(/const STORE_BASE_PLAN_ID = "([^"]+)"/)?.[1];
  assert.equal(productId, "pro_monthly");
  assert.equal(basePlanId, "monthly");
  assert.ok(runbook.includes(`\`${productId}\``), "런북에 없는 상품 ID를 쓰고 있다");
  assert.ok(runbook.includes(`\`${basePlanId}\``), "런북에 없는 기본 요금제 ID를 쓰고 있다");
});

/* 웹 결제가 준비되지 않았을 때는 안내 링크를 유지한다. 결제가 가능하면 웹·앱 모두
   회원 상태를 확인하는 공통 입구를 거친다. */
test("결제가 준비되지 않으면 안내 링크를 유지하고 준비되면 공통 결제 입구로 간다", () => {
  const client = readFileSync(new URL("./script.js", import.meta.url), "utf8");
  const handler = client.match(/document\.addEventListener\("click",[\s\S]{0,600}?\n\}\);/)?.[0] || "";
  assert.ok(handler, "결제 버튼 핸들러를 찾지 못했다");
  const guardAt = handler.indexOf("if (!paymentsEnabled) return;");
  const preventAt = handler.indexOf("preventDefault()");
  assert.ok(guardAt >= 0, "결제 준비 상태 가드가 없다");
  assert.ok(guardAt < preventAt, "preventDefault가 가드보다 먼저다 — 웹에서 링크가 죽는다");
  assert.ok(handler.includes("handleProPricingCta()"), "회원·체험 상태를 확인하는 공통 입구가 빠졌다");
});

/* 결제로 이어져야 할 버튼은 한 자리가 아니다 — 잠금 화면, 다이어리 북 잠금, 샘플 북에
   각각 있다. 처음에 잠금 화면 하나만 배선했다가 나머지 둘이 빠진 것을 기기에서 발견했다.
   표시가 빠진 버튼은 셸에서 웹 결제 페이지로 나가는데, 앱 안의 디지털 상품을 Play 밖에서
   파는 것은 구글 정책 위반이다.

   반대로 넓게 잡아도 안 된다. 같은 주소로 가는 "플랜 비교" 같은 링크는 보러 가는 것이고,
   그걸 눌렀는데 결제창이 뜨면 버튼이 죽은 것보다 나쁘다. */
test("결제로 이어지는 버튼에만 표시가 붙어 있다", () => {
  const html = readFileSync(new URL("./app.html", import.meta.url), "utf8");
  const client = readFileSync(new URL("./script.js", import.meta.url), "utf8");

  assert.equal(client.match(/const PRO_CTA_SELECTOR = "([^"]+)"/)?.[1], "[data-pro-purchase]");

  const ctas = html.match(/<a [^>]*>[^<]*Pro 시작하기<\/a>/g) || [];
  assert.ok(ctas.length >= 2, `Pro 시작하기 링크를 찾지 못했다 (${ctas.length}개)`);
  assert.deepEqual(
    ctas.filter((anchor) => !anchor.includes("data-pro-purchase")),
    [],
    "결제 버튼에 data-pro-purchase가 빠졌다",
  );

  const browse = (html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) || []).filter((anchor) => anchor.includes("플랜 비교"));
  assert.ok(browse.length > 0, "안내 링크를 찾지 못했다 — 검사가 무의미해졌다");
  for (const link of browse) {
    assert.ok(!link.includes("data-pro-purchase"), `안내 링크에 결제 표시가 붙었다: ${link}`);
  }
});

/* 실제 기기에서 드로어의 "Pro 시작하기"가 눌리지 않았다. 버튼이 죽은 게 아니라 disabled
   였다 — getProCtaState가 paymentsEnabled 하나로 모든 Pro CTA의 잠금을 정하는데, 그 값은
   /api/health의 payments(= 웹 카드 결제 연동 여부)에서 왔고 셸에서는 영원히 false다.
   앵커 세 개에만 표시를 붙인 것으로는 드로어·마이페이지·가격 페이지 버튼이 그대로 잠긴다. */
test("네이티브 다리가 있으면 결제 가능으로 친다", () => {
  const client = readFileSync(new URL("./script.js", import.meta.url), "utf8");
  const loader = client.match(/async function loadPaymentAvailability\(\)[\s\S]*?\n\}/)?.[0] || "";
  assert.ok(loader, "loadPaymentAvailability를 찾지 못했다");
  /* 성공·실패 두 경로 모두 — 서버를 못 읽어도 다리가 있으면 결제는 된다. */
  const assignments = loader.match(/paymentsEnabled = [^;]+;/g) || [];
  assert.ok(assignments.length >= 2, "결제 가능 판정 자리가 줄었다 — 검사가 헐거워졌다");
  for (const line of assignments) {
    assert.ok(line.includes("nativeBilling"), `셸을 보지 않는 판정이 있다: ${line}`);
  }
});

/* 셸에서 토스(웹 카드) 결제창이 열리면 앱 안의 디지털 상품을 Play 밖에서 파는 것이라
   정책 위반이다. 결제 입구는 startSubscription 하나뿐이므로 갈림길도 하나면 된다. */
test("셸에서는 웹 결제 흐름에 닿기 전에 스토어로 갈라진다", () => {
  const client = readFileSync(new URL("./script.js", import.meta.url), "utf8");
  const start = client.match(/async function performStartSubscription\(\)[\s\S]*?\n\}/)?.[0] || "";
  assert.ok(start, "performStartSubscription을 찾지 못했다");
  const storeAt = start.indexOf("startStorePurchase()");
  const tossAt = start.search(/loadTossPaymentsSdk|TossPayments/);
  assert.ok(storeAt >= 0, "셸 분기가 없다 — 앱에서 카드 결제가 열린다");
  assert.ok(tossAt < 0 || storeAt < tossAt, "웹 결제 흐름이 스토어 분기보다 앞이다");
});
