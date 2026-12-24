// Địa chỉ cũ của LUMA CARD: bỏ kho ngoại tuyến của Card để máy đã cài không còn mở bản cũ. Không đụng kho lpz-v của World, không xóa localStorage (dữ liệu chơi).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ds => Promise.all(ds.filter(k => k.startsWith('lp-v')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const BAN = 'lp-v192'; // chỉ để công cụ lên bản đọc số
