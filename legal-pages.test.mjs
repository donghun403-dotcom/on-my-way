import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

async function page(name) {
  return readFile(new URL(name, import.meta.url), "utf8");
}

test("홈페이지의 초기 HTML에 사업자 정보와 유선 전화 링크가 표시된다", async () => {
  const html = await page("index.html");
  const footer = html.match(/<footer class="site-footer">([\s\S]*?)<\/footer>/)?.[1];
  assert.ok(footer, "공개 홈페이지 하단");
  for (const label of ["상호명", "사업자등록번호", "대표자명", "고객센터 유선번호", "사업장 주소"]) {
    assert.match(footer, new RegExp(`<dt>${label}</dt>\\s*<dd>\\S`));
  }
  assert.match(footer, /href="tel:\+82\d+">0[\d-]+<\/a>/);
});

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

test("계정 탈퇴 페이지는 인증된 삭제 API와 명시적 확인 문구를 사용한다", async () => {
  const html = await page("delete-account.html");
  const script = await page("account-delete.js");
  assert.match(html, /계정 삭제/);
  assert.match(script, /\/api\/account\/delete/);
  assert.match(script, /confirmation\.value\.trim\(\) !== "계정 삭제"/);
  assert.match(script, /localStorage\.clear\(\)/);
});
