// ===================================
// PAGED.JS — màn cảm ứng: MỖI LẦN VUỐT MỘT MÀN (01/01/2027, anh Kha: "lực vuốt bình thường so với nội dung hiển thị ra
// nó bị trượt nhau").
// Trước đây phần đầu trang chủ (cảnh Mở hộp, vòng đời) chạy theo vị trí cuộn liên tục: trên điện thoại một cú vuốt có
// quán tính đi xa 1,5 – 3 màn hình nên lướt qua cả một màn chữ. Giờ trên màn cảm ứng, mỗi màn là một điểm dừng
// (CSS scroll-snap, "scroll-snap-stop: always"): vuốt mạnh hay nhẹ cũng dừng đúng ở màn kế tiếp, máy quay lướt tới đó.
// Lúc ngón tay còn kéo thì cảnh vẫn đi theo tay. Máy tính (chuột, bàn rê) giữ cách cuộn liên tục như cũ.
// Vuốt rất mạnh cần thêm initPagedSwipe() ở cuối file (Chrome / Android).
// Lớp .paged trên <html> do public/chuyen-dong.js gắn trước lần vẽ đầu; điểm dừng (.snap-stop) nằm sẵn trong index.html;
// CSS: css/unbox.css mục "MỖI LẦN VUỐT MỘT MÀN".
// ===================================

export function isPaged() {
    return document.documentElement.classList.contains('paged');
}

// Cảnh Mở hộp, chế độ từng màn: vị trí cuộn s (0 … 1, năm điểm dừng cách đều 0 · ¼ · ½ · ¾ · 1) → tiến độ p của cú máy.
// Quanh mỗi điểm dừng là một đoạn gần như đứng yên (máy quay ở đúng tư thế nghỉ của màn đó, chữ của màn đang hiện),
// giữa hai điểm dừng máy quay đi hết đoạn chuyển cảnh.
// Tư thế nghỉ: 0 bộ quà · 0,41 hộp mở trọn khung · 0,605 cầm lọ · 0,82 viên nang · 1 bộ quà + chào giá.
const PAGED_MAP = [
    [0, 0], [0.03, 0.03],
    [0.22, 0.395], [0.25, 0.41], [0.28, 0.425],
    [0.47, 0.59], [0.5, 0.605], [0.53, 0.62],
    [0.72, 0.805], [0.75, 0.82], [0.78, 0.835],
    [0.97, 0.985], [1, 1],
];
export const PAGED_STOPS = [0, 0.41, 0.605, 0.82, 1];
export function pagedP(s) {
    if (!(s > 0)) return 0;
    if (s >= 1) return 1;
    let i = 0;
    while (i < PAGED_MAP.length - 2 && s > PAGED_MAP[i + 1][0]) i += 1;
    const [s0, p0] = PAGED_MAP[i];
    const [s1, p1] = PAGED_MAP[i + 1];
    return p0 + ((s - s0) / (s1 - s0)) * (p1 - p0);
}

// Đang ở màn thứ mấy (0 … 4) của cảnh Mở hộp, theo tiến độ p — cho vạch năm đoạn
export function pageAt(p) {
    return p < 0.21 ? 0 : p < 0.51 ? 1 : p < 0.71 ? 2 : p < 0.9 ? 3 : 4;
}

// Một cú vuốt được tới những điểm dừng nào: [màn liền trước, màn liền sau] của chỗ đang đứng.
// tops: vị trí các điểm dừng (tăng dần); near: lệch chừng này vẫn coi là đang ở điểm dừng đó. Đang ở giữa một mục dài
// (tờ Chi tiết đang mở, dưới mục Đại lý) thì là hai điểm dừng hai bên.
export function swipeRange(tops, y, near) {
    let at = -1;
    tops.forEach((t, i) => {
        if (Math.abs(t - y) <= near && (at < 0 || Math.abs(t - y) < Math.abs(tops[at] - y))) at = i;
    });
    if (at >= 0) return [at - 1, at + 1];
    const passed = tops.filter((t) => t <= y).length;
    return [passed - 1, passed];
}

// Vuốt rất mạnh vẫn chỉ đi một màn (sửa 01/01/2027, đo trên Chrome). "scroll-snap-stop: always" chỉ chặn ở điểm dừng đầu tiên
// tính từ chỗ NHẢ TAY: kéo nhanh hơn nửa màn hình thì lúc nhả trang đã tới hoặc qua màn kế, đà cuộn đi tiếp một màn nữa.
// Cách sửa: ngón tay vừa chạm thì tạm tắt mọi điểm dừng xa hơn một màn (.snap-off), trình duyệt chỉ còn đúng màn liền trước /
// liền sau để dừng (.snap-next: màn liền sau là một mục cao hơn màn hình thì dừng ở ĐẦU mục). Trang đứng yên, hoặc khách bấm một link, thì bật lại hết.
// iPhone / iPad (Safari) vốn đã dừng đúng một màn nên không đụng tới.
export function initPagedSwipe() {
    if (!isPaged() || CSS.supports('-webkit-touch-callout', 'none')) return;
    const main = document.querySelector('.home-main');
    const dealer = document.getElementById('dealer');
    if (!main || !dealer) return;
    const chain = [...main.querySelectorAll('.snap-stop, .section-details, #use, #dealer')]; // các màn đi từng bước, theo thứ tự trên trang
    const free = [...main.querySelectorAll('#dealer ~ section'), document.querySelector('.site-footer')].filter(Boolean); // cuộn tự do
    const all = [...chain, ...free];
    let touching = false;
    let timer = 0;

    const release = () => {
        clearTimeout(timer);
        all.forEach((el) => el.classList.remove('snap-off', 'snap-next'));
    };
    const releaseWhenStill = () => {
        clearTimeout(timer);
        timer = setTimeout(() => { if (!touching) release(); }, 250);
    };
    const guard = () => {
        const y = window.scrollY;
        const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        // Tờ Chi tiết đang đóng thì không phải một điểm dừng
        const stops = chain.filter((el) => !el.matches('.section-details') || el.querySelector('details[open]'));
        const [lo, hi] = swipeRange(stops.map((el) => el.getBoundingClientRect().top + y - pad), y, window.innerHeight * 0.32);
        stops.forEach((el, i) => {
            el.classList.toggle('snap-off', i < Math.min(lo, stops.length - 1) || i > hi);
            el.classList.toggle('snap-next', i === hi);
        });
        free.forEach((el) => el.classList.toggle('snap-off', hi < stops.length));
    };

    window.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) return;
        touching = true;
        clearTimeout(timer);
        guard();
    }, { passive: true });
    for (const ev of ['touchend', 'touchcancel']) {
        window.addEventListener(ev, (e) => {
            if (e.touches.length) return;
            touching = false;
            releaseWhenStill();
        }, { passive: true });
    }
    window.addEventListener('scroll', () => { if (!touching) releaseWhenStill(); }, { passive: true });
    window.addEventListener('click', release, { capture: true }); // bấm menu / link: phải tới được mọi mục
}
