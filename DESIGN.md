# DESIGN.md — Một hệ giao diện duy nhất: "Sân khấu + vòng đời viên nang"

Nguồn sự thật cho giao diện cả site. Thứ gì không có ở đây thì không được dùng. Token nằm ở `src/css/tokens.css`.

## Token
- **Màu:** chỉ 5 màu gốc (`--crimson`, `--gold-primary`, `--gold-light`, `--bg-primary`, `--text-primary`) và màu suy ra trong `tokens.css`; độ trong pha bằng `color-mix`.
- **Chữ:** Be Vietnam Pro cho mọi chữ; Lora nghiêng chỉ cho câu trích (trang Câu chuyện, mẹo trong Chi tiết sản phẩm).
- **Khoảng cách:** thang `--space-1…9`; mọi section đệm trên/dưới đúng một token `--section-y` (chương của trang đọc dài: nửa nhịp); một container rộng `--container`, lề `--gutter`, lưới 12 cột khe `--grid-gap`.
- **Bo / bóng:** nút `--radius-sm`, thẻ `--radius-md`, khối lớn `--radius-lg`; bóng chỉ `--shadow-md` (thẻ nổi) và `--shadow-lg` (hình trên sân khấu).
- **Chuyển động:** một thời lượng hiện `--transition-reveal`, easing `--ease-out`.

## Thang chữ (mỗi vai một cỡ)
h1 `--fs-display` · h2 `--fs-2xl` (tiêu đề mục và tiêu đề cảnh vòng đời) · h3 `--fs-md` · dòng phụ `--fs-md` thường · chữ thân `--fs-base` · số lớn của cảnh vòng đời (hiện chỉ cảnh Đóng viên nang có số thật: 500mg) `--fs-display` vàng, đơn vị bằng nửa cỡ số · nhãn / chú thích `--fs-sm` · huy hiệu `--fs-xs`.
**Số luôn đi kèm đơn vị:** con số và đơn vị nằm trong cùng một phần tử, đọc liền một khối ("500mg", "60 viên", "1.450.000₫ / hộp"); số to, đơn vị nhỏ ngay cạnh. Không có con số đứng một mình, không dùng số làm chữ nền trang trí, không để vật thể che số. Thứ tự đọc: số + đơn vị → nhãn → nút. Cảnh không có số thật thì chỉ có nhãn, không ép số.
Khoảng chữ: h1 `-0.03em`, h1 hero `-0.035em` dòng `0.98`; h2 `-0.028em` dòng `1.08`.
Hai ngoại lệ có tên (markup chung không sửa được): h2 nhãn cột footer `--fs-sm`; h2 điều khoản trong văn bản pháp lý `--fs-md`.

## Component được phép (không có cái nào khác)
1. **Header, footer, cụm nút nổi Gọi/Zalo** — một bản, giống hệt trên 7 trang.
2. **Nút** — chính (nền vàng) và phụ (viền); cao 52px, bo `--radius-sm`. Trên nền vàng, nút phụ đổi sang chữ + viền tối.
3. **Hero** — chữ trái (h1, một dòng phụ, ≤ 2 nút), sân khấu phải. Trang phụ dùng hero rút gọn: nhãn nhỏ + h1 + một câu (+ nút), không sân khấu.
4. **Sân khấu `.stage`** — khung 5:4 ở cột 7–12; **ảnh tách nền** (`.stage-photo`, webp có alpha, 2 cỡ + `srcset`) đặt trọn khung trên vũng sáng + mặt sân khấu; bóng đổ là phần tử riêng dưới đáy vật thể (CSS), không đặt filter / blur / mask lên ảnh để mép luôn sắc; không có chữ nền phía sau. **Hai loại ảnh:** `data-photo="that"` ảnh thật (hero hộp mở, cảnh 5 túi + hộp + lọ, hero trang đại lý) — không nhãn; `data-photo="mau"` ảnh AI (cảnh 1–4, cảnh 6, mục Đại lý) — đúng một nhãn "Ảnh mẫu" ở góc phải dưới. Máy có chuột: ảnh nghiêng theo con trỏ tối đa ±4°, có giảm chấn. Ảnh hero tải ưu tiên (preload + `fetchpriority`), mọi ảnh khác `loading="lazy"`; mọi ảnh có width/height; ảnh AI cỡ lớn ≤ 150 kB; ảnh thật cỡ 1200 ≤ 240 kB (cần sắc ở màn 2×).
   **Sân khấu dính của vòng đời** (cảnh 1–4 khi có JS): vật thể to (cột 6–12, ≥ 48% bề ngang ở 1000–1280; ~84% ở 390); khối chữ ở vị trí cố định, không chồng vật thể — từ 960px ở cột 1–4 (cùng trục chữ cả trang), nhỏ hơn thì ngay dưới vật thể. Trong khối: nhãn nhỏ chữ thường "Quy trình sản xuất" → số + đơn vị (nếu có) → tên cảnh (h2) → nút "Đọc câu chuyện".
5. **Ảnh vòng đời** (ảnh AI đúng sản phẩm thật: viên nang đục màu đồng nâu, Đông Trùng Hạ Thảo Tây Tạng nguyên con): 1 Chọn nguyên liệu `vong-doi-1-nguyen-lieu` (đống đông trùng nguyên con) · 2 Sơ chế, kiểm định `vong-doi-2-kiem-dinh` (3 con trên đĩa thủy tinh) · 3 Sấy thăng hoa `vong-doi-3-say-thang-hoa` (đống bột + 2 con) · 4 Đóng viên nang `vong-doi-4-dong-nang` (viên nang mở, thân đầy bột) · 6 Sử dụng `vong-doi-6-su-dung` (ly nước ấm + 2 viên) · Đại lý `vien-nang-dong` (một viên nang đóng). Không còn hình vẽ SVG.
6. **Vòng đời** — 6 cảnh theo thứ tự thật; cảnh 1–4 trên một sân khấu dính (sticky) theo tiến độ cuộn; giảm chuyển động / không JS → danh sách bước tĩnh, mỗi bước một ảnh. Có JS: 4 ảnh chồng nhau đổi theo tiến độ cuộn bằng một kiểu duy nhất (ảnh cũ mờ + thu nhẹ + trôi lên, ảnh mới hiện + phóng nhẹ; chỉ opacity + translate/scale).
7. **Thanh tiến trình** — một sợi hình sin đều ở mép trái màn hình, đúng 6 nút cách đều, vẽ dần theo cảnh.
8. **Danh sách bước** — số tròn + h3 (+ một dòng); dùng cho vòng đời tĩnh và các bước hợp tác.
9. **Thẻ** — nền `--bg-card`, viền mảnh, bo `--radius-md`; dùng cho thông số sản phẩm, hình thức hợp tác, quyền lợi.
10. **Thẻ liên hệ** (Gọi / Zalo) và **form** — ô cao 50px, lỗi hiện dưới ô.
11. **Huy hiệu** — "Ảnh mẫu" (viên tròn nhỏ, chỉ trên ảnh AI) và GMP-WHO (khối gọn: tên + một dòng giải thích).

## Quy luật nền
Cảnh lẻ nền tối ấm, cảnh chẵn nền đỏ thẫm; cảnh cuối của vòng đời (Sử dụng) nền vàng như lúc mở hộp — trên nền vàng chữ và nét đổi sang màu tối.
Sân khấu vòng đời có ánh sáng: quầng vàng sau vật thể, viền tối (vignette), hạt sạn rất nhẹ (ảnh SVG tĩnh `--grain`), dải lụa của hero chạy tiếp rất mờ; nền đỏ thẫm là dải chuyển `--crimson` → `--crimson-deep` và hòa dần theo tiến độ cuộn. Ba lớp hạt: sau (nhỏ, chậm), giữa (trong viên nang), trước (to, mờ, nhanh; cảnh 4 xoáy vào viên nang rồi tan).

## Quy luật chuyển động
Chữ hiện bằng một kiểu (trượt lên + mờ dần); hình hiện bằng một kiểu (mở màn từ dưới lên) rồi trôi rất nhẹ theo cuộn; vòng đời đổi trạng thái theo tiến độ cuộn, cuộn ngược thì lùi; nền hero (dải lụa) là chỗ duy nhất có vòng lặp; hạt và nghiêng theo con trỏ chỉ chạy khi có cuộn / có chuột trên sân khấu, xong thì dừng; chỉ đổi transform / opacity (filter chỉ dùng tĩnh); giảm chuyển động → mọi thứ đứng yên ở trạng thái cuối.

## Hình ảnh
**Ảnh thật** (Sponsor cho phép 06/12/2026): `that-hop-mo-480/800/1144.webp` (hộp mở: ảnh thật được phục chế độ nét bằng AI, đã đối chiếu chữ với ảnh gốc, PM tách nền + làm sạch mép; không xử lý thêm) ở hero trang chủ; `that-tui-hop-lo-640/1200/1800.webp` (túi + hộp + lọ: co mép alpha 3px + làm mượt, khử ám trắng, median 3px 35%, phóng 2× Lanczos, UnsharpMask r1.6/110%/2 rồi r6/22%) ở cảnh 5 Thành phẩm và hero trang đại lý. Không gắn nhãn. **Ảnh AI** (bộ Sponsor tạo, PM tách nền): xem mục 5, luôn có nhãn "Ảnh mẫu". Trong một trang không lặp cùng một ảnh. Ảnh AI cũ trong `public/images` không dùng trên trang chủ / trang đại lý.
