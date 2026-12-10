// 설치(앱으로 쓰기)를 위한 서비스 워커 — 항상 인터넷의 최신 파일을 먼저 쓰고, 끊겼을 때만 저장본을 씁니다.
const CACHE = 'admin-desk-v3'
self.addEventListener('install', e => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  // 브라우저 캐시를 건너뛰고 서버에 새 버전이 있는지 먼저 확인합니다.
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok) {                      // 오류 화면(404 등)은 저장하지 않습니다
      const copy = res.clone()
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {})
    }
    return res
  }).catch(() => caches.match(req)))
})
