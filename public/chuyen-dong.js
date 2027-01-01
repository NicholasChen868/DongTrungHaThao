// Chạy ngay ở đầu trang, TRƯỚC lần vẽ đầu tiên (file nhỏ, nạp kiểu thường nên trình duyệt chờ nó):
// máy không bật "giảm chuyển động" thì gắn lớp .motion vào <html>. Nhờ vậy cảnh cuộn "Mở hộp" hiện đúng bố cục
// ngay từ khung hình đầu, không chớp bản tĩnh rồi mới nhảy sang bản cuộn. Lỗi thì bỏ qua: trang hiện bản tĩnh.
(function () {
  try {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Điện thoại xoay ngang (màn cảm ứng, cao ≤ 520px): sân khấu ghim một màn không đủ chỗ cho cả ảnh lẫn chữ →
    // dùng bản tĩnh xếp dọc. Xoay máy qua lại thì tải lại trang để đổi giữa hai bản.
    var low = window.matchMedia('(hover: none) and (pointer: coarse) and (orientation: landscape) and (max-height: 520px)');
    var turn = function () { window.location.reload(); };
    if (low.addEventListener) low.addEventListener('change', turn);
    else if (low.addListener) low.addListener(turn);
    if (!reduce && !low.matches) {
      document.documentElement.classList.add('motion');
      // Màn cảm ứng (điện thoại, máy tính bảng): phần đầu trang chủ đi theo kiểu "mỗi lần vuốt một màn" (lớp .paged,
      // xem src/modules/paged.js). Gắn ngay ở đây để bố cục đúng từ khung hình đầu, không xô lệch khi JS chính vào.
      var touch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
      var snap = window.CSS && CSS.supports && CSS.supports('scroll-snap-stop', 'always');
      // Máy dùng chuột / bàn phím: "mỗi lần lăn một cảnh" (lớp .stepped, initStepScroll trong src/modules/paged.js)
      document.documentElement.classList.add(touch && snap ? 'paged' : 'stepped');
    }
  } catch (e) { /* bản tĩnh */ }
  // JS chính không chạy được (bị chặn, mất mạng giữa chừng): quá 2,5 giây sau khi trang tải xong mà cảnh vẫn chưa
  // được dựng thì bỏ .motion, trang về bản tĩnh thay vì để một vùng cuộn dài đứng yên
  window.addEventListener('load', function () {
    setTimeout(function () {
      var hero = document.querySelector('.unbox');
      if (hero && hero.getAttribute('data-mode') !== 'live') document.documentElement.classList.remove('motion', 'paged', 'stepped');
    }, 2500);
  });
})();
