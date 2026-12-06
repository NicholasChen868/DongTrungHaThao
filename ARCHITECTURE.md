# 🏗️ Architecture — Đông Trùng Hạ Thảo Website

> Cập nhật: 2026-12-06 — Chuyển sang **website tĩnh** (không backend). Lý do: xem `CLAUDE.md`.
> Cập nhật: 2026-12-06 — Làm mới giao diện toàn bộ (MD-UI-01): một hệ token, nav/footer chung.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Build | Vite 7 (multi-page) |
| Frontend | Vanilla JS (ES Modules) + Vanilla CSS |
| Form liên hệ | Web3Forms (POST JSON → email) |
| Hosting | Vercel (auto-deploy từ `main`) + Vercel Analytics |
| Testing | Vitest (unit) + Playwright (e2e) |
| CI | GitHub Actions (build, test, Lighthouse) |

Không có database, không có đăng nhập, không có API riêng.

## Pages

| Entry | Script |
|-------|--------|
| `index.html` | `src/main.js` (nội dung từ `data/*.js` + form Web3Forms) |
| `cau-chuyen.html` | `src/site.js` (+ thanh tiến độ đọc) |
| `tuyen-dai-ly.html` | `src/site.js` |
| `ban-do-suc-khoe.html` | `src/ban-do.js` + `src/utils/ngu-hanh.js` (chia sẻ bằng link `?ten=&nam=`) |
| `chinh-sach-*.html`, `dieu-khoan-su-dung.html` | `src/site.js` — sinh từ `generate_policies.cjs` |
| `404.html` | `src/site.js` |

`src/site.js` dùng chung mọi trang: menu mobile, viền header khi cuộn, hiện dần khi cuộn,
ẩn nút nổi Gọi/Zalo khi đang ở mục Liên hệ / chân trang.

## Hệ thiết kế (MD-UI-01, 06/12/2026)

Mọi trang nạp **một** file: `<link rel="stylesheet" href="/src/style.css">`.

```
src/style.css
  ├── css/tokens.css  ← NGUỒN DUY NHẤT: màu, font, cỡ chữ, khoảng cách, bo góc, bóng
  ├── css/base.css    ← reset, chữ, nút, nhãn "Ảnh mẫu", toast, hiện dần
  ├── css/layout.css  ← header/menu, footer, nút nổi Gọi + Zalo (giống nhau mọi trang)
  ├── css/home.css    ← 6 mục trang chủ
  └── css/pages.css   ← Câu chuyện, Đại lý, Bản đồ sức khỏe, Chính sách, 404
```

- Không khai báo `:root` ở nơi khác; không viết mã màu trong rule (chỉ `var(--…)`).
- Header / footer / nút nổi là markup chép giống hệt trong từng file HTML (và trong
  `generate_policies.cjs`). Sửa một chỗ thì sửa tất cả — e2e kiểm tra footer giống nhau.

## Data Flow (trang chủ)

```
data/products.js, data/processSteps.js
  ↓ import
main.js
  ├── render-sections.js → nhãn sản phẩm, lợi ích, 4 bước quy trình
  └── initPartnershipForm() → fetch https://api.web3forms.com/submit
                               (không có key → toast hướng khách gọi / Zalo)
```

Trang chủ đúng 6 mục: Hero → Sản phẩm → Quy trình → Câu chuyện → Hợp tác → Liên hệ (`#partnership`).

Cấu hình liên hệ: `src/config.js`.

## Bảo mật

- CSP trong `vercel.json`: `script-src 'self'`, `connect-src 'self' https://api.web3forms.com`
  → HTML không được có `<script>` inline (trừ JSON-LD) hay `onclick=`/`onload=`; e2e giả lập CSP để kiểm
- Nội dung động (tên trong link chia sẻ Ngũ Hành) đi qua `escapeHTML`
- Form có ô honeypot `botcheck` chống spam

## Service Worker

`public/sw.js` chỉ còn nhiệm vụ **tự gỡ**: xóa cache của bản PWA cũ trên máy khách rồi hủy đăng ký.
Không đăng ký service worker mới.

## Tests

- `tests/unit/` — sanitize, ngu-hanh, render-sections
- `tests/e2e/static-site.spec.js` — mọi trang mở được, console sạch, không gọi database,
  CSP production không chặn gì, nav/footer giống nhau, ≤ 1 cụm nút nổi, trang chủ đúng 6 mục,
  trang đại lý không còn chữ hệ thống cũ, không lộ chữ mẫu pháp lý, form (có / không key Web3Forms),
  Bản đồ sức khỏe + link chia sẻ

```bash
npm test            # unit
npm run build && npm run test:e2e
```
