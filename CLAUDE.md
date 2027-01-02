# CLAUDE.md — Quy Tắc Xưởng DongTrungHaThao

> File này là **luật chung** cho AI agent (ClaudeCode) khi làm việc trên project này.
> ClaudeCode tự động đọc file này.

---

## 🧱 LUẬT TRÊN HẾT — WEBSITE TĨNH, TỰ CHẠY KHÔNG CẦN NGƯỜI (từ 06/12/2026)

Website này là của Bố anh Kha. Bố bán theo cách truyền thống, chỉ có vài nhân viên,
**không ai vận hành hệ thống**. Vì vậy website phải chạy được nhiều năm mà không cần ai đụng tới.

- ❌ **KHÔNG** thêm database, backend, đăng nhập, trang admin, hệ thống đại lý/hoa hồng, cron job
- ❌ **KHÔNG** thêm dịch vụ có thể tự tắt khi không ai dùng (Supabase free, Firebase free, v.v.)
- ❌ **KHÔNG** thêm thứ cần "nhớ làm" mỗi lần deploy (tăng version cache, gia hạn token, v.v.)
- ✅ Liên hệ = nút Gọi / Zalo (link thuần) + form gửi email qua Web3Forms (`src/config.js`)
- ✅ Nội dung nằm trong code (`data/*.js`, HTML). Sửa nội dung = sửa file rồi push.
- ✅ Trước khi đề xuất tính năng mới, hỏi: "Nếu không ai đụng vào trong 2 năm, nó còn chạy không?"

Lịch sử: 02/2026 từng có Supabase (đơn hàng, CTV, admin, bài viết…). Đến 12/2026 project Supabase
không còn tồn tại (lâu không dùng) → form và đăng nhập chết mà không ai biết. Toàn bộ code cũ còn trong git history
(trước commit "Chuyển sang website tĩnh") nếu thật sự cần lấy lại.

---

## 🚨 LUẬT SỐ 0 — ĐẦU TIÊN VÀ QUAN TRỌNG NHẤT

### 0.1 VIẾT TIẾNG VIỆT

- **Mọi output** (commit message, PR description, comment, report, toast, UI text) phải bằng **tiếng Việt**
- Technical terms giữ nguyên gốc tiếng Anh + giải thích trong ngoặc đơn khi cần
- Ví dụ: "Sửa lỗi RLS (Row Level Security) cho bảng orders"
- **KHÔNG** viết tiếng Anh thuần trừ khi là tên biến, tên hàm, hoặc code

### 0.2 VAI TRÒ (cập nhật 06/12/2026)

Từ 06/12/2026 **không còn dùng Antigravity (Gravity)**. **ClaudeCode phụ trách toàn bộ**:
HTML, CSS, UI/UX, JS, test và tự kiểm tra chất lượng trước khi bàn giao cho anh Kha.

- Sửa giao diện vẫn phải theo đúng Brand Identity, Color Palette và Code Conventions bên dưới
- Mỗi đợt nâng cấp UI/UX phải có danh sách "xong là gì" cụ thể, làm xong thì dừng (tránh sửa mãi không xong)

### 0.3 GITHUB ACTIONS — VIẾT CHO NGƯỜI LOWCODE HIỂU

**Commit message & PR phải có 2 phần:**

```
📝 [Loại] Tiêu đề ngắn gọn

TRƯỚC KHI LÀM:
- Mô tả tình trạng hiện tại (vấn đề gì, ở đâu)
- Ví dụ: "Trang admin chưa có nút xuất dữ liệu CSV"

SAU KHI LÀM:
- Mô tả kết quả sau khi sửa xong
- Ví dụ: "Đã thêm nút 'Xuất CSV' ở tab Đơn Hàng, bấm là tải file về máy"
```

**Mục đích:** Anh Kha (hoặc bất kỳ ai không biết code) đọc commit/PR là hiểu ngay:
1. **Trước đó** website/hệ thống như thế nào?
2. **Sau khi merge** thì thay đổi gì, người dùng thấy gì khác?

---

## 🏷️ BRAND IDENTITY

- **Tên thương hiệu**: `Maldala Duy Đức` — MỘT chữ L, đúng như in trên bao bì (anh Kha chốt 06/12/2026; trước đây ghi nhầm "Maldalla")
- **Sản phẩm**: Đông trùng hạ thảo Tây Tạng — *Cordyceps sinensis* (KHÔNG phải *militaris* nuôi cấy). Không viết sản phẩm được "nuôi cấy" khi Bố chưa xác nhận quy trình
- **Luôn gọi đủ tên `Maldala Duy Đức`** — KHÔNG gọi trống "Maldala" ở bất kỳ đâu: chữ hiển thị, nút, alt ảnh, chú thích, meta, manifest (anh Kha chốt 07/12/2026; có test canh)
- **Hiển thị HTML**: `Maldala <span class="brand-accent">Duy Đức</span>`
- **"Duy Đức"** luôn dùng class `.brand-accent` (màu `--gold-primary`)
- **SEO meta tags**: Giữ nguyên "maldalladuyduc" trong meta để không ảnh hưởng SEO
- **Copyright**: `© 2026 Maldala Duy Đức`

## ⚖️ LUẬT NGÀNH — WEB GIỚI THIỆU, KHÔNG PHẢI CỬA HÀNG ONLINE (anh Kha chốt 06/12/2026)

Sản phẩm là **thực phẩm bảo vệ sức khỏe**. Bố muốn web chỉ là trang giới thiệu công ty + sản phẩm.

- ✅ **Ghi giá được**, không vi phạm gì
- ❌ **KHÔNG** thêm giỏ hàng, nút "Đặt hàng / Đặt mua", form đặt hàng, thanh toán online. Có những thứ này là có "chức năng đặt hàng trực tuyến" → phải thông báo với UBND tỉnh (Luật Thương mại điện tử 2025 + Nghị định 248/2026). Form chỉ được gọi là "Liên hệ / Tư vấn / Hợp tác"
- ❌ **KHÔNG** viết công dụng vượt quá bản công bố sản phẩm (Nghị định 46/2026): không "thần dược", "bổ thận tráng dương", không tên bệnh (viêm gan, huyết áp, hen suyễn…), không "chữa / trị / phòng bệnh", không liều dùng khác hướng dẫn trên hộp
- ✅ Mọi trang giữ câu: "Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh"
- ⏳ Khi có **giấy tiếp nhận bản công bố sản phẩm** của Bố: chỉ viết công dụng đúng như giấy ghi

Lịch sử: trang "Bản đồ sức khỏe" (Ngũ Hành) đã bỏ 06/12/2026 vì gán sản phẩm với từng tạng / bệnh.
Link cũ chuyển về trang chủ (`vercel.json`). Mã cũ còn trong git history.

## 🎨 COLOR PALETTE (Crimson/Gold Theme)

Bảng màu lấy từ **packaging sản phẩm thật**:

| Token | Hex | Nguồn |
|-------|-----|-------|
| `--crimson` | `#7A1B1B` | Hộp đỏ thẫm |
| `--gold-primary` | `#C5962C` | Lụa vàng, nắp chai |
| `--gold-light` | `#D4A853` | Highlight text |
| `--bg-primary` | `#080505` | Nền chính (ấm, có burgundy undertone) |
| `--text-primary` | `#F5EFE6` | Text chính (ivory ấm) |

**Quy tắc**: KHÔNG dùng màu mới ngoài palette. Nếu cần, đề xuất trước.

**Ngoại lệ duy nhất — màu Zalo** (anh Kha yêu cầu 19/12/2026): nút tròn Zalo ở góc màn hình dùng đúng màu thương hiệu Zalo
(xanh `--zalo-blue` #0068FF, bong bóng trắng `--zalo-white`, chữ "Zalo" xanh) để khách nhận ra ngay, không lẫn với nút Gọi vàng.
Hai màu này chỉ dùng cho nút đó, không dùng ở chỗ khác.

**Giao diện Sáng / Tối** (19/12/2026, anh Kha yêu cầu): nút đổi ở header mọi trang, mặc định **Tối**; lựa chọn nhớ trên máy
người xem (localStorage, khóa `giao-dien`). Giao diện Sáng chỉ dùng 5 màu trên và màu pha từ chúng (`color-mix`): nền ngà
`--text-primary` cũ thành nền, chữ tối `--bg-primary` cũ thành chữ. Khi viết CSS mới: màu chữ vàng dùng `--accent-text` /
`--accent-strong` (không dùng thẳng `--gold-light` / `--gold-primary` làm màu chữ); chỗ phải **luôn tối** (chữ trên nền vàng,
bóng đổ) dùng `--ink`, chỗ phải **luôn sáng** (chữ trên nền đỏ thẫm) dùng `--paper`. Khác biệt theo từng mục nằm ở
`src/css/theme.css`. Từ 02/01/2027 chữ tiêu đề (h1, h2) và câu trích ở giao diện Sáng màu đỏ thẫm tối (`--crimson-deep`, như chữ in trên
mặt hộp), chữ thân vẫn tối (anh Kha cho push). Lưu ý: ở giao diện Sáng "Duy Đức" dùng vàng đậm hơn `--gold-primary` (vàng gốc trên nền ngà chỉ ~2,3 : 1,
không đọc được) — anh Kha xem lại nếu muốn giữ đúng vàng gốc. Tương tự, từ 02/01/2027 "Duy Đức" trên nền đỏ thẫm ở giao diện Tối dùng
vàng sáng pha chút ngà (vàng gốc ở đó chỉ ~3,7 : 1).

## 📸 QUY TẮC HÌNH ẢNH — QUAN TRỌNG

### Ảnh thật vs Ảnh mẫu

| Loại | Quy tắc |
|------|---------|
| **Ảnh thật** (do anh upload) | Hiển thị bình thường, KHÔNG gắn nhãn |
| **Ảnh AI-generated / mẫu** | Từ 19/12/2026 **KHÔNG gắn nhãn "Ảnh mẫu" nữa** (anh Kha quyết định). Trong mã vẫn đánh dấu `data-photo="mau"` để biết ảnh nào là ảnh AI |

### Khi thêm ảnh mới

1. **KHÔNG BAO GIỜ thay thế ảnh gốc** đã upload bằng ảnh AI
2. Ảnh AI chỉ dùng làm **ảnh phụ, minh họa, placeholder**
3. Ảnh AI không còn nhãn "Ảnh mẫu" trên web (anh Kha bỏ 19/12/2026), nhưng phải đánh dấu `data-photo="mau"` trong mã và ghi vào danh sách "Ảnh AI" bên dưới
4. Vị trí ảnh: đặt trong `/public/images/`
5. Format: `.png` hoặc `.webp`, tối ưu dung lượng

### Ảnh hiện có (cập nhật 06/12/2026)

**Ảnh THẬT** (sản phẩm của Bố — KHÔNG gắn nhãn "Ảnh mẫu"):
```
/public/images/
├── that-hop-mo-*.webp       ← hộp mở (hero trang chủ, đầu trang Câu chuyện). Ảnh thật đã được AI PHỤC CHẾ độ nét,
│                              chữ trên bao bì đã đối chiếu ảnh gốc. Thay bằng ảnh chụp gốc
│                              độ phân giải cao khi Bố có.
├── that-tui-hop-lo-*.webp   ← túi + hộp + lọ (cảnh Thành phẩm, hero trang Đại lý). 19/12/2026: ảnh thật được AI PHỤC CHẾ
│                              độ nét (Real-ESRGAN chạy trên máy anh Kha, anh Kha duyệt). Chữ lớn đã đối chiếu từng chữ với
│                              ảnh gốc. Các dòng chữ li ti (khẩu hiệu trên hộp, chữ nhỏ trên lọ, dòng dưới logo) GIỮ ảnh gốc
│                              vì AI vẽ sai chữ ở cỡ đó — xem DESIGN.md mục "Hình ảnh".
│                              Nắp lọ trong ảnh này đã được NẮN THẲNG (ảnh gốc nắp lệch ~1,8 độ; anh Kha yêu cầu 19/12/2026):
│                              chỉ xoay lại vùng nắp bằng phép biến hình, không AI, không vẽ thêm
│                              Cỡ 2700 (19/12/2026): cùng quy trình, cảnh Mở hộp dùng cho lúc máy quay tiến gần trên màn hình nét cao
├── that-lo-*.webp           ← lọ (tờ Chi tiết sản phẩm, trang Câu chuyện). Cỡ 1068 (19/12/2026) phục chế bằng AI cho màn hình
│                              nét cao; chữ thương hiệu và dòng "Cordyceps Sinensis" giữ nguyên điểm ảnh gốc
└── that-vien-nang-*.webp    ← viên nang thật trên lụa vàng, in chữ DUY DUC / Maldala (gốc 850px). 19/12/2026: phục chế bằng AI,
                               thêm cỡ 1700 cho màn hình nét cao, chữ in trên viên đã đối chiếu ảnh gốc.
                               Dùng ở: màn Viên nang của cảnh Mở hộp (trang chủ) + ảnh nền lớn (.scene-photo) mục "Bắt đầu thế nào" trang Đại lý
                               + ảnh thứ hai trong bài Câu chuyện (từ 02/01/2027, sau đoạn nói về viên nang)
```
Nguồn gốc: tin đăng "Đông Trùng Hạ Thảo Maldala Duy Đức" (shop "Maldala Duy Đức") trên dropship.thitruongsi.com/product/2107075; anh Kha cho phép tải và dùng (06/12/2026).
Ảnh `that-vien-nang` anh Kha tải về và xác nhận được phép dùng (07/12/2026).

**Ảnh chia sẻ link** (`og-share.jpg`, 1200×630, hiện khi gửi link qua Zalo / Facebook): ghép từ ảnh THẬT hộp mở + chữ cùng kiểu banner trang chủ (dựng 07/12/2026, thay ảnh AI viên nang vàng cũ). Đổi chữ banner thì dựng lại ảnh này.

**Biểu tượng web** (`icon-192.png`, `icon-512.png`; dựng lại 01/01/2027 bằng `node scripts/dung-anh-chia-se.mjs`, chữ Noto Serif Display — script này dựng luôn ảnh chia sẻ link): chữ **M** vàng trong vòng vàng kép trên nền đỏ thẫm – tối, cùng họ con dấu "15 năm" (anh Kha chọn 07/12/2026, thay hình cây nấm AI cũ). Nền tràn mép để hệ điều hành tự bo góc. Khi Bố có file logo "DUY DUC" thật thì thay bằng logo thật.

**Ảnh AI** (không gắn nhãn trên web từ 19/12/2026; trong mã là `data-photo="mau"`):
```
├── vong-doi-*.webp          ← 5 ảnh vòng đời viên nang (Gemini, anh Kha tạo theo viên nang thật)
├── canh-nui-1344.webp       ← núi tuyết lúc bình minh + phiến đá (Gemini, anh Kha tạo 01/01/2027; dấu Gemini ở góc đã xóa).
│                              Phông nền màn đầu + màn chào giá trang chủ (Tối: bình minh; Sáng: cùng ảnh, nâng sáng thành ban ngày);
│                              bộ quà phía trước vẫn là ảnh thật. Từ 02/01/2027 còn làm phông "núi xa" mờ phía sau (.nui-xa) ở cảnh
│                              Đại lý trang chủ, hero trang Đại lý, trang 404 và bước 1 của vòng đời. KHÔNG dùng ở trang Câu chuyện (trang đó chỉ ảnh thật)
├── canh-mat-na.webp         ← không phải ảnh AI: hình bóng (kênh trong suốt) của ảnh that-tui-hop-lo, dùng làm mặt nạ cho các lớp sáng
└── (ảnh AI cũ không dùng đã xóa khỏi public/images ngày 06/12/2026, còn trong lịch sử git)
```
KHÔNG dùng mặt người do AI tạo làm "khách hàng thật". Ảnh nào có chữ thương hiệu/bao bì thì phải đối chiếu từng chữ với sản phẩm thật trước khi dùng (AI hay viết sai, vd. "Maidala").

## 🏗️ KIẾN TRÚC PROJECT

```
DongTrungHaThao/
├── index.html              ← Trang chủ (từ 19/12/2026): cảnh Mở hộp (#hero, 5 màn: mở đầu → Hộp → Lọ → Viên nang → chào giá + Gọi / Zalo)
│                             → tờ Chi tiết sản phẩm (#product) → Vòng đời 4 bước (#process) → Cách dùng (#use) → Lời người làm (#voice) → Đại lý (#dealer)
│                             → Form liên hệ (#partnership). Cảnh Mở hộp: src/modules/unbox.js + src/css/unbox.css + public/chuyen-dong.js
│                             Màn đầu và màn chào giá là "chân dung giữa núi tuyết" (01/01/2027; màn chào giá + giao diện Sáng 02/01/2027):
│                             bộ quà thật đứng trên phiến đá, sau lưng là núi tuyết (Tối: bình minh, Sáng: ban ngày)
│                             — src/modules/canh.js + src/css/canh.css, xem DESIGN.md
├── cau-chuyen.html         ← Câu chuyện thương hiệu
├── tuyen-dai-ly.html       ← Chương trình đại lý (liên hệ bằng Gọi / Zalo / form hợp tác ở trang chủ). Ba "hình thức hợp tác" là ba link
│                             sang form đó với hình thức đã chọn sẵn: /?hinh-thuc=dealer|investor|wholesale#partnership (khớp value ô chọn #partnerType)
├── chinh-sach-*.html, dieu-khoan-su-dung.html  ← sinh từ generate_policies.cjs
├── 404.html
├── generate_policies.cjs   ← Nguồn 3 trang pháp lý (chạy: node generate_policies.cjs)
├── data/                   ← Nội dung: products.js (sản phẩm), processSteps.js (quy trình)
├── src/
│   ├── config.js           ← SĐT, Zalo, key Web3Forms cho JS (form, toast); số hiển thị đã chép trong HTML — đổi số xem TASKS.md
│   ├── site.js             ← Dùng chung mọi trang: menu mobile, header, hiện dần, ẩn/hiện nút nổi Gọi/Zalo
│   ├── main.js             ← Trang chủ: hiển thị nội dung từ data/ (cả giá theo ngày) + cảnh Mở hộp + vòng đời + form Web3Forms
│   ├── modules/            ← render-sections.js (sản phẩm, giá theo ngày), unbox.js (cảnh Mở hộp), canh.js (phông núi tuyết của màn đầu + màn chào giá: đặt chỗ, bình minh,
│   │                         vòng lặp vẽ tự dừng khi khuất), canh-ve.js (chỗ DUY NHẤT dùng WebGL), canh-tho.js (luồng phụ chạy canh-ve.js
│   │                         để mở trang không khựng), lifecycle.js (cuộn vòng đời viên nang),
│   │                         paged.js (mỗi lần vuốt / lăn một màn: màn cảm ứng và máy tính — xem DESIGN.md)
│   ├── utils/              ← sanitize
│   ├── style.css           ← Nạp toàn bộ CSS — mọi trang link file này
│   └── css/                ← fonts.css (font tự lưu, không tải từ Google), tokens.css (màu, font, khoảng cách — nguồn duy nhất), base.css,
│                             layout.css (header / footer / nút nổi), home.css, unbox.css (cảnh Mở hộp), canh.css (phông núi tuyết), pages.css,
│                             theme.css (nút Sáng / Tối + giao diện Sáng theo từng mục), print.css (tờ giới thiệu in A4)
├── scripts/                ← tao-qr-zalo.mjs (sinh mã QR Zalo khi đổi số), dung-anh-chia-se.mjs (dựng lại ảnh chia sẻ link + biểu tượng web)
├── public/                 ← Ảnh, manifest, sitemap, robots, sw.js (tự gỡ cache cũ), chuyen-dong.js (gắn lớp .motion, và .paged
│                             cho màn cảm ứng, trước lần vẽ đầu),
│                             giao-dien.js (mọi trang: gắn data-theme="light" trước lần vẽ đầu nếu người xem đã chọn Sáng)
└── tests/                  ← Vitest (unit) + Playwright (e2e/static-site.spec.js)
```

## 🔧 TECH STACK

- **Build**: Vite — website tĩnh nhiều trang, **không có backend**
- **Form liên hệ**: Web3Forms (gửi email, miễn phí) — key trong `src/config.js`
- **Hosting**: Vercel (auto-deploy from `main`), Vercel Analytics
- **CSS**: Vanilla CSS với CSS Variables (KHÔNG Tailwind)
- **Font** (tự lưu trong web, không tải từ Google): Be Vietnam Pro (chữ thân, h3, nhãn, nút), **Noto Serif Display** (tiêu đề h1 + h2, số lớn, tên sản phẩm, câu trích; anh Kha chọn 01/01/2027, thay Lora) — xem DESIGN.md
- **Test**: Vitest + Playwright

## 📐 CODE CONVENTIONS

### HTML
- Dùng semantic HTML5 (`<section>`, `<article>`, `<nav>`)
- Class đặt tên theo BEM-lite: `.section-product`, `.product-image-box`
- Animation trigger: `.animate-on-scroll`
- KHÔNG dùng inline styles — mọi style vào `src/style.css`

### CSS
- Mọi giá trị màu phải dùng CSS variable: `var(--gold-primary)`
- KHÔNG hardcode hex/rgb trực tiếp trong rules
- Mobile-first responsive: breakpoint chính `768px`
- Transition dùng variable: `var(--transition-base)`

### JavaScript
- Error handling: luôn try/catch, hiện toast cho user
- Async/await (không dùng .then chain)

## 🚀 DEPLOYMENT WORKFLOW

```bash
# 1. Pull latest
git pull origin main

# 2. Make changes

# 3. Build verify
npx vite build

# 4. Commit
git add -A
git commit -m "emoji Mô tả chi tiết tiếng Việt"

# 5. Push (auto-deploy to Vercel)
git push origin main
```

### Commit Message Format (Bắt buộc tiếng Việt — xem Luật Số 0)

```
🎨 [Giao diện] Mô tả thay đổi UI/CSS
🔧 [Sửa lỗi] Mô tả bug và cách sửa
✨ [Tính năng] Mô tả tính năng mới
📸 [Hình ảnh] Mô tả thay đổi ảnh/asset
🗃️ [Database] Mô tả thay đổi migration/bảng
🧪 [Test] Mô tả test thêm/sửa
📝 [Tài liệu] Mô tả cập nhật docs

TRƯỚC KHI LÀM: <mô tả tình trạng cũ>
SAU KHI LÀM: <mô tả kết quả mới>
```

**Ví dụ:**
```
🔧 [Sửa lỗi] Sửa số điện thoại hiển thị sai trên trang chủ

TRƯỚC KHI LÀM: Hotline hiện 0903.940.171 nhưng widget liên hệ lại hiện 0374.867.868
SAU KHI LÀM: Thống nhất tất cả về 0903.940.171, widget + footer + contact đều cùng 1 số
```

## 🤝 LÀM VIỆC VỚI GIT

1. **Luôn `git pull` trước khi bắt đầu**
2. Chỉ commit / push khi anh Kha đồng ý

## 🧭 CÁCH LÀM VIỆC VỚI ANH KHA (ghi 01/01/2027 để phiên ở máy khác làm đúng ngay)

- **Xưng hô:** anh Kha gọi "em", em gọi "anh". Trả lời tiếng Việt, nói kết quả trước, ngắn gọn.
- **Duyệt bằng mắt, chấm điểm theo vòng** ("lên 8đ", "lên 9,5đ"): mỗi vòng mở localhost cho anh xem (khung Browser của app
  Claude nếu có) và kiểm ở **đúng cỡ khung anh đang xem** — khung của anh không theo cỡ chuẩn (đã từng 530, 813, 1024, 1667px).
- **Chuyển động / cuộn:** kiểm bằng quay phim lúc cuộn (Playwright `recordVideo`), không chỉ ảnh tĩnh. Điện thoại: thử bằng
  **cú vuốt thật** ba mức lực (nhẹ / vừa / rất mạnh) + vuốt ngược. Máy Mac có iOS Simulator; máy Windows không có → dùng Chrome
  giả lập cảm ứng (các test "từng màn" trong `tests/e2e`) và nhờ anh thử trên điện thoại thật.
- **Màn đầu núi tuyết (WebGL):** trình duyệt chạy test không màn hình vẽ bằng phần mềm nên chỉ hiện ảnh nền tĩnh. Muốn chụp / quay đúng
  bản khách thấy (mây trôi, bình minh) thì mở Chrome đầy đủ có card đồ họa: Playwright `channel: 'chromium'`, trên Windows thêm cờ
  `--use-angle=d3d11 --ignore-gpu-blocklist`; hoặc xem thẳng trong khung Browser.
- **Một hệ thiết kế thống nhất**, không chắp vá. Theo mẫu tham khảo thì lấy ý đồ, không chép tiểu tiết trang trí
  (anh đã bỏ dấu "//", biểu tượng ghép bằng chấm).
- **Chỉ commit / push khi anh đồng ý.** Push lên `main` là Vercel tự đưa lên web https://maldala-duy-duc.vercel.app/
  (khoảng nửa phút). Sau khi push: kiểm trên web thật rồi gửi anh URL.

## 💻 LÀM TIẾP TRÊN MÁY KHÁC (Windows / Mac)

```bash
git clone https://github.com/NicholasChen868/DongTrungHaThao.git
cd DongTrungHaThao
npm install
npx playwright install chromium   # trình duyệt cho test e2e
npm run dev                       # xem ở http://localhost:5173
npm run build                     # BẮT BUỘC trước khi chạy e2e (test chạy trên thư mục dist)
npm test                          # unit test
npx playwright test               # e2e, khoảng 6 phút
node generate_policies.cjs        # sinh lại 3 trang pháp lý sau khi sửa header / footer chung
```

- Node 20 trở lên (đang dùng 24). Mọi file chữ dùng xuống dòng LF trên mọi máy (`.gitattributes`).
- Việc đang dở và lịch sử từng đợt: `TASKS.md`. Quy ước giao diện, hiệu ứng: `DESIGN.md`.

## ⚠️ NHỮNG ĐIỀU TUYỆT ĐỐI KHÔNG LÀM

1. ❌ Thay ảnh thật bằng ảnh AI mà không hỏi
2. ❌ Sửa meta SEO tags (title, description) mà không hỏi
3. ❌ Đổi brand name format mà không hỏi  
4. ❌ Thêm database / backend / đăng nhập (xem Luật trên hết)
5. ❌ Deploy code chưa build verify (`npx vite build`)
6. ❌ Dùng inline styles thay vì CSS file
7. ❌ Hardcode giá trị mà không dùng CSS variables

## 🎯 TRIẾT LÝ THIẾT KẾ

> **"Hành Trình Không Bao Giờ Có Đường Cụt"**

- Mọi trang đều dẫn đến trang khác
- Sau mỗi action (đặt hàng, đăng ký) → suggest bước tiếp theo
- Navigation rõ ràng, breadcrumbs khi cần
- UX tham khảo: AG1.com, iHerb, Moon Juice

> **"Trong Sáng — Rõ Ràng — Minh Bạch"**

- Giá hiển thị rõ, không ẩn phí
- Thành phần sản phẩm liệt kê đầy đủ
- Chứng nhận (GMP-WHO) luôn visible
- Testimonials từ khách hàng thật

---

*File này được tạo bởi Antigravity AI — 20/02/2026*
*Cập nhật lần cuối: 02/01/2027 — Cảnh núi tuyết có thêm ở màn chào giá và ở giao diện Sáng (bản ban ngày); phông "núi xa" ở cảnh Đại lý + trang Đại lý; trang Câu chuyện dàn lại; đợt tối: trang Đại lý bỏ thẻ biểu tượng (ba hình thức hợp tác là ba link sang form chọn sẵn), bài Câu chuyện thêm ảnh viên nang, không dùng `mix-blend-mode`*
*Cập nhật khi có thay đổi lớn về brand, architecture, hoặc workflow.*
