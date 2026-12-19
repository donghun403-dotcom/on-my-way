import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { publish, publisherToken } from "./mobile/scripts/publish-play.mjs";

const bundle = Buffer.from("mock signed bundle");
const sha256 = createHash("sha256").update(bundle).digest("hex");
const code = 12;
const fingerprint = "a".repeat(64);
const previous = { name: "0.1.0", status: "completed", versionCodes: ["8"] };

function scenario({ old = previous, upload = { versionCode: code, sha256 }, stale = false,
  review = false, pending = false, invalid = false, badTrack = false } = {}) {
  let checks = 0;
  const calls = [];
  const options = {
    code, sha256, bundle, fingerprint, token: "fake",
    assertCurrent: async () => { if (++checks > 1 && stale) throw new Error("stale"); },
    fetcher: async (url, init) => {
      const path = new URL(url).pathname;
      assert.equal(new URL(url).origin, "https://androidpublisher.googleapis.com");
      assert.match(path, /\/applications\/com\.olivenrich\.onmyway\/edits/);
      assert.equal(init.redirect, "error");
      if (init.method === "DELETE") { calls.push("discard"); return new Response(null, { status: 204 }); }
      if (path.endsWith("/edits")) { calls.push("open"); return Response.json({ id: "test-edit" }); }
      if (path.endsWith("/tracks/production") && init.method === "GET") {
        calls.push("read");
        return Response.json({ track: "production", releases: [old] });
      }
      if (path.endsWith("/bundles")) {
        calls.push("upload");
        assert.equal(init.method, "POST");
        assert.ok(path.startsWith("/upload/"));
        assert.equal(new URL(url).searchParams.get("uploadType"), "media");
        assert.deepEqual(init.body, bundle);
        return Response.json(upload);
      }
      if (path.endsWith("/tracks/production") && init.method === "PUT") {
        calls.push("update");
        const track = JSON.parse(init.body);
        assert.equal(track.track, "production");
        assert.deepEqual(track.releases[0].versionCodes, ["12"]);
        assert.equal(track.releases[0].status, "completed");
        assert.equal(track.releases[0].releaseNotes[0].language, "ko-KR");
        return Response.json(badTrack ? { track: "alpha" } : track);
      }
      if (path.endsWith(":validate")) {
        calls.push("validate");
        return Response.json({}, { status: invalid ? 400 : 200 });
      }
      assert.ok(path.endsWith(":commit"));
      assert.equal(new URL(url).searchParams.get("changesInReviewBehavior"), "ERROR_IF_IN_REVIEW");
      calls.push("commit");
      if (pending) return Response.json({ error: { details: [{ reason: "CHANGES_ALREADY_IN_REVIEW" }] } }, { status: 400 });
      return Response.json(review ? { error: { status: "FAILED_PRECONDITION", message: "private text" } } :
        { id: "test-edit" }, { status: review ? 409 : 200 });
    },
  };
  return { calls, run: overrides => publish({ ...options, ...overrides }) };
}

test("정상 업로드 1회, 검증 후 production 제출 1회", async () => {
  const s = scenario();
  assert.match((await s.run()).message, /제출 완료/);
  assert.deepEqual(s.calls, ["open", "read", "upload", "update", "validate", "commit"]);
});

test("중복 실행은 트랙을 변경하지 않는다", async () => {
  const s = scenario({ old: { ...previous, name: "omw-" + fingerprint.slice(0, 32) + "-" + Date.now() } });
  assert.match((await s.run()).message, /재업로드하지/);
  assert.deepEqual(s.calls, ["open", "read", "discard"]);
});

test("연속 웹 배포는 48시간 간격으로 묶고 변동 없는 버전은 재제출하지 않는다", async () => {
  const start = Date.now();
  const old = { ...previous, name: "omw-" + "b".repeat(32) + "-" + start };
  const early = scenario({ old });
  assert.equal((await early.run({ now: start + 47 * 3600000 })).deferred, true);
  assert.deepEqual(early.calls, ["open", "read", "discard"]);
  const due = scenario({ old });
  assert.match((await due.run({ now: start + 48 * 3600000 })).message, /제출 완료/);
  assert.equal(due.calls.at(-1), "commit");
});

test("심사 중 응답은 취소하지 않고 최신 배포 재시도 대상으로 표시한다", async () => {
  const s = scenario({ pending: true });
  assert.equal((await s.run()).deferred, true);
  assert.deepEqual(s.calls.slice(5), ["commit", "discard"]);
});

test("진행 중인 단계별 출시·초안·중지·복수 버전과 더 최신 배포를 덮지 않는다", async () => {
  for (const change of [{ status: "inProgress" }, { status: "draft" }, { status: "halted" },
    { versionCodes: ["8", "9"] }, { versionCodes: ["13"] }, { versionCodes: ["12"] }]) {
    const s = scenario({ old: { ...previous, ...change } });
    await assert.rejects(s.run(), /기존/);
    assert.deepEqual(s.calls, ["open", "read", "discard"]);
  }
});

test("업로드 해시·버전·트랙 불일치, 검증 실패, main 변경 때 커밋 금지", async () => {
  for (const failure of [{ upload: { versionCode: 11, sha256 } }, { upload: { versionCode: code, sha256: "bad" } },
    { badTrack: true }, { invalid: true }, { stale: true }]) {
    const s = scenario(failure);
    await assert.rejects(s.run(), /불일치|HTTP 400|stale/);
    assert.equal(s.calls.includes("commit"), false);
    assert.equal(s.calls.at(-1), "discard");
  }
});

test("별도 심사 중 거절되면 강제 제출이나 응답 본문 유출 없이 종료한다", async () => {
  const s = scenario({ review: true });
  await assert.rejects(s.run(), e => e.message.endsWith("409 FAILED_PRECONDITION") && !e.message.includes("private text"));
  assert.deepEqual(s.calls.slice(5), ["commit", "discard"]);
});

test("게시 키 또는 AAB가 잘못되면 외부 호출을 시작하지 않는다", async () => {
  let authCalls = 0;
  const noAuth = () => { authCalls++; };
  await assert.rejects(publisherToken("", noAuth), /미설정/);
  await assert.rejects(publisherToken(JSON.stringify({ type: "service_account", client_email: "test", private_key: "test",
    token_uri: "https://example.org" }), noAuth), /구성/);
  assert.equal(authCalls, 0);
  const s = scenario();
  await assert.rejects(s.run({ sha256: "bad" }), /무결성/);
  assert.deepEqual(s.calls, []);
});

test("운영 웹 성공 커밋만 자동 서명하고 앱 제출용 자격 증명은 별도 작업에서만 사용한다", () => {
  const workflow = readFileSync(".github/workflows/android-release-aab.yml", "utf8");
  const [build, publishJob] = workflow.split("\n  publish:");
  assert.match(build, /workflows: \[Production\]/);
  assert.match(build, /workflow_run\.head_repository\.full_name == github\.repository/);
  assert.match(build, /workflow_run\.conclusion == 'success'/);
  assert.match(build, /workflow_run\.head_sha == github\.sha/);
  assert.match(build, /ref: .*workflow_run\.head_sha/);
  assert.match(build, /jarsigner -verify/);
  assert.doesNotMatch(build, /GOOGLE_PLAY_PUBLISHER_JSON/);
  assert.match(publishJob, /needs: build/);
  assert.match(publishJob, /environment: production/);
  assert.match(publishJob, /secrets\.GOOGLE_PLAY_PUBLISHER_JSON/);
  assert.doesNotMatch(publishJob, /ANDROID_UPLOAD_KEYSTORE/);
});
