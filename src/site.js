// ===================================
// SITE.JS — dùng chung cho MỌI trang
// Menu mobile, nút về trang chủ ở trang con, viền header khi cuộn, hiện dần khi cuộn, thanh tiến độ đọc, nút Sáng / Tối.
// Không gọi mạng. Chỉ lưu một thứ trên máy người xem: lựa chọn giao diện Sáng / Tối. JS lỗi thì trang vẫn đọc được bình thường.
// ===================================

function initNav() {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (!toggle || !links) return;

    const setOpen = (open) => {
        links.classList.toggle('is-open', open);
        // Menu mở → dưới 960px khóa cuộn nền; từ 960px thanh dọc mở rộng (CSS quyết định)
        document.documentElement.classList.toggle('nav-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    };

    toggle.addEventListener('click', () => setOpen(!links.classList.contains('is-open')));

    links.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
    });

    // Bấm ra ngoài menu → đóng (điện thoại: khung kính; máy tính: thanh dọc đang mở rộng)
    document.addEventListener('click', (e) => {
        if (!links.classList.contains('is-open')) return;
        if (links.contains(e.target) || toggle.contains(e.target)) return;
        setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && links.classList.contains('is-open')) {
            setOpen(false);
            toggle.focus({ preventScroll: true }); // nút ☰ nằm trong header dính, luôn thấy — không cuộn trang
        }
    });
}

// Nút về trang chủ ở trang con ("‹ Maldala Duy Đức" và mục "Trang chủ" trong menu): vừa từ trang chủ sang
// thì lùi lại một bước (về đúng chỗ đang xem); còn lại (mở thẳng link, đi từ trang khác, đã bấm link neo
// trong trang) thì link "/" chạy bình thường.
function initBackHome() {
    const links = document.querySelectorAll('[data-back-home]');
    if (!links.length) return;
    let movedInPage = false;
    window.addEventListener('hashchange', () => { movedInPage = true; });
    const onClick = (e) => {
        if (movedInPage || window.history.length < 2 || !document.referrer) return;
        try {
            const ref = new URL(document.referrer);
            if (ref.origin === window.location.origin && (ref.pathname === '/' || ref.pathname === '/index.html')) {
                e.preventDefault();
                window.history.back();
            }
        } catch {
            // referrer lạ → để link "/" chạy
        }
    };
    links.forEach((a) => a.addEventListener('click', onClick));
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

// Trang Câu chuyện, máy tính (từ 960px, CSS pages.css): tấm ảnh thật ở lề phải đổi theo đoạn đang đọc — lọ trong hộp từ đầu bài,
// viên nang khi người đọc tới câu trích "Mỗi viên nang tôi làm ra…" (đầu câu trích lên trên vạch 60% chiều cao màn hình); cuộn ngược thì đổi lại.
// Điện thoại: hai ảnh nằm trong dòng bài, lớp này không có tác dụng.
// Tính theo vị trí cuộn (mỗi khung hình một lần), không dùng IntersectionObserver: nhảy thẳng từ cuối bài lên đầu bài (nút lên đầu trang
// khi máy bật giảm chuyển động, phím Home) không đi qua câu trích nên IntersectionObserver không báo, ảnh sẽ đứng sai.
function initStoryPhotos() {
    const col = document.querySelector('.story-col');
    const quote = col?.querySelector('.story-quote');
    if (!col || !quote || !col.querySelector('.story-photo-fig--sau')) return;
    const wide = window.matchMedia?.('(min-width: 960px)');
    col.classList.add('story-doi');
    let pending = false;
    const update = () => {
        pending = false;
        if (wide && !wide.matches) return;
        col.classList.toggle('is-sau', quote.getBoundingClientRect().top < window.innerHeight * 0.6);
    };
    const schedule = () => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
}

// Mọi cỡ màn hình (từ 19/12/2026 máy tính cũng có nút nổi): ẩn cụm nút Gọi / Zalo khi
//  (1) khách đang xem mục Liên hệ, chân trang hoặc vùng có data-hide-fab (khối kêu gọi liên hệ đã có nút gọi / Zalo,
//      tờ Chi tiết sản phẩm đang mở). Vùng data-hide-fab="narrow" (khối mở đầu: nút gọi / Zalo nằm ngay đó, màn hẹp
//      dễ đè) chỉ ẩn nút dưới 960px — máy tính vẫn thấy nút Zalo ở góc ngay từ màn đầu; hoặc
//  (2) một dòng chữ trong vùng có data-fab-avoid (chương Câu chuyện, thẻ trang Đại lý, cảnh Sử dụng) thật sự đi qua
//      góc dưới-phải nơi đặt nút (so từng dòng chữ bằng Range.getClientRects với khung nút).
// Ở chỗ trống (mở đầu trang, khoảng giữa các đoạn) nút hiện lại.
const FAB_GAP = 8; // px — khoảng hở quanh nút khi so với chữ
const REVEAL_LIFT = 18; // px — quãng trượt của hiệu ứng hiện chữ (base.css .reveal)
const FAB_TEXT = 'p, li, h1, h2, h3, blockquote, figcaption, dt, dd, summary, a.btn, .sample-badge, .choice-go';
// Khối bấm / nhãn: so cả khung (nền, viền, đệm), không chỉ dòng chữ
const FAB_BOX = 'a.btn, .sample-badge, .choice-go'; // .choice-go: nút tròn mũi tên cuối hàng lựa chọn (trang Đại lý)

// Khung nút ở vị trí đứng yên (bỏ qua hiệu ứng trượt khi ẩn): tính từ right / bottom trong CSS
export function fabRect(fab) {
    const cs = getComputedStyle(fab);
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const right = vw - (parseFloat(cs.right) || 0);
    const bottom = vh - (parseFloat(cs.bottom) || 0);
    return { left: right - fab.offsetWidth, top: bottom - fab.offsetHeight, right, bottom };
}

// Có dòng chữ nào (trong các khối cho trước) chạm khung r không
export function textHits(blocks, r, gap = FAB_GAP) {
    const range = document.createRange();
    for (const el of blocks) {
        // Chữ đang hiện dần (trượt lên tối đa REVEAL_LIFT px): tính cả vị trí cuối của nó
        const lift = el.closest('.reveal') ? REVEAL_LIFT : 0;
        const b = el.getBoundingClientRect();
        if (b.bottom < r.top - gap || b.top - lift > r.bottom + gap || b.right < r.left - gap || b.left > r.right + gap) continue;
        // Chữ đang ẩn (màn chưa tới của cảnh Mở hộp) không tính
        if (getComputedStyle(el).visibility === 'hidden') continue;
        if (el.matches(FAB_BOX)) return true; // nút / nhãn: khung đã chạm
        // Chỉ so dòng CHỮ (từng nút chữ), bỏ qua icon / watermark SVG nằm trong khối
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (!node.textContent.trim() || node.parentElement.closest('svg')) continue;
            range.selectNodeContents(node);
            for (const line of range.getClientRects()) {
                if (line.width && line.right > r.left - gap && line.left < r.right + gap && line.bottom > r.top - gap && line.top - lift < r.bottom + gap) return true;
            }
        }
    }
    return false;
}

function initFabAutoHide() {
    const fab = document.querySelector('.fab');
    if (!fab || !('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll('#partnership, .site-footer, [data-hide-fab]');
    const blocks = [...document.querySelectorAll('[data-fab-avoid]')].flatMap((root) => [...root.querySelectorAll(FAB_TEXT)]);
    const narrow = window.matchMedia?.('(max-width: 959px)');
    const visible = new Set();
    let covered = false;
    let pending = false;
    // Vùng đang che nút: bỏ vùng chỉ áp dụng cho màn hẹp khi đang ở màn rộng. Cảnh Mở hộp (có data-beat): chỉ ẩn ở
    // màn đầu và màn chào giá — hai màn có sẵn nút Gọi / Zalo; ba màn giữa (Hộp, Lọ, Viên nang) nút nổi vẫn hiện
    const BEATS_WITH_CTA = ['0', '4'];
    const hiding = () => [...visible].filter((t) => {
        if (t.dataset.hideFab !== 'narrow') return true;
        if (narrow && !narrow.matches) return false;
        const beat = t.dataset.beat;
        if (beat === undefined || BEATS_WITH_CTA.includes(beat)) return true;
        // Khoảng chuyển giữa hai màn ("-1"): sát màn đầu hoặc màn chào giá thì vẫn ẩn, để nút không lóe lên rồi tắt
        const p = Number(t.dataset.progress) || 0;
        return beat === '-1' && (p < 0.2 || p > 0.8);
    });

    const apply = () => {
        const zones = hiding();
        fab.classList.toggle('is-hidden', zones.length > 0 || covered);
        // Lý do ẩn: "footer" = khách đã tới chân trang (nút lên đầu trang hiện vào chỗ trống, chân trang thoáng);
        // "zone" = mục Liên hệ / vùng data-hide-fab (form, tờ Chi tiết: không hiện gì để khỏi lấn chữ, ô nhập);
        // "text" = chữ đi qua chỗ nút
        const atFooter = zones.some((t) => t.matches('.site-footer'));
        fab.dataset.hiddenBy = atFooter ? 'footer' : zones.length > 0 ? 'zone' : covered ? 'text' : '';
    };
    const check = () => {
        pending = false;
        covered = blocks.length > 0 && textHits(blocks, fabRect(fab));
        apply();
    };
    // Tính ngay ở lần cuộn đầu, rồi gom các lần cuộn dồn dập thành tối đa một lần mỗi 40ms (hẹn giờ, không dùng
    // requestAnimationFrame: trang không có vòng lặp khung hình nào khi máy bật "giảm chuyển động")
    let last = 0;
    const schedule = () => {
        if (pending) return;
        const wait = 40 - (performance.now() - last);
        if (wait <= 0) { last = performance.now(); check(); return; }
        pending = true;
        setTimeout(() => { last = performance.now(); check(); }, wait);
    };

    // Kiểm ngay lúc tải để nút không lóe lên rồi mới ẩn
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const top0 = (document.getElementById('siteHeader')?.offsetHeight || 0) + 1;
    targets.forEach((t) => {
        const r = t.getBoundingClientRect();
        if (r.top < vh && r.bottom > top0) visible.add(t);
    });
    covered = blocks.length > 0 && textHits(blocks, fabRect(fab));
    apply();
    narrow?.addEventListener?.('change', apply);
    // Cảnh Mở hộp đổi màn: tính lại ngay, và tính lại lần nữa khi chữ của màn cũ đã ẩn hẳn (ẩn trễ 0,32 giây, unbox.css)
    targets.forEach((t) => t.addEventListener('unbox-beat', () => { apply(); schedule(); setTimeout(schedule, 450); }));

    // Phần nằm dưới header dính không tính là "đang xem": ở chế độ từng màn, mục trước dừng sát ngay dưới header nên
    // vẫn còn một dải của nó nằm khuất sau header
    const headerH = document.getElementById('siteHeader')?.offsetHeight || 0;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
        });
        apply();
    }, { rootMargin: `-${headerH + 1}px 0px 0px 0px` });
    targets.forEach((t) => observer.observe(t));
    if (blocks.length) {
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });
    }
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

// Nút lên đầu trang: hiện khi đã cuộn hơn một màn; bấm thì cuộn mượt lên đầu (giảm chuyển động: nhảy thẳng),
// rồi đưa tiêu điểm bàn phím về đầu nội dung chính để người dùng bàn phím / trình đọc màn hình không bị lạc.
function initToTop() {
    const btn = document.getElementById('toTop');
    if (!btn) return;
    // Chỉ đổi class khi trạng thái thật sự đổi (rẻ, không cần requestAnimationFrame)
    let shown = null;
    const update = () => {
        const next = window.scrollY > window.innerHeight;
        if (next !== shown) btn.classList.toggle('is-shown', (shown = next));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    btn.addEventListener('click', () => {
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        document.getElementById('main')?.focus({ preventScroll: true });
    });
}

// ===================================
// NÚT SÁNG / TỐI — đổi data-theme trên <html>, nhớ lựa chọn (public/giao-dien.js đọc lại ở lần mở sau, trước lần vẽ đầu)
// ===================================
const THEME_KEY = 'giao-dien';
function initThemeToggle() {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    const sync = () => {
        const light = root.dataset.theme === 'light';
        btn.setAttribute('aria-checked', String(light));
        // Màu thanh trình duyệt trên điện thoại theo nền trang (đọc từ token, không viết mã màu ở đây)
        const bg = getComputedStyle(root).getPropertyValue('--bg-primary').trim();
        if (meta && bg) meta.setAttribute('content', bg);
    };
    const apply = (light) => {
        if (light) root.dataset.theme = 'light';
        else delete root.dataset.theme;
        try {
            window.localStorage.setItem(THEME_KEY, light ? 'sang' : 'toi');
        } catch (err) {
            // Trình duyệt chặn lưu (chế độ riêng tư): vẫn đổi trong lần xem này
        }
        sync();
    };
    btn.addEventListener('click', () => {
        const light = root.dataset.theme !== 'light';
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        // Cả trang mờ dần sang màu mới (trình duyệt hỗ trợ); nút giữ nguyên để thấy núm trượt (theme.css)
        if (document.startViewTransition && !reduce) document.startViewTransition(() => apply(light));
        else apply(light);
    });
    sync();
}

// In ra giấy (02/01/2027): trang đang ở giao diện Tối mà bấm in thì chữ sáng nằm trên giấy trắng, không đọc được (máy in thường
// không in nền). Lúc in đổi tạm sang giao diện Sáng (chữ tối), in xong trả lại. Trang chủ đã tự lo việc này cùng tờ giới thiệu A4
// (main.js) nên ở đây chỉ làm cho các trang còn lại. Không lưu lựa chọn: chỉ đổi thuộc tính trong lúc in.
function initPrintTheme() {
    if (document.querySelector('.home-main')) return;
    const root = document.documentElement;
    let truoc = null;
    window.addEventListener('beforeprint', () => {
        if (truoc !== null) return;
        truoc = root.getAttribute('data-theme') || '';
        root.setAttribute('data-theme', 'light');
    });
    window.addEventListener('afterprint', () => {
        if (truoc === null) return;
        if (truoc) root.setAttribute('data-theme', truoc);
        else root.removeAttribute('data-theme');
        truoc = null;
    });
}

for (const init of [initThemeToggle, initPrintTheme, initNav, initBackHome, initHeader, initShowReveal, () => observeReveal(), initReadingProgress, initStoryPhotos, initFabAutoHide, initStageMotion, initPointerTilt, initToTop]) {
    try {
        init();
    } catch (err) {
        console.warn('Lỗi khởi tạo giao diện:', err);
    }
}
