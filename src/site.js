// ===================================
// SITE.JS — dùng chung cho MỌI trang
// Menu mobile, viền header khi cuộn, hiện dần khi cuộn, thanh tiến độ đọc.
// Không gọi mạng, không lưu dữ liệu. JS lỗi thì trang vẫn đọc được bình thường.
// ===================================

function initNav() {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (!toggle || !links) return;

    const setOpen = (open) => {
        links.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    };

    toggle.addEventListener('click', () => setOpen(!links.classList.contains('is-open')));

    links.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && links.classList.contains('is-open')) {
            setOpen(false);
            toggle.focus();
        }
    });
}

function initHeader() {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
}

let revealObserver = null;

// Phần tử có class "reveal" hiện dần khi cuộn tới. Gọi lại sau khi render thêm nội dung.
export function observeReveal(root = document) {
    const items = root.querySelectorAll('.reveal:not(.is-visible)');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
        items.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    document.documentElement.classList.add('reveal-ready');

    if (!revealObserver) {
        revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    }

    const vh = window.innerHeight || document.documentElement.clientHeight;
    items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        // Đang nằm trong màn hình → hiện ngay, không ẩn đi rồi mới hiện
        if (rect.top < vh && rect.bottom > 0) el.classList.add('is-visible');
        else revealObserver.observe(el);
    });
}

function initReadingProgress() {
    const bar = document.getElementById('readingProgress');
    if (!bar) return;
    const update = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
        bar.style.transform = `scaleX(${ratio})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
}

// Màn hẹp (< 960px): ẩn cụm nút nổi khi khách đang xem mục Liên hệ, chân trang, hoặc vùng có
// data-hide-fab (khối mở đầu đã có nút gọi / Zalo / hợp tác, ô nhập liệu) — để nút không đè lên
// nút và chữ. Cuộn qua các vùng đó thì nút hiện lại. Màn rộng: CSS ẩn hẳn nút nổi.
function initFabAutoHide() {
    const fab = document.querySelector('.fab');
    if (!fab || !('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll('#partnership, .site-footer, [data-hide-fab]');
    const visible = new Set();

    // Kiểm ngay lúc tải để nút không lóe lên rồi mới ẩn
    const vh = window.innerHeight || document.documentElement.clientHeight;
    targets.forEach((t) => {
        const r = t.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) visible.add(t);
    });
    fab.classList.toggle('is-hidden', visible.size > 0);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
        });
        fab.classList.toggle('is-hidden', visible.size > 0);
    });
    targets.forEach((t) => observer.observe(t));
}

for (const init of [initNav, initHeader, () => observeReveal(), initReadingProgress, initFabAutoHide]) {
    try {
        init();
    } catch (err) {
        console.warn('Lỗi khởi tạo giao diện:', err);
    }
}
