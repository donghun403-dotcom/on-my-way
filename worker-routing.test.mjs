import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "./worker.mjs";

async function readWranglerConfig(name) {
  return JSON.parse(await readFile(new URL(name, import.meta.url), "utf8"));
}

function guestAiHealthFixture(overrides = {}) {
  let limiterCalls = 0;
  return {
    env: {
      APP_ENV: "test",
      USERS_KV: {
        async get() { return null; },
        async put() {},
      },
      OPENAI_API_KEY: "fixture-ai-key",
      SESSION_SECRET: "fixture-session-secret-that-is-long-enough",
      AI_RATE_LIMITER: {
        async limit() {
          limiterCalls += 1;
          return { success: true };
        },
      },
      ENERGY_LEDGER: {
        idFromName(name) { return name; },
        get() { return { async fetch() { return new Response(); } }; },
      },
      PAYMENTS_ENABLED: "false",
      ...overrides,
    },
    limiterCalls: () => limiterCalls,
  };
}

test("Production과 Preview는 저장소 루트 자산에 SPA fallback을 적용한다", async () => {
  for (const name of ["wrangler.jsonc", "wrangler.preview.jsonc", "wrangler.production.jsonc"]) {
    const config = await readWranglerConfig(name);
    assert.equal(config.assets.directory, ".");
    assert.equal(config.assets.binding, "ASSETS");
    assert.equal(config.assets.run_worker_first, true);
    assert.equal(config.assets.html_handling, "none");
    assert.equal(config.assets.not_found_handling, "single-page-application");
  }
});

test("운영 배포 설정만 사용자 도메인과 운영 환경을 소유한다", async () => {
  const nonproduction = await readWranglerConfig("wrangler.jsonc");
  const preview = await readWranglerConfig("wrangler.preview.jsonc");
  const production = await readWranglerConfig("wrangler.production.jsonc");
  assert.equal(nonproduction.vars.APP_ENV, "preview");
  assert.equal(preview.vars.APP_ENV, "preview");
  assert.equal(nonproduction.routes, undefined);
  assert.equal(preview.routes, undefined);
  assert.equal(production.vars.APP_ENV, "production");
  assert.equal(production.routes[0].pattern, "onmyway.olivenrich.com");
  assert.equal(production.vars.PAYMENTS_ENABLED, "false");
});

test("상태 점검 API는 비밀값 없이 운영 의존성 준비 여부를 반환한다", async () => {
  const fixture = guestAiHealthFixture({
    APP_ENV: "production",
    TOSS_CLIENT_KEY: "client-key",
    TOSS_SECRET_KEY: "secret-toss-key",
  });
  const response = await worker.fetch(new Request("https://onmyway.olivenrich.com/api/health"), {
    ...fixture.env,
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body.services, { accountStorage: true, ai: true, payments: false, storeBilling: false });
  assert.equal(JSON.stringify(body).includes("secret"), false);
  assert.equal(fixture.limiterCalls(), 0);
});

/* 변수와 시크릿이 둘 다 "있는데" 결제가 503으로 막힌 적이 있다. 시크릿 안의 JSON이
   깨져 있었고, 배포된 워커의 바인딩 목록으로는 그걸 알 수 없었다 — 기기에서 결제를
   끝까지 해 보기 전까지 아무도 몰랐다. 그래서 상태 점검이 "있다"가 아니라 "설 수
   있다"를 답한다. 비밀값은 참/거짓 밖으로 나가지 않는다. */
test("상태 점검은 스토어 결제 검증이 설 수 있는지까지 답한다", async () => {
  const serviceAccount = {
    client_email: "play@example.iam.gserviceaccount.com",
    private_key: "-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----\n",
  };
  const cases = [
    { name: "설정 없음", env: {}, expected: false },
    { name: "패키지명만", env: { GOOGLE_PLAY_PACKAGE_NAME: "com.olivenrich.onmyway" }, expected: false },
    {
      /* 윈도우에서 파일을 파이프로 넣으면 앞에 BOM이 붙는다. trim()이 U+FEFF를 공백으로
         지우므로 이건 통과한다 — 처음에 여기를 범인으로 의심했다가 이 검사에 걸렸다. */
      name: "BOM이 붙은 온전한 JSON",
      env: {
        GOOGLE_PLAY_PACKAGE_NAME: "com.olivenrich.onmyway",
        GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: `﻿${JSON.stringify(serviceAccount)}`,
      },
      expected: true,
    },
    {
      /* 콘솔에 붙여 넣다 잘린 경우. 바인딩 목록에는 "시크릿 있음"으로 나온다. */
      name: "잘려 들어간 JSON",
      env: {
        GOOGLE_PLAY_PACKAGE_NAME: "com.olivenrich.onmyway",
        GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: JSON.stringify(serviceAccount).slice(0, 60),
      },
      expected: false,
    },
    {
      name: "키 없는 서비스 계정",
      env: {
        GOOGLE_PLAY_PACKAGE_NAME: "com.olivenrich.onmyway",
        GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: serviceAccount.client_email }),
      },
      expected: false,
    },
    {
      name: "온전한 설정",
      env: {
        GOOGLE_PLAY_PACKAGE_NAME: "com.olivenrich.onmyway",
        GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: JSON.stringify(serviceAccount),
      },
      expected: true,
    },
  ];

  for (const testCase of cases) {
    const fixture = guestAiHealthFixture({ APP_ENV: "production", ...testCase.env });
    const response = await worker.fetch(new Request("https://onmyway.olivenrich.com/api/health"), { ...fixture.env });
    const body = await response.json();
    assert.equal(body.services.storeBilling, testCase.expected, testCase.name);
    /* 비밀값이 응답으로 새지 않는지 매번 본다 — 이 자리가 늘어날수록 새기 쉬워진다. */
    assert.equal(JSON.stringify(body).includes("PRIVATE KEY"), false, `${testCase.name}: 키가 응답에 실렸다`);
    assert.equal(JSON.stringify(body).includes("gserviceaccount"), false, `${testCase.name}: 계정 주소가 응답에 실렸다`);
  }
});

test("health AI readiness matches the dependencies required by the in-app AI routes", async () => {
  const cases = [
    { name: "API key only", overrides: { AI_RATE_LIMITER: null, ENERGY_LEDGER: null, SESSION_SECRET: "" } },
    { name: "limiter missing", overrides: { AI_RATE_LIMITER: null } },
    // 에너지 원장 DO가 없으면 유료 재화를 안전하게 셀 수 없으므로 AI는 준비 안 됨이다.
    { name: "energy ledger missing", overrides: { ENERGY_LEDGER: null } },
    { name: "account storage missing", overrides: { USERS_KV: null } },
    { name: "server secret missing", overrides: { SESSION_SECRET: "" } },
    { name: "server secret invalid", overrides: { SESSION_SECRET: "short" } },
  ];

  for (const entry of cases) {
    const fixture = guestAiHealthFixture(entry.overrides);
    const response = await worker.fetch(new Request("https://staging.example/api/health"), fixture.env);
    const body = await response.json();
    assert.equal(body.services.ai, false, entry.name);
    assert.equal(fixture.limiterCalls(), 0, entry.name);
    assert.deepEqual(Object.keys(body.services).sort(), ["accountStorage", "ai", "payments", "storeBilling"]);
  }

  const ready = guestAiHealthFixture();
  let providerCalls = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    providerCalls += 1;
    throw new Error("health must not call the AI provider");
  };
  try {
    const response = await worker.fetch(new Request("https://staging.example/api/health"), ready.env);
    assert.equal((await response.json()).services.ai, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(providerCalls, 0);
  assert.equal(ready.limiterCalls(), 0);
});

test("상태 점검 API는 결제 비활성 상태에서 Toss 키를 공개하지 않는다", async () => {
  const response = await worker.fetch(new Request("https://on-my-way-pr-10.jungslawyer.workers.dev/api/health"), {
    APP_ENV: "preview",
    USERS_KV: {},
    TOSS_CLIENT_KEY: "test_ck_TEST_FIXTURE",
    TOSS_SECRET_KEY: "test_sk_TEST_FIXTURE",
    PAYMENTS_ENABLED: "false",
  });
  const body = await response.json();
  assert.equal(body.services.payments, false);
  assert.equal(JSON.stringify(body).includes("TEST_FIXTURE"), false);
  assert.equal(JSON.stringify(body).includes("TOSS_SECRET_KEY"), false);
});

test("상태 점검 API는 테스트·라이브 키 혼용을 활성 결제로 판정하지 않는다", async () => {
  const response = await worker.fetch(new Request("https://on-my-way-pr-10.jungslawyer.workers.dev/api/health"), {
    APP_ENV: "preview",
    USERS_KV: {},
    TOSS_CLIENT_KEY: "test_ck_TEST_FIXTURE",
    TOSS_SECRET_KEY: "live_sk_TEST_FIXTURE",
    PAYMENTS_ENABLED: "true",
  });
  const body = await response.json();
  assert.equal(body.services.payments, false);
  assert.equal(JSON.stringify(body).includes("TEST_FIXTURE"), false);
});

test("알 수 없는 API 경로는 SPA 자산으로 전달하지 않고 JSON 404를 반환한다", async () => {
  let assetFetches = 0;
  const response = await worker.fetch(new Request("https://onmyway.olivenrich.com/api/does-not-exist"), {
    ASSETS: {
      async fetch() {
        assetFetches += 1;
        return new Response("index", { status: 200 });
      },
    },
  });

  assert.equal(response.status, 404);
  assert.match(response.headers.get("content-type") || "", /application\/json/);
  assert.equal(assetFetches, 0);
});

test("법적 페이지는 hostname과 무관하게 전용 HTML 자산으로 전달한다", async () => {
  const seen = [];
  const env = {
    ASSETS: {
      async fetch(request) {
        seen.push(new URL(request.url).pathname);
        return new Response("<!doctype html><title>On My Way</title>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      },
    },
  };

  for (const hostname of ["on-my-way.jungslawyer.workers.dev", "onmyway.olivenrich.com"]) {
    for (const pathname of ["/privacy", "/terms", "/support", "/delete-account"]) {
      const response = await worker.fetch(new Request(`https://${hostname}${pathname}`), env);
      assert.equal(response.status, 200);
      assert.match(await response.text(), /On My Way/);
    }
  }
  assert.deepEqual(seen, [
    "/privacy.html", "/terms.html", "/support.html", "/delete-account.html",
    "/privacy.html", "/terms.html", "/support.html", "/delete-account.html",
  ]);
});

test("루트와 앱 진입점은 HTML 파일 URL을 바꾸지 않고 명시적으로 반환한다", async () => {
  const seen = [];
  const env = {
    ASSETS: {
      async fetch(request) {
        seen.push(new URL(request.url).pathname);
        return new Response("<!doctype html><title>On My Way</title>", { status: 200 });
      },
    },
  };

  for (const pathname of ["/", "/app"]) {
    const response = await worker.fetch(new Request(`https://onmyway.olivenrich.com${pathname}`), env);
    assert.equal(response.status, 200);
  }

  assert.deepEqual(seen, ["/index.html", "/app.html"]);
});

test("plan-policy 모듈은 정적 자산으로 포함되고 서버 모듈 패턴의 예외로 지정된다", async () => {
  const assetsIgnore = await readFile(new URL(".assetsignore", import.meta.url), "utf8");
  assert.match(assetsIgnore, /^\*\.mjs$/m);
  assert.match(assetsIgnore, /^!plan-policy\.mjs$/m);
});

test("누락된 모듈·스크립트·스타일 요청은 SPA HTML fallback 대신 404를 반환한다", async () => {
  for (const pathname of ["/missing.mjs", "/missing.js", "/missing.css"]) {
    const response = await worker.fetch(new Request(`https://onmyway.olivenrich.com${pathname}`), {
      ASSETS: {
        async fetch() {
          return new Response("<!doctype html><html></html>", {
            status: 200,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        },
      },
    });
    assert.equal(response.status, 404, pathname);
    assert.match(response.headers.get("content-type") || "", /text\/plain/);
  }
});

test("정상 plan-policy 모듈 응답은 HTML fallback 검사 없이 전달한다", async () => {
  const response = await worker.fetch(new Request("https://onmyway.olivenrich.com/plan-policy.mjs"), {
    ASSETS: {
      async fetch() {
        return new Response('export const POLICY_VERSION = "test";', {
          status: 200,
          headers: { "Content-Type": "application/javascript; charset=utf-8" },
        });
      },
    },
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /javascript/);
  assert.match(await response.text(), /^export const/);
});

/* 앱 WebView의 출처. 앱이 보내는 퍼널 비콘에는 이 Origin이 붙는다. */
const NATIVE_APP_ORIGIN = "https://localhost";

function funnelFixture() {
  const puts = [];
  return {
    env: {
      APP_ENV: "test",
      SESSION_SECRET: "fixture-session-secret-that-is-long-enough",
      USERS_KV: {
        async get() { return null; },
        async put(key, value) { puts.push({ key, value }); },
      },
    },
    puts,
  };
}

test("앱 출처의 퍼널 사전 요청에 CORS 허용을 답한다", async () => {
  const fixture = funnelFixture();
  const response = await worker.fetch(
    new Request("https://onmyway.example/api/funnel", {
      method: "OPTIONS",
      headers: {
        origin: NATIVE_APP_ORIGIN,
        "access-control-request-method": "POST",
        "access-control-request-headers": "content-type",
      },
    }),
    fixture.env,
  );
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), NATIVE_APP_ORIGIN);
  /* 비콘은 credentials를 포함해 나가므로 이 헤더가 없으면 사전 요청이 실패한다. */
  assert.equal(response.headers.get("access-control-allow-credentials"), "true");
  assert.match(response.headers.get("access-control-allow-headers") || "", /content-type/i);
  assert.match(response.headers.get("access-control-allow-methods") || "", /POST/);
});

test("앱 출처의 퍼널 이벤트를 기록한다", async () => {
  const fixture = funnelFixture();
  const response = await worker.fetch(
    new Request("https://onmyway.example/api/funnel", {
      method: "POST",
      headers: { origin: NATIVE_APP_ORIGIN, "content-type": "application/json" },
      body: JSON.stringify({ step: "trial_start" }),
    }),
    fixture.env,
  );
  assert.equal(response.status, 204);
  assert.equal(fixture.puts.length, 1);
  assert.match(fixture.puts[0].key, /^funnel:\d{4}-\d{2}-\d{2}$/);
  assert.equal(JSON.parse(fixture.puts[0].value).trial_start, 1);
});

test("앱 출처라도 퍼널 밖의 API는 계속 막는다", async () => {
  const fixture = funnelFixture();
  const response = await worker.fetch(
    new Request("https://onmyway.example/api/account/session", {
      method: "POST",
      headers: { origin: NATIVE_APP_ORIGIN },
    }),
    fixture.env,
  );
  assert.equal(response.status, 403);
  assert.equal(fixture.puts.length, 0);
});

test("낯선 출처의 퍼널 요청은 계속 막는다", async () => {
  const fixture = funnelFixture();
  const response = await worker.fetch(
    new Request("https://onmyway.example/api/funnel", {
      method: "POST",
      headers: { origin: "https://evil.example", "content-type": "application/json" },
      body: JSON.stringify({ step: "trial_start" }),
    }),
    fixture.env,
  );
  assert.equal(response.status, 403);
  assert.equal(fixture.puts.length, 0);
});

/* ---------- Cloudflare Web Analytics 비콘 ----------
   2026-10-13 확인: 대시보드의 자동 주입(RUM)은 Worker가 서빙하는 HTML에는 들어가지 않는다
   (onmyway·bloom 운영 HTML 모두 비콘 없음). 그래서 워커가 운영 환경에서만 </head> 앞에
   대시보드가 준 스니펫을 넣는다. 토큰은 HTML에 실리는 공개값이다.
   프리뷰·로컬·테스트에는 넣지 않는다 — e2e가 외부 스크립트 로드에 흔들리지 않게. */
const BEACON = /<script type='module' src='https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js' data-cf-beacon='\{"token": "[0-9a-f]{32}"\}'><\/script><\/head>/;

function htmlAssets(body = "<!doctype html><html><head><title>t</title></head><body>b</body></html>") {
  return {
    ASSETS: {
      async fetch(request) {
        const type = new URL(request.url).pathname.endsWith(".css") ? "text/css" : "text/html; charset=utf-8";
        return new Response(body, { headers: { "Content-Type": type, "Content-Length": String(body.length) } });
      },
    },
  };
}

test("심사 전용 카드 창은 일반 페이지와 분리하고 웹 결제를 켜면 닫는다", async () => {
  const env = { APP_ENV: "production", PAYMENTS_ENABLED: "false", ...htmlAssets() };
  const origin = "https://onmyway.olivenrich.com";
  const path = origin + "/pg-review.html";
  const review = await worker.fetch(new Request(path), env);
  assert.equal(review.status, 200);
  assert.match(review.headers.get("content-security-policy"), /cdn\.portone\.io/);
  assert.doesNotMatch(await review.text(), BEACON);
  const home = await worker.fetch(new Request(origin), env);
  assert.doesNotMatch(home.headers.get("content-security-policy"), /portone/);
  const back = await worker.fetch(new Request(path + "?result=ignored"), env);
  assert.equal(back.status, 303);
  assert.equal(back.headers.get("location"), path);
  const closed = await worker.fetch(new Request(path), { ...env, PAYMENTS_ENABLED: "true" });
  assert.equal(closed.status, 404);
});

test("운영 환경에서만 HTML 응답의 </head> 앞에 Web Analytics 비콘을 주입한다", async () => {
  const prod = await worker.fetch(new Request("https://onmyway.olivenrich.com/"), { APP_ENV: "production", ...htmlAssets() });
  const prodHtml = await prod.text();
  assert.match(prodHtml, BEACON);
  assert.equal((prodHtml.match(/beacon\.min\.js/g) || []).length, 1, "한 번만 주입");
  assert.equal(prod.headers.get("content-length"), null, "본문이 바뀌었으므로 옛 Content-Length를 남기지 않는다");

  for (const APP_ENV of ["preview", "local", "test", undefined]) {
    const res = await worker.fetch(new Request("https://preview.example/app.html"), { APP_ENV, ...htmlAssets() });
    assert.doesNotMatch(await res.text(), /cloudflareinsights/, `APP_ENV=${APP_ENV}에는 주입하지 않는다`);
  }
});

test("비콘 주입은 HTML에만 하고, </head>가 없는 HTML은 그대로 둔다", async () => {
  const css = await worker.fetch(new Request("https://onmyway.olivenrich.com/styles.css"), { APP_ENV: "production", ...htmlAssets("body{}") });
  assert.equal(await css.text(), "body{}");
  const noHead = await worker.fetch(new Request("https://onmyway.olivenrich.com/"), { APP_ENV: "production", ...htmlAssets("<p>fragment</p>") });
  assert.equal(await noHead.text(), "<p>fragment</p>");
});

test("CSP connect-src가 비콘의 수집 엔드포인트(cloudflareinsights.com)를 허용한다", async () => {
  const res = await worker.fetch(new Request("https://onmyway.olivenrich.com/"), { APP_ENV: "production", ...htmlAssets() });
  const csp = new Map(res.headers.get("content-security-policy").split(";").map((part) => {
    const [directive, ...sources] = part.trim().split(/\s+/);
    return [directive, sources];
  }));
  assert.ok(csp.get("connect-src").includes("https://cloudflareinsights.com"), "connect-src에 없으면 비콘 POST가 CSP에 막혀 집계가 0이다");
  assert.equal(csp.get("script-src").includes("https://cloudflareinsights.com"), false, "script-src는 넓히지 않는다");
});

test("다이어리 사진의 로컬 blob 미리보기를 이미지에만 허용한다", async () => {
  const res = await worker.fetch(new Request("https://onmyway.olivenrich.com/app.html"), { APP_ENV: "production", ...htmlAssets() });
  const csp = res.headers.get("content-security-policy");
  assert.match(csp, /img-src[^;]*\bblob:/);
  assert.doesNotMatch(csp, /script-src[^;]*\bblob:/);
  assert.match(csp, /object-src 'none'/);
});

/* ---------- SNS 유입 ----------
   2026-12-09 확인: 페이스북은 스킴 없는 주소를 http://로 연결하고, 앱 안 브라우저는 https로
   올려 주지 않는다. 그 화면에서는 글꼴·로그인·가격 요청이 전부 다른 출처가 되어 실패했다. */
test("운영에 http로 들어온 방문자를 같은 주소의 https로 보낸다", async () => {
  const response = await worker.fetch(
    new Request("http://onmyway.example/app.html?tab=memory"),
    { APP_ENV: "production", ...htmlAssets() },
  );
  assert.equal(response.status, 308);
  assert.equal(response.headers.get("location"), "https://onmyway.example/app.html?tab=memory");
});

test("운영이 아닌 환경의 http는 그대로 응답한다", async () => {
  const response = await worker.fetch(new Request("http://127.0.0.1:8787/"), { APP_ENV: "preview", ...htmlAssets() });
  assert.equal(response.status, 200);
});

test("SNS 방문과 첫 기록은 정해 둔 출처만 집계한다", async () => {
  const fixture = funnelFixture();
  for (const step of ["visit_instagram", "first_diary_facebook", "first_diary_other", "visit_other", "visit_evil"]) {
    await worker.fetch(
      new Request("https://onmyway.example/api/funnel", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ step }),
      }),
      fixture.env,
    );
  }
  assert.deepEqual(
    fixture.puts.map(({ value }) => Object.keys(JSON.parse(value))[0]),
    ["visit_instagram", "first_diary_facebook", "first_diary_other"],
  );
});

test("사진 시작은 기존 집계와 한 번에 저장하며 정해진 단계만 더한다", async () => {
  const fixture = funnelFixture();
  for (const step of ["photo_start", "visit_threads", "first_diary_threads", "pricing_viewed", "pro_cta_clicked", "photo_unknown"]) {
    await worker.fetch(new Request("https://onmyway.example/api/funnel", {
      method: "POST",
      body: JSON.stringify({ step, photoStart: true }),
    }), fixture.env);
  }
  assert.deepEqual(fixture.puts.map(({ value }) => JSON.parse(value)), [
    { photo_start: 1 },
    { visit_threads: 1 },
    { first_diary_threads: 1, photo_first_diary: 1 },
    { pricing_viewed: 1, photo_pricing_viewed: 1 },
    { pro_cta_clicked: 1, photo_pro_cta_clicked: 1 },
  ]);
});
