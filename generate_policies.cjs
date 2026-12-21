// ===================================
// SINH 3 TRANG PHÁP LÝ: chinh-sach-bao-mat, chinh-sach-doi-tra, dieu-khoan-su-dung
// Chạy: node generate_policies.cjs  (ghi đè 3 file .html cạnh file này)
// Header / footer / nút nổi phải GIỐNG HỆT các trang khác — sửa ở đây thì sửa cả trong HTML.
// Khi có thông tin đăng ký kinh doanh thật: thay các câu "đang cập nhật" bên dưới rồi chạy lại.
// ===================================
const fs = require('fs');
const path = require('path');

const createPage = (title, content) => `<!doctype html>
<html lang="vi">

<head>
    <meta charset="UTF-8" />
  <!-- Giao diện Sáng / Tối: gắn data-theme trước lần vẽ đầu tiên (xem public/giao-dien.js) -->
  <script src="/giao-dien.js"></script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#080505" />
  <link rel="icon" type="image/png" href="/images/icon-192.png" />
  <link rel="apple-touch-icon" href="/images/icon-192.png" />
  <title>${title} | Maldala Duy Đức</title>
  <meta name="description" content="${title} của Maldala Duy Đức." />
  <meta property="og:title" content="${title} | Maldala Duy Đức" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="vi_VN" />
  <meta property="og:image" content="https://maldala-duy-duc.vercel.app/images/og-share.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Hộp Đông Trùng Hạ Thảo Maldala Duy Đức mở nắp, lọ thủy tinh đặt trên lụa vàng" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet"
    href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;1,400;1,500&display=swap" />
  <link rel="stylesheet" href="/src/style.css" />
</head>

<body>
  <a href="#main" class="skip-link">Bỏ qua menu, đến nội dung chính</a>

  <header class="site-header" id="siteHeader">
    <nav class="container nav" aria-label="Menu chính">
      <a href="/" class="nav-logo nav-logo-back" data-back-home title="Về trang chủ" aria-label="Về trang chủ Maldala Duy Đức"><svg class="nav-back-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" /></svg>Maldala <span class="brand-accent">Duy Đức</span></a>
      <button class="nav-toggle" id="navToggle" type="button" aria-controls="navLinks" aria-expanded="false"
        aria-label="Mở menu">
        <svg class="icon-open" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <svg class="icon-close" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
        <svg class="icon-rail" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <ul class="nav-links" id="navLinks">
        <li class="nav-label" aria-hidden="true">Menu</li>
        <li><a href="/" class="nav-link" data-back-home><svg class="nav-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9v11.5h13V9" /><path d="M10 20.5v-6h4v6" /></svg><span class="nav-text">Trang chủ</span></a></li>
        <li><a href="/#product" class="nav-link"><svg class="nav-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 3.5h6" /><path d="M9.5 3.5v2.2c0 .6-.3 1.1-.8 1.4L7.3 8A2.5 2.5 0 0 0 6 10.2v9a1.3 1.3 0 0 0 1.3 1.3h9.4a1.3 1.3 0 0 0 1.3-1.3v-9A2.5 2.5 0 0 0 16.7 8l-1.4-.9a1.6 1.6 0 0 1-.8-1.4V3.5" /><path d="M6 13h12" /></svg><span class="nav-text">Sản phẩm</span></a></li>
        <li><a href="/#process" class="nav-link"><svg class="nav-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5.5" cy="18.5" r="2" /><circle cx="18.5" cy="5.5" r="2" /><path d="M7.5 18.5H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7.5" /></svg><span class="nav-text">Quy trình</span></a></li>
        <li><a href="/cau-chuyen.html" class="nav-link"><svg class="nav-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 6.5c-1.8-1.6-4.6-2.2-8.5-2v14c3.9-.2 6.7.4 8.5 2 1.8-1.6 4.6-2.2 8.5-2v-14c-3.9-.2-6.7.4-8.5 2Z" /><path d="M12 6.5v14" /></svg><span class="nav-text">Câu chuyện</span></a></li>
        <li><a href="/tuyen-dai-ly.html" class="nav-link"><svg class="nav-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 9.5 5 4h14l1.5 5.5" /><path d="M3.5 9.5a2.8 2.8 0 0 0 5.67 0 2.8 2.8 0 0 0 5.66 0 2.8 2.8 0 0 0 5.67 0" /><path d="M5 12v8.5h14V12" /><path d="M10 20.5v-5h4v5" /></svg><span class="nav-text">Đại lý</span></a></li>
        <li class="nav-sep" aria-hidden="true"></li>
        <li><a href="/#partnership" class="nav-link nav-cta"><svg class="nav-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-7.5l-4.5 4v-4H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5Z" /><path d="M7.5 9h9M7.5 12.5h5.5" /></svg><span class="nav-text">Liên hệ hợp tác</span></a></li>
      </ul>
      <a class="nav-phone" href="tel:0903940171" aria-label="Gọi 0903.940.171"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>0903.940.171</a>
      <button class="theme-toggle" id="themeToggle" type="button" role="switch" aria-checked="false" aria-label="Giao diện sáng" title="Đổi giao diện sáng / tối">
        <span class="theme-toggle-track" aria-hidden="true"><span class="theme-toggle-knob"><svg class="theme-icon" viewBox="0 0 24 24" focusable="false"><path class="theme-icon-moon" d="M20.6 13.6A8.6 8.6 0 1 1 10.4 3.4a6.7 6.7 0 0 0 10.2 10.2z" /><g class="theme-icon-sun"><circle cx="12" cy="12" r="4.3" /><path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.35 5.35l1.6 1.6M17.05 17.05l1.6 1.6M5.35 18.65l1.6-1.6M17.05 6.95l1.6-1.6" /></g></svg></span></span>
      </button>
    </nav>
  </header>

  <main id="main" tabindex="-1" class="legal">
    <article class="container container-narrow legal-article" data-fab-avoid>
        <h1>${title}</h1>
        <p class="policy-date">Ngày có hiệu lực: 28/02/2026 · Cập nhật gần nhất: 28/02/2026</p>
${content}
    </article>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="/" class="footer-logo">Maldala <span class="brand-accent">Duy Đức</span></a>
          <p class="footer-tagline">Mười lăm năm chỉ làm một sản phẩm.</p>
          <p class="footer-contact">Điện thoại / Zalo: <a href="tel:0903940171">0903.940.171</a></p>
          <p class="footer-legal">Đang cập nhật thông tin đăng ký kinh doanh.</p>
        </div>
        <nav class="footer-col" aria-label="Tìm hiểu">
          <h2 class="footer-heading">Tìm hiểu</h2>
          <ul>
            <li><a href="/#product">Sản phẩm</a></li>
            <li><a href="/#process">Quy trình sản xuất</a></li>
            <li><a href="/cau-chuyen.html">Câu chuyện</a></li>
          </ul>
        </nav>
        <nav class="footer-col" aria-label="Hợp tác">
          <h2 class="footer-heading">Hợp tác</h2>
          <ul>
            <li><a href="/tuyen-dai-ly.html">Trở thành đại lý</a></li>
            <li><a href="/#partnership">Liên hệ hợp tác</a></li>
            <li><a href="https://zalo.me/0903940171" target="_blank" rel="noopener">Nhắn Zalo</a></li>
          </ul>
        </nav>
        <nav class="footer-col" aria-label="Pháp lý">
          <h2 class="footer-heading">Pháp lý</h2>
          <ul>
            <li><a href="/chinh-sach-bao-mat.html">Chính sách bảo mật</a></li>
            <li><a href="/chinh-sach-doi-tra.html">Chính sách đổi trả</a></li>
            <li><a href="/dieu-khoan-su-dung.html">Điều khoản sử dụng</a></li>
          </ul>
        </nav>
      </div>
      <div class="footer-bottom">
        <p class="footer-disclaimer">Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.</p>
        <p>&copy; 2026 Maldala Duy Đức. Tất cả quyền được bảo lưu.</p>
      </div>
    </div>
  </footer>

  <div class="fab" role="group" aria-label="Liên hệ nhanh">
    <a class="fab-btn fab-btn--zalo" id="cwZalo" href="https://zalo.me/0903940171" target="_blank" rel="noopener"
      aria-label="Nhắn Zalo 0903.940.171"><svg class="zalo-icon" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false"><path class="zalo-bubble" d="M17 9h14a11 11 0 0 1 11 11v3a11 11 0 0 1-11 11H19.5l-7.8 5.6 1.9-7A11 11 0 0 1 6 23v-3A11 11 0 0 1 17 9z" /><text class="zalo-word" x="24" y="25.6" text-anchor="middle">Zalo</text></svg></a>
    <a class="fab-btn fab-btn--call" id="cwCall" href="tel:0903940171" aria-label="Gọi 0903.940.171">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path
            d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
    </a>
  </div>

  <!-- Nút lên đầu trang: hiện khi đã cuộn hơn một màn. Máy tính: góc dưới-trái, thẳng cột thanh menu dọc.
       Điện thoại: hiện đúng chỗ cụm Gọi/Zalo khi cụm đó đang ẩn vì khách ở chân trang (site.js). -->
  <button type="button" class="to-top" id="toTop" aria-label="Lên đầu trang">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
  </button>

  <script type="module" src="/src/site.js"></script>
</body>

</html>
`;

const baoMatContent = `
        <h2>Giới thiệu</h2>
        <p>Chính sách bảo mật này mô tả cách thức Maldala Duy Đức (sau đây gọi là "Chúng tôi"; thông tin đăng ký kinh doanh đang cập nhật) thu thập, sử dụng, lưu trữ, chia sẻ và bảo vệ dữ liệu cá nhân của bạn khi bạn truy cập website maldalladuyduc.com (sau đây gọi là "Website").</p>
        <p>Chính sách này tuân thủ Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân, Luật An ninh mạng số 24/2018/QH14, Luật Giao dịch điện tử số 20/2023/QH15, và các quy định pháp luật hiện hành.</p>
        <p>Bằng việc truy cập Website và/hoặc gửi thông tin qua các biểu mẫu trên Website, bạn xác nhận đã đọc, hiểu và đồng ý với Chính sách bảo mật này. Sự đồng ý này đáp ứng yêu cầu tại Điều 11, Nghị định 13/2023/NĐ-CP.</p>
        
        <h2>Điều 1. Định nghĩa</h2>
        <ul>
            <li><strong>"Dữ liệu cá nhân"</strong> là thông tin dưới dạng ký hiệu, chữ viết, chữ số, hình ảnh, âm thanh hoặc dạng tương tự trên môi trường điện tử gắn liền với một con người cụ thể hoặc giúp xác định một con người cụ thể (Khoản 1, Điều 2, NĐ 13/2023/NĐ-CP).</li>
            <li><strong>"Dữ liệu cá nhân cơ bản"</strong> bao gồm: họ tên, ngày sinh, số điện thoại, email, địa chỉ liên hệ (Khoản 3, Điều 2, NĐ 13/2023).</li>
            <li><strong>"Dữ liệu cá nhân nhạy cảm"</strong> bao gồm: thông tin y tế, tài chính, CMND/CCCD, quan điểm chính trị, tôn giáo, sinh trắc học (Khoản 4, Điều 2, NĐ 13/2023).</li>
            <li><strong>"Xử lý dữ liệu cá nhân"</strong> là bất kỳ hoạt động nào tác động đến dữ liệu cá nhân: thu thập, ghi, phân tích, xác nhận, lưu trữ, chỉnh sửa, công khai, kết hợp, truy cập, truy xuất, thu hồi, mã hóa, giải mã, sao chép, chia sẻ, truyền đưa, cung cấp, chuyển giao, xóa, hủy (Khoản 7, Điều 2, NĐ 13/2023).</li>
        </ul>

        <h2>Điều 2. Dữ liệu cá nhân chúng tôi thu thập</h2>
        <p><strong>2.1. Dữ liệu cá nhân cơ bản (bạn chủ động cung cấp)</strong><br>
        Khi bạn gửi biểu mẫu liên hệ hợp tác trên Website: họ và tên, số điện thoại, địa chỉ email (nếu bạn cung cấp), loại hình hợp tác bạn quan tâm, nội dung tin nhắn, khu vực hoạt động (nếu bạn cung cấp).</p>
        <p><strong>2.2. Dữ liệu kỹ thuật (thu thập tự động)</strong><br>
        Địa chỉ IP, loại trình duyệt, hệ điều hành, thiết bị, thời gian truy cập, trang đã xem, thời gian trên trang, nguồn truy cập (referrer), dữ liệu cookie (xem Điều 6).</p>
        <div class="highlight-box">
            <p><strong>2.3. Dữ liệu chúng tôi KHÔNG thu thập</strong><br>
            Chúng tôi không thu thập dữ liệu cá nhân nhạy cảm: thông tin y tế, tài chính (số tài khoản, thẻ tín dụng), số CMND/CCCD, thông tin về quan điểm chính trị, tôn giáo, đời sống tình dục, dữ liệu sinh trắc học, hoặc dữ liệu vị trí thời gian thực.</p>
        </div>

        <h2>Điều 3. Mục đích và phạm vi xử lý dữ liệu</h2>
        <p>Chúng tôi xử lý dữ liệu cá nhân cho các mục đích:</p>
        <ul>
            <li>Phản hồi yêu cầu hợp tác và liên hệ tư vấn chương trình đại lý;</li>
            <li>Liên hệ lại theo thông tin bạn cung cấp;</li>
            <li>Cải thiện trải nghiệm người dùng trên Website (phân tích dữ liệu kỹ thuật ẩn danh);</li>
            <li>Tuân thủ yêu cầu của cơ quan nhà nước có thẩm quyền theo quy định pháp luật.</li>
        </ul>
        <p>Chúng tôi chỉ xử lý dữ liệu trong phạm vi mục đích nêu trên. Thay đổi mục đích xử lý yêu cầu sự đồng ý mới của bạn (Điều 11, NĐ 13/2023).</p>

        <h2>Điều 4. Căn cứ pháp lý để xử lý dữ liệu</h2>
        <ul>
            <li>Sự đồng ý của bạn khi chủ động gửi thông tin qua biểu mẫu (Điều 11, NĐ 13/2023);</li>
            <li>Thực hiện hợp đồng hoặc giai đoạn tiền hợp đồng khi bạn yêu cầu tìm hiểu hợp tác;</li>
            <li>Nghĩa vụ pháp lý khi cơ quan có thẩm quyền yêu cầu.</li>
        </ul>

        <h2>Điều 5. Chia sẻ dữ liệu cá nhân</h2>
        <p>Chúng tôi <strong>KHÔNG</strong> bán, cho thuê, trao đổi dữ liệu cá nhân vì mục đích thương mại.</p>
        <p>Chia sẻ dữ liệu chỉ xảy ra khi:</p>
        <ul>
            <li>Nhà cung cấp dịch vụ kỹ thuật (hosting, analytics, dịch vụ Web3Forms chuyển nội dung biểu mẫu liên hệ thành email gửi cho chúng tôi): chỉ xử lý dữ liệu theo chỉ định của chúng tôi, website không tự lưu hồ sơ của bạn;</li>
            <li>Cơ quan nhà nước có thẩm quyền yêu cầu theo quy định pháp luật;</li>
            <li>Bạn đồng ý rõ ràng bằng văn bản hoặc hình thức tương đương.</li>
        </ul>
        <p>Chuyển dữ liệu ra nước ngoài (nếu có, ví dụ: dịch vụ lưu trữ đám mây quốc tế) tuân thủ Điều 25, NĐ 13/2023/NĐ-CP: lập hồ sơ đánh giá tác động, bảo đảm bên nhận có biện pháp bảo vệ tương đương.</p>

        <h2>Điều 6. Cookie và công nghệ theo dõi</h2>
        <p>Cookie phiên (session): duy trì truy cập, tự xóa khi đóng trình duyệt.<br>
        Cookie phân tích (analytics): đo lường lưu lượng, cải thiện Website — lưu tối đa 12 tháng.<br>
        Lưu trữ trên trình duyệt (localStorage): chỉ ghi lựa chọn giao diện Sáng / Tối của bạn để lần sau mở lại đúng giao diện; không chứa thông tin cá nhân, không gửi đi đâu, bạn xóa được bằng cách xóa dữ liệu trang web trong trình duyệt.<br>
        Bạn có thể từ chối cookie qua cài đặt trình duyệt. Từ chối cookie có thể ảnh hưởng đến một số chức năng. Chúng tôi không sử dụng cookie để thu thập dữ liệu nhạy cảm hoặc phục vụ quảng cáo bên thứ ba.</p>

        <h2>Điều 7. Thời gian lưu trữ</h2>
        <p>Biểu mẫu liên hệ hợp tác: tối đa 24 tháng kể từ ngày gửi, hoặc đến khi mục đích xử lý hoàn tất.<br>
        Dữ liệu kỹ thuật (log): tối đa 12 tháng. Sau thời hạn: xóa hoặc ẩn danh hóa.<br>
        Pháp luật yêu cầu lưu trữ lâu hơn (thuế, kiểm toán): tuân thủ thời hạn quy định.</p>

        <h2>Điều 8. Quyền của chủ thể dữ liệu</h2>
        <p>Theo Điều 9, NĐ 13/2023/NĐ-CP, bạn có 11 quyền: (1) Quyền được biết về việc xử lý dữ liệu cá nhân; (2) Quyền đồng ý hoặc không đồng ý; (3) Quyền truy cập, xem, chỉnh sửa; (4) Quyền rút lại sự đồng ý; (5) Quyền xóa dữ liệu; (6) Quyền hạn chế xử lý; (7) Quyền cung cấp dữ liệu; (8) Quyền phản đối xử lý; (9) Quyền khiếu nại, tố cáo, khởi kiện; (10) Quyền yêu cầu bồi thường thiệt hại; (11) Quyền tự bảo vệ.</p>
        <p>Cách thực hiện: Liên hệ theo thông tin tại Điều 12. Chúng tôi phản hồi trong 72 giờ làm việc (Điều 14, NĐ 13/2023).</p>

        <h2>Điều 9. Biện pháp bảo vệ</h2>
        <p>Mã hóa SSL/TLS toàn Website; kiểm soát quyền truy cập hệ thống lưu trữ; không lưu dữ liệu nhạy cảm trên thiết bị cá nhân; đào tạo nhân sự về bảo vệ dữ liệu.<br>
        Sự cố vi phạm dữ liệu: thông báo Cục An ninh mạng (Bộ Công an) trong 72 giờ (Điều 23, NĐ 13/2023) và thông báo chủ thể dữ liệu bị ảnh hưởng.</p>

        <h2>Điều 10. Bảo vệ dữ liệu trẻ em</h2>
        <p>Website không hướng đến trẻ em dưới 16 tuổi. Không chủ đích thu thập dữ liệu của trẻ em. Nếu phát hiện thì xóa ngay. Trẻ em từ 7 đến dưới 16 tuổi: xử lý dữ liệu phải có đồng ý của cha mẹ hoặc người giám hộ (Điều 20, NĐ 13/2023).</p>

        <h2>Điều 11. Thay đổi chính sách</h2>
        <p>Cập nhật được công bố tại trang này kèm ngày mới. Thay đổi trọng yếu ảnh hưởng đến quyền của bạn: thông báo rõ ràng trên Website trước khi có hiệu lực.</p>

        <h2>Điều 12. Liên hệ</h2>
        <p>Bộ phận phụ trách bảo vệ dữ liệu cá nhân:<br>
        Maldala Duy Đức (đang cập nhật thông tin đăng ký kinh doanh).<br>
        Điện thoại / Zalo: 0903.940.171<br>
        Cơ quan tiếp nhận khiếu nại: Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao, Bộ Công an, cơ quan chuyên trách bảo vệ dữ liệu cá nhân theo NĐ 13/2023/NĐ-CP.</p>
`;

const doiTraContent = `
        <h2>Giới thiệu</h2>
        <p>Maldala Duy Đức là nhà sản xuất và nhà phân phối Đông Trùng Hạ Thảo nguyên chất. Website maldalladuyduc.com không bán lẻ trực tiếp. Sản phẩm được phân phối thông qua hệ thống Đại lý chính thức theo mô hình đại lý thương mại quy định tại Điều 166 đến 177, Luật Thương mại số 36/2005/QH11.</p>

        <h2>Điều 1. Trách nhiệm của Nhà sản xuất về chất lượng</h2>
        <p>Theo Luật Chất lượng sản phẩm, hàng hóa số 05/2007/QH12 (Chương IV), Maldala Duy Đức chịu trách nhiệm:</p>
        <ul>
            <li>Bảo đảm chất lượng sản phẩm phù hợp với tiêu chuẩn công bố, quy chuẩn kỹ thuật tương ứng.</li>
            <li>Thực hiện nghĩa vụ truy xuất nguồn gốc: mỗi mẻ sản xuất có hồ sơ truy xuất đầy đủ từ nguyên liệu đến thành phẩm.</li>
            <li>Thu hồi sản phẩm có khuyết tật hoặc không phù hợp tiêu chuẩn đã công bố khi phát hiện hoặc khi có yêu cầu của cơ quan nhà nước.</li>
            <li>Bồi thường thiệt hại theo quy định pháp luật nếu sản phẩm gây thiệt hại do lỗi sản xuất.</li>
        </ul>

        <h2>Điều 2. Đổi trả giữa Nhà sản xuất và Đại lý</h2>
        <p><strong>2.1. Phạm vi áp dụng</strong><br>
        Quan hệ giữa Maldala Duy Đức (bên giao đại lý) và Đại lý (bên đại lý) chịu sự điều chỉnh của hợp đồng đại lý thương mại. Theo Điều 168, Luật Thương mại 2005, hợp đồng đại lý phải lập bằng văn bản hoặc hình thức có giá trị pháp lý tương đương.</p>
        <p><strong>2.2. Trường hợp Nhà sản xuất chịu trách nhiệm đổi trả</strong></p>
        <ul>
            <li>Sản phẩm bị hư hỏng do lỗi sản xuất (viên nang vỡ, bột bị ẩm, đổi màu bất thường);</li>
            <li>Sản phẩm không đúng quy cách đã cam kết trong hợp đồng;</li>
            <li>Bao bì bị hư hỏng, tem seal bị phá trong quá trình vận chuyển từ nhà sản xuất;</li>
            <li>Sản phẩm hết hạn sử dụng tại thời điểm giao cho Đại lý.</li>
        </ul>
        <p><strong>2.3. Thời hạn và thủ tục</strong><br>
        Đại lý thông báo trong vòng 7 ngày làm việc kể từ ngày nhận hàng. Cung cấp hình ảnh, video hoặc mẫu sản phẩm lỗi. Sản phẩm lỗi được xử lý theo hướng dẫn của nhà sản xuất.</p>
        <p><strong>2.4. Hình thức xử lý</strong><br>
        Đổi sản phẩm mới cùng loại, cùng số lượng; hoặc hoàn tiền theo giá trị hợp đồng đại lý. Thời gian xử lý: trong vòng 7 ngày làm việc kể từ khi xác nhận lỗi.</p>

        <h2>Điều 3. Đổi trả đối với Người tiêu dùng cuối</h2>
        <p><strong>3.1. Nguyên tắc phân định trách nhiệm</strong><br>
        Việc bán hàng đến người tiêu dùng cuối do Đại lý thực hiện. Theo Điều 169, Luật Thương mại 2005, bên đại lý nhân danh chính mình mua bán hàng hóa cho bên giao đại lý. Do đó, Đại lý là bên trực tiếp chịu trách nhiệm với người tiêu dùng về chính sách đổi trả bán lẻ.<br>
        Maldala Duy Đức (nhà sản xuất) cam kết chất lượng sản phẩm đến tay Đại lý. Đại lý cam kết chất lượng đến tay người tiêu dùng.</p>
        <p><strong>3.2. Khuyến nghị chính sách tối thiểu cho Đại lý</strong><br>
        Thời hạn đổi trả: 7 ngày kể từ ngày người tiêu dùng nhận hàng. Điều kiện: sản phẩm còn nguyên seal, chưa mở nắp, còn nguyên bao bì. Hình thức: đổi sản phẩm hoặc hoàn tiền (tùy chính sách từng Đại lý). Đây là khuyến nghị; chính sách cụ thể do Đại lý tự quyết định và công bố.</p>
        <p><strong>3.3. Sản phẩm lỗi từ nhà sản xuất</strong><br>
        Nếu người tiêu dùng phát hiện lỗi sản xuất: liên hệ Đại lý nơi mua. Đại lý phối hợp Maldala Duy Đức xử lý. Người tiêu dùng cũng có thể liên hệ trực tiếp nhà sản xuất: 0903.940.171.</p>

        <h2>Điều 4. Trường hợp KHÔNG áp dụng đổi trả</h2>
        <ul>
            <li>Sản phẩm đã mở seal, đã sử dụng (trừ lỗi sản xuất);</li>
            <li>Hư hỏng do bảo quản không đúng cách (nhiệt độ cao, ẩm ướt, ánh sáng trực tiếp);</li>
            <li>Sản phẩm không mua từ hệ thống Đại lý chính thức;</li>
            <li>Yêu cầu sau thời hạn quy định.</li>
        </ul>

        <h2>Điều 5. Cam kết chất lượng</h2>
        <p>Sản phẩm đạt chuẩn GMP-WHO (Good Manufacturing Practice: tiêu chuẩn Tổ chức Y tế Thế giới về quy trình sản xuất). Mỗi mẻ có hồ sơ truy xuất nguồn gốc. Kiểm nghiệm chất lượng trước khi xuất xưởng.</p>
        <div class="highlight-box">
            <p><strong>KHUYẾN CÁO BẮT BUỘC:</strong> "Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh." (Khoản 3, Điều 27, NĐ 15/2018/NĐ-CP)</p>
        </div>

        <h2>Điều 6. Giải quyết tranh chấp</h2>
        <p><strong>Giữa Nhà sản xuất và Đại lý:</strong> Theo hợp đồng đại lý và Luật Thương mại 2005. Ưu tiên thương lượng, hòa giải. Không đạt thỏa thuận: trọng tài thương mại hoặc Tòa án nhân dân có thẩm quyền.</p>
        <p><strong>Giữa Đại lý và Người tiêu dùng:</strong> Theo Luật Bảo vệ quyền lợi người tiêu dùng số 19/2023/QH15. Người tiêu dùng có quyền khiếu nại đến cơ quan bảo vệ quyền lợi người tiêu dùng cấp tỉnh/thành phố. Maldala Duy Đức hỗ trợ Đại lý giải quyết nếu liên quan đến chất lượng sản phẩm.</p>
        <p><strong>Vi phạm hành chính:</strong> Các hành vi vi phạm liên quan đến chất lượng hàng hóa, quyền lợi người tiêu dùng có thể bị xử phạt theo NĐ 98/2020/NĐ-CP (sửa đổi bởi NĐ 24/2025). Vi phạm về an toàn thực phẩm bị xử phạt theo NĐ 115/2018/NĐ-CP, mức phạt tối đa đến 7 lần giá trị hàng hóa vi phạm.</p>
`;

const dieuKhoanContent = `
        <h2>Giới thiệu</h2>
        <p>Điều khoản này điều chỉnh việc truy cập và sử dụng website maldalladuyduc.com do Maldala Duy Đức vận hành (thông tin đăng ký kinh doanh đang cập nhật). Bằng việc truy cập Website, bạn đồng ý tuân thủ các điều khoản dưới đây.</p>

        <h2>Điều 1. Tính chất của Website</h2>
        <p>Website là kênh thông tin chính thức của Maldala Duy Đức, nhà sản xuất và nhà phân phối Đông Trùng Hạ Thảo nguyên chất. Website cung cấp: thông tin sản phẩm, quy trình sản xuất, câu chuyện thương hiệu, chương trình hợp tác đại lý, biểu mẫu liên hệ. Website <strong>KHÔNG</strong> phải website bán hàng. Không thực hiện giao dịch mua bán trực tuyến. Việc mua bán do hệ thống Đại lý chính thức thực hiện.</p>
        <p>Theo NĐ 52/2013/NĐ-CP (sửa đổi bởi NĐ 85/2021), Website thuộc loại website thương mại điện tử bán hàng của thương nhân có chức năng giới thiệu sản phẩm. Thông tin bắt buộc công bố theo Điều 29, NĐ 52/2013: tên đầy đủ, địa chỉ, SĐT, email, MST, số ĐKKD.</p>

        <h2>Điều 2. Phân loại sản phẩm và giới hạn nội dung</h2>
        <p><strong>Phân loại pháp lý:</strong> Sản phẩm Maldala Duy Đức là thực phẩm bảo vệ sức khỏe (TPBVSK) theo Khoản 1, Điều 3, NĐ 15/2018/NĐ-CP: sản phẩm dùng để bổ sung vào chế độ ăn uống nhằm duy trì, tăng cường, cải thiện các chức năng cơ thể, giảm nguy cơ mắc bệnh.</p>
        
        <div class="highlight-box">
            <p><strong>KHUYẾN CÁO BẮT BUỘC:</strong> "Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh." Hiển thị chữ rõ ràng, màu tương phản với màu nền, tại footer toàn site và mọi vị trí nhắc đến công dụng sản phẩm (Khoản 3a, Điều 27, NĐ 15/2018).</p>
        </div>

        <p><strong>Giới hạn về nội dung quảng cáo (NĐ 15/2018 + Luật Quảng cáo 2012 + NĐ 181/2013)</strong><br>
        <strong>CẤM:</strong> Sử dụng hình ảnh, tên, thư tín của bác sĩ, dược sĩ, nhân viên y tế. Sử dụng thư cảm ơn của người bệnh. Quảng cáo gây hiểu nhầm sản phẩm là thuốc. Nội dung vượt quá công dụng đã công bố trong bản công bố sản phẩm.</p>
        <p><strong>Về "Chia sẻ từ người dùng":</strong> Đây là trải nghiệm cá nhân, không phải quảng cáo sản phẩm. Kết quả có thể khác nhau tùy cơ địa và tình trạng sức khỏe. Nội dung quảng cáo phải phù hợp với công dụng đã công bố (Khoản 2, Điều 27, NĐ 15/2018). Lưu ý: nếu cách trình bày testimonials bị coi là quảng cáo thì phải tuân thủ toàn bộ quy định quảng cáo TPBVSK.</p>
        <p>Chúng tôi khuyến nghị tham khảo ý kiến bác sĩ trước khi sử dụng bất kỳ thực phẩm bảo vệ sức khỏe nào, đặc biệt nếu đang mang thai, cho con bú, điều trị bệnh, hoặc sử dụng thuốc.</p>

        <h2>Điều 3. Sở hữu trí tuệ</h2>
        <p>Toàn bộ nội dung trên Website (văn bản, hình ảnh, logo, thiết kế, mã nguồn) là tài sản sở hữu trí tuệ của Maldala Duy Đức, được bảo hộ theo Luật Sở hữu trí tuệ số 50/2005/QH11 (sửa đổi 2009, 2019, 2022). Thương hiệu "Maldala Duy Đức", logo, và dấu hiệu nhận diện là nhãn hiệu đã đăng ký hoặc đang trong quá trình đăng ký bảo hộ. Sử dụng trái phép bị xử lý theo pháp luật SHTT và NĐ 98/2020/NĐ-CP. Cấm sao chép, phân phối, sửa đổi, tái xuất bản vì mục đích thương mại mà không có đồng ý bằng văn bản.</p>

        <h2>Điều 4. Biểu mẫu liên hệ hợp tác</h2>
        <p>Biểu mẫu trên Website là hình thức giao dịch điện tử hợp lệ theo Luật Giao dịch điện tử số 20/2023/QH15. Thông tin gửi qua biểu mẫu có giá trị pháp lý tương đương hình thức liên hệ truyền thống. Bạn cam kết cung cấp thông tin chính xác, trung thực. Gửi biểu mẫu <strong>KHÔNG</strong> tạo thành hợp đồng hoặc cam kết hợp tác. Đây là yêu cầu tìm hiểu. Điều khoản hợp tác cụ thể được thỏa thuận bằng hợp đồng đại lý thương mại theo Điều 168, Luật Thương mại 2005. Thông tin bạn cung cấp được xử lý theo Chính sách bảo mật.</p>

        <h2>Điều 5. Hệ thống Đại lý và tài khoản</h2>
        <p>Một số khu vực Website yêu cầu tài khoản đăng nhập (dành cho Đại lý chính thức). Quan hệ giữa Maldala Duy Đức và Đại lý là quan hệ đại lý thương mại theo Luật Thương mại 2005, không phải quan hệ lao động. Đại lý chịu trách nhiệm bảo mật tài khoản. Chúng tôi có quyền tạm khóa hoặc vô hiệu hóa tài khoản khi phát hiện vi phạm.</p>

        <h2>Điều 6. Hành vi bị cấm</h2>
        <p>Khi sử dụng Website, bạn không được: sử dụng cho mục đích bất hợp pháp; gây gián đoạn, phá hoại hoạt động Website; truy cập trái phép vào hệ thống, dữ liệu; thu thập dữ liệu cá nhân người dùng khác; đăng tải nội dung xúc phạm, bôi nhọ, vi phạm pháp luật; mạo danh Maldala Duy Đức hoặc Đại lý chính thức; sử dụng phần mềm tự động (bot, scraper) để thu thập dữ liệu.</p>
        <p>Vi phạm có thể bị xử lý theo Luật An ninh mạng 2018, NĐ 98/2020/NĐ-CP (mức phạt tối đa 200 triệu đồng đối với tổ chức), và pháp luật hình sự nếu đủ yếu tố cấu thành tội phạm.</p>

        <h2>Điều 7. Giới hạn trách nhiệm</h2>
        <p>Chúng tôi nỗ lực cung cấp thông tin chính xác, cập nhật. Tuy nhiên, không đảm bảo tính đầy đủ, chính xác tuyệt đối tại mọi thời điểm. Không chịu trách nhiệm về thiệt hại phát sinh từ gián đoạn dịch vụ, lỗi kỹ thuật, hoặc việc bạn dựa vào thông tin trên Website để đưa ra quyết định sức khỏe mà không tham khảo bác sĩ. Giới hạn này không ảnh hưởng đến trách nhiệm bắt buộc của nhà sản xuất theo Luật Chất lượng SPHH 2007 và Luật BVQLNTD 2023.</p>

        <h2>Điều 8. Luật áp dụng và giải quyết tranh chấp</h2>
        <p>Điều khoản này chịu sự điều chỉnh của pháp luật nước Cộng hòa Xã hội Chủ nghĩa Việt Nam. Tranh chấp được giải quyết qua thương lượng. Không đạt thỏa thuận: Tòa án nhân dân có thẩm quyền tại TP. Hồ Chí Minh.</p>

        <h2>Điều 9. Thông tin doanh nghiệp</h2>
        <p>Theo Điều 29, NĐ 52/2013/NĐ-CP (sửa đổi bởi NĐ 85/2021), công bố:<br>
        Tên thương nhân: Maldala Duy Đức<br>
        SĐT: 0903.940.171<br>
        Tên pháp lý, địa chỉ, email, mã số thuế, số ĐKKD, người đại diện pháp luật: Đang cập nhật thông tin đăng ký kinh doanh.<br>
        Ngành nghề chính: Sản xuất và phân phối thực phẩm bảo vệ sức khỏe.</p>
`;

const out = (file) => path.join(__dirname, file);
fs.writeFileSync(out('chinh-sach-bao-mat.html'), createPage('Chính sách bảo mật', baoMatContent));
fs.writeFileSync(out('chinh-sach-doi-tra.html'), createPage('Chính sách đổi trả', doiTraContent));
fs.writeFileSync(out('dieu-khoan-su-dung.html'), createPage('Điều khoản sử dụng', dieuKhoanContent));
console.log('Đã sinh 3 trang pháp lý.');
