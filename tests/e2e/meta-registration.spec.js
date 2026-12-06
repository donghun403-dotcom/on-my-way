/* Meta 가입 이벤트 — 셸(안드로이드 앱) 안에서만, 새 계정에 한 번만.

   광고 판정(brand/marketing/ads/meta-test-plan-500k-20261120.md)이 Meta의 '가입' 숫자를
   서버 가입 수와 맞춰 본다. 기존 회원이 로그인할 때마다 가입으로 찍히면 Meta가 엉뚱한
   사람을 학습하고, 아예 안 찍히면 가입 최적화로 넘어갈 수 없다.

   가짜 다리는 store-billing.spec.js와 같은 방법(addInitScript)으로 페이지보다 먼저 넣는다. */
const { test, expect } = require("@playwright/test");
const { createUsageResponse, mockAccountExperience, prepareApp, waitForAppReady } = require("./helpers");

function member(createdAt) {
  return {
    id: "usr_meta",
    provider: "kakao",
    name: "가입 테스트",
    email: "",
    plan: "trial",
    role: "member",
    createdAt,
    trialStartedAt: createdAt,
    trialUsedAt: createdAt,
    trialExpiresAt: createdAt + 7 * 24 * 60 * 60 * 1000,
  };
}

async function open(page, user) {
  await prepareApp(page);
  await page.addInitScript(() => {
    window.__metaCalls = JSON.parse(sessionStorage.getItem("__metaCalls") || "[]");
    window.OmwMeta = {
      logCompleteRegistration(method) {
        window.__metaCalls.push(method);
        sessionStorage.setItem("__metaCalls", JSON.stringify(window.__metaCalls));
      },
    };
  });
  await mockAccountExperience(page, {
    user,
    usage: createUsageResponse({ plan: "trial", paywallEnabled: true }),
  });
  await page.goto("/app.html");
  await waitForAppReady(page);
}

test("방금 만든 계정은 가입 이벤트를 한 번 보내고, 다시 열어도 또 보내지 않는다", async ({ page }) => {
  await open(page, member(Date.now() - 60 * 1000));
  await expect.poll(() => page.evaluate(() => window.__metaCalls)).toEqual(["kakao"]);

  await page.reload();
  await waitForAppReady(page);
  expect(await page.evaluate(() => window.__metaCalls)).toEqual(["kakao"]);
});

test("예전에 만든 계정의 로그인은 가입이 아니다", async ({ page }) => {
  await open(page, member(Date.now() - 2 * 24 * 60 * 60 * 1000));
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__metaCalls)).toEqual([]);
});
