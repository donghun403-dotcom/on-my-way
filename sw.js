// Only diary and home navigations get an offline page. Journal data and APIs stay on their normal path.
const offlinePage = `<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>인터넷 연결 확인 · 올리 다이어리</title>
<style>body{max-width:28rem;margin:20vh auto;padding:0 24px;background:#fffcf4;color:#373d32;font:16px/1.65 system-ui,sans-serif}h1{font-size:24px}a{color:#43593f;font-weight:700}</style>
<main><h1>인터넷 연결을 확인해 주세요</h1><p>연결이 돌아오면 다이어리를 다시 열 수 있어요.</p><a href="">다시 열기</a></main></html>`;
const entryPaths = new Set(["/", "/index", "/index.html", "/app", "/app.html"]);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !entryPaths.has(url.pathname)) return;
  event.respondWith(fetch(request).catch(() => new Response(offlinePage, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  })));
});
