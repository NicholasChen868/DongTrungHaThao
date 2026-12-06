# CONTENT.md — Luật viết chữ trên website

Dựa trên Humanizer (github.com/blader/humanizer, giấy phép MIT) và hướng dẫn "Signs of AI writing" của biên tập viên Wikipedia. Áp dụng cho mọi chữ hiển thị. Giọng: Bố, người bán hàng truyền thống nói chuyện thật thà, xưng "chúng tôi" (trang Câu chuyện xưng "tôi").

## Checklist trước khi đưa chữ lên
- [ ] Nói thẳng ý. Không dùng "không phải X, mà là Y" hay "không chỉ X mà còn Y" để tạo kịch tính.
- [ ] Không chuỗi câu cụt kịch tính, không câu chốt một dòng, không câu "thâm thúy" thay cho ý cụ thể.
- [ ] Không câu mở màn kiểu "Sẵn sàng nói chuyện?", "Thật lòng mà nói"; không dồn câu hỏi tu từ.
- [ ] Không gom ý thành bộ ba khi ý không có ba phần; không lặp cùng một chữ ở đầu nhiều câu liền.
- [ ] Không dùng gạch dài (—) để nối câu; dùng dấu chấm, phẩy, hai chấm hoặc ngoặc đơn. Gạch ngắn chỉ cho khoảng số (2–3 tháng, 8:00–17:30).
- [ ] Không từ quảng cáo / từ "AI hay dùng": hành trình, tinh hoa, trọn vẹn, đánh thức, nâng tầm, đích thực, đỉnh cao, kỳ diệu, vượt trội, hoàn hảo, đồng hành. Dùng "là / có" thay "đóng vai trò / sở hữu". Không viện dẫn "chuyên gia" vô danh.
- [ ] Giữ nguyên mọi sự thật: tên, số, ngày, địa danh, giá, thành phần, cách dùng, chứng nhận. Không bịa chi tiết mới; thiếu thì viết câu đơn giản hơn và ghi "cần Bố cung cấp".
- [ ] Thực phẩm bảo vệ sức khỏe: không nói công dụng chữa bệnh; không kể kết quả sức khỏe của người dùng; không nêu tên, tuổi, nơi ở của khách hàng.
- [ ] Tiêu đề viết hoa chữ đầu câu, không emoji, không mũi tên. Riêng tên riêng giữ hoa: Maldala Duy Đức, Đông Trùng Hạ Thảo (tên sản phẩm trên hộp), Tây Tạng. Trong `<title>` / og:title dùng " | " để ngăn, không dùng gạch dài.
- [ ] **Không viết điều chưa có giấy tờ.** Thành phần, chứng nhận (GMP-WHO), xuất xứ, nơi sản xuất (Hà Giang), "100% … nguyên chất": chỉ ghi đúng như bao bì / bản tự công bố; chưa có giấy thì không đưa vào câu quảng bá, không dạy khách tự thử hàng thật bằng mắt / mũi, không so sánh nhất ("tốt nhất", "cao nhất"), không "uy tín".

## Ví dụ trước → sau (lấy từ chính site)
| Trước | Sau |
|---|---|
| Tìm người cùng đi, không phải người bán hàng | Tìm người đã dùng và tin sản phẩm |
| Mười lăm năm. Một sản phẩm. | Mười lăm năm chỉ làm một sản phẩm. |
| Không pha trộn. Không phụ gia. Từ vùng nguyên liệu đến viên nang — một đường thẳng. | Viên nang không pha bột phụ, không trộn tá dược và không dùng chất bảo quản. |
| Sẵn sàng nói chuyện? | Liên hệ với chúng tôi |

## Áp dụng Humanizer cho tiếng Việt
Khi sửa chữ, gọi skill `/humanizer` (bản 4.0.0, `~/.claude/skills/humanizer/SKILL.md`) rồi đối chiếu bảng dưới.
- **Áp dụng đủ:** §1 "không phải / không chỉ … mà", "chứ không phải", "thay vì" khi chỉ để dàn cảnh; §2 câu cụt kịch tính, câu chốt một dòng; §3 câu "thâm thúy"; §4 câu dẫn ("Trang này kể…"); §6 bộ ba gượng; §7 lặp chữ đầu câu; §8 gạch dài nối câu (cả meta, JSON-LD, manifest); §12–16 từ thổi phồng; §17 mượn uy tín ("chuyên gia"); §20 Viết Hoa Từng Chữ.
- **Bỏ qua:** §21 nháy cong (“ ”): tiếng Việt dùng được cả hai; §10 gạch nối từ ghép (tiếng Việt không có); câu ngắn trong thẻ thông số ("Không áp doanh số.") khi nó là một dữ kiện.
- **Văn bản pháp lý** (3 trang chính sách): chỉ sửa hình thức (gạch dài, Viết Hoa Từng Chữ), giữ nguyên từng chữ trích luật, định nghĩa và câu bắt buộc; Điều 5 Điều khoản sử dụng và đoạn "Cookie phiên" không đụng.

Test e2e tự quét chữ hiển thị + meta / og / JSON-LD / manifest trên mọi trang (gạch dài, "không phải … mà", từ thổi phồng, "nhộng", "uy tín", "maldalladuyduc", tiêu đề Viết Hoa Từng Chữ, tên khách hàng).
