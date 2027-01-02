// ===================================
// CANH-THO.JS — luồng phụ (Web Worker) vẽ phông núi tuyết của màn mở đầu (xem canh.js)
// Mở WebGL và biên dịch hiệu ứng mất vài trăm mili-giây: làm ở đây thì trang chính vẫn hiện, vẫn cuộn bình thường.
// Nhận: { canvas, anh, dau } lúc dựng; rồi mỗi khung hình một mảng [rộng, giây, trời hửng, nắng, bề rộng bộ quà, ban ngày, con trỏ ngang, con trỏ dọc].
// Gửi:  { kq: 've' | 'mem' | 'khong' } khi dựng xong (đã vẽ khung đầu); { kq: 'mat' } khi card đồ họa bị thu lại.
// ===================================
import { taoNen } from './canh-ve.js';

let ve = null;
let cho = null; // khung chờ vẽ: chỉ giữ khung mới nhất
const khung = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => f();

self.onmessage = async ({ data }) => {
    if (Array.isArray(data)) {
        const moi = !cho;
        cho = data;
        if (moi && ve) khung(() => { const a = cho; cho = null; if (ve && a) ve(...a); });
        return;
    }
    try {
        const kq = await taoNen(data.canvas, data.anh);
        data.anh.close?.();
        if (!kq?.ve) { self.postMessage({ kq: kq?.mem ? 'mem' : 'khong' }); return; }
        ve = kq.ve;
        data.canvas.addEventListener('webglcontextlost', () => { ve = null; self.postMessage({ kq: 'mat' }); });
        cho = null;
        ve(...data.dau);
        self.postMessage({ kq: 've' });
    } catch (e) {
        self.postMessage({ kq: 'khong' });
    }
};
