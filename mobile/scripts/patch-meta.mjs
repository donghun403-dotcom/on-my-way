#!/usr/bin/env node
/* 생성된 안드로이드 프로젝트에 Meta(페이스북) SDK를 심는다. 넷을 한다.
 *
 *   ① app/build.gradle에 facebook-core 의존성
 *   ② defaultConfig에 앱 ID·클라이언트 토큰 문자열 리소스(resValue)
 *   ③ AndroidManifest.xml에 그 리소스를 가리키는 meta-data 두 줄
 *   ④ OmwMetaBridge.java 생성 + MainActivity에 등록 한 줄
 *
 * 왜 넣는가: Meta 광고가 '설치'를 최적화하려면 앱이 설치·실행을 Meta에 알려야 한다.
 * SDK가 없으면 Meta는 링크 클릭을 최적화하고, 클릭만 하는 사람에게 돈을 쓴다
 * (brand/marketing/ads/meta-test-plan-20261116.md §5).
 *
 * 보내는 것은 최소다. 설치·실행은 SDK가 자동으로 기록하고(AutoLogAppEvents 기본값),
 * 우리가 직접 보내는 이벤트는 '가입 완료' 하나에 로그인 수단 이름뿐이다. 이름·이메일·
 * 목표·대화 내용은 다리에 들어갈 통로가 없다 — 메서드가 인자를 하나만 받고, 그 값도
 * 허용 목록 밖이면 "other"로 바뀐다.
 *
 * 앱 ID는 숫자라 매니페스트에 literal로 적으면 정수로 파싱돼 SDK가 읽지 못한다.
 * 그래서 문자열 리소스를 거친다. strings.xml을 고치는 대신 resValue를 쓰는 이유는
 * 파일 하나(build.gradle)만 건드리기 위해서다.
 *
 * API는 facebook-core-19.0.1.aar의 클래스 파일에서 확인했다 —
 * AppEventsLogger.newLogger(Context), logEvent(String, Bundle),
 * AppEventsConstants.EVENT_NAME_COMPLETED_REGISTRATION / EVENT_PARAM_REGISTRATION_METHOD.
 */

import { readFile, writeFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MOBILE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const META_SDK_VERSION = "19.0.1";

/* patch-billing.mjs와 같은 앵커다 — 둘 다 이 줄 뒤에 한 줄씩 끼운다. */
const GRADLE_ANCHOR = "implementation project(':capacitor-android')";
const DEFAULT_CONFIG_ANCHOR = "defaultConfig {";
const MANIFEST_ANCHOR = "</application>";

/* patch-download.mjs가 만드는 줄이다. 결제 다리와 같은 자리를 잡는다. */
const ACTIVITY_ANCHOR = 'webView.addJavascriptInterface(new BlobBridge(), "OmwBlobBridge");';
const REGISTRATION = 'webView.addJavascriptInterface(new OmwMetaBridge(this, webView, ALLOWED_ORIGIN), "OmwMeta");';

/* script.js가 보내는 값. 이 밖의 값은 "other"로 바꿔 보낸다. */
export const REGISTRATION_METHODS = Object.freeze(["kakao", "naver", "google", "apple"]);

export function readMetaConfig(env = process.env) {
  const appId = String(env.META_APP_ID || "").trim();
  const clientToken = String(env.META_CLIENT_TOKEN || "").trim();
  if (!/^\d{5,20}$/.test(appId)) {
    throw new Error("META_APP_ID가 없거나 숫자가 아닙니다. Meta 개발자 앱의 '앱 ID'를 저장소 변수로 넣으세요.");
  }
  if (!/^[A-Za-z0-9]{16,64}$/.test(clientToken)) {
    throw new Error("META_CLIENT_TOKEN이 없거나 형식이 다릅니다. 앱 설정 > 고급 > '클라이언트 토큰'을 시크릿으로 넣으세요.");
  }
  return { appId, clientToken };
}

export function metaBridgeSource(packageName) {
  const methods = REGISTRATION_METHODS.map((name) => `"${name}"`).join(", ");
  return `package ${packageName};

/* 이 파일은 mobile/scripts/patch-meta.mjs가 생성한다. 직접 고치지 마라 —
   'npx cap add android'가 다음 빌드에서 프로젝트를 새로 만든다. */

import android.app.Activity;
import android.os.Bundle;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.facebook.appevents.AppEventsConstants;
import com.facebook.appevents.AppEventsLogger;

import java.util.Arrays;
import java.util.List;

/* 가입 완료 한 가지만 Meta에 알린다. 설치·실행은 SDK가 스스로 기록한다. */
public class OmwMetaBridge {

    private static final String TAG = "OmwMeta";
    private static final List<String> METHODS = Arrays.asList(${methods});

    private final Activity activity;
    private final WebView webView;
    /* JavascriptInterface는 WebView에 들어온 모든 페이지에 노출된다. 로그인 중에는
       provider 도메인이 올라오므로, 우리 출처에서 온 호출만 받는다 — 아니면 아무
       페이지나 가짜 가입 이벤트를 쏴서 광고 학습을 오염시킬 수 있다. */
    private final String allowedOrigin;
    private final AppEventsLogger logger;

    public OmwMetaBridge(Activity activity, WebView webView, String allowedOrigin) {
        this.activity = activity;
        this.webView = webView;
        this.allowedOrigin = allowedOrigin;
        this.logger = AppEventsLogger.newLogger(activity);
    }

    @JavascriptInterface
    public void logCompleteRegistration(final String method) {
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (!fromAllowedOrigin()) return;
                Bundle params = new Bundle();
                params.putString(AppEventsConstants.EVENT_PARAM_REGISTRATION_METHOD,
                        METHODS.contains(method) ? method : "other");
                logger.logEvent(AppEventsConstants.EVENT_NAME_COMPLETED_REGISTRATION, params);
            }
        });
    }

    /* webView.getUrl()은 UI 스레드에서만 읽는다. */
    private boolean fromAllowedOrigin() {
        String url = webView.getUrl();
        if (url == null) return false;
        if (url.startsWith(allowedOrigin + "/") || url.equals(allowedOrigin)) return true;
        Log.w(TAG, "허용되지 않은 출처의 이벤트를 무시했습니다.");
        return false;
    }
}
`;
}

async function findPackageDir(mobileDir) {
  const root = join(mobileDir, "android", "app", "src", "main", "java");
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    const entries = await readdir(dir, { withFileTypes: true }).catch(() => null);
    if (!entries) continue;
    if (entries.some((entry) => entry.isFile() && entry.name === "MainActivity.java")) return dir;
    for (const entry of entries) if (entry.isDirectory()) stack.push(join(dir, entry.name));
  }
  throw new Error(`MainActivity.java를 찾지 못했습니다 (${root} 아래).`);
}

function requireAnchor(text, anchor, path, hint) {
  if (!text.includes(anchor)) {
    throw new Error(`${path}에 "${anchor}"가 없습니다. ${hint}`);
  }
}

export async function patchMeta(mobileDir = MOBILE_DIR, env = process.env) {
  const { appId, clientToken } = readMetaConfig(env);

  const gradlePath = join(mobileDir, "android", "app", "build.gradle");
  const manifestPath = join(mobileDir, "android", "app", "src", "main", "AndroidManifest.xml");
  const gradle = await readFile(gradlePath, "utf8").catch(() => {
    throw new Error(`build.gradle이 없습니다: ${gradlePath}\n'npx cap add android'를 먼저 실행하세요.`);
  });
  const manifest = await readFile(manifestPath, "utf8");
  const packageDir = await findPackageDir(mobileDir);
  const activityPath = join(packageDir, "MainActivity.java");
  const activity = await readFile(activityPath, "utf8");

  /* 이중 패치 검사가 앵커 검사보다 먼저다 — 순서를 바꾸면 "두 번 패치했다"가
     "템플릿이 다르다"로 잘못 진단된다(patch-billing.mjs와 같은 이유). */
  if (gradle.includes("com.facebook.android") || manifest.includes("com.facebook.sdk") || activity.includes("OmwMetaBridge")) {
    throw new Error("이미 Meta SDK가 들어가 있습니다. 두 번 패치했거나 템플릿이 바뀌었습니다.");
  }
  const templateHint = "Capacitor 템플릿이 바뀌었을 수 있습니다. 패치 앵커를 확인하세요.";
  requireAnchor(gradle, GRADLE_ANCHOR, gradlePath, templateHint);
  requireAnchor(gradle, DEFAULT_CONFIG_ANCHOR, gradlePath, templateHint);
  requireAnchor(manifest, MANIFEST_ANCHOR, manifestPath, templateHint);
  requireAnchor(activity, ACTIVITY_ANCHOR, activityPath, "patch-download.mjs를 먼저 실행했는지 확인하세요.");

  const packageName = activity.match(/^package\s+([\w.]+);/m)?.[1];
  if (!packageName) throw new Error(`package 선언을 읽지 못했습니다: ${activityPath}`);

  const resValues = [
    `resValue "string", "facebook_app_id", "${appId}"`,
    `resValue "string", "facebook_client_token", "${clientToken}"`,
  ].map((line) => `\n        ${line}`).join("");
  await writeFile(
    gradlePath,
    gradle
      .replace(GRADLE_ANCHOR, `${GRADLE_ANCHOR}\n    implementation "com.facebook.android:facebook-core:${META_SDK_VERSION}"`)
      .replace(DEFAULT_CONFIG_ANCHOR, `${DEFAULT_CONFIG_ANCHOR}${resValues}`),
    "utf8",
  );

  /* 앵커 앞에는 원래 들여쓰기 4칸이 있다 — 첫 줄은 4칸만 더한다. */
  const metaData = [
    '<meta-data android:name="com.facebook.sdk.ApplicationId" android:value="@string/facebook_app_id" />',
    '<meta-data android:name="com.facebook.sdk.ClientToken" android:value="@string/facebook_client_token" />',
  ].join("\n        ");
  await writeFile(manifestPath, manifest.replace(MANIFEST_ANCHOR, `    ${metaData}\n    ${MANIFEST_ANCHOR}`), "utf8");

  const bridgePath = join(packageDir, "OmwMetaBridge.java");
  await writeFile(bridgePath, metaBridgeSource(packageName), "utf8");
  await writeFile(activityPath, activity.replace(ACTIVITY_ANCHOR, `${ACTIVITY_ANCHOR}\n        ${REGISTRATION}`), "utf8");

  return { gradlePath, manifestPath, bridgePath, activityPath, packageName, version: META_SDK_VERSION };
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("patch-meta.mjs")) {
  patchMeta()
    .then(({ bridgePath, packageName, version }) => {
      console.log("Meta SDK 패치 완료");
      console.log(`  다리    ${bridgePath}`);
      console.log(`  패키지  ${packageName}`);
      console.log(`  버전    ${version}`);
    })
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
}
