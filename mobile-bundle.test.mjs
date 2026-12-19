import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { writeBundle } from "./mobile/scripts/prepare.mjs";

test("Android 번들의 HTML·스타일·아이콘에서 참조한 로컬 파일이 모두 존재한다", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "omw-bundle-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const copied = await writeBundle(dir);
  const files = await readdir(dir, { recursive: true });
  const missing = [];
  function check(source, reference) {
    const url = new URL(reference, new URL(source.replaceAll("\\", "/"), "https://localhost/"));
    if (url.origin !== "https://localhost" || url.pathname === "/") return;
    const path = decodeURIComponent(url.pathname.slice(1));
    if (!files.includes(path.replaceAll("/", process.platform === "win32" ? "\\" : "/"))) {
      missing.push(source + " → " + reference);
    }
  }
  for (const path of files.filter(p => /\.(html|css)$/.test(p))) {
    const body = await readFile(join(dir, path), "utf8");
    const pattern = path.endsWith(".html")
      ? /\b(?:src|href)=["']([^"']+)["']/gi
      : /url\(\s*["']?([^\s"')]+)["']?\s*\)/gi;
    for (const [, link] of body.matchAll(pattern)) check(path, link);
  }
  const manifest = JSON.parse(await readFile(join(dir, "manifest.webmanifest"), "utf8"));
  for (const { src } of manifest.icons) check("manifest.webmanifest", src);
  check("manifest.webmanifest", manifest.start_url);
  assert.deepEqual(missing, []);
  for (const file of ["script.js", "styles.css", "diary-photos.js", "diary-ink.js", "plan-policy.mjs"]) {
    assert.deepEqual(await readFile(join(dir, file)), await readFile(file), file);
  }
  const home = await readFile(join(dir, "index.html"), "utf8");
  assert.match(home, /app\.html\?tab=memory#photos/);
  assert.match(home, /2026-용인수지-2829/);
  assert.doesNotMatch(home, /pg-review|pricingPlayLink|heroStoreCta/);
  for (const file of ["pg-review.html", "pg-review.js", "worker.mjs", ".github", "mobile"]) {
    assert.ok(!copied.includes(file));
  }
  for (const set of ["diary-gallery", "diary-stickers", "diary-stationery"]) {
    const src = join("assets", set);
    const names = await readdir(src);
    assert.ok(names.length);
    for (const name of names) assert.ok((await stat(join(dir, src, name))).size > 0);
  }
});
