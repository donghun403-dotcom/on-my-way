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

async function stroke(page, browserName, points, sequence = "touch", canvas = page.locator("#diaryInkCanvas")) {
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

module.exports = { stroke };
