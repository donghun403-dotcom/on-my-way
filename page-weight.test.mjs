import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";

/* 숨은 화면의 <img>도 첫 방문에 전부 내려받는다. 올리 그림 4장이 3.4MB라
   LTE에서 첫 화면이 4초를 넘었다(2026-12-09 실측). */
test("첫 방문 화면이 직접 부르는 이미지는 한 장에 250KB를 넘지 않는다", async () => {
  for (const name of ["index.html", "app.html"]) {
    const html = await readFile(new URL(name, import.meta.url), "utf8");
    const images = new Set(html.match(/assets\/[\w./-]+\.(?:png|jpe?g|webp)/g));
    for (const image of images) {
      if (image.includes("og-ollie-share")) continue; // 공유 미리보기용이라 방문자는 받지 않는다.
      const { size } = await stat(new URL(image, import.meta.url));
      assert.ok(size <= 250 * 1024, `${name}: ${image} ${Math.round(size / 1024)}KB`);
    }
  }
});
