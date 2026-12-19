import { createHash } from "node:crypto";
import { readFile, appendFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { getGoogleAccessToken, googlePlayConfig } from "../../entitlement-service.mjs";

const PACKAGE = "com.olivenrich.onmyway";
const HOST = "https://androidpublisher.googleapis.com";
const EDITS = "/androidpublisher/v3/applications/" + PACKAGE + "/edits";
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const timeout = () => AbortSignal.timeout(180_000);

// No redirects or response bodies in logs. This credential is separate from the
// server's subscription-verification account and is never passed to Gradle.
export async function publisherToken(raw, fetcher = fetch) {
  if (!raw) throw new Error("GOOGLE_PLAY_PUBLISHER_JSON 미설정. 서명된 AAB는 빌드 결과에 보관했습니다.");
  const config = googlePlayConfig({ GOOGLE_PLAY_PACKAGE_NAME: PACKAGE, GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: raw });
  if (!config.configured || config.serviceAccount.type !== "service_account" ||
      config.tokenUri !== "https://oauth2.googleapis.com/token") {
    throw new Error("Google Play 출시용 서비스 계정 구성을 확인하세요.");
  }
  return getGoogleAccessToken(config, async (url, init) => {
    const res = await fetcher(url, { ...init, redirect: "error", signal: timeout() });
    if (!res.ok) throw new Error("Google OAuth HTTP " + res.status);
    return res;
  });
}

export async function publish({ token, bundle, code, sha256, fingerprint, assertCurrent, fetcher = fetch, now = Date.now() }) {
  if (!token || !Number.isSafeInteger(code) || code <= 0 || code > 2100000000 ||
      !/^[a-f0-9]{64}$/.test(fingerprint) || !bundle?.length || digest(bundle) !== sha256) {
    throw new Error("AAB 버전 또는 무결성 검사 실패");
  }
  const tag = "omw-" + fingerprint.slice(0, 32);
  const name = tag + "-" + now;
  const api = async (method, path, data, binary = false) => {
    const response = await fetcher(HOST + path, {
      method, signal: timeout(), redirect: "error",
      headers: { Authorization: "Bearer " + token,
        "Content-Type": binary ? "application/octet-stream" : "application/json" },
      body: binary ? data : JSON.stringify(data),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const reason = err.error?.details?.find(d => d.reason)?.reason || err.error?.errors?.[0]?.reason || err.error?.status;
      if (response.status === 400 && path.includes(":commit?") && reason === "CHANGES_ALREADY_IN_REVIEW") {
        return { pendingReview: true };
      }
      const label = /^[a-zA-Z0-9_]{1,70}$/.test(reason || "") ? " " + reason : "";
      throw new Error("Play " + method + " " + path.split("/").at(-1) + " HTTP " + response.status + label);
    }
    return method === "DELETE" ? null : response.json();
  };

  await assertCurrent();
  const edit = await api("POST", EDITS, {});
  if (!/^[\w-]+$/.test(edit.id || "")) throw new Error("Google Play 편집 ID를 확인할 수 없습니다.");
  const base = EDITS + "/" + edit.id;
  const track = base + "/tracks/production";
  let committed = false;
  try {
    const current = await api("GET", track);
    if (current.track !== "production" || current.releases?.length !== 1 ||
        current.releases[0].status !== "completed" || current.releases[0].versionCodes?.length !== 1) {
      throw new Error("기존 출시 상태를 보존합니다. 초안·중단·단계적 출시·복수 버전은 자동으로 교체하지 않습니다.");
    }
    const previous = current.releases[0];
    const prior = /^(omw-[a-f0-9]{32})-(\d{13})$/.exec(previous.name || "");
    if (previous.name === tag || prior?.[1] === tag) return { message: "동일한 앱 내용이 이미 제출되어 재업로드하지 않았습니다." };
    const latest = Number(previous.versionCodes[0]);
    if (!Number.isSafeInteger(latest) || latest < 1 || code <= latest) throw new Error("기존 Play 버전보다 높은 versionCode가 필요합니다.");
    // Batch rapid web changes. https://developers.google.com/android-publisher/api_usage
    if (prior && now - Number(prior[2]) < 48 * 60 * 60 * 1000) {
      return { deferred: true, message: "최근 48시간 이내에 제출했습니다. 최신본만 다음 자동 제출 대상으로 보관합니다." };
    }

    const upload = await api("POST", "/upload" + base + "/bundles?uploadType=media", bundle, true);
    if (upload.versionCode !== code || upload.sha256 !== sha256) throw new Error("Play 업로드 결과의 버전 또는 SHA-256 불일치");
    const release = { name, versionCodes: [String(code)], status: "completed",
      releaseNotes: [{ language: "ko-KR", text: previous.name?.startsWith("omw-")
        ? "웹에서 개선된 다이어리 기능을 Android 앱에도 반영했습니다."
        : "사진 세 장과 손글씨로 하루를 기록해 보세요. 달력에서 일정을 확인하고 기분 스티커, 올리와 리치의 모네 삽화, Pro 문구 상자도 만나 보세요." }] };
    const result = await api("PUT", track, { track: "production", releases: [release] });
    if (result.track !== "production" || result.releases?.length !== 1 ||
        result.releases[0].status !== "completed" || result.releases[0].versionCodes?.length !== 1 ||
        String(result.releases[0].versionCodes[0]) !== String(code)) throw new Error("Play 트랙 응답 불일치");
    await api("POST", base + ":validate");
    await assertCurrent();
    // Google otherwise cancels an existing review by default.
    const saved = await api("POST", base + ":commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW");
    if (saved.pendingReview) return { deferred: true, message: "기존 심사 완료 후 최신본을 다시 제출합니다." };
    if (saved.id !== edit.id) throw new Error("Play 제출 결과 확인 필요");
    committed = true;
    return { message: "Google Play 프로덕션 제출 완료 (versionCode " + code + "). 실제 공개 여부는 심사 및 게시 상태에 따릅니다." };
  } finally {
    if (!committed) await api("DELETE", base).catch(() => console.warn("임시 편집 세션 정리 상태 확인 필요"));
  }
}

async function main() {
  const { GH_TOKEN, GITHUB_REPOSITORY, RELEASE_SHA, GOOGLE_PLAY_PUBLISHER_JSON, AAB_SHA256,
    APP_FINGERPRINT, ANDROID_VERSION_CODE } = process.env;
  if (GITHUB_REPOSITORY !== "donghun403-dotcom/on-my-way" || !/^[0-9a-f]{40}$/.test(RELEASE_SHA || "") ||
      !GH_TOKEN || process.env.GITHUB_REF !== "refs/heads/main") throw new Error("운영 main에서만 제출할 수 있습니다.");
  const assertCurrent = async () => {
    const r = await fetch("https://api.github.com/repos/" + GITHUB_REPOSITORY + "/branches/main",
      { headers: { Authorization: "Bearer " + GH_TOKEN }, redirect: "error", signal: AbortSignal.timeout(15000) });
    if (!r.ok || (await r.json()).commit?.sha !== RELEASE_SHA) throw new Error("main 변경 또는 상태 확인 실패. 이전 빌드를 제출하지 않습니다.");
  };
  const token = await publisherToken(GOOGLE_PLAY_PUBLISHER_JSON);
  const result = await publish({ token, assertCurrent, bundle: await readFile(process.argv[2]),
    code: Number(ANDROID_VERSION_CODE), sha256: AAB_SHA256, fingerprint: APP_FINGERPRINT });
  console.log(result.message);
  await appendFile(process.env.GITHUB_OUTPUT, "state=" + (result.deferred ? "pending" : "resolved") + "\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
