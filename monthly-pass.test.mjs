import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import * as policy from "./plan-policy.mjs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("고객 화면과 공개 정책에는 재화 판매·잔액·차감 안내가 없다", () => {
  const pages = readdirSync(new URL(".", import.meta.url)).filter(name => name.endsWith(".html"));
  for (const path of [...pages, "script.js", "pg-review.js", "plan-policy.mjs"]) {
    const found = read(path).match(/크레딧|충전 안내|잔량|차감|이월|AI credits?|creditCosts|monthlyCredits|chargedCredits|data-policy-cost|data-ai-credit-cost|AI_CREDIT|에너지 (?:제공|부족|사용|잔액|잔량)/gi);
    assert.deepEqual(found, null, path);
  }
  for (const page of ["index.html", "app.html", "terms.html", "pg-review.html"]) {
    assert.ok(read(page).includes("Pro 월간 이용권"), page);
  }
  assert.equal(policy.PLAN_CONFIG.pro.priceKRW, 3900);
  assert.equal(policy.PLAN_CONFIG.pro.monthlyCredits, undefined);
  assert.equal(policy.AI_CREDIT_COSTS, undefined);
});

test("심사 결제창은 같은 월간 이용권의 테스트 카드 등록만 요청한다", () => {
  const source = read("pg-review.js");
  for (const pattern of [/Pro 월간 이용권/, /PLAN_CONFIG.pro.priceKRW/, /billingKeyMethod: "CARD"/, /interval: "1m"/, /displayAmount: price/]) {
    assert.ok(pattern.test(source), String(pattern));
  }
  assert.ok(!/requestPayment|\/api\/billing/.test(source));
});
