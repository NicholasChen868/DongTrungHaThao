// Chạy ngay ở đầu MỌI trang, trước lần vẽ đầu tiên (file nhỏ, nạp kiểu thường nên trình duyệt chờ nó):
// người xem đã chọn giao diện Sáng ở lần trước thì gắn data-theme="light" vào <html> ngay, không chớp nền tối rồi mới đổi.
// Lựa chọn lưu trên chính máy người xem (localStorage, khóa "giao-dien": "sang" / "toi"), không gửi đi đâu.
// Chưa chọn bao giờ → giao diện Tối (mặc định, đúng nhận diện hộp đỏ – lụa vàng). Lỗi / trình duyệt chặn lưu → giao diện Tối.
(function () {
  try {
    if (window.localStorage.getItem('giao-dien') === 'sang') document.documentElement.setAttribute('data-theme', 'light');
  } catch (e) { /* giao diện Tối */ }
})();
