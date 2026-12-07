import test from "node:test";
import assert from "node:assert/strict";
import { EFFECTIVE_PLANS, AI_CREDIT_COSTS, allowsProOnlyFeature, getPlanConfig, isProOnlyAiAction, resolveEffectivePlan } from "./plan-policy.mjs";
import { dailySpendLimit, monthlyGrantAmount } from "./energy-ledger.mjs";

test("권한·원장의 월 지급·일 한도가 모든 현재 및 과거 플랜에서 일치한다", () => {
  assert.deepEqual(EFFECTIVE_PLANS, ["free", "pro"]);
  for (const stored of [...EFFECTIVE_PLANS, "trial", "trial_pending", "expired"]) {
    const plan = resolveEffectivePlan({ plan: stored, trialExpiresAt: Date.now() + 86400000 });
    const pro = stored === "pro";
    assert.equal(plan, pro ? "pro" : "free");
    assert.equal(allowsProOnlyFeature(plan), pro);
    assert.equal(getPlanConfig(plan).features.basicRecords, true);
    for (const paywallEnabled of [true, false]) {
      assert.equal(monthlyGrantAmount(stored, { paywallEnabled }), pro ? 250 : 0);
      assert.equal(dailySpendLimit(stored, { paywallEnabled }), pro ? 30 : 0);
    }
  }
  assert.ok(Object.keys(AI_CREDIT_COSTS).every(isProOnlyAiAction));
});
