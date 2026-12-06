// Quy trình sản xuất — hiển thị ở mục "Quy trình" trang chủ.
// summary: một câu ngắn hiện sẵn; description: chi tiết, hiện khi bấm "Xem chi tiết".
export const processSteps = [
    {
        step: 1,
        title: 'Chọn nguyên liệu',
        summary: 'Nhộng nguyên con từ vùng nguyên liệu Tây Tạng, kiểm định vi sinh và kim loại nặng trước khi nhập kho.',
        icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
        description: 'Đông Trùng Hạ Thảo nguyên con được thu hoạch trực tiếp từ vùng nguyên liệu Tây Tạng — nơi có độ cao trên 4.000m, khí hậu khắc nghiệt tạo nên hàm lượng Cordycepin và Adenosine vượt trội so với loại nuôi cấy nhân tạo. Chỉ chọn những con nhộng đã được nấm ký sinh hoàn toàn (toàn thân chuyển hóa) — phần chứa dưỡng chất cao nhất. Mỗi lô nguyên liệu đều được kiểm định vi sinh và kim loại nặng trước khi nhập\u0026nbsp;kho.',
        duration: 'Tuyển chọn',
        image: '/images/process-step-1.jpg',
    },
    {
        step: 2,
        title: 'Sơ chế & Kiểm định',
        summary: 'Rửa sạch, phân loại, xét nghiệm hoạt chất. Chỉ lô đạt 100% tiêu chuẩn mới vào sản xuất.',
        icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 3h15"/><path d="M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3"/><path d="M6 14h12"/></svg>',
        description: 'Nguyên liệu nhập về được rửa sạch, loại bỏ tạp chất, phân loại theo kích thước và chất lượng. Mỗi lô đều trải qua xét nghiệm tại phòng thí nghiệm đạt chuẩn: kiểm tra hàm lượng hoạt chất (Cordycepin, Adenosine), xác nhận không tồn dư thuốc bảo vệ thực vật, kim loại nặng và vi sinh vật có hại. Chỉ những lô đạt 100% tiêu chuẩn mới được đưa vào sản\u0026nbsp;xuất.',
        duration: 'Kiểm soát',
        image: '/images/process-step-2.jpg',
    },
    {
        step: 3,
        title: 'Sấy thăng hoa',
        summary: 'Sấy ở nhiệt độ cực thấp, áp suất chân không, giữ gần như trọn vẹn dưỡng chất.',
        icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/></svg>',
        description: 'Sấy thăng hoa (freeze-drying) — công nghệ sấy ở nhiệt độ cực thấp, áp suất chân không. Khác hoàn toàn sấy nhiệt thông thường: không phá vỡ cấu trúc tế bào, giữ nguyên gần như 100% Cordycepin, Adenosine, SOD và các Polysaccharide quý. Đây là bước quyết định chất lượng thành phẩm — và cũng là bước tốn kém nhất trong toàn bộ quy\u0026nbsp;trình.',
        duration: '24–48 giờ',
        image: '/images/process-step-3.jpg',
    },
    {
        step: 4,
        title: 'Nghiền mịn & Đóng viên nang',
        summary: 'Nghiền trong môi trường kín, đóng viên nang thực vật 500mg. Không tá dược, không chất bảo quản.',
        icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
        description: 'Con nhộng sau sấy thăng hoa được nghiền thành bột mịn trong môi trường kín, vô trùng. Đóng vào viên nang thực vật HPMC (không gelatin động vật) — mỗi viên 500mg nguyên chất. Không pha bột phụ. Không trộn tá dược. Không chất bảo quản. Toàn bộ quy trình đóng gói tại nhà máy đạt chuẩn GMP\u0026#8209;WHO (Good Manufacturing Practice — tiêu chuẩn quốc tế về sản xuất an toàn, nhất\u0026nbsp;quán).',
        duration: 'Đóng gói & Phân phối',
        image: '/images/process-step-4.jpg',
    },
];
