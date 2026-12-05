import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

async function page(name) {
  return readFile(new URL(name, import.meta.url), "utf8");
}

test("공개 법적 페이지에 운영자와 지원 연락처가 표시된다", async () => {
  for (const name of ["privacy.html", "terms.html", "support.html", "delete-account.html"]) {
    const html = await page(name);
    assert.match(html, /On My Way/);
    assert.match(html, /support@olivenrich\.com|privacy@olivenrich\.com/);
  }
  assert.match(await page("privacy.html"), /Donghun Jung/);
  assert.match(await page("terms.html"), /Donghun Jung/);
});

test("개인정보 처리방침은 브라우저 저장과 주요 보관 기간을 알린다", async () => {
  const html = await page("privacy.html");
  assert.match(html, /localStorage/);
  assert.match(html, /5년/);
  assert.match(html, /3년/);
  assert.match(html, /6개월/);
  assert.match(html, /OpenAI/);
  assert.match(html, /Google Play/);
});

/* Android 앱에 Meta SDK가 들어간다(mobile/scripts/patch-meta.mjs). 처리방침에서 이 안내가
   빠지면 앱은 수집하는데 방침은 모르는 상태가 된다 — Play 데이터 보안 신고와도 어긋난다. */
test("개인정보 처리방침은 앱의 Meta 광고 측정과 거부 방법을 알린다", async () => {
  const html = await page("privacy.html");
  assert.match(html, /Meta Platforms Ireland Limited/);
  assert.match(html, /광고 ID/);
  assert.match(html, /광고 ID를 삭제/);
  assert.match(html, /이름·이메일·목표·기록·AI 대화 내용은 보내지 않습니다/);
});

test("이용약관의 체험 기간은 정책 값과 같다", async () => {
  const { PLAN_CONFIG } = await import("./plan-policy.mjs");
  assert.equal(PLAN_CONFIG.pro.trial.endsAfterDays, 7);
  assert.match(await page("terms.html"), /가입한 날로부터 7일 뒤 23시 59분 59초/);
});

/* Pro는 Android 앱의 Google Play 구독으로만 판다. 폐기된 웹 카드 정기결제(토스) 문구가
   돌아오면 약관이 실제와 다른 해지·재시도 조건을 약속하게 된다. */
test("이용약관은 Pro를 Google Play 구독으로 안내하고 폐기된 카드 결제 문구를 쓰지 않는다", async () => {
  const { PLAN_CONFIG } = await import("./plan-policy.mjs");
  const html = await page("terms.html");
  assert.match(html, new RegExp(`월 ${PLAN_CONFIG.pro.priceKRW.toLocaleString("ko-KR")}원\\(부가세 포함\\)`));
  assert.match(html, /Google Play 정기 구독/);
  for (const stale of ["빌링키", "결제가 비활성화", "정식 활성화"]) {
    assert.equal(html.includes(stale), false, `terms.html에 폐기된 결제 문구가 남아 있다: ${stale}`);
  }
});

test("계정 탈퇴 페이지는 인증된 삭제 API와 명시적 확인 문구를 사용한다", async () => {
  const html = await page("delete-account.html");
  const script = await page("account-delete.js");
  assert.match(html, /계정 삭제/);
  assert.match(script, /\/api\/account\/delete/);
  assert.match(script, /confirmation\.value\.trim\(\) !== "계정 삭제"/);
  assert.match(script, /localStorage\.clear\(\)/);
});
