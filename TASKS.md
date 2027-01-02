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

## Nâng cấp tiếp — 02/01/2027, đợt tối (anh Kha: "tiếp tục nâng cấp giao diện cho đến khi hết token"; anh Kha cho commit và push 02/01/2027)

Chụp lại toàn web ở cỡ thật (trang chủ 15 cảnh, ba trang con, tờ Chi tiết; máy tính 1239 × 765 + điện thoại 390 × 844; hai giao diện) rồi chọn chỗ yếu nhất.

Vòng 19 — **trang Đại lý: ba mục giữa lên cùng tầng với trang chủ** (trước là 8 thẻ kính có biểu tượng, kiểu "bộ giao diện có sẵn", lệch hẳn phần còn lại):
- [x] "Hình thức hợp tác": ba hàng chữ tiêu đề lớn, **bấm được** — sang form liên hệ ở trang chủ, ô "hình thức" đã chọn sẵn đúng mục
      (trước đó ba thẻ là ngõ cụt). Rê chuột: đường chỉ vàng chạy dọc đáy hàng, nút tròn mũi tên thành vàng đặc
- [x] "Chúng tôi hỗ trợ gì": bảng năm dòng (tên quyền lợi · nội dung) thay bốn thẻ; "Chiết khấu và thanh toán" + câu "Thu nhập phụ thuộc nỗ lực,
      không đảm bảo." vào bảng này (trước là một thẻ lẻ dưới mục Ba bước). **Không đổi chữ nào**
- [x] "Bắt đầu thế nào": số bước là vòng mảnh viền vàng nối nhau bằng một sợi chỉ (trước là đĩa vàng đặc); bản tĩnh của vòng đời trang chủ dùng chung kiểu này
- [x] Ba mục danh sách cùng một khuôn (chữ 5 cột, danh sách 8 cột, hai cột thẳng mép trên, đường kẻ đầu danh sách thẳng hàng với gạch vàng của nhãn mục)
- [x] Đã xem: máy tính 1239 + 1440, máy tính bảng 768, điện thoại 390 / 360 / 320; hai giao diện; rê chuột, tiêu điểm bàn phím; nút nổi tự ẩn khi nút mũi tên đi qua
- [x] Test viết lại theo quy tắc mới (ghi dưới); build + unit + e2e: xem dòng "Đã kiểm" cuối mục

Đã kiểm sau vòng 19: build đạt, 77 unit test đạt, e2e 124 đạt + 1 bỏ qua (chưa có key Web3Forms).

Vòng 20 — **dấu ngoặc của câu trích lớn** (trang chủ cảnh "Lời người làm" + trang Câu chuyện):
- [x] Ngoặc kép cong “ ” thay ngoặc thẳng kiểu máy đánh chữ (ở cỡ chữ 48px lộ rất rõ). Vẫn nguyên văn một câu ở hai trang
- [x] Dấu ngoặc mở treo ra ngoài lề, chữ đầu câu thẳng trục với các dòng dưới — như sách in. Cảnh "Lời người làm" chỉ treo khi đủ lề
      (máy tính 960–1439px dấu ngoặc sẽ chạm thanh menu dọc nên không treo)
- [ ] Ba trang pháp lý còn 9 chỗ ngoặc thẳng (chữ nhỏ): chưa đổi, vì quy ước không tự sửa câu chữ pháp lý

Vòng 21 — **trang Câu chuyện: ảnh ở lề đổi theo đoạn đang đọc**:
- [x] Thêm ảnh thật thứ hai vào bài: viên nang (ảnh anh Kha cho dùng 07/12/2026), đứng sau đoạn "Bố mẹ tôi tuổi đã cao…", chú thích
      "Viên nang Maldala Duy Đức, tên in trên từng viên." Không đổi chữ bài
- [x] Máy tính: ảnh ở lề là lọ trong hộp; đọc tới câu trích "Mỗi viên nang tôi làm ra…" thì chuyển sang ảnh viên nang; cuộn ngược thì đổi lại
- [x] Điện thoại, không có JS: hai ảnh nằm trong dòng bài
- [x] Bài test mới bắt được một lỗi của chính bản đầu (nhảy thẳng từ cuối bài lên đầu thì ảnh không đổi lại) → đã sửa cách theo dõi

Vòng 22 — **bản in trang Đại lý và trang Câu chuyện** (mở đúng file PDF ra xem):
- [x] Trang Đại lý in ra 5 trang giấy, có hàng bị cắt đôi qua hai trang (tên hình thức một trang, mô tả trang sau), nhãn mục đứng lẻ cuối trang →
      còn **3 trang**, mỗi mục nằm trọn một trang, bố cục hai cột như trên máy tính, chữ cỡ sách báo (~10pt), ảnh bộ quà ở góc phải
- [x] Trang Câu chuyện: 5 → 4 trang, hai ảnh và câu trích không bị cắt
- [x] Đã in thử thêm: trang chính sách (3 trang), trang 404 (1 trang), tờ giới thiệu A4 của trang chủ (vẫn đúng 1 trang)
- [ ] Gợi ý, chưa làm: thêm nút "In chương trình đại lý" ở cuối trang Đại lý (máy tính), như nút "In tờ giới thiệu" của trang chủ

Vòng 23 — **đo lại tương phản thật của mọi dòng chữ** (5 trang; 390, 768, 1024, 1280, 1440; hai giao diện; mỗi lượt hơn 420 dòng) sau các thay đổi trên:
- [x] Link "Đổi trả" ở bảng quyền lợi (giao diện Tối) 4,4 : 1 — do vòng 19 đưa nó từ thẻ kính tối ra nền đỏ thẫm → vàng sáng pha ngà, 4,9 : 1
- [x] Giao diện Sáng, chữ trên phông núi: dòng "đi cùng Maldala Duy Đức" ở hero trang Đại lý (điện thoại) 3,1 : 1; câu dẫn trang 404 (máy tính) 3,3 : 1
      → thêm quầng sương ngà mềm quanh khối chữ (như màn đầu trang chủ); đo lại 4,7 và 6,8. Núi quanh đó giữ nguyên
- [x] **Hàm đo tương phản trong bộ test đọc sai màu pha** (màu dạng `color(srgb …)` của giao diện Sáng bị coi như gần đen → đo lỏng hơn thực tế).
      Sửa xong thì lộ ra một chỗ thật: "Khoảng 48.000đ mỗi ngày" ở màn chào giá giao diện Sáng 4,49 : 1 (cần 4,5) → chữ đậm hơn một nấc
- [x] Test mới: chữ trên phông núi xa (hero trang Đại lý + trang 404, hai giao diện, 1280 / 768 / 390) và bảng quyền lợi trên nền đỏ thẫm
- Ghi nhận: công cụ đo báo "Đóng viên nang" 2,4 : 1 ở bản tĩnh 768px, soi hình thì chữ trắng trên nền tối (17,8 : 1) — báo nhầm như lần trước

Vòng 24 — chi tiết nhỏ nối hai trang: khách bấm một hình thức ở trang Đại lý rồi sang form, ô "hình thức" chọn sẵn có **viền vàng** (khách thấy
lựa chọn được giữ lại); khách tự đổi thì trở lại viền thường. Có trong bài test của hàng lựa chọn.

**Đã kiểm sau vòng 24 (cả đợt):** build đạt, 77 unit test đạt, e2e 126 đạt + 1 bỏ qua (chưa có key Web3Forms). Quét tràn ngang / chữ bị cắt ở 32 bề ngang
(280 … 1920) trên 5 trang: không thấy lỗi. Chưa thử được: điện thoại thật, Safari, Firefox.

Chờ anh Kha quyết (em chưa làm):
- Dòng bản quyền ở chân trang vẫn ghi "© 2026" (nay đã 2027; CLAUDE.md quy định đúng chữ "© 2026"). Muốn web không bao giờ "cũ năm": bỏ hẳn số năm,
  hoặc ghi "© 2026–nay". Đổi thì sửa 7 trang + `generate_policies.cjs` + dòng quy định trong CLAUDE.md.
- Có thêm nút "In chương trình đại lý" ở cuối trang Đại lý không (bản in đã gọn 3 trang).

Quy tắc đổi (anh Kha cho push 02/01/2027): trang Đại lý **không còn thẻ, không còn icon + watermark** (chỉ còn ở tờ Chi tiết sản phẩm); chữ tiêu đề
(Noto Serif Display) dùng thêm cho **tên ba hình thức hợp tác** và **số bước**; trang chủ nhận tham số `?hinh-thuc=` để chọn sẵn ô hình thức.
Test viết lại: "AC-7… mục giữa ngắn" (đếm từ của 3 hàng + 5 dòng thay cho 8 thẻ), "tờ Chi tiết + thẻ trang Đại lý…" (trang Đại lý giờ phải **không có** thẻ / icon),
"Noto Serif Display chỉ ở…" (thêm hai vai chữ mới), "bốn thẻ Quyền lợi cao bằng nhau" → "bảng Quyền lợi thẳng cột", "in trang con…" (đếm 14 mục thay cho 8 thẻ).
Test mới: hàng lựa chọn → form chọn sẵn (bấm thật), giá trị lạ giữ mục đầu, nút nổi không đè nút mũi tên, tên hình thức ≤ 2 dòng ở 390 / 360 / 320.
Trang Câu chuyện giờ có **hai ảnh thật trong bài** (bài test cũ "ảnh trong bài: một ảnh lọ, không có ảnh viên nang" viết lại: lúc viết bài test đó ảnh viên nang
còn là ảnh AI; nay là ảnh thật). Test mới: ảnh ở lề đổi đúng lúc, đổi lại khi cuộn ngược / nhảy lên đầu bài, không JS thì ảnh nằm trong bài.
Test sửa cho hết chập chờn: bài "lớp ánh sáng không che ảnh sản phẩm" của lần sửa lỗi trắng xóa chụp đúng lúc vệt sáng lướt qua mặt hộp khi máy tải nặng
(số đo 0,49 < 0,5) → chờ vệt sáng đi hết rồi mới đo; ngưỡng giữ nguyên.

## Sửa lỗi ảnh sản phẩm ở banner trắng xóa trên điện thoại — 02/01/2027 (anh Kha báo; cho commit và push 02/01/2027)

- **Lỗi:** trên điện thoại của anh Kha, bộ quà ở màn đầu thành một khối trắng, cả giao diện Tối lẫn Sáng. Có từ lúc có cảnh núi tuyết.
- **Nguyên nhân:** lớp nhuộm nắng là màu kem đặc, chỉ trong suốt nhờ chế độ hòa trộn (`mix-blend-mode`). Trình duyệt bỏ qua chế độ đó
  thì lớp kem đè kín ảnh. Chrome trên máy tính có hòa trộn nên các lần kiểm trước không thấy. Tắt hòa trộn trên máy tính thì ra đúng cảnh anh tả.
- **Sửa:** bỏ hẳn `mix-blend-mode` khỏi cả web (màn đầu, màn chào giá, nền vòng đời, ảnh viên nang trang Đại lý). Các lớp ánh sáng giờ là
  màu mỏng trong suốt; độ đặc đo cho khớp bản anh đã duyệt (lệch trung bình khoảng 9/255 ở Tối, 6/255 ở Sáng).
- **Test canh:** unit cấm `mix-blend-mode` trong `src/css`; e2e ép tắt hòa trộn rồi đo ảnh bộ quà còn rõ (bản cũ: còn 2%, không đạt).
- [ ] Anh Kha xem lại trên chính chiếc điện thoại đã thấy lỗi (em không có điện thoại thật để thử).

## Rà toàn web, nâng một tầng — 02/01/2027 (anh Kha: "rà lại toàn web… nó phải chất, mở ra phải wow"; anh Kha cho commit và push 02/01/2027)

Anh Kha xem vòng đầu (mục dưới) và chưa ưng hai điều: **giao diện Sáng chưa đẹp**, và muốn **làm tiếp các chỗ khác** của web.

Xong là:
- [x] Giao diện Sáng: cảnh núi trong và rực (giữ tương phản + màu, bỏ lớp sương phủ cả cảnh; sương chỉ còn quanh khối chữ), màn đầu + màn chào giá
- [x] Cảnh núi (màn đầu + màn chào giá, hai giao diện): dãy núi rõ nét hơn hẳn — giảm độ mờ hậu cảnh từ 90% xuống 34% (bản trước núi bị nhòe)
- [x] Trang chủ, cảnh Đại lý: có phông "núi xa" (dãy núi tuyết mờ phía sau) thay nền phẳng, hai giao diện
- [x] Trang Đại lý: phần mở đầu có cùng phông "núi xa" sau bộ quà
- [x] Trang Câu chuyện: chữ cái đầu lớn; máy tính từ 960px dàn theo lưới, ảnh thật đi theo người đọc ở lề phải, câu trích lớn hơn. Không đổi chữ, không thêm ảnh
- [x] Build + unit + e2e đạt; 2 bài test theo quy tắc cũ ("mục Đại lý không có ảnh", "trang Đại lý không có ảnh AI") viết lại theo quy tắc mới

Vòng 3 (anh Kha: "tiếp tục nâng cấp và cứ lặp lại"):
- [x] Cảnh núi nét hơn trên màn hình nét cao (màn của anh Kha phóng ảnh nguồn 1344 điểm ảnh lên ~1,4 lần): phần vẽ cộng lại chi tiết
      ở thân núi và phiến đá (mức vừa phải; mức mạnh làm lộ vân "sơn dầu" của ảnh AI)
- [x] Trang 404: khối chữ đứng giữa một màn cao, sau lưng là phông núi xa ("lạc đường thì gặp núi"), hai giao diện
- [ ] Đã thử rồi bỏ: phông núi xa trôi theo cuộn bằng animation-timeline — hàm chờ animation của bộ test sẽ treo; lợi ít, không đáng sửa bộ test

Vòng 4:
- [x] Vòng đời, bước 1 "Chọn nguyên liệu… nguồn gốc Tây Tạng": sau lưng nguyên liệu là dãy núi xa, sang bước 2 (nền đỏ thẫm) thì tan;
      chỉ ở bản cuộn, danh sách bước tĩnh không có. Hai giao diện. Thêm 1 unit test (`nuiAt`)

Vòng 5:
- [x] Rà lại các màn vừa đổi trên điện thoại 390 × 844 và máy tính bảng 768 × 1024 (màn đầu, màn giá, vòng đời bước 1, Đại lý, 404,
      Câu chuyện; hai giao diện): không thấy lỗi bố cục
- [x] In ra giấy: phông núi (chỉ trang trí) không in — trước đó trang Đại lý và trang 404 sẽ in cả ảnh núi sau chữ
- [x] Test e2e mới cho quy tắc "núi xa": vòng đời bước 1 có núi / bước 2 tan / bước 3 không hiện lại / giảm chuyển động không có,
      trang 404, in ra giấy thì ẩn

Đã kiểm sau vòng 5: build đạt, 67 unit test đạt, e2e 118 đạt + 1 bỏ qua (chưa có key Web3Forms).

Vòng 6:
- [x] Giao diện Sáng: chữ tiêu đề (h1, h2) và hai câu trích đổi từ đen sang **đỏ thẫm tối** (`--crimson-deep`), như chữ in trên mặt hộp vàng.
      Trước đó giao diện Sáng chỉ có ngà + đen + vàng, mất hẳn màu đỏ của hộp. Vẫn không có mảng tối nào (đúng quy tắc 19/12).
      Tương phản trên nền ngà khoảng 13 : 1, trên nền vàng (cảnh Cách dùng) khoảng 6 : 1

Đã kiểm sau vòng 6: build đạt, 67 unit test đạt, e2e 118 đạt + 1 bỏ qua. Anh Kha cho commit và push: `644026e` (02/01/2027), đã kiểm trên web thật.

Vòng 7 (sau khi push; không đổi mã):
- [x] Soi các trạng thái ít xem sau đợt đổi: tờ Chi tiết mở (hai giao diện), menu điện thoại mở (hai giao diện), các mục giữa trang Đại lý
      (giao diện Sáng, tiêu đề đỏ thẫm): không thấy lỗi
- [ ] **Chờ anh Kha quyết:** đổi ảnh hiện khi gửi link qua Zalo / Facebook (`og-share.jpg`) sang cảnh núi mới. Bản thử: `thu/og-share-nui.jpg`
      (dựng từ chính màn đầu, chưa gắn vào web). Ảnh hiện tại ghép từ ảnh THẬT hộp mở; bản mới có phông núi là ảnh AI nên phải hỏi trước.
      Anh đồng ý thì sửa `scripts/dung-anh-chia-se.mjs` để dựng theo cảnh núi rồi chạy lại.
- [x] Vòng 8 (anh Kha cho push 02/01/2027): **chiều sâu theo con trỏ** ở cảnh núi trên máy tính — rê chuột thì hậu cảnh (núi, mây, trời)
      xê dịch rất nhẹ ngược hướng (tối đa khoảng ±9 điểm ảnh ở màn 1239px), phiến đá và bộ quà đứng yên. Chỉ chuột, chỉ khi cảnh đang vẽ;
      máy yếu và màn cảm ứng không có. Đã đo: núi lệch, đá lệch 0; không lỗi hình ở mép đá. Build + 67 unit + e2e 118 đạt.
- [x] Vòng 9 (anh Kha cho push 02/01/2027): **bản in các trang con** — mở đúng file PDF thì thấy ba lỗi có từ trước, đã sửa:
      (1) trang đang ở giao diện Tối in ra chữ sáng trên giấy trắng, không đọc được → lúc in đổi tạm sang chữ tối (`site.js`), in xong trả lại;
      (2) trang Đại lý in ra từ trang 2 trở đi gần như trắng: các mục "hiện khi cuộn tới" chưa cuộn tới thì vẫn ẩn, và các thẻ bị Chrome bỏ
      hẳn vì lớp kính mờ (backdrop-filter) → lúc in hiện hết, bỏ kính mờ; (3) ảnh nền lớn mục "Bắt đầu thế nào" in ra một khung trống đè chữ → ẩn khi in.
      Kiểm bằng PDF thật (in 3 lần, đủ 8 thẻ cả 3 lần). Thêm 1 test e2e. Tờ giới thiệu A4 của trang chủ không đổi.
      Cũng đã xem cảnh núi ở màn 1920 và 2560: bố cục ổn, núi hơi mềm ở 2560 vì ảnh nguồn nhỏ (chờ ảnh lớn hơn).
- [x] Vòng 10 (anh Kha cho push 02/01/2027): **màn rất hẹp dưới 320px** (màn ngoài điện thoại gập 280px, hoặc khách lớn tuổi phóng to trang) — trước đó cả
      5 trang tràn ngang 15–19px vì header không đủ chỗ; ở màn giá, vòng đời và cảnh Đại lý chữ / nút bị cắt mép phải. Đã thu header, hàng ba
      con số, nút; tiêu đề bước vòng đời được xuống dòng. Màn từ 320px trở lên không đổi. Thêm 1 test e2e (280px + canh 320px).
      Cũng đã dựng bản in trang chính sách ra PDF: chữ tối, đủ nội dung.
- [x] Vòng 11 (anh Kha cho push 02/01/2027): **đo tương phản thật của chữ nằm trên ảnh nền** (chụp nền không có chữ, lấy điểm ảnh xấu nhất sau từng dòng).
      Giao diện Sáng đạt hết. Giao diện Tối có chỗ chưa đạt vì tuyết sáng nằm ngay sau chữ: tiêu đề màn đầu 2,1 : 1 (cần 3), nhãn nhỏ màn
      giá 3,7 (cần 4,5), câu dẫn trang Đại lý trên điện thoại 2,9. Đã chỉnh: lớp tối bên trái cảnh núi kéo dài thêm, chữ màn đầu + màn giá
      có quầng mờ cùng màu nền ôm nét chữ, phông núi xa ở bố cục xếp dọc (giao diện Tối) mờ hơn. Đo lại: mọi dòng đều đạt
      (chữ thường ≥ 4,5 : 1, chữ lớn ≥ 3 : 1) ở máy tính 1239 và điện thoại 390, hai giao diện.
      Cũng đã xem điện thoại xoay ngang 844 × 390 và màn dọc cao 1080 × 1920: không thấy lỗi.
- [x] Vòng 12 (anh Kha cho push 02/01/2027): đo tương phản thêm ở 990, 856, 768, 1440, 1920 (hai giao diện). Chưa đạt ở giao diện Tối, màn rộng: nhãn nhỏ
      trên tiêu đề màn đầu (2,9 : 1 ở 1920) và "/ hộp" ở màn giá (3,7 ở 990) → các dòng chữ phụ nhỏ trên cảnh dùng màu chữ chính. Đo lại: đạt hết
      ở mọi cỡ đã đo (390, 768, 856, 990, 1239, 1440, 1920).
      Ghi nhận: bài test "form hợp tác: có key…" hỏng một lần khi chạy song song 8 luồng (ô đồng ý không tick được), chạy riêng 4 lần đều đạt,
      chạy lại cả nhóm cũng đạt → chập chờn do tải máy, có từ trước, không liên quan thay đổi của vòng này.
- [x] Vòng 13 (anh Kha cho push 02/01/2027): thêm bài test e2e **tự đo tương phản chữ trên cảnh núi** (màn đầu + màn giá; Tối + Sáng; 1280 / 1920 / 390) để
      sau này đổi ảnh nền hay lớp tối mà chữ khó đọc thì test báo. Đã thử làm hỏng có chủ đích (bỏ lớp tối): test báo đúng (2,71 < 4,5), rồi trả lại.
      Đã kiểm sau vòng 13: build đạt, 67 unit test đạt, e2e 121 đạt + 1 bỏ qua.
- [x] Vòng 14 (anh Kha cho push 02/01/2027): **dùng web bằng bàn phím + form báo lỗi**. Vòng tiêu điểm ở giao diện Sáng là vàng nhạt trên nền ngà, chỉ 1,9 : 1,
      gần như không thấy → đổi sang đỏ thẫm (9,5 : 1 trên nền ngà, 3,9 : 1 trên nền vàng). Giao diện Sáng: dòng báo lỗi form + viền ô sai dùng
      đỏ thẫm (trước là vàng đồng, trông như ghi chú thường). Ô form / thẻ Gọi được chọn bằng phím không còn dính sát mép màn hình.
      Đã đi Tab qua 40 điểm dừng của trang chủ ở chế độ "mỗi lần lăn một cảnh": phần tử được chọn luôn nằm trong màn hình. Thêm 1 test e2e.
      Đã kiểm sau vòng 14: build đạt, 67 unit test đạt, e2e 122 đạt + 1 bỏ qua.
- [x] Vòng 15 (anh Kha cho push 02/01/2027): **đo tương phản thật của mọi dòng chữ trên 5 trang** (trang chủ, Đại lý, Câu chuyện, 404, chính sách; bản tĩnh để
      mọi mục nằm trong dòng trang; 390, 768, 1024, 1280, 1440; hai giao diện — mỗi lượt hơn 400 dòng chữ). Chưa đạt và đã sửa:
      (1) "đi cùng Maldala Duy Đức" ở hero trang Đại lý (máy tính, giao diện Tối) 2,9 : 1 vì tuyết sáng sau chữ → lớp tối của phông núi xa dày hơn ở giữa;
      (2) "Duy Đức" trên nền đỏ thẫm (dòng "Người làm ra Maldala Duy Đức", giao diện Tối) 3,7 : 1 → dùng vàng sáng pha chút ngà — **anh Kha xem
      lại nếu muốn giữ đúng vàng gốc** (cùng nguyên tắc với giao diện Sáng đã ghi ở CLAUDE.md);
      (3) câu dẫn trang 404 ở máy tính bảng, giao diện Sáng 3,4 : 1 → phông núi nhạt bớt ở bố cục xếp dọc.
      Đo lại: đạt hết ở các cỡ đã đo. Hai chỗ máy báo nhưng xem hình thì không phải lỗi (công cụ đo bị nút nổi / ảnh chưa che mặt nạ làm nhiễu).
- [x] Vòng 16 (anh Kha cho push 02/01/2027): **điện thoại nhỏ 320–359px: nút mở menu bị ép còn 3–7px bề ngang**, gần như không bấm được (hàng header cần ~358px
      mới đủ chỗ cho tên thương hiệu + nút Sáng / Tối + nút menu). Lỗi có từ trước (nặng thêm từ khi đổi chữ tên thương hiệu sang Noto Serif Display).
      Đã sửa: nút menu và nút Sáng / Tối không bao giờ bị ép; dưới 360px thu khe, cỡ chữ tên thương hiệu (17px) và rãnh nút. Đo lại ở 280, 300, 320,
      340, 359, 360, 375: mọi vùng bấm ≥ 44px, không tràn ngang, menu mở đủ 6 mục. Test e2e của màn hẹp mở rộng thêm các cỡ này.
      Cũng đã xem máy tính bảng xoay ngang (cảm ứng) 1024 × 768 và 1180 × 820: không thấy lỗi.
- [x] Vòng 17 + 18 (không đổi mã): quét tự động tìm tràn ngang và chữ bị cắt. Bản tĩnh: 32 bề ngang từ 280 đến 1920px × 5 trang; chế độ cuộn:
      22 bề ngang × mọi cảnh (Mở hộp 5 màn, vòng đời 4 bước, Cách dùng, Lời người làm, Đại lý); chiều dọc: 16 cỡ màn hình thấp
      (vd. 1366 × 625, 1280 × 600, 360 × 560). **Không tìm ra lỗi nào.** (Lượt đầu báo nhầm do tính cả hình mờ trang trí trong thẻ; đã sửa công cụ
      đo rồi quét lại. Công cụ đã thử ở cỡ cực thấp 430px: có bắt được lỗi.) Hai vòng liền không tìm ra gì → dừng vòng lặp tự rà.
      **Trạng thái cuối:** build đạt, 67 unit test đạt, e2e 122 đạt + 1 bỏ qua. Các vòng 8–16 anh Kha cho commit và push 02/01/2027.
- [ ] **Chờ anh Kha cho phép:** cài thêm trình duyệt thử của Playwright (WebKit ≈ Safari, Firefox; tải khoảng 200 MB từ máy chủ Playwright)
      để kiểm trang trên Safari / Firefox — hiện mới kiểm trên Chrome.

Việc cho các vòng sau (chưa làm):
- Giao diện Sáng, các mục giữa trang chủ: chờ anh Kha quyết có cho dải đỏ thẫm trở lại không (chữ tiêu đề đã đỏ thẫm ở vòng 6)

Quy tắc đổi (anh Kha cho push 02/01/2027): tấm ảnh núi (ảnh AI) giờ dùng thêm làm phông trang trí ở cảnh Đại lý trang chủ, hero trang Đại lý, trang 404
và bước 1 của vòng đời.
Trang Câu chuyện **giữ nguyên quy tắc chỉ ảnh thật** (không đặt ảnh núi AI vào bài tâm sự của Bố).

Chưa làm / gợi ý vòng sau:
- Các mục giữa trang chủ ở giao diện Sáng (vòng đời, Lời người làm) vẫn cùng một màu ngà, ít điểm nhấn. Muốn mạnh hơn thì cho một dải đỏ thẫm
  trở lại giao diện Sáng — trái với quy tắc 19/12 "giao diện Sáng không có mảng tối", cần anh quyết.
- Thêm ảnh nền: anh tạo thêm 1–2 tấm cùng phong cách (ví dụ bãi cỏ cao nguyên nơi đông trùng mọc) thì cảnh Đại lý và trang Đại lý có phông riêng, không lặp ảnh màn đầu.
- Chưa thử trên điện thoại thật, Safari, Firefox.

## Cảnh núi ở màn chào giá + giao diện Sáng — 02/01/2027 (vòng đầu của đợt trên; đã push cùng đợt)

Rà lại cả web ở khung anh đang xem (1239 × 765) + điện thoại, hai giao diện. Sau màn đầu núi tuyết, hai chỗ kém hẳn:
màn chào giá (bộ quà lơ lửng trên nền phẳng) và giao diện Sáng (không có cảnh núi). Chi tiết: DESIGN.md mục "Màn đầu + màn kết".

Xong là:
- [x] Màn chào giá (màn 5 của cảnh Mở hộp): bộ quà trở lại phiến đá giữa núi tuyết, máy quay gần hơn màn đầu (tối đa 1,18 lần), mọi cỡ màn hình
- [x] Giao diện Sáng có cảnh núi "ban ngày" ở màn đầu và màn chào giá: cùng ảnh nền, nâng sáng + sương ngà; mở trang thì sương tan, núi hiện ra
- [x] Sửa lỗi cũ ở cửa sổ ~680–959px: dòng "Khoảng 48.000đ mỗi ngày" đè lên link "Chi tiết" (link xuống hàng riêng)
- [x] Build + unit + e2e đạt; test theo quy tắc đổi được viết lại (ghi dưới)

Quy tắc đổi (anh Kha cho push 02/01/2027): cảnh núi có ở **hai màn** (đầu + kết) và **hai giao diện**; giao diện Sáng giờ có tải ảnh nền (117 kB).
Test viết lại: bài "giao diện Sáng giữ màn đầu cũ, không tải ảnh nền" → "cảnh núi có ở cả hai giao diện, chỉ giảm chuyển động mới giữ màn cũ";
bài màn đầu bỏ dòng "màn kết không có cảnh". Test mới: màn kết đứng đúng trên phiến đá ở 6 cỡ, không đè chữ giá; 3 unit test (`canhAt` ở màn kết, `ganKet`).

Chưa kiểm / còn lại:
- Chưa thử trên điện thoại thật, Safari, Firefox.
- Máy không có card đồ họa: giao diện Sáng hiện ảnh tĩnh nâng sáng bằng bộ lọc, không có sương tan (vân ảnh AI lộ hơn bản vẽ).
- Hai chỗ em thấy còn yếu, chưa làm: cảnh Đại lý trang chủ (chỉ có chữ trên nền đen) và trang Câu chuyện (một cột chữ dài, ít nhịp).

## Màn đầu "chân dung giữa núi tuyết" — 01/01/2027 (anh Kha duyệt và cho push)

Anh Kha xem một đoạn phim trên Facebook và muốn màn đầu "wow như xem phim": cảnh Tây Tạng hùng vĩ phía sau, **bộ quà là chủ thể ở tiền cảnh**
(như ảnh cưới chân dung). Bản núi vẽ bằng mã bị chê xấu → anh tự tạo ảnh nền bằng Gemini (bỏ khăn lụa vì rối). Ba vòng chỉnh để bộ quà
"ăn nhập" với cảnh, anh duyệt rồi cho push.

Xong là:
- [x] Xóa dấu Gemini ở góc ảnh nền (vá bằng mặt đá bên cạnh, soi phóng to không thấy vết)
- [x] Màn đầu trang chủ (bản cuộn + giao diện Tối) có phông núi tuyết; bộ quà thật đứng đúng trên phiến đá ở mọi cỡ màn hình
- [x] Bộ quà ăn nhập với cảnh: sáng theo hướng nắng, bóng đổ thật hình, vệt nắng trên đá, hậu cảnh mờ nhẹ (chi tiết: DESIGN.md)
- [x] Mở trang: trời hửng trước, nắng tới bộ quà sau; mây và sương trôi chậm; cuộn thì cảnh tan vào phần Mở hộp, cuộn về thì hiện lại
- [x] Vòng vẽ dừng khi màn đầu khuất / tab ẩn; giao diện Sáng, giảm chuyển động, không JS: giữ màn đầu cũ, không tải ảnh nền
- [x] Build + unit + e2e đạt; các test canh quy tắc cũ được sửa cho đúng quy tắc mới (ghi ở dưới)

Quy tắc đổi theo màn này (anh Kha duyệt): trang chủ có **một** chỗ dùng WebGL (`canh-ve.js`) và **một** vòng lặp vẽ (`canh.js`), cảnh Mở hộp có **một** ảnh AI
làm phông nền; bộ quà ở màn đầu nhỏ hơn trước (khoảng 38% bề ngang thay vì ≥ 45%) để còn thấy núi.

Test sửa kèm (không nới ngưỡng nào ngoài các quy tắc đổi ở trên): test mã QR Zalo trước đây gọi `decode()` ngay sau khi cuộn tới ảnh lazy —
gọi sớm quá thì Chrome hủy lời gọi (lộ ra khi nhịp khung hình đổi); nay chờ ảnh tự tải xong rồi mới đo, các điều kiểm giữ nguyên.

Vòng sửa sau khi lên web (01/01/2027, anh Kha yêu cầu, duyệt và cho push):
- [x] Khử nhịp khựng lúc mở trang: phần vẽ chuyển sang luồng phụ. Đo trên Chrome máy này, máy tính 1440 × 900, trình duyệt mở mới:
      trang bị chặn vì dựng cảnh 484 → 0 ms; khoảng đứng hình do cảnh thêm vào 250 → khoảng 130–150 ms (card đồ họa khởi động, lúc cảnh chưa hiện).
      Khoảng ~300 ms trước đó là lần vẽ đầu của trình duyệt, bản chưa có cảnh núi cũng vậy.
- [x] Điện thoại và mọi cửa sổ xếp dọc: dấu niêm "Hơn 15 năm" lên góc trời bên trái, không che túi (giao diện Tối; giao diện Sáng giữ chỗ cũ)
- [x] Test mới: luồng chính không mở WebGL + đường dự phòng cho trình duyệt cũ; dấu niêm không che bộ quà ở 8 cỡ cửa sổ xếp dọc (360 … 1089)

Chưa kiểm / còn lại:
- Chưa thử trên điện thoại thật, Safari, Firefox (mới đo trên Chrome máy này: 60 hình / giây, kể cả giả lập CPU chậm 4 lần).
- Máy không có card đồ họa (vẽ WebGL bằng phần mềm) chỉ thấy ảnh nền tĩnh, không có mây trôi, hậu cảnh không mờ.
- Ảnh nền chỉ 1344 × 756: núi hơi mềm trên màn lớn. Anh có bản lớn hơn (từ 2560 bề ngang) hoặc bản dọc 9:16 cho điện thoại thì thay.
- Bộ quà vốn chụp sáng đều trong phòng nên soi thật gần vẫn hơi phẳng. Muốn hơn nữa: nhờ Gemini chiếu sáng lại khung ghép, giữ chữ bao bì từ ảnh thật.
- ~~Màn kết (chào giá) và giao diện Sáng chưa có cảnh này~~ → làm 02/01/2027, xem mục trên.
- Bản thử cũ nằm ở thư mục `thu/` (không commit, không lên web), xóa được.

## Cảnh "Lời của Bố" ở trang chủ — 01/01/2027 (anh Kha chọn hướng A; đã push 01/01/2027)

- [x] Thêm cảnh `#voice` giữa Cách dùng và Đại lý: câu trích nguyên văn từ trang Câu chuyện, chữ nghiêng lớn trên nền đỏ thẫm,
      người nói + nút "Đọc câu chuyện". Vào chuỗi lăn / vuốt (12 cảnh). Chi tiết: DESIGN.md, Component 18.
- [x] Máy tính: mục Cách dùng và Đại lý thành cảnh trọn màn (hết dải nền đen dưới cảnh vàng).
- [ ] **Hỏi Bố:** có đồng ý đưa câu "Mỗi viên nang tôi làm ra…" ra trang chủ không; dòng người nói "Người làm ra Maldala Duy Đức"
      có đúng không (TASKS đang chờ xác nhận Bố là nhà sản xuất hay phân phối; vế "tôi bỏ cả mẻ" cũng thuộc việc đó).

## Chữ tiêu đề mới: Noto Serif Display — 01/01/2027 (anh Kha chọn; đã push 01/01/2027)

- [x] Đổi chữ tiêu đề cả web từ Lora sang Noto Serif Display (tự lưu, gói `@fontsource/noto-serif-display`; gỡ gói Lora).
- [x] Chữ nhỏ đậm hơn một nấc (tên thương hiệu); font dự phòng đo lại; tiêu đề bước vòng đời khép khoảng cách chữ ở màn 1280–1365px.
- [x] Dựng lại ảnh chia sẻ link và biểu tượng web bằng font mới (`scripts/dung-anh-chia-se.mjs`).
- [ ] Anh Kha xem trên điện thoại thật và ở giao diện Sáng.

## Font tự lưu, mã QR Zalo, tờ in A4 — 01/01/2027 (anh Kha chọn hướng 2 + 3; đã push 01/01/2027)

- [x] Font tự lưu trong web, bỏ Google Fonts ở cả 7 trang và CSP. Thêm 2 gói dev `@fontsource/lora`, `@fontsource/be-vietnam-pro`.
- [x] Mã QR Zalo ở mục Liên hệ (màn từ 960px). Thêm gói dev `qrcode` + `scripts/tao-qr-zalo.mjs`.
- [x] Tờ giới thiệu in A4 từ trang chủ (một trang). 3 test e2e + 2 unit test mới.
- [ ] Anh Kha thử quét mã QR bằng điện thoại thật (em chưa quét thử được) và in thử một tờ ra giấy.

## Rà lại ở kích thước thật — 01/01/2027 (đã push 01/01/2027)

Soi 48 màn điện thoại (Tối + Sáng), máy tính 1440 × 900 (tờ Chi tiết, form báo lỗi, chân trang) và khung 877 × 755.

- [x] Thông báo (toast) dời lên ngay dưới header: trước đây nằm sát đáy, khi form thiếu thông tin nó đè lên nút "Gửi thông tin".
- [x] Link mở tờ Chi tiết ở màn chào giá: màn từ 1280px viết đủ "Chi tiết sản phẩm" (trên máy tính đây là lối duy nhất tới tờ này).
- [x] Hai test e2e hỏng trên Ubuntu (GitHub): test dấu niêm đo bằng font thật; test nút nổi trang Câu chuyện nhận 3 nấc (Linux) thay vì phải hơn 3.
- [ ] Chờ lượt chạy trên GitHub để biết hai test đó đã đạt trên Ubuntu chưa.

## Máy tính: mỗi lần lăn một cảnh — 01/01/2027 (anh Kha yêu cầu; đã push 01/01/2027)

Anh Kha: trên máy tính "không phải kiểu con lăn chuột nó chậm thì chuyển cảnh chậm", chuyển cảnh không phụ thuộc con lăn.

- [x] Một lần lăn (nhanh, chậm, một nấc, nhiều nấc) = sang đúng một cảnh trong ~1 giây; lăn ngược lùi một cảnh; phím ↓ ↑ / Space / Page Down / Up cũng vậy.
- [x] Cùng chuỗi 11 cảnh với điện thoại; dưới mục Đại lý cuộn tự do; kéo thanh cuộn thả ra thì về cảnh gần nhất; menu nhảy thẳng tới mục.
- [x] Tờ Chi tiết sản phẩm trên máy tính mở từ link "Chi tiết ›" ở màn chào giá (như điện thoại); thanh "Chi tiết sản phẩm" chỉ hiện khi tờ mở.
- [x] Khung 877 × 755: nút "Đọc câu chuyện" hết bị cắt, mục Cách dùng nằm trọn một màn.
- [x] 3 test e2e + 2 unit test mới; 10 test cũ cập nhật theo cách mở tờ Chi tiết mới. Chi tiết: DESIGN.md mục "Máy tính: mỗi lần lăn một cảnh".
- [ ] Anh Kha thử bằng chuột thật và bàn rê (touchpad); Safari / Firefox chưa thử.

## Vuốt từng màn trên điện thoại — 01/01/2027 (anh Kha yêu cầu, duyệt và cho push)

Anh Kha: vuốt trên điện thoại ở những đoạn đầu trang chủ "bị lướt qua nội dung chứ không khớp", muốn một cách hiển thị khác.

- [x] Màn cảm ứng: mỗi lần vuốt một màn (Mở hộp 5 màn → vòng đời 4 bước → Cách dùng → Đại lý), vuốt nhẹ hay mạnh đều dừng
      đúng màn kế tiếp. Máy quay lướt êm ~0,8 giây sau khi nhả tay. Chi tiết: DESIGN.md mục "Màn cảm ứng".
- [x] Vạch tiến độ năm đoạn; link "Chi tiết ›" ở màn chào giá mở tờ Chi tiết sản phẩm.
- [x] Thử vuốt thật trên iPhone giả lập (nhẹ / vừa / rất mạnh / vuốt ngược), quay phim màn hình soi đoạn chuyển cảnh.
- [x] Sửa kèm: điện thoại xoay ngang bị vỡ bố cục (ảnh gần như biến mất) → dùng bản xếp dọc; máy 360 × 640 nút "Đọc câu chuyện"
      bị cắt; nút nổi bị ẩn nhầm ở bước 1 vòng đời; biểu tượng Gọi điện / Nhắn Zalo ở khung liên hệ bị cắt góc (21/12).
- [x] 4 test e2e + 3 unit test mới cho chế độ từng màn.
- [x] Vuốt rất mạnh trên Chrome nhảy hai màn (test cũ không thấy vì cú vuốt giả lập không có quán tính) → sửa, vuốt kiểu nào cũng một màn.
      Đo trên Chrome giả lập 5 cỡ máy (320 → 430px, máy tính bảng), 5 mức lực, lên và xuống, máy chậm 4 lần; iPhone giữ nguyên cách cũ.
- [x] 5 test e2e hỏng trên máy Windows: sửa cách đo (font thật, đường dẫn Windows, cú vuốt có quán tính), không nới ngưỡng.
      Ba test đo chữ / nút nổi nay cần có mạng để tải font Google. Chưa chạy lại trên máy Mac.
- [ ] Anh Kha thử trên điện thoại thật (Android Chrome chưa thử trên máy thật, mới thử trên Chrome giả lập).
- [x] Chuẩn bị cho anh làm tiếp trên máy Windows: lệnh build không còn dùng `rm -rf`, thêm `.gitattributes` (xuống dòng LF),
      bỏ file kết quả test khỏi git, ghi cách làm việc + các bước cài đặt vào CLAUDE.md.
- [ ] Hướng 3D / Blender anh gợi ý: máy chưa cài Blender, kho connector không có Blender. Dựng hộp bằng 3D nghĩa là thay ảnh thật
      bằng hình dựng máy — cần anh quyết (quy tắc "không thay ảnh thật"). Đường cho "wow" thật vẫn là một đoạn phim 20 giây
      bàn tay Bố mở hộp.

## Polish 10đ — 21/12/2026 (anh Kha yêu cầu, duyệt và cho push)

- [x] Tiêu đề h2 bị cắt đuôi chữ ("g" trong "Ngày hai viên", anh Kha thấy): hiệu ứng hiện tiêu đề dùng mask, mask cắt mọi
      nét chữ vượt khỏi dòng. Đổi sang clip-path có lề âm, hiện xong không còn che gì; áp dụng cho mọi tiêu đề h2 cả web.
- [x] Nút nổi Gọi / Zalo hiện cả trên máy tính (anh Kha: "chẳng thấy nút zalo đâu cả" — trước đây tắt hẳn từ 960px).
      Quét từng nấc cuộn trên 4 trang × 4 cỡ: nút không chạm chữ, nút bấm, ô nhập nào. Trên màn hẹp nút hiện ở ba màn giữa
      của cảnh Mở hộp. Trang pháp lý: nút tự ẩn khi chữ đi qua (trước đây ở cỡ 600–960px nút đè lên chữ).
- [x] Nhãn nhỏ dài ("Gọi lại trong 24 giờ làm việc") ở cột hẹp xuống dòng cân hai dòng, gạch vàng ngang dòng đầu.
- [x] 3 test mới (đuôi chữ tiêu đề, nút nổi trên máy tính, nút nổi ở ba màn giữa); 101 e2e + 35 unit đạt.

## Polish 9,5đ toàn web — 19/12/2026 (anh Kha yêu cầu, duyệt và cho push)

Soi ở đúng cỡ khung Browser của anh (813 × 1122) + 9 cỡ khác, cả hai giao diện, quay phim lúc cuộn.

- [x] Cảnh Mở hộp cỡ trung (680–960px, cửa sổ cao hơn rộng): hai nút cùng bề rộng (trước rớt dòng thành hai nút lệch cỡ),
      giá một dòng, câu mô tả ngang hàng tiêu đề, màn ngắn nằm giữa dải chữ, bộ quà có lề, dấu niêm thẳng lề chữ.
- [x] Màn chào giá ở 1280px: hai nút luôn một hàng (trước nút Zalo rớt xuống dòng). Laptop 960–1279: hai nút xếp dọc cùng bề rộng.
- [x] Giao diện Sáng: mảng hồng đục (đỏ thẫm pha ngà) đổi sang kem lụa (ngà pha vàng) ở mục Liên hệ, tờ Chi tiết, cảnh chẵn
      vòng đời, trang Đại lý / Câu chuyện; thẻ / form là giấy ngà nổi trên dải kem; ảnh cắt gọn ở mép khung (hết sương hồng);
      menu kính đặc hơn (hết vệt hồng loang).
- [x] Mục Cách dùng: quầng sáng sau ly đổi sang ngà (hết vết nâu đỏ nhìn xuyên qua ly).
- [x] Nút nổi Zalo: **biểu tượng Zalo đúng màu thương hiệu** (anh Kha yêu cầu; ngoại lệ màu ghi trong CLAUDE.md).
      Nút Gọi thêm viền mảnh để tách khỏi nền vàng.
- [x] Chân trang 600–959px: tên thương hiệu không gãy đôi, ba cột link đều. Bốn thẻ Quyền lợi trang Đại lý 2 × 2 từ 720px.
- [x] Banner trang Đại lý dưới 960px: khung ảnh dẹt theo ảnh (hết khoảng trống giữa nút và ảnh).
- [x] Thanh tiến trình vòng đời dưới 960px nằm giữa lề trái (không dính mép).

## Giao diện Sáng / Tối — 19/12/2026 (xong, anh Kha duyệt và cho push)

Anh Kha gửi reel "Switch Button Animation" (Code XR): nút gạt sáng / tối có núm vuông, biểu tượng ghép bằng chấm.

- [x] Nút Sáng / Tối ở header cả 7 trang theo mẫu reel, dịch sang màu vàng của thương hiệu; biểu tượng trăng lưỡi liềm ↔ mặt trời
      vẽ nét liền (bản đầu ghép bằng chấm, anh Kha thấy khó nhìn nên đổi).
- [x] Giao diện Sáng cho mọi trang, chỉ dùng 5 màu gốc + màu pha; mặc định vẫn Tối; nhớ lựa chọn, không chớp khi mở trang.
- [x] Chính sách bảo mật thêm một dòng: web lưu lựa chọn Sáng / Tối trên trình duyệt (không thông tin cá nhân, không gửi đi).
- [x] Sửa lỗi đi kèm: thanh tiến trình vòng đời ở cảnh Cách dùng (nền vàng) không đổi sang nét tối sau khi trang chủ đổi thứ tự.
- [x] 5 test mới (nút trên 7 trang, bấm + nhớ, không chớp, tương phản chữ, các mục màu); 97 e2e + 35 unit đạt.
- [ ] Anh Kha xem: "Duy Đức" ở giao diện Sáng dùng vàng đậm hơn vàng gốc cho đọc rõ (vàng gốc trên nền ngà chỉ ~2,3 : 1).

## Trang chủ "Mở hộp" — 19/12/2026 (anh Kha duyệt, đã thay trang chủ)

Anh Kha duyệt hướng mới: trang chủ là một lần mở hộp, nói với người mua trước, đại lý sau. Em dựng bản thử thành một
trang riêng để so với trang chủ đang chạy (`thu-mo-hop.html`, đã xóa sau khi chuyển vào trang chủ).
Trang này không nằm trong build nên không lên web; `index.html` chưa đổi bố cục.

- [x] Cảnh Mở hộp (sân khấu dính, 4 màn chữ): túi + hộp + lọ → tiến sát lọ → hộp đã mở ("Mở nắp") → cầm lọ ("Một lọ · 60 viên")
      → xuyên thủy tinh thấy viên nang ("Tên in trên từng viên"). Chỉ dùng bốn ảnh thật, không video, không thư viện ngoài.
- [x] Thành phẩm đưa lên ngay sau: "Dùng trọn 30 ngày", giá 1.450.000₫ / hộp, "Khoảng 48.000đ mỗi ngày" (tính từ `data/products.js`),
      nút Gọi + Nhắn Zalo thay cho "Liên hệ lấy giá sỉ".
- [x] Vòng đời sản xuất (4 bước) dời xuống sau Thành phẩm, giữ nguyên hiệu ứng; đếm "01 / 04"; rồi tới Cách dùng, Đại lý, Liên hệ.
- [x] Bỏ nhãn "Ảnh mẫu" (anh Kha quyết định 19/12/2026): áp dụng cho cả trang chủ đang dùng và bản thử; CLAUDE.md đã ghi.
- [x] Điện thoại: ảnh trên, chữ dưới, không đè nhau; máy bật "giảm chuyển động" hoặc không chạy JS: bốn khối chữ + ảnh xếp dọc.
- [x] **Vòng hai của bản thử (anh Kha chấm 4đ, yêu cầu 7đ):** em quay phim bản thử ở đúng cỡ khung Browser của anh (1026 × 1071) và thấy:
      lúc tải trang chớp bản tĩnh rồi chữ của bốn màn chồng lên nhau; ảnh đè lên chữ khi máy tiến; khung cao thì bộ quà nhỏ xíu giữa nền đen;
      cuộn chuột từng nấc thì hình giật. Đã sửa: không còn chớp lúc tải; máy quay có quán tính; thêm bố cục xếp dọc cho cửa sổ cao;
      chữ và ảnh tách vùng; chữ từng màn hiện lần lượt; ánh sáng lóe che chỗ nối; nền có bụi vàng, mặt bàn, hạt sạn như banner cũ.
- [x] **Vòng ba của bản thử (anh Kha yêu cầu 8đ về thiết kế):** khối giá Thành phẩm thành lời chào giá ("Một hộp, một tháng",
      ba con số 60 viên · 2 viên mỗi ngày · 30 ngày, giá lớn, giá theo ngày màu vàng); nhãn từng màn theo đúng kiểu nhãn mục của site
      ("01 / 03 · Hộp"); chữ "Mở nắp" hiện sớm hơn nên bên trái không còn trống lúc máy tiến; cửa sổ rộng xếp dọc thì chữ chia hai cột;
      nền sân khấu có lại hoa văn nét mảnh của banner cũ; bộ quà ở màn đầu trên điện thoại to hơn; chỗ nối cảnh đầu bớt bóng mờ.
- [x] **Vòng bốn của bản thử (anh Kha hỏi lên 9đ):** cảnh Mở hộp thành một câu chuyện trọn vẹn năm màn: sau viên nang, màn trập khép lại
      vào cái lọ, máy lùi ra bộ quà nguyên vẹn và hiện lời chào giá ("Một hộp, một tháng", ba con số, giá, giá theo ngày, Gọi / Zalo).
      Mục Thành phẩm phía dưới chỉ còn tờ "Chi tiết sản phẩm" (hết lặp ảnh bộ quà). Mục Đại lý bỏ ảnh nền viên nang (ảnh này đã là màn 3),
      thay bằng ba ý "chúng tôi tìm ai" chép từ trang Đại lý. Máy chỉ tiến tới mức lọ cao 44% khung trên ảnh túi rồi đổi sang ảnh hộp
      (nhãn nét) mới tiến tiếp, nên không còn thấy nhãn lọ mờ phóng to. Thêm ảnh túi + hộp + lọ cỡ 2700px cho màn hình nét cao.
- [x] **Nắn thẳng nắp lọ** trong ảnh túi + hộp + lọ (ảnh gốc nắp lệch ~1,8 độ; anh Kha yêu cầu): xem DESIGN.md mục "Hình ảnh".
- [x] **Thành trang chủ thật** (anh Kha: "Ổn rồi", rồi duyệt chuyển + push): mã chuyển vào `index.html` / `main.js` / `style.css`,
      xóa trang thử; menu "Sản phẩm" dừng ở màn chào giá; ảnh phụ tải khi bắt đầu cuộn; viết lại 25 test trang chủ + thêm test cho cảnh.
      Ngân sách chữ trang chủ nâng 200 → 280 (đếm cả chữ các màn chưa hiện: 276).
- [ ] Muốn "wow" thật: một đoạn phim 20 giây bàn tay Bố mở hộp (vải đen, cạnh cửa sổ) để thay bốn ảnh tĩnh bằng chuỗi ảnh quay thật.

File của cảnh: `src/modules/unbox.js`, `src/css/unbox.css`, `public/chuyen-dong.js`, `tests/unit/unbox.test.js`.
`src/modules/lifecycle.js` tự đếm cảnh theo thứ tự mục trên trang (trang chủ: 4 bước + Cách dùng = 5).
- [ ] **Rà chữ mới với Bố:** "Hộp đỏ lót lụa vàng. Lọ thủy tinh mờ, nắp vàng.", "Tên in trên từng viên", "Khoảng 48.000đ mỗi ngày",
      ba ý "chúng tôi tìm ai" ở mục Đại lý trang chủ.

## Đợt nâng độ hoàn thiện — 19/12/2026 (xong, chờ anh Kha xem rồi mới commit)

Anh Kha chấm web 6đ, yêu cầu lên 8đ: tinh xảo hơn, nội dung đủ, không "mùi AI". Danh sách "xong là gì" của đợt này:

- [x] **Một giọng tiêu đề:** h2 mọi trang + số lớn (500mg, giá, thông số) đổi sang Lora như h1. Trước đó banner serif, các mục dưới sans.
- [x] **Nền có chất:** cảnh đỏ thẫm có chiều sâu (không còn mảng đỏ phẳng); cảnh vàng có ánh lụa, mép không còn màu bùn;
      rời cảnh 4 vòng đời sang Thành phẩm không còn đường cắt ngang.
- [x] **Thành phẩm:** "Chi tiết sản phẩm" là một thanh mở trọn bề ngang có nút tròn + / –, thay cho dòng chữ nhỏ kèm ký tự "+".
- [x] **Cách dùng:** thêm hàng ba con số (2 viên mỗi ngày · 30 phút trước bữa ăn · 2–3 tháng dùng đều), chữ lấy từ hướng dẫn đã có.
- [x] **Header máy tính:** có số điện thoại bấm gọi được ở góc phải trên cả 7 trang (trước đây máy tính không có lối gọi nhanh).
- [x] **Liên hệ:** hai thẻ Gọi / Zalo gọn, giờ làm việc nằm dưới cả hai; nhãn "Tỉnh thành" không còn rớt hai dòng làm lệch hàng ô nhập.
- [x] **Trang Đại lý + Câu chuyện:** tiêu đề lớn ngắt dòng theo nghĩa ("Tìm đối tác / đi cùng Maldala Duy Đức", "Mười lăm năm / làm một sản phẩm").
- [x] **Chuyển trang mượt** (mờ dần giữa hai trang); nút vàng bỏ quầng sáng vàng dưới nút.
- [x] **Vòng hai:** trang Đại lý mục "Chúng tôi tìm ai" thành danh sách đánh số gọn (bỏ 3 thẻ icon, trang còn 8 thẻ);
      tên thương hiệu trên header + chân trang dùng chữ serif như nắp hộp; mục Đại lý trang chủ thêm dòng
      "Không thu phí tham gia, không áp doanh số." (câu này vẫn nằm trong danh sách cần rà với Bố).
- [x] **Vòng ba (anh Kha: lên 8,5đ, tăng chất ảnh + tỷ lệ vàng):**
      ảnh túi + hộp + lọ và ảnh viên nang xử lý lại cho nét (không AI tạo sinh, chữ trên bao bì không đổi);
      bố cục mọi trang theo tỷ lệ vàng: cột chữ : cột hình = 5 : 8, khung ảnh là hình chữ nhật vàng,
      cỡ chữ 13 · 21 · 34 · 55 · 89, bo góc 8 · 13 · 21 (chi tiết: DESIGN.md mục "Tỷ lệ vàng").
- [x] **Vòng bốn (anh Kha: lên 9đ):** rà mọi cỡ màn hình từ 960 tới 1920 (banner không chạm header / dấu niêm, màn lớn không lọt thỏm);
      rà trang 404, chính sách, tờ Chi tiết, bản điện thoại; chi tiết hoàn thiện: ô tick vẽ riêng, điều khiển gốc nền tối,
      màu bôi chọn chữ + thanh cuộn theo thương hiệu.
- [x] **Vòng năm (anh Kha: lên 9,5đ, phục chế ảnh bằng AI):**
      ba ảnh thật (túi + hộp + lọ, viên nang, lọ) phục chế bằng Real-ESRGAN chạy trên máy; chữ lớn đối chiếu từng chữ,
      chữ li ti giữ ảnh gốc vì AI vẽ sai (chi tiết: DESIGN.md mục "Hình ảnh"); thêm cỡ ảnh cho màn hình nét cao;
      ảnh Thành phẩm có quầng sáng + mặt bàn như banner (hết cảnh treo trên nền đen);
      chữ không giật khi font tải xong (font dự phòng khớp kích thước); tiêu đề bước quy trình không còn nằm sát mép cột;
      bốn thẻ Quyền lợi cao bằng nhau; hiệu ứng chuyển trang đã kiểm bằng máy (chạy thật, khoảng 0,35 giây).
- [x] Build + unit + e2e xanh; DESIGN.md cập nhật.

Không làm trong đợt này (cần ảnh / thông tin từ Bố, không phải code): ảnh chụp gốc độ phân giải cao (ảnh hiện tại là ảnh nhỏ
đã phục chế bằng AI, chữ li ti trên hộp và lọ vẫn mờ như ảnh gốc), ảnh thật thay 5 ảnh mẫu AI.
**Cần Bố / anh Kha nhìn lọ thật:** trên ảnh cận lọ (`that-lo-*`, có từ 06/12), chữ thứ ba của "Maldala" trong kiểu chữ trang trí
trông gần giống chữ "i". Em không sửa điểm ảnh nào ở chữ này. Nếu nhãn thật in rõ chữ "l" thì nên thay bằng ảnh chụp lọ thật.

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
| Số điện thoại / Zalo / key form | `src/config.js`, rồi chạy `node scripts/tao-qr-zalo.mjs` (sinh lại mã QR Zalo) + dòng số trong khối `.leaflet-print` của `index.html` + các link `tel:` / `zalo.me` trong HTML (số ở góc phải header của 7 trang + `generate_policies.cjs`, nút nổi, chân trang, mục Liên hệ, trang đại lý) |
| Sản phẩm: giá, thành phần, cách dùng, lợi ích | `data/products.js` |
| Quy trình sản xuất (câu tóm tắt + chi tiết) | `data/processSteps.js` |
| Màu, font, khoảng cách toàn website | `src/css/tokens.css` (chỉ sửa ở đây) |
| Menu / chân trang | chép giống hệt trong 8 file HTML + `generate_policies.cjs` |
| Chính sách bảo mật / đổi trả / điều khoản | `generate_policies.cjs` → chạy `node generate_policies.cjs` |

---

## 📝 QUY TẮC

Xem `CLAUDE.md` → **Luật trên hết: website tĩnh**. Không thêm database / đăng nhập / backend.
