// ===================================
// PAGED.JS — màn cảm ứng: MỖI LẦN VUỐT MỘT MÀN (01/01/2027, anh Kha: "lực vuốt bình thường so với nội dung hiển thị ra
// nó bị trượt nhau").
// Trước đây phần đầu trang chủ (cảnh Mở hộp, vòng đời) chạy theo vị trí cuộn liên tục: trên điện thoại một cú vuốt có
// quán tính đi xa 1,5 – 3 màn hình nên lướt qua cả một màn chữ. Giờ trên màn cảm ứng, mỗi màn là một điểm dừng
// (CSS scroll-snap, "scroll-snap-stop: always"): vuốt mạnh hay nhẹ cũng dừng đúng ở màn kế tiếp, máy quay lướt tới đó.
// Lúc ngón tay còn kéo thì cảnh vẫn đi theo tay. Máy tính (chuột, bàn rê) giữ cách cuộn liên tục như cũ.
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
