import test from "node:test";
import assert from "node:assert/strict";
import { EFFECTIVE_PLANS, AI_FEATURE_LIMITS, allowsProOnlyFeature, getPlanConfig, isProOnlyAiAction, resolveEffectivePlan } from "./plan-policy.mjs";
import { buildUsageView, emptyLedgerState, getLedgerPeriod } from "./energy-ledger.mjs";

test("이용권과 기능별 한도가 모든 현재 및 과거 플랜에서 일치한다", () => {
  assert.deepEqual(EFFECTIVE_PLANS, ["free", "pro"]);
  for (const stored of [...EFFECTIVE_PLANS, "trial", "trial_pending", "expired"]) {
    const plan = resolveEffectivePlan({ plan: stored, trialExpiresAt: Date.now() + 86400000 });
    const pro = stored === "pro";
    assert.equal(plan, pro ? "pro" : "free");
    assert.equal(allowsProOnlyFeature(plan), pro);
    assert.equal(getPlanConfig(plan).features.basicRecords, true);
    for (const paywallEnabled of [true, false]) {
      const usage = buildUsageView(emptyLedgerState(), { plan, paywallEnabled, period: getLedgerPeriod() });
      for (const [action, limits] of Object.entries(AI_FEATURE_LIMITS)) {
        assert.equal(usage.features[action].allowed, pro);
        assert.equal(usage.features[action].daily.limit, pro ? limits.daily : 0);
        assert.equal(usage.features[action].monthly.limit, pro ? limits.monthly : 0);
      }
    }
  }
  assert.ok(Object.keys(AI_FEATURE_LIMITS).every(isProOnlyAiAction));
});
