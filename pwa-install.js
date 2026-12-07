(() => {
  const buttons = [...document.querySelectorAll("[data-pwa-install]")];
  if (!buttons.length || window.Capacitor?.isNativePlatform?.() || window.OmwBilling) return;

  const standalone = matchMedia("(display-mode: standalone)");
  let installEvent = null;
  let installed = false;
  let requesting = false;
  let guide;

  function renderButtons() {
    for (const button of buttons) {
      button.hidden = installed || standalone.matches || navigator.standalone === true;
      button.disabled = requesting;
    }
  }

  function installSteps() {
    const ua = navigator.userAgent;
    const appleMobile = /iPad|iPhone|iPod/i.test(ua) ||
      (/Mac/i.test(navigator.platform) && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(ua);
    const inApp = /Instagram|FBAN|FBAV|FB_IAB|KAKAOTALK|Line\//i.test(ua);
    const steps = [];
    if (inApp) {
      steps.push(appleMobile
        ? "현재 화면의 메뉴에서 ‘외부 브라우저로 열기’를 눌러 Safari로 이동하세요."
        : "현재 화면의 메뉴에서 ‘외부 브라우저로 열기’를 눌러 Chrome으로 이동하세요.");
    }
    if (appleMobile) {
      steps.push("Safari에서 공유 버튼을 누르세요. 메뉴 안에 있을 수도 있어요.",
        "‘홈 화면에 추가’를 선택하세요. 목록 아래에 있을 수 있어요.",
        "‘웹 앱으로 열기’가 보이면 켠 다음 ‘추가’를 누르세요.");
    } else if (android) {
      steps.push("브라우저 오른쪽 위 메뉴를 여세요.", "‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택한 다음 설치를 확인하세요.");
    } else if (/Safari\//.test(ua) && /Mac/.test(navigator.platform) && !/Chrome|Chromium|Edg\//.test(ua)) {
      steps.push("Safari의 ‘파일’ 메뉴를 여세요.", "‘Dock에 추가’를 선택한 다음 ‘추가’를 누르세요. 이 항목이 없으면 Chrome이나 Edge로 열어 주세요.");
    } else {
      steps.push("이 페이지를 Chrome 또는 Edge로 여세요.",
        "주소창의 설치 아이콘을 누르세요. 아이콘이 없으면 브라우저 메뉴에서 ‘페이지를 앱으로 설치’ 또는 ‘앱’ 항목을 찾으세요.");
    }
    return steps;
  }

  function showGuide() {
    if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) {
      window.alert(installSteps().join("\n"));
      return;
    }
    if (!guide) {
      guide = document.createElement("dialog");
      guide.className = "pwa-install-guide";
      guide.setAttribute("aria-labelledby", "pwa-install-title");
      guide.innerHTML = '<h2 id="pwa-install-title">올리 다이어리 앱 설치</h2><ol></ol><form method="dialog"><button type="submit" autofocus>닫기</button></form>';
      for (const step of installSteps()) {
        const item = document.createElement("li");
        item.textContent = step;
        guide.querySelector("ol").append(item);
      }
      document.body.append(guide);
    }
    if (!guide.open) guide.showModal();
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installEvent = event;
    renderButtons();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    installEvent = null;
    if (guide?.open) guide.close();
    renderButtons();
  });
  for (const button of buttons) {
    button.addEventListener("click", async () => {
      if (requesting || button.hidden) return;
      if (!installEvent) {
        showGuide();
        return;
      }
      const event = installEvent;
      installEvent = null;
      requesting = true;
      renderButtons();
      try {
        await event.prompt();
        if ((await event.userChoice).outcome === "accepted") installed = true;
      } catch {
        showGuide();
      } finally {
        requesting = false;
        renderButtons();
      }
    });
  }
  if (standalone.addEventListener) standalone.addEventListener("change", renderButtons);
  else standalone.addListener(renderButtons);
  window.addEventListener("pageshow", renderButtons);
  renderButtons();
  // Safari installs from Share Sheet using the manifest alone.
  if (window.isSecureContext && "onbeforeinstallprompt" in window && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => { /* Manual installation stays available. */ });
  }
})();
