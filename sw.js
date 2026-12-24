/* Trang cũ đã gỡ: xóa bộ nhớ đệm, tự gỡ và nạp lại trang để hiện trang chuyển nhà. Không đụng dữ liệu người chơi. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
