// ===================================
// PAGED.JS — màn cảm ứng: MỖI LẦN VUỐT MỘT MÀN (01/01/2027, anh Kha: "lực vuốt bình thường so với nội dung hiển thị ra
// nó bị trượt nhau").
// Trước đây phần đầu trang chủ (cảnh Mở hộp, vòng đời) chạy theo vị trí cuộn liên tục: trên điện thoại một cú vuốt có
// quán tính đi xa 1,5 – 3 màn hình nên lướt qua cả một màn chữ. Giờ trên màn cảm ứng, mỗi màn là một điểm dừng
// (CSS scroll-snap, "scroll-snap-stop: always"): vuốt mạnh hay nhẹ cũng dừng đúng ở màn kế tiếp, máy quay lướt tới đó.
// Lúc ngón tay còn kéo thì cảnh vẫn đi theo tay. Máy tính (chuột, bàn rê) giữ cách cuộn liên tục như cũ.
// Vuốt rất mạnh cần thêm initPagedSwipe() ở cuối file (Chrome / Android).
// Lớp .paged trên <html> do public/chuyen-dong.js gắn trước lần vẽ đầu; điểm dừng (.snap-stop) nằm sẵn trong index.html;
// CSS: css/unbox.css mục "MỖI LẦN VUỐT MỘT MÀN".
// ===================================

export function isPaged() {
    return document.documentElement.classList.contains('paged');
}

// Cảnh Mở hộp, chế độ từng màn: vị trí cuộn s (0 … 1, năm điểm dừng cách đều 0 · ¼ · ½ · ¾ · 1) → tiến độ p của cú máy.
// Quanh mỗi điểm dừng là một đoạn gần như đứng yên (máy quay ở đúng tư thế nghỉ của màn đó, chữ của màn đang hiện),
// giữa hai điểm dừng máy quay đi hết đoạn chuyển cảnh.
// Tư thế nghỉ: 0 bộ quà · 0,41 hộp mở trọn khung · 0,605 cầm lọ · 0,82 viên nang · 1 bộ quà + chào giá.
const PAGED_MAP = [
    [0, 0], [0.03, 0.03],
    [0.22, 0.395], [0.25, 0.41], [0.28, 0.425],
    [0.47, 0.59], [0.5, 0.605], [0.53, 0.62],
    [0.72, 0.805], [0.75, 0.82], [0.78, 0.835],
    [0.97, 0.985], [1, 1],
];
export const PAGED_STOPS = [0, 0.41, 0.605, 0.82, 1];
export function pagedP(s) {
    if (!(s > 0)) return 0;
    if (s >= 1) return 1;
    let i = 0;
    while (i < PAGED_MAP.length - 2 && s > PAGED_MAP[i + 1][0]) i += 1;
    const [s0, p0] = PAGED_MAP[i];
    const [s1, p1] = PAGED_MAP[i + 1];
    return p0 + ((s - s0) / (s1 - s0)) * (p1 - p0);
}

// Đang ở màn thứ mấy (0 … 4) của cảnh Mở hộp, theo tiến độ p — cho vạch năm đoạn
export function pageAt(p) {
    return p < 0.21 ? 0 : p < 0.51 ? 1 : p < 0.71 ? 2 : p < 0.9 ? 3 : 4;
}

// Một cú vuốt được tới những điểm dừng nào: [màn liền trước, màn liền sau] của chỗ đang đứng.
// tops: vị trí các điểm dừng (tăng dần); near: lệch chừng này vẫn coi là đang ở điểm dừng đó. Đang ở giữa một mục dài
// (tờ Chi tiết đang mở, dưới mục Đại lý) thì là hai điểm dừng hai bên.
export function swipeRange(tops, y, near) {
    let at = -1;
    tops.forEach((t, i) => {
        if (Math.abs(t - y) <= near && (at < 0 || Math.abs(t - y) < Math.abs(tops[at] - y))) at = i;
    });
    if (at >= 0) return [at - 1, at + 1];
    const passed = tops.filter((t) => t <= y).length;
    return [passed - 1, passed];
}

// Vuốt rất mạnh vẫn chỉ đi một màn (sửa 01/01/2027, đo trên Chrome). "scroll-snap-stop: always" chỉ chặn ở điểm dừng đầu tiên
// tính từ chỗ NHẢ TAY: kéo nhanh hơn nửa màn hình thì lúc nhả trang đã tới hoặc qua màn kế, đà cuộn đi tiếp một màn nữa.
// Cách sửa: ngón tay vừa chạm thì tạm tắt mọi điểm dừng xa hơn một màn (.snap-off), trình duyệt chỉ còn đúng màn liền trước /
// liền sau để dừng (.snap-next: màn liền sau là một mục cao hơn màn hình thì dừng ở ĐẦU mục). Trang đứng yên, hoặc khách bấm một link, thì bật lại hết.
// iPhone / iPad (Safari) vốn đã dừng đúng một màn nên không đụng tới.
export function initPagedSwipe() {
    if (!isPaged() || CSS.supports('-webkit-touch-callout', 'none')) return;
    const main = document.querySelector('.home-main');
    const dealer = document.getElementById('dealer');
    if (!main || !dealer) return;
    const chain = [...main.querySelectorAll('.snap-stop, .section-details, #use, #voice, #dealer')]; // các màn đi từng bước, theo thứ tự trên trang
    const free = [...main.querySelectorAll('#dealer ~ section'), document.querySelector('.site-footer')].filter(Boolean); // cuộn tự do
    const all = [...chain, ...free];
    let touching = false;
    let timer = 0;

    const release = () => {
        clearTimeout(timer);
        all.forEach((el) => el.classList.remove('snap-off', 'snap-next'));
    };
    const releaseWhenStill = () => {
        clearTimeout(timer);
        timer = setTimeout(() => { if (!touching) release(); }, 250);
    };
    const guard = () => {
        const y = window.scrollY;
        const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        // Tờ Chi tiết đang đóng thì không phải một điểm dừng
        const stops = chain.filter((el) => !el.matches('.section-details') || el.querySelector('details[open]'));
        const [lo, hi] = swipeRange(stops.map((el) => el.getBoundingClientRect().top + y - pad), y, window.innerHeight * 0.32);
        stops.forEach((el, i) => {
            el.classList.toggle('snap-off', i < Math.min(lo, stops.length - 1) || i > hi);
            el.classList.toggle('snap-next', i === hi);
        });
        free.forEach((el) => el.classList.toggle('snap-off', hi < stops.length));
    };

    window.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) return;
        touching = true;
        clearTimeout(timer);
        guard();
    }, { passive: true });
    for (const ev of ['touchend', 'touchcancel']) {
        window.addEventListener(ev, (e) => {
            if (e.touches.length) return;
            touching = false;
            releaseWhenStill();
        }, { passive: true });
    }
    window.addEventListener('scroll', () => { if (!touching) releaseWhenStill(); }, { passive: true });
    window.addEventListener('click', release, { capture: true }); // bấm menu / link: phải tới được mọi mục
}

// ===================================
// MÁY TÍNH — MỖI LẦN LĂN MỘT CẢNH (01/01/2027, anh Kha: "chuyển cảnh không phụ thuộc con lăn, khi lăn thì qua cảnh mượt mà")
// Trước đây cảnh chạy theo vị trí cuộn: lăn chậm thì chuyển cảnh chậm (màn 1 → 2 mất 1,4 tới 10 giây tùy tay), dừng tay
// thì cảnh đứng lưng chừng. Giờ một lần lăn (một nấc hay nhiều nấc, nhanh hay chậm), phím ↓ ↑ / Space / Page Down / Up
// = trang tự trượt tới cảnh kế trong một nhịp cố định. Không dùng CSS scroll-snap cho chuột: đã thử, lăn từng nấc thì
// trang bật về cảnh cũ, lăn một hơi dài thì nhảy ba cảnh.
// Các cảnh (cùng chuỗi với điện thoại): Mở hộp 5 màn → vòng đời 4 bước → Cách dùng → Lời người làm → Đại lý; dưới Đại lý cuộn tự do.
// Lớp .stepped trên <html> do public/chuyen-dong.js gắn trước lần vẽ đầu (máy không phải màn cảm ứng).
// ===================================
export const STEP_MS = 900; // một lần chuyển cảnh
const LIFE_STOPS = [0, 0.375, 0.625, 0.875]; // vòng đời: chỗ ảnh + chữ của từng bước đứng yên

export function isStepped() {
    return document.documentElement.classList.contains('stepped');
}

// Cảnh kế theo hướng dir (1 xuống, -1 lên) tính từ vị trí y; lệch dưới near px vẫn coi là đang đứng ở cảnh đó
export function stepTarget(stops, y, dir, near = 24) {
    if (dir > 0) return stops.find((s) => s > y + near) ?? null;
    for (let i = stops.length - 1; i >= 0; i -= 1) if (stops[i] < y - near) return stops[i];
    return null;
}

// Lăn ở vị trí y theo hướng dir thì làm gì: trả về vị trí cảnh cần trượt tới, hoặc null = để trình duyệt cuộn thường.
// free: các đoạn [đầu, cuối] có nội dung đọc được (tờ Chi tiết đang mở, mục Cách dùng, dưới mục Đại lý). Đoạn nào dài
// hơn một màn (view) thì cuộn thường bên trong, còn cách đầu / cuối đoạn chưa tới một màn mới trượt tới đó.
export function stepPlan(stops, free, y, dir, view) {
    for (const [a, b] of free) {
        if (y < a - 2 || y > b + 2 || b - a <= view * 1.05) continue;
        if (dir > 0 ? b - y > view : y - a > view) return null;
    }
    return stepTarget(stops, y, dir);
}

export function initStepScroll() {
    const html = document.documentElement;
    if (!isStepped()) return;
    const hero = document.getElementById('hero');
    const life = document.getElementById('process');
    const use = document.getElementById('use');
    const dealer = document.getElementById('dealer');
    const heroStage = hero?.querySelector('.unbox-stage');
    const lifeStage = life?.querySelector('.life-stage');
    if (!heroStage || !lifeStage || !use || !dealer || hero.dataset.mode !== 'live' || life.dataset.mode !== 'live') {
        html.classList.remove('stepped');
        return;
    }
    const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;
    const tail = [use, document.getElementById('voice'), dealer].filter(Boolean); // Cách dùng → Lời người làm → Đại lý

    function layout() {
        const head = parseFloat(getComputedStyle(heroStage).top) || 0;
        const hTop = docTop(hero) - head;
        const hRun = Math.max(1, hero.offsetHeight - heroStage.offsetHeight);
        const lTop = docTop(life) - (parseFloat(getComputedStyle(lifeStage).top) || 0);
        const lRun = Math.max(1, life.offsetHeight - lifeStage.offsetHeight);
        const scenes = PAGED_STOPS.length + LIFE_STOPS.length; // 9 cảnh của Mở hộp + vòng đời, sau đó mỗi mục một cảnh
        const stops = [...PAGED_STOPS.map((p) => hTop + hRun * p), ...LIFE_STOPS.map((p) => lTop + lRun * p), ...tail.map((el) => docTop(el) - head)].map(Math.round);
        // Đoạn có nội dung đọc được: tờ Chi tiết (giữa màn chào giá và vòng đời), từng mục cuối chuỗi, và phần dưới mục Đại lý
        const free = [[stops[4], stops[5]], ...stops.slice(scenes).map((s, i, a) => [s, a[i + 1] ?? Infinity])];
        return { stops, view: window.innerHeight - head, free };
    }
    const plan = (dir) => {
        const g = layout();
        return stepPlan(g.stops, g.free, window.scrollY, dir, g.view);
    };

    let raf = 0;
    let ended = 0;
    function stop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
    }
    function go(to, ms = STEP_MS) {
        stop();
        const from = window.scrollY;
        const t0 = performance.now();
        const frame = (now) => {
            const k = Math.min(1, (now - t0) / ms);
            const e = 1 - (1 - k) ** 3; // đi ngay khi lăn, chậm dần về cuối (máy quay có quán tính riêng nên lúc đầu vẫn êm)
            window.scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
            if (k < 1) raf = requestAnimationFrame(frame);
            else { raf = 0; ended = performance.now(); }
        };
        raf = requestAnimationFrame(frame);
    }

    // Con lăn / bàn rê. Một "lần lăn" = chuỗi sự kiện cách nhau dưới 100ms; mỗi lần lăn chỉ đi một cảnh.
    // Lăn liền tay lâu hơn một nhịp chuyển cảnh: chỉ con lăn chuột (nấc lớn) mới đi tiếp, đà trượt của bàn rê thì không.
    let lastAt = 0;
    let lastDir = 0;
    let lastSize = 0;
    let sum = 0;
    let used = false;
    window.addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.defaultPrevented || html.classList.contains('nav-open')) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1);
        if (!dy) return;
        const now = performance.now();
        const dir = Math.sign(dy);
        const size = Math.abs(dy);
        // Đà trượt của bàn rê đôi khi hở một nhịp (tới ~0,3 giây) rồi chạy tiếp với nấc nhỏ dần: vẫn là lần lăn cũ
        const tail = now - lastAt <= 350 && size < 50 && size <= lastSize * 1.2;
        lastSize = size;
        if ((now - lastAt > 100 && !tail) || dir !== lastDir) {
            sum = 0;
            used = !!raf; // bắt đầu lăn lúc cảnh đang chuyển: không tính là một lần lăn mới
        }
        lastAt = now;
        lastDir = dir;
        if (raf) {
            e.preventDefault();
            return;
        }
        const to = plan(dir);
        if (to === null) return;
        e.preventDefault();
        sum += Math.abs(dy);
        if (used ? Math.abs(dy) >= 50 && now - ended > 150 : sum >= 8) {
            used = true;
            go(to);
        }
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
        if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || html.classList.contains('nav-open')) return;
        const el = e.target instanceof Element ? e.target : null;
        if (el?.closest('input, textarea, select, [contenteditable]')) return;
        let dir = 0;
        if (e.key === 'ArrowDown' || e.key === 'PageDown') dir = 1;
        else if (e.key === 'ArrowUp' || e.key === 'PageUp') dir = -1;
        else if (e.key === ' ' && !el?.closest('a, button, summary, [role="switch"]')) dir = e.shiftKey ? -1 : 1;
        if (!dir) return;
        if (raf) {
            e.preventDefault();
            return;
        }
        const to = plan(dir);
        if (to === null) return;
        e.preventDefault();
        go(to);
    });

    // Kéo thanh cuộn rồi thả: trang về cảnh gần nhất (trong đoạn nội dung dài thì ở yên, trừ khi sát đầu / cuối đoạn)
    let dragging = false;
    function settle() {
        const g = layout();
        const y = window.scrollY;
        if (y > g.stops[g.stops.length - 1]) return;
        const inside = g.free.find(([a, b]) => y > a && y < b && b - a > g.view * 1.05);
        if (inside && Math.min(y - inside[0], inside[1] - y) > g.view / 2) return;
        const to = g.stops.reduce((best, s) => (Math.abs(s - y) < Math.abs(best - y) ? s : best));
        if (Math.abs(to - y) > 2) go(to, 500);
    }
    const drop = () => {
        if (!dragging) return;
        dragging = false;
        settle();
    };
    window.addEventListener('mousedown', (e) => {
        stop(); // bấm chuột (link, menu, thanh cuộn): nhường cho thao tác đó
        if (e.clientX >= html.clientWidth) dragging = true;
    }, true);
    window.addEventListener('mouseup', drop, true);
    window.addEventListener('mousemove', (e) => { if (e.buttons === 0) drop(); }, true);
    window.addEventListener('touchstart', stop, { passive: true });
}
