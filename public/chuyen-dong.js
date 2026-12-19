// Chạy ngay ở đầu trang, TRƯỚC lần vẽ đầu tiên (file nhỏ, nạp kiểu thường nên trình duyệt chờ nó):
// máy không bật "giảm chuyển động" thì gắn lớp .motion vào <html>. Nhờ vậy cảnh cuộn "Mở hộp" hiện đúng bố cục
// ngay từ khung hình đầu, không chớp bản tĩnh rồi mới nhảy sang bản cuộn. Lỗi thì bỏ qua: trang hiện bản tĩnh.
(function () {
  try {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) document.documentElement.classList.add('motion');
  } catch (e) { /* bản tĩnh */ }
  // JS chính không chạy được (bị chặn, mất mạng giữa chừng): quá 2,5 giây sau khi trang tải xong mà cảnh vẫn chưa
  // được dựng thì bỏ .motion, trang về bản tĩnh thay vì để một vùng cuộn dài đứng yên
  window.addEventListener('load', function () {
    setTimeout(function () {
      var hero = document.querySelector('.unbox');
      if (hero && hero.getAttribute('data-mode') !== 'live') document.documentElement.classList.remove('motion');
    }, 2500);
  });
})();
