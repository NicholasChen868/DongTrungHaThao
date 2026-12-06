// Vòng đời viên nang — 4 cảnh sản xuất đầu của trang chủ, theo quy trình chế biến Đông Trùng Hạ Thảo
// Tây Tạng (Cordyceps sinensis) nguyên con: chọn nguyên liệu → sơ chế, kiểm định → sấy thăng hoa →
// đóng viên nang 500mg (nguồn chữ: quy trình cũ trong repo, commit b0b17b4). Không bịa thêm số:
// cảnh nào không có số thật thì để figure rỗng, chỉ hiện nhãn.
// Nhãn ≤ 4 từ; nhãn + số trong index.html phải trùng đúng danh sách này (test e2e + unit kiểm)
// để trang chạy được cả khi tắt JS.
export const processSteps = [
    { step: 1, title: 'Chọn nguyên liệu', figure: '' },
    { step: 2, title: 'Sơ chế, kiểm định', figure: '' },
    { step: 3, title: 'Sấy thăng hoa', figure: '' },
    { step: 4, title: 'Đóng viên nang', figure: '500mg' },
];
