// ===================================
// SERVICE WORKER — tự gỡ (kill switch)
// ===================================
// Website tĩnh không cần cache offline nữa. Bản cũ (cache-first) bắt phải
// tăng số phiên bản mỗi lần deploy, nếu quên thì khách quen thấy ảnh/trang cũ.
// File này dọn sạch cache cũ trên máy khách rồi tự hủy đăng ký.
// Giữ file này lại để máy nào từng cài bản cũ cũng được dọn.

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
        await self.registration.unregister();
        const clients = await self.clients.matchAll({ type: 'window' });
        clients.forEach((client) => client.navigate(client.url));
    })());
});
