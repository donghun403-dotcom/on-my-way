/* shortcut: 사진은 계정별 브라우저 저장소에 보관한다. 기기 간 사진 동기화에는 별도의 서버 첨부 저장소가 필요하다. */
(() => {
  let database;
  function open() {
    if (!database) database = new Promise((resolve, reject) => {
      const request = indexedDB.open("onmyway-diary-photos", 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore("days", { keyPath: ["scope", "date"] });
        store.createIndex("scope", "scope");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error("사진 저장소를 열 수 없어요. 브라우저의 사이트 저장 권한을 확인해 주세요."));
      request.onblocked = () => reject(new Error("다른 On My Way 탭을 닫은 뒤 다시 시도해 주세요."));
    }).catch((error) => { database = null; throw error; });
    return database;
  }

  async function read(scope, date) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const request = db.transaction("days").objectStore("days").get([scope, date]);
      request.onsuccess = () => resolve(request.result?.photos || []);
      request.onerror = () => reject(request.error);
    });
  }

  async function dates(scope) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const request = db.transaction("days").objectStore("days").index("scope").getAllKeys(scope);
      request.onsuccess = () => resolve(request.result.map((key) => key[1]));
      request.onerror = () => reject(request.error);
    });
  }

  async function update(scope, date, change) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("days", "readwrite");
      const store = transaction.objectStore("days");
      const request = store.get([scope, date]);
      let result, failure;
      request.onsuccess = () => {
        try {
          result = change(request.result?.photos || []);
          if (result.length > 3) throw new Error("하루에 사진을 3장까지 담을 수 있어요.");
          if (result.length) store.put({ scope, date, photos: result });
          else store.delete([scope, date]);
        } catch (error) { failure = error; transaction.abort(); }
      };
      transaction.oncomplete = () => {
        window.dispatchEvent(new CustomEvent("diary-photos-changed", { detail: { scope, date, count: result.length } }));
        resolve(result);
      };
      transaction.onabort = transaction.onerror = () => reject(failure || new Error("사진을 저장하지 못했어요. 저장 공간과 브라우저 권한을 확인해 주세요."));
    });
  }

  async function deleteScope(scope) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("days", "readwrite");
      const store = tx.objectStore("days");
      const request = store.index("scope").openKeyCursor(IDBKeyRange.only(scope));
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) { store.delete(cursor.primaryKey); cursor.continue(); }
      };
      tx.oncomplete = resolve;
      tx.onabort = tx.onerror = () => reject(new Error("이 기기의 사진을 지우지 못했어요. 브라우저에서 사이트 데이터를 삭제해 주세요."));
    });
  }

  async function copyScope(source, target) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("days", "readwrite");
      const store = tx.objectStore("days");
      let failure;
      const request = store.index("scope").getAll(source);
      request.onsuccess = () => {
        for (const day of request.result) {
          const current = store.get([target, day.date]);
          current.onsuccess = () => {
            if (localStorage.getItem("onmyway:active-scope") !== target) {
              failure = new Error("계정이 바뀌어 사진 가져오기를 멈췄어요."); tx.abort(); return;
            }
            const photos = current.result?.photos || [];
            const merged = [...photos, ...day.photos.filter((photo) => !photos.some((item) => item.id === photo.id))];
            if (merged.length > 3) {
              failure = new Error(`${day.date} 사진이 3장을 넘어요. 계정의 사진을 내려받고 정리한 뒤 다시 가져와 주세요.`); tx.abort(); return;
            }
            store.put({ scope: target, date: day.date, photos: merged });
          };
        }
      };
      tx.oncomplete = resolve;
      tx.onabort = tx.onerror = () => reject(failure || new Error("사진을 가져오지 못했어요. 원본은 이 기기에 남아 있어요."));
    });
  }

  async function supportedPhoto(file) {
    if (file.type) return ["image/jpeg", "image/png", "image/webp"].includes(file.type);
    // WebKit이 형식을 비워 둔 로컬 사진은 확장자 대신 파일 서명과 아래 이미지 디코딩으로 확인한다.
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const matches = (offset, signature) => signature.every((value, i) => bytes[offset + i] === value);
    return matches(0, [0xff, 0xd8, 0xff]) || matches(0, [137, 80, 78, 71, 13, 10, 26, 10])
      || (matches(0, [82, 73, 70, 70]) && matches(8, [87, 69, 66, 80]));
  }

  async function compress(file) {
    if (!file.size || file.size > 10 * 1024 * 1024) throw new Error("사진은 한 장당 10MB 이하로 선택해 주세요.");
    if (!(await supportedPhoto(file))) throw new Error("JPG, PNG, WebP 사진을 선택해 주세요.");
    const url = URL.createObjectURL(file);
    try {
      const picture = new Image();
      picture.src = url;
      await picture.decode().catch(() => { throw new Error("읽을 수 없는 사진이에요. 다른 사진을 선택해 주세요."); });
      if (!picture.naturalWidth || !picture.naturalHeight) throw new Error("사진 크기를 읽을 수 없어요.");
      const ratio = Math.min(1, 1600 / Math.max(picture.naturalWidth, picture.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(picture.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(picture.naturalHeight * ratio));
      const context = canvas.getContext("2d");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
      if (!blob) throw new Error("사진을 처리하지 못했어요. 다시 시도해 주세요.");
      // WebKit에서도 사진을 보관할 수 있도록 Blob 대신 이진 바이트를 저장한다.
      return { id: crypto.randomUUID(), bytes: await blob.arrayBuffer() };
    } finally { URL.revokeObjectURL(url); }
  }

  const input = document.querySelector("#diaryPhotoInput");
  const list = document.querySelector("#diaryPhotoList");
  const status = document.querySelector("#diaryPhotoStatus");
  let current = null;
  let urls = [];
  let busy = false;
  let photos = [];
  const activeScope = () => localStorage.getItem("onmyway:active-scope");
  const isCurrent = (context) => current === context && activeScope() === context.scope;

  function publishedPhotos(scope, date) {
    if (!current || current.scope !== scope || current.date !== date || !isCurrent(current) || !list) return [];
    return [...list.querySelectorAll("[data-diary-photo-id]")].map((card, index) => ({
      id: card.dataset.diaryPhotoId,
      url: card.querySelector("a").href,
      label: `${index + 1}번 사진`,
    }));
  }

  function paint(context, items) {
    if (!isCurrent(context) || !list) return;
    photos = items;
    urls.forEach((url) => URL.revokeObjectURL(url));
    urls = [];
    list.replaceChildren();
    items.forEach((photo, index) => {
      const url = URL.createObjectURL(photo.blob || new Blob([photo.bytes], { type: "image/jpeg" }));
      urls.push(url);
      const card = document.createElement("figure");
      card.dataset.diaryPhotoId = photo.id;
      const image = document.createElement("img");
      image.src = url;
      image.alt = `${context.date}의 기록 사진 ${index + 1}`;
      const actions = document.createElement("figcaption");
      const download = document.createElement("a");
      download.href = url;
      download.download = `OnMyWay-${context.date}-${index + 1}.jpg`;
      download.textContent = "내려받기";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "삭제";
      remove.setAttribute("aria-label", `${index + 1}번 사진 삭제`);
      remove.disabled = busy;
      remove.addEventListener("click", () => removePhoto(context.scope, context.date, photo.id));
      actions.append(download, remove);
      card.append(image, actions);
      list.append(card);
    });
    input.disabled = busy || items.length >= 3;
    window.dispatchEvent(new CustomEvent("diary-photos-rendered", { detail: context }));
  }

  async function removePhoto(scope, date, id) {
    const context = current;
    if (busy || !context || context.scope !== scope || context.date !== date || !isCurrent(context)) return false;
    if (!photos.some((photo) => photo.id === id)) return false;
    if (!window.confirm("이 사진을 지울까요? 내려받지 않은 사진은 복구할 수 없어요.")) return false;
    busy = true;
    input.disabled = true;
    try {
      const result = await update(scope, date, (saved) => saved.filter((item) => item.id !== id));
      if (isCurrent(context)) {
        photos = result;
        paint(context, photos);
        status.textContent = "사진을 삭제했어요.";
      }
      return true;
    } catch (error) {
      if (isCurrent(context)) status.textContent = error.message;
      return false;
    } finally {
      busy = false;
      if (current && isCurrent(current)) {
        input.disabled = photos.length >= 3;
        list.querySelectorAll("button").forEach((button) => { button.disabled = false; });
      }
    }
  }

  async function show(scope, date, { refresh = false } = {}) {
    if (!input || (!refresh && current?.scope === scope && current?.date === date)) return;
    const context = current = { scope, date };
    photos = [];
    paint(context, []);
    input.disabled = true;
    status.textContent = "사진 불러오는 중…";
    try {
      const items = await read(scope, date);
      if (!isCurrent(context)) return;
      paint(context, items);
      status.textContent = items.length ? `${items.length}/3장 · 이 브라우저에 저장됨` : "사진을 더해 오늘의 장면을 남겨보세요.";
    } catch (error) {
      if (isCurrent(context)) { status.textContent = error.message; input.disabled = false; }
    }
  }

  input?.addEventListener("change", async () => {
    const files = [...input.files];
    const context = current;
    if (!files.length || busy || !context || !isCurrent(context)) return;
    if (photos.length + files.length > 3) { input.value = ""; status.textContent = "하루에 사진을 3장까지 담을 수 있어요."; return; }
    busy = true;
    input.disabled = true;
    status.textContent = "사진 저장 중…";
    try {
      const added = [];
      for (const file of files) added.push(await compress(file));
      // 날짜 이동은 허용하되 계정이 바뀐 뒤의 첨부는 저장하지 않는다.
      if (activeScope() !== context.scope) return;
      const result = await update(context.scope, context.date, (saved) => [...saved, ...added]);
      if (isCurrent(context)) { photos = result; status.textContent = `${result.length}/3장 · 이 브라우저에 저장했어요.`; }
    } catch (error) { if (isCurrent(context)) status.textContent = error.message; }
    finally { input.value = ""; busy = false; if (current) { paint(current, photos); input.disabled = photos.length >= 3; } }
  });

  window.addEventListener("beforeunload", (event) => {
    if (!busy) return;
    event.preventDefault();
    event.returnValue = "";
  });

  window.DiaryPhotos = {
    show, dates, read, publishedPhotos, removePhoto, copyScope, deleteScope,
    async removeDay(scope, date) {
      await update(scope, date, () => []);
      if (current?.scope === scope && current.date === date) await show(scope, date, { refresh: true });
    },
  };
})();
