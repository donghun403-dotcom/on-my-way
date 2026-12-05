/* script.js와 같은 이유·같은 규칙이다. 두 파일이 서로를 불러오지 않으므로 두 벌이다 —
   합치려면 모듈 체계를 들여야 하고, 이 두 줄을 위해 그건 과하다. */
const API_ORIGIN = globalThis.Capacitor?.isNativePlatform?.() ? "https://onmyway.olivenrich.com" : "";
const apiUrl = (path) => `${API_ORIGIN}${path}`;

const accountState = document.querySelector("#accountState");
const form = document.querySelector("#deleteAccountForm");
const loginAction = document.querySelector("#loginAction");
const accountName = document.querySelector("#accountName");
const confirmation = document.querySelector("#deleteConfirmation");
const agreement = document.querySelector("#deleteAgreement");
const button = document.querySelector("#deleteAccountButton");
const status = document.querySelector("#deleteStatus");

let accountPhotoScope = "";

async function loadAccount() {
  try {
    const response = await fetch(apiUrl("/api/auth/me"), { credentials: "include", headers: { Accept: "application/json" } });
    const data = await response.json();
    accountState.hidden = true;
    if (!data.user) {
      loginAction.hidden = false;
      return;
    }
    accountPhotoScope = `user:${data.user.id}`;
    accountName.textContent = data.user.email || data.user.name || "현재";
    form.hidden = false;
  } catch {
    accountState.textContent = "로그인 상태를 확인하지 못했습니다. 잠시 후 새로고침해 주세요.";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.classList.remove("error");
  if (confirmation.value.trim() !== "계정 삭제" || !agreement.checked) {
    status.textContent = "확인 문구와 동의 항목을 확인해 주세요.";
    status.classList.add("error");
    return;
  }
  button.disabled = true;
  button.textContent = "삭제 요청 중…";
  try {
    const response = await fetch(apiUrl("/api/account/delete"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ confirmation: confirmation.value.trim() }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "계정 삭제 요청을 처리하지 못했습니다.");
    let photoCleanupWarning = "";
    try { if (accountPhotoScope) await window.DiaryPhotos.deleteScope(accountPhotoScope); }
    catch { photoCleanupWarning = "이 기기의 사진 삭제를 완료하지 못했습니다. 브라우저에서 사이트 데이터를 삭제해 주세요."; }
    localStorage.clear();
    sessionStorage.clear();
    const scheduledAt = Number(data.deletionScheduledAt || 0);
    const scheduledText = scheduledAt
      ? new Intl.DateTimeFormat("ko-KR", { dateStyle: "long", timeStyle: "short" }).format(new Date(scheduledAt))
      : "요청 후 7일 이내";
    form.innerHTML = `<div class="notice"><strong>탈퇴 요청이 완료되었습니다.</strong><br>로그인 연결·세션·서버 동기화 데이터는 즉시 삭제됐고, 재가입 방지용 최소 표식은 ${scheduledText}에 삭제됩니다.</div><p>다른 기기에 남은 브라우저 저장 데이터는 해당 기기에서 사이트 데이터를 삭제해 주세요.</p><p><a href="/">On My Way 홈으로 돌아가기</a></p>`;
    if (photoCleanupWarning) {
      const warning = document.createElement("p");
      warning.textContent = photoCleanupWarning;
      form.append(warning);
    }
  } catch (error) {
    status.textContent = error.message;
    status.classList.add("error");
    button.disabled = false;
    button.textContent = "계정 영구 삭제 요청";
  }
});

loadAccount();
