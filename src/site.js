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
        // Menu mobile mở → khóa cuộn nền (CSS chỉ áp dưới 960px)
        document.documentElement.classList.toggle('nav-open', open);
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

// Chuyển động khi cuộn — một kiểu cho chữ, một kiểu cho ảnh, lệch nhịp cố định chữ → nút → ảnh.
// Chạy một lần; giảm chuyển động → hiện ngay (CSS). Hero có hiệu ứng mở đầu riêng nên bỏ qua.
const REVEAL_STEP = 0.09; // giây giữa hai phần tử liền nhau
function initShowReveal() {
    document.querySelectorAll('main .split, main .section-head').forEach((block) => {
        if (block.closest('.hero, .lifecycle')) return; // hero có hiệu ứng mở đầu; vòng đời có nhịp riêng
        const texts = block.matches('.section-head') ? [...block.children]
            : [...block.querySelectorAll(':scope > .split-text > *, :scope > .split-side:not(form)')];
        let i = 0;
        texts.forEach((el) => {
            el.classList.add('reveal');
            el.style.setProperty('--reveal-delay', `${(i * REVEAL_STEP).toFixed(2)}s`);
            i += 1;
        });
        block.querySelectorAll(':scope > .split-media').forEach((el) => {
            el.classList.add('reveal', 'reveal-media');
            el.style.setProperty('--reveal-delay', `${(i * REVEAL_STEP).toFixed(2)}s`);
        });
    });
}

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

// Sân khấu chuyển động theo cuộn: ảnh tách nền trượt + xoay rất nhẹ, chữ lớn phía sau trôi ngược chiều
// (parallax). Một tham số --stage-p (−1 khi cảnh vừa vào từ dưới … 0 ở giữa màn … 1 khi rời lên trên),
// CSS quy đổi ra dịch chuyển. Chỉ tính cho cảnh đang trong màn hình, mỗi lần cuộn một khung; không chiếm
// cuộn. Giảm chuyển động → đứng yên ở vị trí cuối (p = 0).
function initStageMotion() {
    const stages = [...document.querySelectorAll('main .stage')];
    if (!stages.length) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
        stages.forEach((st) => { st.style.setProperty('--stage-p', '0'); st.dataset.motion = 'static'; });
        return;
    }
    const visible = new Set();
    let pending = false;
    const update = () => {
        pending = false;
        const vh = window.innerHeight;
        visible.forEach((st) => {
            const r = st.getBoundingClientRect();
            const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)));
            st.style.setProperty('--stage-p', p.toFixed(3));
        });
    };
    const schedule = () => {
        if (pending || !visible.size) return;
        pending = true;
        requestAnimationFrame(update);
    };
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
        schedule();
    });
    stages.forEach((st) => { st.dataset.motion = 'scroll'; io.observe(st); });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
}

// Nghiêng theo con trỏ (chỉ máy có chuột): hình trong sân khấu nghiêng tối đa ±4°, có giảm chấn.
// Chỉ chạy rAF khi con trỏ trên sân khấu hoặc hình chưa về chỗ; về chỗ xong thì dừng hẳn.
const TILT_MAX = 4; // độ
function initPointerTilt() {
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    document.querySelectorAll('main .stage').forEach((st) => {
        let tx = 0; let ty = 0; let x = 0; let y = 0; let raf = 0;
        const step = () => {
            x += (tx - x) * 0.12;
            y += (ty - y) * 0.12;
            st.style.setProperty('--tilt-x', `${x.toFixed(2)}deg`);
            st.style.setProperty('--tilt-y', `${y.toFixed(2)}deg`);
            raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.02 ? requestAnimationFrame(step) : 0;
        };
        const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
        st.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse') return;
            const r = st.getBoundingClientRect();
            tx = ((e.clientX - r.left) / r.width - 0.5) * 2 * TILT_MAX;
            ty = -((e.clientY - r.top) / r.height - 0.5) * 2 * TILT_MAX;
            kick();
        });
        st.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
    });
}

for (const init of [initNav, initHeader, initShowReveal, () => observeReveal(), initReadingProgress, initFabAutoHide, initStageMotion, initPointerTilt]) {
    try {
        init();
    } catch (err) {
        console.warn('Lỗi khởi tạo giao diện:', err);
    }
}
