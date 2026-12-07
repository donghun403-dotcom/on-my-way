const { test, expect } = require("@playwright/test");
const { prepareApp, mockAccountExperience, waitForAppReady } = require("./helpers");

test.use({ timezoneId: "Asia/Seoul" });
const today = "2026-12-05";

test.beforeEach(async ({ page, browserName }) => {
  if (browserName === "webkit") await page.setViewportSize({ width: 820, height: 1180 });
  await page.clock.setFixedTime(new Date(today + "T03:00:00Z"));
  await prepareApp(page, { omwExecutionPlan: {} });
  await mockAccountExperience(page);
  await page.goto("/app.html?tab=memory");
  await waitForAppReady(page);
  await page.locator("#diaryPenMode").click();
});

// Playwright WebKit has no hardware Pencil injection. Replay the native contact
// fields, hit-testing the paper first so an overlay cannot silently pass this test.
async function pencilStroke(canvas, points, sequence) {
  await canvas.evaluate((paper, { points, sequence }) => {
    const box = paper.getBoundingClientRect();
    const contacts = points.map(([x, y]) => ({
      identifier: 2, touchType: "stylus", clientX: box.left + x * box.width, clientY: box.top + y * box.height,
    }));
    const first = contacts[0];
    const target = document.elementFromPoint(first.clientX, first.clientY);
    const palm = { ...first, identifier: 1, touchType: "direct", clientX: first.clientX + 10 };
    const touchList = (contacts) => document.createTouchList(...contacts.map(({ identifier, touchType, clientX, clientY }) => {
      const contact = document.createTouch(window, target, identifier, clientX + scrollX, clientY + scrollY, clientX, clientY);
      Object.defineProperty(contact, "touchType", { value: touchType });
      return contact;
    }));
    const touch = (type, changedTouches, touches) => {
      const event = document.createEvent("TouchEvent");
      event.initEvent(type, true, true);
      Object.defineProperties(event, {
        changedTouches: { value: touchList(changedTouches) },
        touches: { value: touchList(touches) },
        targetTouches: { value: touchList(touches) },
      });
      target.dispatchEvent(event);
    };
    const pointer = (type, contact) => target.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: 7, pointerType: "pen", isPrimary: true,
      button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1,
      clientX: contact.clientX, clientY: contact.clientY,
    }));
    touch("touchstart", [palm], [palm]);
    if (["both", "early-cancel", "pointer-moves"].includes(sequence)) pointer("pointerdown", first);
    if (sequence === "early-cancel") pointer("pointercancel", first);
    touch("touchstart", [first], [palm, first]);
    touch("touchend", [palm], [first]);
    if (sequence === "pointer-moves") {
      for (const contact of contacts.slice(1)) pointer("pointermove", contact);
      // A sparse companion touch stream lifts with the original contact position.
      touch("touchend", [first], []);
      pointer("pointerup", contacts.at(-1));
      return;
    }
    if (sequence === "both") pointer("pointercancel", first);
    for (const contact of contacts.slice(1)) touch("touchmove", [contact], [contact]);
    if (sequence === "cancel") touch("touchcancel", [contacts.at(-1)], []);
    else touch("touchend", [contacts.at(-1)], []);
  }, { points, sequence });
}

async function stroke(page, browserName, points, sequence = "touch") {
  const canvas = page.locator("#diaryInkCanvas");
  await canvas.scrollIntoViewIfNeeded();
  if (browserName === "webkit") return pencilStroke(canvas, points, sequence);
  const box = await canvas.boundingBox();
  const coordinates = points.map(([x, y]) => ({ x: box.x + box.width * x, y: box.y + box.height * y }));
  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];
  const session = await page.context().newCDPSession(page);
  try {
    await session.send("Input.dispatchMouseEvent", { type: "mousePressed", pointerType: "pen", ...first, button: "left", buttons: 1, clickCount: 1, force: 0.5 });
    for (const point of coordinates.slice(1)) {
      await session.send("Input.dispatchMouseEvent", { type: "mouseMoved", pointerType: "pen", ...point, buttons: 1, force: 0.5 });
    }
    await session.send("Input.dispatchMouseEvent", { type: "mouseReleased", pointerType: "pen", ...last, button: "left", buttons: 0, clickCount: 1 });
  } finally {
    await session.detach();
  }
}

test("손글씨만 적어도 날짜별 초안·저장·지난 기록에서 같은 획을 복원한다", async ({ page, browserName }) => {
  const paths = page.locator("#diaryInkCanvas > path");
  await stroke(page, browserName, [[0.18, 0.2], [0.26, 0.31], [0.33, 0.18]], "both");
  await expect(paths).toHaveCount(1);
  const geometry = await paths.first().getAttribute("d");
  if (browserName === "webkit") expect(geometry).toMatch(/^M180 150.*L330 135$/);
  await page.getByRole("button", { name: "이전 날짜", exact: true }).click();
  await expect(paths).toHaveCount(0);
  await page.getByRole("button", { name: "다음 날짜", exact: true }).click();
  await expect(paths.first()).toHaveAttribute("d", geometry);
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#memoryNote")).toHaveValue("");
  await expect(paths.first()).toHaveAttribute("d", geometry);
  expect(await page.evaluate(() => window.__omwTest.buildRecordsMarkdown())).toContain(encodeURIComponent(geometry));

  await page.locator("#diaryOpenCalendar").click();
  await expect(page.locator(`#scheduleCalendar [data-date='${today}']`)).toHaveAccessibleName(/기록 있음.*손글씨 있음/);
  await page.locator("#tab-plan").click();
  await page.locator("#planOpenRecords").click();
  const history = page.locator("#dayPage .diary-ink-preview");
  await expect(history).toBeVisible();
  await expect(history.locator("path")).toHaveCount(1);
  await page.locator("#dayPageEraseStart").click();
  await page.locator("#dayPageEraseCommit").click();
  await expect(history).toHaveCount(0);
  await page.locator("#tab-memory").click();
  await page.locator("#diaryOpenWriting").click();
  await expect(paths).toHaveCount(0);
});

test("손바닥 터치를 무시하고 작은 점·지우개·키보드 글·스티커를 함께 처리한다", async ({ page, browserName, hasTouch }) => {
  const canvas = page.locator("#diaryInkCanvas");
  const paths = canvas.locator(":scope > path");
  if (hasTouch) await canvas.tap({ position: { x: 20, y: 20 } });
  await expect(paths).toHaveCount(0);
  await stroke(page, browserName, [[0.22, 0.22], [0.28, 0.27], [0.36, 0.22]], "pointer-moves");
  if (browserName === "webkit") await expect(paths).toHaveAttribute("d", /^M220 165.*L360 165$/);
  await stroke(page, browserName, [[0.65, 0.45]], "early-cancel");
  await expect(paths).toHaveCount(2);
  await page.locator("#diaryInkUndo").click();
  await expect(paths).toHaveCount(1);
  await page.locator("#diaryInkEraser").click();
  await stroke(page, browserName, [[0.28, 0.27]]);
  await expect(paths).toHaveCount(0);
  await page.locator("#diaryInkEraser").click();
  await stroke(page, browserName, [[0.42, 0.25], [0.55, 0.3]], "cancel");
  await expect(paths).toHaveCount(1);
  const geometry = await paths.first().getAttribute("d");
  if (browserName === "webkit") expect(geometry).toMatch(/^M420 188.*L550 225$/);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(paths.first()).toHaveAttribute("d", geometry);

  await page.locator("#diaryTypeMode").click();
  await page.locator("#memoryNote").fill("펜과 키보드로 함께 남긴 하루");
  await page.locator("#diaryOpenExtras").click();
  await page.locator("#diaryExtras [data-diary-sticker='joy']").click();
  await page.locator("#diaryCloseExtras").click();
  await page.locator("#memorySaveButton").click();
  await expect(page.locator("#memorySaveHint")).toContainText("저장 완료");
  await page.reload();
  await waitForAppReady(page);
  await expect(page.locator("#memoryNote")).toHaveValue("펜과 키보드로 함께 남긴 하루");
  await expect(page.locator("#diaryStickerPreview [data-diary-piece]")).toHaveCount(1);
  await expect(paths.first()).toHaveAttribute("d", geometry);
});

test("기존 획 위에서 펜 캡처가 종이로 넘어가도 새 획을 이어 쓴다", async ({ page }) => {
  const canvas = page.locator("#diaryInkCanvas");
  await canvas.scrollIntoViewIfNeeded();
  const strokes = await canvas.evaluate((paper) => {
    const box = paper.getBoundingClientRect();
    function send(target, type, x) {
      target.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerType: "pen", pointerId: 22,
        clientX: box.left + x * box.width, clientY: box.top + 0.4 * box.height,
        button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1,
      }));
    }
    send(paper, "pointerdown", 0.3);
    send(paper, "pointerup", 0.3);
    const prior = paper.querySelector("path");
    send(prior, "pointerdown", 0.3);
    send(prior, "lostpointercapture", 0.3);
    send(paper, "pointermove", 0.5);
    send(paper, "pointerup", 0.6);
    return window.DiaryInk.get();
  });
  expect(strokes).toHaveLength(2);
  expect(strokes[1].slice(0, 2)).toEqual([300, 300]);
  expect(strokes[1].slice(-2)).toEqual([600, 300]);
});
