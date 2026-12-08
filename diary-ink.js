/* Ink coordinates use the same fixed paper space for capture, storage and rendering. */
(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);
  if (!byId("diaryInkCanvas")) return;
  const svgNS = "http://www.w3.org/2000/svg";
  const viewBox = "0 0 1000 750";
  const maxPoints = 24000;
  const maxStrokes = 1500;

  function normalize(value) {
    if (!Array.isArray(value)) return [];
    const result = [];
    let count = 0;
    for (const stroke of value) {
      if (!Array.isArray(stroke) || stroke.length < 2 || stroke.length % 2) continue;
      if (result.length >= maxStrokes || count + stroke.length / 2 > maxPoints) break;
      if (!stroke.every((n, i) => Number.isInteger(n) && n >= 0 && n <= (i % 2 ? 750 : 1000))) continue;
      result.push(stroke);
      count += stroke.length / 2;
    }
    return result;
  }

  function pathData(points) {
    let d = "M" + points[0] + " " + points[1];
    if (points.length === 2) return d + "l0.01 0";
    for (let i = 2; i < points.length - 2; i += 2) {
      // Do not round off a long straight pen movement, such as a corner in 한글.
      if (Math.hypot(points[i + 2] - points[i], points[i + 3] - points[i + 1]) > 10 ||
          Math.hypot(points[i - 2] - points[i], points[i - 1] - points[i + 1]) > 10) {
        d += "L" + points[i] + " " + points[i + 1];
        continue;
      }
      d += "Q" + points[i] + " " + points[i + 1] + " " +
        (points[i] + points[i + 2]) / 2 + " " + (points[i + 1] + points[i + 3]) / 2;
    }
    return d + "L" + points.at(-2) + " " + points.at(-1);
  }

  function makePath(stroke) {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", pathData(stroke));
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#36413b");
    path.setAttribute("stroke-width", "3.2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    return path;
  }

  function preview(value) {
    const lines = normalize(value);
    if (!lines.length) return null;
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("width", "1000");
    svg.setAttribute("height", "750");
    svg.setAttribute("class", "diary-ink-preview");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "이날의 손글씨");
    svg.replaceChildren(...lines.map(makePath));
    return svg;
  }

  // Both surfaces use the same Pencil contact handling, with independent strokes and undo history.
  function createPad({ canvas, paper, note, pen, tools, keyboard, eraser, undo, status, onChange, isPostcard = false }) {
    const penHint = isPostcard ? "엽서 종이에 펜으로 써 보세요." : "펜으로 쓰고 ‘기록 저장’을 눌러주세요.";
    let strokes = [];
    let history = [];
    let pageKey;
    let writing = false;
    let erasing = false;
    let gesture = null;
    let usedPoints = 0;

    function refresh() {
      canvas.toggleAttribute("hidden", !writing && !strokes.length);
      paper.classList.toggle("has-ink", Boolean(strokes.length));
      undo.disabled = !history.length;
      eraser.setAttribute("aria-pressed", String(erasing));
    }

    function redraw() {
      canvas.replaceChildren(...strokes.map(makePath));
      usedPoints = strokes.reduce((total, line) => total + line.length / 2, 0);
      refresh();
    }

    function changed() {
      onChange?.();
    }

    function remember(previous) {
      history.push(previous);
      if (history.length > 24) history.shift();
    }

    function setWriting(next) {
      finish();
      writing = next;
      erasing = false;
      note.readOnly = next;
      paper.classList.toggle("is-inking", next);
      pen.setAttribute("aria-pressed", String(next));
      if (isPostcard) keyboard.setAttribute("aria-pressed", String(!next));
      tools.hidden = !next;
      status.textContent = next ? penHint : "";
      refresh();
    }

    function point(event, bounds) {
      return [
        Math.round(Math.max(0, Math.min(1000, (event.clientX - bounds.left) * 1000 / bounds.width))),
        Math.round(Math.max(0, Math.min(750, (event.clientY - bounds.top) * 750 / bounds.height))),
      ];
    }

    function distanceToSegment(x, y, ax, ay, bx, by) {
      const dx = bx - ax, dy = by - ay;
      const scale = dx * dx + dy * dy;
      const t = scale ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / scale)) : 0;
      return Math.hypot(x - ax - t * dx, y - ay - t * dy);
    }

    function eraseAt([x, y], width) {
      // A six-pixel contact radius stays usable at both tablet and phone widths.
      const tolerance = 6 * 1000 / width;
      for (let i = strokes.length - 1; i >= 0; i--) {
        const line = strokes[i];
        for (let j = 0; j < line.length; j += 2) {
          const k = Math.max(0, j - 2);
          if (distanceToSegment(x, y, line[k], line[k + 1], line[j], line[j + 1]) <= tolerance) {
            strokes = strokes.filter((_, index) => index !== i);
            usedPoints -= line.length / 2;
            canvas.children[i].remove();
            break;
          }
        }
      }
    }

    function addPoint(line, [x, y]) {
      const end = line.length;
      if (end && Math.hypot(x - line[end - 2], y - line[end - 1]) < 1.5) return;
      // Coalesced pencil samples on a straight segment need only the two end points.
      if (end >= 4) {
        const ax = line[end - 4], ay = line[end - 3];
        const deviation = distanceToSegment(line[end - 2], line[end - 1], ax, ay, x, y);
        // Cap approximate merges at a short distance to retain gently curving letters.
        if (deviation < .001 || (deviation < .55 && Math.hypot(x - ax, y - ay) < 9)) {
          line[end - 2] = x;
          line[end - 1] = y;
          return;
        }
      }
      if (usedPoints + end / 2 >= maxPoints) {
        status.textContent = "이 페이지의 손글씨가 가득 찼어요. 기록을 저장하거나 획을 지워주세요.";
        return;
      }
      line.push(x, y);
    }

    function sample(event) {
      const bounds = canvas.getBoundingClientRect();
      const coalesced = event.getCoalescedEvents?.() || [];
      for (const e of [...coalesced, event]) {
        if (gesture.line) addPoint(gesture.line, point(e, bounds));
        else eraseAt(point(e, bounds), bounds.width);
      }
      if (gesture.line) gesture.path.setAttribute("d", pathData(gesture.line));
    }

    function finish(discard = false) {
      if (!gesture) return;
      const action = gesture;
      gesture = null;
      if (action.pointerId != null && canvas.hasPointerCapture?.(action.pointerId)) {
        canvas.releasePointerCapture(action.pointerId);
      }
      if (discard) {
        strokes = action.previous;
        redraw();
        return;
      }
      if (action.line) {
        usedPoints += action.line.length / 2;
        strokes = [...strokes, action.line];
      }
      if (strokes !== action.previous) {
        remember(action.previous);
        refresh();
        changed();
      }
    }

    function begin(contact) {
      if (!erasing && (strokes.length >= maxStrokes || usedPoints >= maxPoints)) {
        status.textContent = "이 페이지의 손글씨가 가득 찼어요. 기록을 저장하거나 획을 지워주세요.";
        return;
      }
      gesture = { previous: strokes };
      const bounds = canvas.getBoundingClientRect();
      if (erasing) {
        eraseAt(point(contact, bounds), bounds.width);
      } else {
        gesture.line = point(contact, bounds);
        gesture.path = makePath(gesture.line);
        canvas.append(gesture.path);
      }
    }

    canvas.addEventListener("pointerdown", (event) => {
      if (!writing || !["pen", "mouse"].includes(event.pointerType) || event.button !== 0) return;
      if (gesture && (gesture.touchId == null || gesture.pointerId != null || event.pointerType !== "pen")) return;
      event.preventDefault();
      if (!gesture) begin(event);
      if (gesture) {
        gesture.pointerId = event.pointerId;
        gesture.pointerType = event.pointerType;
        try { canvas.setPointerCapture?.(event.pointerId); }
        catch (error) { if (error.name !== "NotFoundError") throw error; }
      }
    });
    function ownsPointer(event) {
      return gesture?.pointerId === event.pointerId;
    }
    canvas.addEventListener("pointermove", (event) => {
      if (!ownsPointer(event)) return;
      sample(event);
      gesture.lastMove = "pointer";
      gesture.pointerTime = performance.now();
    });
    canvas.addEventListener("pointerup", (event) => {
      if (!ownsPointer(event)) return;
      if (gesture.lastMove !== "touch") sample(event);
      finish();
    });
    for (const type of ["pointercancel", "lostpointercapture"]) {
      canvas.addEventListener(type, (event) => {
        if (type === "lostpointercapture" && event.target !== canvas) return;
        if (!ownsPointer(event)) return;
        gesture.pointerId = null;
        if (gesture.touchId != null) return;
        if (gesture.pointerType === "pen") {
          // WebKit may cancel pointer capture before dispatching the matching stylus touchstart.
          const interrupted = gesture;
          setTimeout(() => {
            if (gesture === interrupted && gesture.touchId == null) finish();
          }, 0);
        } else {
          finish();
        }
      });
    }

    // WebKit can expose Pencil as a stylus Touch, sometimes alongside Pointer Events.
    // The two streams can share a contact without sharing moves or the final coordinates.
    function handleTouch(event) {
      if (!writing) return;
      if (event.cancelable) event.preventDefault();
      const changed = Array.from(event.changedTouches);
      if (event.type === "touchstart") {
        const pencil = changed.find((touch) => touch.touchType === "stylus");
        if (!pencil || gesture?.touchId != null || gesture?.pointerType === "mouse") return;
        if (!gesture) begin(pencil);
        if (gesture) gesture.touchId = pencil.identifier;
        return;
      }
      if (gesture?.touchId == null) return;
      const pencil = changed.find((touch) => touch.identifier === gesture.touchId);
      if (!pencil) return;
      if (event.type === "touchmove") {
        // Prefer the coalesced pointer trajectory while it is delivering movement.
        if (gesture.pointerId != null && performance.now() - gesture.pointerTime < 40) return;
        sample(pencil);
        gesture.lastMove = "touch";
      } else if (event.type === "touchcancel" && gesture.pointerId != null) {
        gesture.touchId = null;
      } else {
        if (event.type === "touchend" && gesture.lastMove !== "pointer") sample(pencil);
        finish();
      }
    }
    for (const type of ["touchstart", "touchmove", "touchend", "touchcancel"]) {
      canvas.addEventListener(type, handleTouch, { passive: false });
    }

    pen.addEventListener("click", () => {
      setWriting(isPostcard || !writing);
      if (writing) {
        (isPostcard ? pen : keyboard).focus({ preventScroll: true });
        const bounds = canvas.getBoundingClientRect();
        if (tools.getBoundingClientRect().top < 0 || bounds.top + Math.min(bounds.height, innerHeight / 3) > innerHeight) {
          tools.scrollIntoView({ block: "start" });
        }
      } else {
        note.focus();
      }
    });
    keyboard.addEventListener("click", () => {
      setWriting(false);
      note.focus();
    });
    eraser.addEventListener("click", () => {
      finish();
      erasing = !erasing;
      refresh();
      status.textContent = erasing ? "지울 획을 펜으로 문지르세요. 지우개를 다시 누르면 쓸 수 있어요." : penHint;
    });
    undo.addEventListener("click", () => {
      finish();
      if (!history.length) return;
      strokes = history.pop();
      redraw();
      changed();
      status.textContent = "마지막 손글씨 변경을 되돌렸어요.";
    });
    return {
      setWriting,
      get() { return gesture?.line ? [...strokes, [...gesture.line]] : strokes; },
      set(value, key) {
        if (key === pageKey && (value === strokes || JSON.stringify(value || []) === JSON.stringify(strokes))) return;
        const lines = normalize(value);
        if (key !== pageKey) {
          // The caller has already captured the previous date's draft.
          finish(true);
          setWriting(false);
          pageKey = key;
        } else if (gesture) return;
        history = [];
        strokes = lines;
        redraw();
      },
    };
  }

  const page = createPad({
    canvas: byId("diaryInkCanvas"), paper: byId("diaryPaperSurface"), note: byId("memoryNote"),
    pen: byId("diaryPenMode"), keyboard: byId("diaryTypeMode"), tools: byId("diaryInkTools"),
    eraser: byId("diaryInkEraser"), undo: byId("diaryInkUndo"), status: byId("diaryInkStatus"),
    onChange: () => byId("memoryForm").dispatchEvent(new Event("input", { bubbles: true })),
  });
  byId("diaryOpenExtras").addEventListener("click", () => page.setWriting(false));
  const postcard = createPad({
    canvas: byId("postcardInkCanvas"), paper: byId("postcardFace"), note: byId("postcardText"),
    pen: byId("postcardPen"), keyboard: byId("postcardKeyboard"), tools: byId("postcardInkTools"),
    eraser: byId("postcardEraser"), undo: byId("postcardUndo"), status: byId("postcardStatus"), isPostcard: true,
  });
  window.DiaryInk = { ...page, normalize, preview, postcard };
})();
