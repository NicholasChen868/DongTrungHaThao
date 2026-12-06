// ===================================
// CẤU HÌNH LIÊN HỆ CHO JAVASCRIPT
// ===================================
// Website tĩnh: không có database, không có đăng nhập.
// File này giữ số điện thoại / Zalo / key Web3Forms cho phần JavaScript
// (form "Liên hệ hợp tác" và thông báo nhỏ hướng khách gọi / Zalo).
// Số HIỂN THỊ trên trang (nút nổi Gọi/Zalo, chân trang, mục Liên hệ, trang đại lý, chính sách…)
// đã được chép sẵn trong 8 file HTML + generate_policies.cjs.
// Muốn đổi số: sửa ở đây VÀ tìm-thay số cũ trong các file đó — xem bảng "Muốn sửa" trong TASKS.md.

export const CONTACT = {
    phone: '0903940171',
    phoneDisplay: '0903.940.171',
    zalo: '0903940171',
};

// Form "Liên hệ hợp tác" gửi email qua Web3Forms (miễn phí, không cần bảo trì).
// Lấy key tại https://web3forms.com — nhập email muốn nhận tin, key được gửi về email đó.
// Key này được thiết kế để nằm công khai trong code website, không phải mật khẩu.
// Để trống thì form sẽ hướng khách gọi điện / nhắn Zalo thay vì gửi.
export const WEB3FORMS_ACCESS_KEY = '';
