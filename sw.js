/* EoS 시스템 앱 껍데기 — 껍데기 파일만 저장해 두고(오프라인에서도 첫 화면은 뜨게), EoS 화면 자체는 항상 인터넷에서 받음 */
var 판 = 'eos-shell-v3';
var 파일 = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(판).then(function (c) { return c.addAll(파일); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== 판; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; // 구글(EoS) 요청은 건드리지 않음
  e.respondWith(fetch(e.request).then(function (r) {
    var 복사 = r.clone(); caches.open(판).then(function (c) { c.put(e.request, 복사); }); return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match('./index.html'); }); }));
});
// 🔔 알림을 누르면 열려 있는 앱으로 돌아가거나 새로 엶
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow('./?src=app');
  }));
});
