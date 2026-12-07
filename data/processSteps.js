// Vòng đời viên nang — 4 cảnh sản xuất đầu của trang chủ, theo quy trình chế biến Đông Trùng Hạ Thảo
// Tây Tạng (Cordyceps sinensis) nguyên con: chọn nguyên liệu → sơ chế, kiểm định → sấy thăng hoa →
// đóng viên nang 500mg (nguồn chữ: quy trình cũ trong repo, commit b0b17b4). Không bịa thêm số:
// cảnh nào không có số thật thì để figure rỗng, chỉ hiện nhãn.
// desc: một dòng ≤ 10 từ, chỉ mô tả bước làm (lấy từ tờ Chi tiết sản phẩm + hộp), không nói công dụng.
// Nhãn ≤ 4 từ; nhãn + số trong index.html phải trùng đúng danh sách này (test e2e + unit kiểm)
// để trang chạy được cả khi tắt JS.
export const processSteps = [
    { step: 1, title: 'Chọn nguyên liệu', figure: '', desc: 'Đông Trùng Hạ Thảo nguyên con, nguồn gốc Tây Tạng.' },
    { step: 2, title: 'Sơ chế, kiểm định', figure: '', desc: 'Làm sạch và kiểm tra trước khi chế biến.' },
    { step: 3, title: 'Sấy thăng hoa', figure: '', desc: 'Sấy ở nhiệt độ thấp trong chân không, nghiền mịn.' },
    { step: 4, title: 'Đóng viên nang', figure: '500mg', desc: 'Mỗi viên 500mg, mỗi hộp 60 viên.' },
];
