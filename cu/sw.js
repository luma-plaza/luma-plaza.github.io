// Địa chỉ cũ: bỏ mọi kho ngoại tuyến để máy đã cài không còn mở bản game cũ. Không xóa localStorage (dữ liệu chơi).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ds => Promise.all(ds.map(k => caches.delete(k)))).then(() => self.clients.claim())));
