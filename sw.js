/* EoS 시스템 앱 껍데기 — 껍데기 파일만 저장해 두고(오프라인에서도 첫 화면은 뜨게), EoS 화면 자체는 항상 인터넷에서 받음 */
var 판 = 'eos-shell-v4';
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
// 📱 진짜 푸시(서버가 보냄) — 내용 없는 푸시라 잠금화면엔 「EoS 새 알림」만(학생 이름 등 개인정보가 보이지 않게)
self.addEventListener('push', function (e) {
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    var 보는중 = cs.some(function (c) { return c.visibilityState === 'visible'; });
    var 아이폰 = /iPhone|iPad|iPod|Macintosh/.test(self.navigator.userAgent);
    try { if (self.navigator.setAppBadge) self.navigator.setAppBadge(); } catch (x) {}
    if (보는중 && !아이폰) return; // 앱을 보고 있으면 화면 안 종·숫자로 충분(아이폰은 항상 알림을 띄워야 함)
    return self.registration.showNotification('🔔 EoS 새 알림', { body: '새 알림이나 쪽지가 왔어요. 눌러서 확인해 주세요.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'eos-push', renotify: true });
  }));
});
// 🔔 알림을 누르면 열려 있는 앱으로 돌아가거나 새로 엶
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow('./?src=app');
  }));
});
