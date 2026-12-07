# 📋 TASKS — Đông Trùng Hạ Thảo (Maldala Duy Đức)

> **Cập nhật**: 2026-12-06
> **Trạng thái**: ✅ **XONG** — website tĩnh, tự chạy, không cần người vận hành
> Lịch sử các sprint cũ (A → E, 02/2026): xem git history.

---

## Website hiện có gì

| Trang | Nội dung |
| ----- | -------- |
| `/` | 6 mục: Hero → Sản phẩm → Quy trình → Câu chuyện (tóm tắt) → Hợp tác → **form liên hệ hợp tác** |
| `/cau-chuyen.html` | Câu chuyện thương hiệu |
| `/tuyen-dai-ly.html` | Chương trình đại lý (viết lại cho web tĩnh) → Gọi / Zalo / form hợp tác |
| Chính sách bảo mật, đổi trả, điều khoản, 404 | Pháp lý |

Khách liên hệ bằng 3 cách, không cách nào cần database:
1. Nút **Gọi** → `tel:0903940171`
2. Nút **Zalo** → `zalo.me/0903940171`
3. **Form hợp tác** → gửi email qua Web3Forms. Chưa có key thì form hướng khách gọi / Zalo.

Trang cũ (admin, ctv-dashboard, chia-se, tra-cuu, thanh-vien, tuyen-ctv) đã gỡ,
link cũ tự chuyển hướng (`vercel.json`).

---

## Chờ Bố kể lại quy trình thật (gỡ khỏi trang Câu chuyện ngày 06/12/2026)

Sponsor chốt: sản phẩm là **Đông Trùng Hạ Thảo Tây Tạng (Cordyceps sinensis)**, tên đúng **Maldala**.
Trang Câu chuyện cũ kể nhà máy Hà Giang nuôi cấy 45 ngày và loài militaris, nên các đoạn dưới đây
đã được gỡ hoặc sửa khỏi `cau-chuyen.html`. Giữ nguyên văn để Bố đọc lại, kể đúng quy trình rồi viết lại.

**Chương II — câu đã sửa** (bỏ vế "nuôi cấy, thu hoạch"):
> Nhà máy ở Hà Giang, nơi tôi đặt toàn bộ khâu nuôi cấy, thu hoạch, đóng gói.

MD-UI-03 (06/12/2026) bỏ luôn câu này: trang chỉ còn kể "ba nơi: vùng nguyên liệu ở Tây Tạng, Hà Giang, và văn phòng ở Sài Gòn" và những chuyến lên Hà Giang, không nói Hà Giang làm khâu gì (cần Bố xác nhận).

**Chương III — đoạn đã gỡ hẳn:**
> Người ta hay hỏi tôi nuôi cấy Đông Trùng Hạ Thảo mất bao lâu. Câu trả lời là 45 ngày, và không ngày nào trong đó tôi lơ là được.
>
> **Năm ngày đầu: chọn giống.** Trong hàng trăm bào tử, chỉ giữ lại những cá thể khỏe nhất, phần còn lại loại hết. Nếu giống không đạt mà vẫn nuôi, bốn mươi ngày sau mới phát hiện thì đã mất trắng thời gian, công sức và nguyên liệu.
>
> **Ba mươi lăm ngày tiếp theo: nuôi và chờ.** Phòng nuôi cấy phải tuyệt đối sạch, nhiệt độ ổn định từng giờ, độ ẩm canh từng phần trăm. Ngày nào tôi cũng vào xem, nhưng không can thiệp được nhiều. Mình chỉ giữ cho điều kiện đủ tốt rồi kiên nhẫn chờ, không ép nó nhanh hơn được.
>
> **Năm ngày cuối: thu hoạch.** Đây là lúc căng thẳng nhất. Thu sớm một ngày thì dưỡng chất chưa đủ, muộn một ngày thì đã bắt đầu giảm. Làm nghề mười lăm năm, tôi vẫn không dám chủ quan ở bước này.

**Chương III — câu đã sửa:**
> Sau thu hoạch là sấy thăng hoa: sấy ở nhiệt độ cực thấp trong áp suất chân không, …

Trên trang hiện là (MD-UI-03): "Nguyên liệu được sấy thăng hoa, tức là sấy ở nhiệt độ thấp trong chân không cho nước chuyển thẳng thành hơi, khác với sấy bằng nhiệt thông thường." (bỏ vế "giữ được gần như toàn bộ dưỡng chất" vì không kiểm chứng được).

> **Mỗi viên là 100% con nhộng Cordyceps militaris nguyên chất.** Cordyceps militaris là loài nấm dược liệu ký sinh trên nhộng côn trùng; phần con nhộng có hàm lượng cordycepin và adenosine cao nhất.

MD-UI-03 bỏ câu "Mỗi viên là 100% … nguyên chất" khỏi trang Câu chuyện (chờ bản tự công bố sản phẩm để đối chiếu thành phần); trang chỉ còn: "Maldala làm từ Đông Trùng Hạ Thảo Tây Tạng (Cordyceps sinensis); trên hộp in nguồn gốc Tây Tạng."

**Cần Bố xác nhận thêm:**
- [ ] Quy trình thật từ lúc nhập nguyên liệu Tây Tạng tới lúc đóng viên (mỗi bước bao lâu, làm ở đâu).
- [ ] Nhà máy Hà Giang làm khâu nào (MD-UI-03 đã bỏ câu "sản xuất tại nhà máy ở Hà Giang theo một quy trình khép kín" khỏi mô tả sản phẩm; Câu chuyện chỉ còn kể những chuyến lên Hà Giang).
- [ ] "Xuất xứ" trên web đang ghi "Việt Nam", bao bì ghi "Tibetan Origin" / "Nguồn gốc Tây Tạng".
- [x] Chữ "con nhộng" / "ký sinh trên nhộng côn trùng" / "cao nhất" (sót từ loài militaris) đã bỏ khỏi mọi trang, meta, JSON-LD (MD-UI-03). Câu mẹo "Bẻ viên ra… dấu hiệu của hàng nguyên chất" đã bỏ (không có căn cứ).
- [ ] Vỏ nang: web ghi "vỏ nang thực vật HPMC (không gelatin động vật)" — viên thật màu đồng nâu ánh kim, cần xác nhận chất liệu vỏ.
- [ ] Ảnh `og-share.png` đang ghi sai tên thương hiệu (chưa sửa vòng này).
- [ ] Trang Câu chuyện (vòng 4) là bản tâm sự ~640 chữ PM viết từ truyện gốc, **Sponsor đang duyệt**; chữ nằm giữa hai dấu "CHỮ BÀI" trong `cau-chuyen.html`. Mô tả sản phẩm trang chủ vẫn ghi "không có bột phụ, tá dược hay chất bảo quản" — đối chiếu với bản tự công bố khi có.
- [ ] **Sponsor duyệt phần SEO đã sửa trong MD-UI-03** (commit 2): `<title>`, meta description, og/twitter, JSON-LD của 7 trang, `manifest.json` — bỏ gạch dài, Viết Hoa Từng Chữ, "nguyên chất", "uy tín", "con nhộng", slug "maldalladuyduc" ở og:title / og:site_name / JSON-LD; gỡ `aggregateRating` 4.8/150 (Sponsor duyệt gỡ 06/12/2026). Giữ "maldalladuyduc" trong meta keywords (CLAUDE.md).
- [ ] **Giấy tờ cần Bố đưa:** bản tự công bố sản phẩm (đối chiếu dòng Thành phần "100% bột … nguyên con", "Nguyên chất, không chất bảo quản…", vỏ nang HPMC); giấy chứng nhận GMP-WHO (web vẫn hiện, CLAUDE.md yêu cầu luôn hiện); xác nhận Bố là "nhà sản xuất" (đang ghi ở `<title>`, meta và 2 trang chính sách) hay chỉ phân phối.
- [ ] Ảnh túi + hộp + lọ có chữ in trên hộp "… tăng cường sinh lực" (QC ghi nhận) — chờ Sponsor quyết đổi / cắt ảnh.
- [ ] Ảnh hộp hero là ảnh thật được phục chế độ nét bằng AI, đã đối chiếu chữ với ảnh gốc; thay bằng ảnh chụp gốc độ phân giải cao khi có (`public/images/that-hop-mo-*.webp`).

---

## Còn lại — cần thông tin, không phải code

- [ ] **Key Web3Forms** → dán vào `src/config.js` (`WEB3FORMS_ACCESS_KEY`).
      Lấy tại https://web3forms.com: nhập email muốn nhận tin, key gửi về email đó.
- [ ] **Thông tin pháp lý doanh nghiệp** — chữ mẫu `[MST]`, `[Tên pháp lý]`… đã được thay bằng câu
      "Đang cập nhật thông tin đăng ký kinh doanh" (06/12/2026) ở: chân trang mọi trang,
      `generate_policies.cjs` (→ `chinh-sach-bao-mat.html`, `dieu-khoan-su-dung.html`).
      Khi có số thật: sửa trong `generate_policies.cjs` rồi chạy `node generate_policies.cjs`,
      và sửa dòng `footer-legal` trong chân trang của cả 8 file HTML + `generate_policies.cjs`.
      Cần: tên công ty theo ĐKKD, địa chỉ trụ sở, MST, số ĐKKD + ngày cấp + nơi cấp,
      người đại diện pháp luật, email liên hệ.
- [ ] **Email liên hệ thật** — `contact@maldalladuyduc.vn` đã gỡ vì tên miền chưa tồn tại.
- [ ] **Rà nội dung với Bố** (đúng sự thật chưa?):
      "10.000+ người tin dùng", "500+ đối tác", chứng nhận GMP-WHO, 3 lời kể khách hàng trong `cau-chuyen.html`.
      ("Hỗ trợ 24/7" đã đổi thành "Phản hồi trong 24 giờ" cho khớp giờ làm việc T2–T7 8:00–17:30.)
- [ ] **Hoa hồng đại lý — Bố chốt 1 bộ số** (06/12/2026: website đang **ẩn hết %** và điều kiện hạng
      vì 2 bộ số mâu thuẫn; trang đại lý chỉ ghi "trao đổi trực tiếp khi hợp tác"):
      bộ 1 (trang chủ cũ): Bạc 10% · Vàng 15% · **VIP 22%**, theo *sản phẩm/tháng* (1–15, 16–40, 41+);
      bộ 2 (trang đại lý cũ): Bạc 10% · Vàng 15% · **Kim Cương 25%**, theo *đơn tích lũy* (mới, 10, 30).
      Cần thêm: trả hoa hồng / thanh toán thế nào (chuyển khoản cuối tuần? cuối tháng?).
      Chốt xong mới thêm lại bảng hạng vào `tuyen-dai-ly.html` (kèm câu "Thu nhập phụ thuộc nỗ lực, không đảm bảo").
- [ ] **Ảnh thật** — 4 cảnh quy trình, cảnh Sử dụng và ảnh viên nang ở mục Đại lý là ảnh AI (có nhãn "Ảnh mẫu",
      `public/images/vong-doi-*`, `vien-nang-dong-*`). Có ảnh chụp thật nguyên liệu / bột / viên nang thì thay vào `index.html`.
- [x] Ảnh cũ không dùng (44 file: avatars/, benefits/, customer1–6, cs_1–4, product-cordyceps.png, golden-*.png,
      process-*.jpg/webp, story-lab.jpg, gift-box.png, …) đã xóa khỏi `public/images/` (MD-UI-03, Sponsor duyệt
      06/12/2026). Vẫn còn trong lịch sử git nếu cần lấy lại. Thư mục `images/` ở gốc repo (không deploy) giữ nguyên.
- [ ] **Ảnh hiện khi chia sẻ link (`og-share.png`) ghi sai tên thương hiệu** — trên ảnh là "Maldala Duy Đức" (thiếu
      chữ "l"); ảnh vuông 640×640. Làm lại khổ 1200×630, đúng "Maldala Duy Đức" (vé MD-UI-03).
- [ ] **Điều khoản sử dụng, Điều 5** vẫn ghi "Một số khu vực Website yêu cầu tài khoản đăng nhập" — website không còn
      đăng nhập. Cần người duyệt câu chữ pháp lý trước khi sửa (`generate_policies.cjs`).
- [ ] **Tên miền trong chính sách** — 3 trang pháp lý ghi `maldalladuyduc.com` (chưa tồn tại); website thật là
      `maldala-duy-duc.vercel.app`.
- [ ] **Rà với Bố các câu trên trang đại lý** (lấy từ nội dung cũ): "Không thu phí tham gia, không áp doanh số",
      "Trao đổi 1:1, có tài liệu sản phẩm", "gọi lại trong vòng 24 giờ làm việc", "ký hợp đồng đại lý bằng văn bản".
- [ ] **Mạng xã hội** — link Facebook / TikTok / YouTube `@maldalladuyduc` và nút Messenger đã gỡ (06/12/2026)
      vì cả 4 trang đều không tồn tại. Khi Bố có trang thật thì thêm lại vào khung "Thông Tin Liên Hệ".
- [ ] **Chuyển hosting trước khi gửi link cho khách** (chốt 06/12/2026) — gói Vercel Hobby (miễn phí) chỉ cho dùng
      phi thương mại, và điều khoản tính cả "quảng cáo bán sản phẩm" là thương mại. Lúc này chỉ anh Kha và Bố xem
      nên **giữ Vercel miễn phí**. Ngày Bố bắt đầu gửi link cho khách: chuyển sang **Railway gói Hobby (5 USD/tháng)**
      trên một **tài khoản riêng của gia đình** (không dùng chung tài khoản công việc), hoặc một host miễn phí có
      điều khoản cho phép thương mại. Khi chuyển: thay `vercel.json` (CSP + redirect) bằng cấu hình tương đương,
      gỡ `@vercel/analytics`, đổi link `maldala-duy-duc.vercel.app` trong `index.html`, `cau-chuyen.html`, `tuyen-dai-ly.html`, `public/sitemap.xml`, `public/robots.txt`.
- [ ] (Tùy chọn) **Tên miền riêng** — nếu mua thì bật tự động gia hạn nhiều năm,
      rồi sửa link `maldala-duy-duc.vercel.app` trong `index.html`, `cau-chuyen.html`, `tuyen-dai-ly.html`, `public/sitemap.xml`, `public/robots.txt`.

---

## Đợt nâng cấp UI/UX — 06/12/2026 (đã xong)

Theo bộ quy tắc UX của UI UX Pro Max (github.com/nextlevelbuilder/ui-ux-pro-max-skill):
- Bỏ emoji làm icon ở mọi trang → icon SVG nét vàng, chữ số (15, 500+), chữ Hán Ngũ Hành 金 木 水 火 土; favicon dùng logo nấm vàng
- Trang Đại lý đổi từ tông xanh lá sang vàng / đỏ thẫm như trang chủ; hạng VIP / Kim Cương dùng đỏ thẫm của hộp sản phẩm
- Bỏ màu xanh dương lạc bảng màu (link "Đại Lý" trên menu, hạng VIP)
- Viền focus vàng khi dùng bàn phím, link "Bỏ qua menu", thẻ `<main>` ở mọi trang, tôn trọng chế độ giảm chuyển động
- Form liên hệ có nhãn rõ ràng cho từng ô; chữ quá nhỏ / quá mờ được tăng cỡ và độ tương phản
- Nút liên hệ nổi: bỏ hiệu ứng nhấp nháy liên tục và dòng chữ đổi mỗi 4 giây; trên mobile ẩn dòng chữ đè lên nội dung
- Nhãn "Ảnh mẫu" ở ảnh quy trình nằm đúng góc ảnh

---

## MD-UI-03 vòng 4 — 06/12/2026 (chờ QC)

- Banner (hero) làm lại: nền tĩnh (ánh sáng dịu, quầng đỏ thẫm, hoa văn chìm), hộp đứng trên đáy khung chỉ vàng kép,
  dấu niêm "Hơn 15 năm · Một sản phẩm", dòng "GMP-WHO · Nguồn gốc Tây Tạng · 60 viên × 500mg"; h1 mọi trang đổi sang Lora.
  Gỡ hẳn dải lụa (canvas, `light.js`) và chùm đèn nón. Hero trang Đại lý + Câu chuyện cùng hệ. Nút menu "Liên hệ hợp tác" thành nút viền.
- Trang Câu chuyện thành bài đọc ngắn kiểu tâm sự (bỏ 5 chương, mục lục, `story-toc.js`).
- Vòng đời: ảnh bước tĩnh có `src` thật (JS hỏng vẫn hiện), bỏ giữ chỗ 400svh lúc tải.

## Đợt làm mới giao diện MD-UI-01 — 06/12/2026 (chờ QC độc lập)

- Một hệ token duy nhất (`src/css/tokens.css`) theo bảng màu bao bì: nền `#080505`, đỏ thẫm `#7A1B1B`, vàng `#C5962C`
- Mọi trang dùng chung `src/style.css`, cùng menu + chân trang + cụm nút nổi Gọi/Zalo; bỏ CSS riêng từng trang và font Playfair
- Trang chủ còn 6 mục; hero = ảnh sản phẩm + 1 tiêu đề + 1 câu + 1 nhóm nút; số liệu có sẵn (không đếm từ 0)
- Trang đại lý viết lại cho web tĩnh (không tài khoản / chiết khấu tự động / rút tiền), ẩn % hoa hồng
- Sửa nút "Xem bản đồ sức khỏe" bị CSP chặn trên web thật (trước dùng `onclick` inline)
- Gỡ: carousel cảm nhận, Swiper, thanh CTA nổi mobile, widget nổi "Đăng ký đại lý", hiệu ứng lặp vô hạn

---

## Vận hành

Không cần làm gì định kỳ. Vercel (miễn phí) giữ website chạy; Web3Forms (miễn phí, 250 tin/tháng) gửi email.

Sửa nội dung: sửa file → `npm run build` → `git push origin main` → Vercel tự deploy.

| Muốn sửa | File |
| -------- | ---- |
| Số điện thoại / Zalo / key form | `src/config.js` + các link `tel:` / `zalo.me` trong HTML (nút nổi, chân trang, mục Liên hệ, trang đại lý) |
| Sản phẩm: giá, thành phần, cách dùng, lợi ích | `data/products.js` |
| Quy trình sản xuất (câu tóm tắt + chi tiết) | `data/processSteps.js` |
| Màu, font, khoảng cách toàn website | `src/css/tokens.css` (chỉ sửa ở đây) |
| Menu / chân trang | chép giống hệt trong 8 file HTML + `generate_policies.cjs` |
| Chính sách bảo mật / đổi trả / điều khoản | `generate_policies.cjs` → chạy `node generate_policies.cjs` |

---

## 📝 QUY TẮC

Xem `CLAUDE.md` → **Luật trên hết: website tĩnh**. Không thêm database / đăng nhập / backend.
