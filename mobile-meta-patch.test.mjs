/* mobile/scripts/patch-meta.mjs 계약 검사.
 *
 * 어긋나면 업로드하고 광고를 켠 뒤에야 드러난다 — 의존성이나 meta-data가 빠지면 Meta
 * 보고서에 설치가 0으로 찍히고, 다리 등록이 빠지면 가입 이벤트가 없어 '가입 최적화'로
 * 넘어갈 수 없다. 여기서 시끄럽게 깨뜨린다. */

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { patchMeta, metaBridgeSource, readMetaConfig, META_SDK_VERSION } from "./mobile/scripts/patch-meta.mjs";

const ENV = { META_APP_ID: "123456789012345", META_CLIENT_TOKEN: "0123456789abcdef0123456789abcdef" };

const STOCK_GRADLE = `apply plugin: 'com.android.application'

android {
    namespace = "com.olivenrich.onmyway"
    defaultConfig {
        applicationId "com.olivenrich.onmyway"
        versionCode 1
    }
}

dependencies {
    implementation fileTree(include: ['*.jar'], dir: 'libs')
    implementation project(':capacitor-android')
}
`;

const STOCK_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application android:label="@string/app_name">
        <activity android:name=".MainActivity" android:exported="true" />
    </application>
    <uses-permission android:name="android.permission.INTERNET" />
</manifest>
`;

const PATCHED_ACTIVITY = `package com.olivenrich.onmyway;

public class MainActivity extends BridgeActivity {
    private static final String ALLOWED_ORIGIN = "https://localhost";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        final WebView webView = getBridge().getWebView();
        webView.addJavascriptInterface(new BlobBridge(), "OmwBlobBridge");
    }
}
`;

async function project({ gradle = STOCK_GRADLE, manifest = STOCK_MANIFEST, activity = PATCHED_ACTIVITY } = {}) {
  const dir = await mkdtemp(join(tmpdir(), "omw-meta-"));
  const mainDir = join(dir, "android", "app", "src", "main");
  const packageDir = join(mainDir, "java", "com", "olivenrich", "onmyway");
  await mkdir(packageDir, { recursive: true });
  await writeFile(join(dir, "android", "app", "build.gradle"), gradle, "utf8");
  await writeFile(join(mainDir, "AndroidManifest.xml"), manifest, "utf8");
  await writeFile(join(packageDir, "MainActivity.java"), activity, "utf8");
  return {
    dir,
    gradlePath: join(dir, "android", "app", "build.gradle"),
    manifestPath: join(mainDir, "AndroidManifest.xml"),
    activityPath: join(packageDir, "MainActivity.java"),
  };
}

test("의존성은 dependencies 안에, 앱 ID·토큰은 defaultConfig 안에 들어간다", async () => {
  const { dir, gradlePath } = await project();
  await patchMeta(dir, ENV);
  const gradle = await readFile(gradlePath, "utf8");

  const depAt = gradle.indexOf(`com.facebook.android:facebook-core:${META_SDK_VERSION}`);
  const depsAt = gradle.indexOf("dependencies {");
  assert.ok(depsAt < depAt && depAt < gradle.indexOf("\n}", depsAt), "의존성이 dependencies 블록 밖이다");

  const configAt = gradle.indexOf("defaultConfig {");
  const configEnd = gradle.indexOf("\n    }", configAt);
  for (const line of [`"facebook_app_id", "${ENV.META_APP_ID}"`, `"facebook_client_token", "${ENV.META_CLIENT_TOKEN}"`]) {
    const at = gradle.indexOf(line);
    assert.ok(configAt < at && at < configEnd, `${line}이 defaultConfig 밖이다`);
  }
});

test("meta-data는 application 안에서 문자열 리소스를 가리킨다", async () => {
  /* 앱 ID를 literal로 적으면 정수로 파싱돼 SDK가 못 읽는다. */
  const { dir, manifestPath } = await project();
  await patchMeta(dir, ENV);
  const manifest = await readFile(manifestPath, "utf8");
  const appEnd = manifest.indexOf("</application>");
  for (const name of ["com.facebook.sdk.ApplicationId", "com.facebook.sdk.ClientToken"]) {
    const at = manifest.indexOf(name);
    assert.ok(at > 0 && at < appEnd, `${name}이 application 밖이다`);
  }
  assert.match(manifest, /ApplicationId" android:value="@string\/facebook_app_id"/);
  assert.ok(!manifest.includes(ENV.META_APP_ID), "앱 ID가 매니페스트에 literal로 들어갔다");
});

test("다리를 같은 패키지에 만들고 onCreate 안에 등록한다", async () => {
  const { dir, activityPath } = await project();
  const result = await patchMeta(dir, ENV);
  assert.equal(result.packageName, "com.olivenrich.onmyway");
  assert.match(await readFile(result.bridgePath, "utf8"), /^package com\.olivenrich\.onmyway;/);

  const java = await readFile(activityPath, "utf8");
  const anchorAt = java.indexOf('"OmwBlobBridge"');
  const metaAt = java.indexOf('new OmwMetaBridge(this, webView, ALLOWED_ORIGIN), "OmwMeta"');
  assert.ok(anchorAt < metaAt && metaAt < java.indexOf("\n    }", anchorAt));
});

test("다리는 출처를 확인하고, 가입 이벤트 하나에 로그인 수단만 보낸다", () => {
  const java = metaBridgeSource("com.example.app");
  assert.match(java, /if \(!fromAllowedOrigin\(\)\) return;\s*Bundle params/);
  assert.equal((java.match(/@JavascriptInterface/g) || []).length, 1, "노출 메서드가 늘었다");
  assert.equal((java.match(/params\.put\w+\(/g) || []).length, 1, "로그인 수단 말고 다른 값을 보낸다");
  assert.match(java, /METHODS\.contains\(method\) \? method : "other"/);
  assert.match(java, /logEvent\(AppEventsConstants\.EVENT_NAME_COMPLETED_REGISTRATION, params\)/);
});

test("앱 ID·토큰이 없거나 형식이 틀리면 패치하지 않는다", async () => {
  assert.throws(() => readMetaConfig({}), /META_APP_ID/);
  assert.throws(() => readMetaConfig({ ...ENV, META_APP_ID: "abc" }), /META_APP_ID/);
  assert.throws(() => readMetaConfig({ ...ENV, META_CLIENT_TOKEN: "" }), /META_CLIENT_TOKEN/);
  assert.throws(() => readMetaConfig({ ...ENV, META_CLIENT_TOKEN: 'x"; evil' }), /META_CLIENT_TOKEN/);

  const { dir, gradlePath } = await project();
  await assert.rejects(patchMeta(dir, {}), /META_APP_ID/);
  assert.equal(await readFile(gradlePath, "utf8"), STOCK_GRADLE, "실패했는데 파일을 건드렸다");
});

test("두 번 패치하면 실패한다", async () => {
  const { dir } = await project();
  await patchMeta(dir, ENV);
  await assert.rejects(patchMeta(dir, ENV), /이미 Meta SDK/);
});

test("patch-download가 먼저 돌지 않았으면 실패한다", async () => {
  const { dir, gradlePath } = await project({ activity: "package com.olivenrich.onmyway;\npublic class MainActivity {}\n" });
  await assert.rejects(patchMeta(dir, ENV), /patch-download/);
  assert.equal(await readFile(gradlePath, "utf8"), STOCK_GRADLE, "실패했는데 파일을 건드렸다");
});

test("릴리스 워크플로가 결제 패치 뒤, 서명 전에 Meta 패치를 돌린다", async () => {
  const workflow = await readFile(new URL("./.github/workflows/android-release-aab.yml", import.meta.url), "utf8");
  const billingAt = workflow.indexOf("node scripts/patch-billing.mjs");
  const metaAt = workflow.indexOf("node scripts/patch-meta.mjs");
  const signingAt = workflow.indexOf("node scripts/patch-release-signing.mjs");
  assert.ok(billingAt > 0 && billingAt < metaAt && metaAt < signingAt, "단계 순서가 틀렸다");
  assert.match(workflow, /META_APP_ID: \$\{\{ vars\.META_APP_ID \}\}/);
  assert.match(workflow, /META_CLIENT_TOKEN: \$\{\{ secrets\.META_CLIENT_TOKEN \}\}/);
});
