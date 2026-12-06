// Thông tin sản phẩm — nguồn chữ cho khối "Chi tiết sản phẩm" ở trang chủ (render-sections.js).
// Chỉ ghi điều có trên bao bì hoặc Bố đã kể. Thành phần, chứng nhận, xuất xứ: đối chiếu bản tự công bố
// sản phẩm khi có (TASKS.md), không tự thêm.
export const product = {
    id: 'dtht-capsule-001',
    name: 'Đông Trùng Hạ Thảo Maldala Duy Đức',
    brand: 'Maldala Duy Đức',
    tagline: 'Mười lăm năm chỉ làm một sản phẩm.',
    shortDescription: 'Viên nang 500mg Đông Trùng Hạ Thảo Tây Tạng (Cordyceps sinensis), hộp 60 viên.',
    description: 'Nguyên liệu là Đông Trùng Hạ Thảo Tây Tạng (Cordyceps sinensis), được sấy thăng hoa ở nhiệt độ thấp trong chân không, nghiền mịn rồi đóng viên nang 500mg. Viên nang không có bột phụ, tá dược hay chất bảo quản.',
    price: 1450000,
    priceFormatted: '1.450.000₫',
    unit: 'hộp',
    capsuleCount: 60,
    capsuleUnit: 'viên/hộp',
    ingredients: [
        '100% bột Đông Trùng Hạ Thảo Tây Tạng nguyên con (Cordyceps sinensis), 500mg/viên × 60 viên',
        'Vỏ nang thực vật HPMC (không gelatin động vật)',
        'Nguyên chất, không chất bảo quản, không phẩm màu, không phụ gia',
    ],
    usage: 'Ngày 2 viên: sáng 1, tối 1. Uống trước ăn 30 phút, với nước ấm. Nên dùng đều 2–3 tháng.',
    storageLimit: '30°C',
    storage: 'Nơi khô ráo, thoáng mát, tránh ánh nắng.',
    certification: 'Đạt chuẩn GMP-WHO (Thực hành sản xuất tốt theo hướng dẫn của Tổ chức Y tế Thế giới)',
    origin: 'Việt Nam',
    disclaimer: 'Sản phẩm này là thực phẩm bảo vệ sức khỏe, không phải là thuốc, không có tác dụng thay thế thuốc chữa bệnh. Đọc kỹ hướng dẫn sử dụng trước khi dùng.',
};
