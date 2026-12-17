// 최소한의 서비스 워커: 설치 가능(installable) 조건 충족 + 앱 쉘(index.html)만 가볍게 캐시합니다.
// 가계부 데이터 자체는 항상 최신 상태로 불러오도록 캐시하지 않습니다.
const CACHE_NAME = 'our-app-shell-v1';
const APP_SHELL = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // 앱 쉘 파일만 캐시에서 우선 제공하고, 그 외(가계부 데이터 등)는 항상 네트워크로 요청합니다.
  const url = new URL(event.request.url);
  const isAppShell = APP_SHELL.some((f) => url.pathname.endsWith(f.replace('./', '')));
  if (isAppShell) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
  }
});
