// ===================================
// LIFECYCLE.JS — vòng đời một viên nang, xương sống trang chủ (DESIGN.md)
// Cảnh 1–4 (#process): sân khấu dính, tiến độ cuộn đổi ảnh tách nền (.life-shot) bằng một kiểu chuyển duy nhất:
//   1 Chọn nguyên liệu → 2 Sơ chế, kiểm định → 3 Sấy thăng hoa → 4 Đóng viên nang (500mg).
// Cảnh 5 (#product) và 6 (#use) là hai cảnh riêng nối tiếp.
// Thanh tiến trình: một sợi sin đều ở mép trái, 6 nút cách đều = 6 cảnh.
// Cuộn tự nhiên (sticky), cuộn ngược thì lùi. Chỉ cập nhật khi có cuộn và vòng đời đang trong màn hình.
// Giảm chuyển động / JS lỗi: giữ danh sách bước tĩnh (CSS), không đăng ký gì.
// ===================================

import { isPaged } from './paged.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SCENES = 6; // 4 bước + Thành phẩm + Cách dùng khi cả hai đứng sau vòng đời; trang chủ từ 19/12/2026 chỉ có Cách dùng phía sau → 5 (xem initLifecycle)
const BAR_AMP = 4; // px — biên độ sợi
const BAR_PAD = 8; // px — đệm trên / dưới của sợi

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Chuyển mượt trong khoảng [a, b]
const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};
// Chuyển ảnh: mỗi ranh giới cảnh (t = 1, 2, 3) có một khoảng hòa ±XFADE
const XFADE = 0.16;

// Ảnh của cảnh i (1…4) theo tiến độ t (0…4): in = đã hiện (0…1), out = đã rời (0…1).
// CSS: opacity = in × (1 − out); ảnh cũ thu nhẹ + trôi lên, ảnh mới phóng nhẹ (home.css .life-shot).
export function shotAt(i, t) {
    const enter = i === 1 ? 1 : smooth(i - 1 - XFADE, i - 1 + XFADE, t);
    const leave = i === 4 ? 0 : smooth(i - XFADE, i + XFADE, t);
    return { in: enter, out: leave };
}

// Hạt lớp trước xoáy vào viên nang ở cảnh 4 rồi tan
export function swirlAt(t) {
    const s4 = clamp((t - 3) / 0.8);
    return { swirl: smooth(0.05, 0.6, s4), 'swirl-out': smooth(0.45, 0.75, s4) };
}

// Nền đỏ thẫm cho cảnh chẵn (2, 4): độ phủ chuyển mềm ở ranh giới cảnh
export function washAt(t) {
    return smooth(0.92, 1.08, t) * (1 - smooth(1.92, 2.08, t)) + smooth(2.92, 3.08, t);
}

// Dãy núi xa sau lưng nguyên liệu: chỉ ở cảnh 1 ("nguồn gốc Tây Tạng"), tan đúng lúc nền đỏ thẫm của cảnh 2 phủ lên
export function nuiAt(t) {
    return 1 - smooth(0.9, 1.06, t);
}

// Ảnh hoãn tải (data-src / data-srcset → src / srcset), gắn một lần
export function loadDeferred(img) {
    if (!img) return;
    if (img.dataset.srcset) { img.srcset = img.dataset.srcset; delete img.dataset.srcset; }
    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
}

// Ảnh sân khấu i (2…4) chỉ cần khi khách đã cuộn và cảnh trước nó đang hiện (tiến độ t ≥ i − 2)
export function shotNeeded(i, t, scrolled) {
    return i === 1 || (scrolled && t >= i - 2);
}

export function initLifecycle() {
    const life = document.getElementById('process');
    const product = document.getElementById('product');
    const use = document.getElementById('use');
    const shots = [...(life?.querySelectorAll('.life-live .life-shot') || [])];
    const steps = [...(life?.querySelectorAll('.life-step') || [])];
    const bar = document.querySelector('.life-bar');
    if (!life || !use || shots.length !== 4 || steps.length !== 4) return;
    // Các cảnh nối sau 4 bước, theo thứ tự trên trang: chỉ tính mục đứng SAU vòng đời.
    // Trang chủ hiện tại: [Thành phẩm, Cách dùng] → 6 cảnh. Trang thử "Mở hộp" (Thành phẩm đứng trước vòng đời): [Cách dùng] → 5 cảnh.
    const tail = [product, use].filter((el) => el && (life.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
    const scenes = product && tail.length === 2 ? SCENES : 4 + tail.length;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    // Bản cuộn chỉ bật khi đầu trang đã gắn lớp .motion (public/chuyen-dong.js): máy bật "giảm chuyển động" và điện thoại
    // xoay ngang màn thấp thì dùng danh sách bước tĩnh, cùng lúc với cảnh Mở hộp
    if (reduce || !document.documentElement.classList.contains('motion')) {
        life.dataset.mode = 'static';
        return;
    }
    life.classList.add('is-live');
    life.dataset.mode = 'live';
    // Màn cảm ứng: mỗi lần vuốt một bước (bốn điểm dừng, xem paged.js). Ở chế độ này quãng cuộn của vòng đời là ba bước:
    // điểm dừng k rơi đúng giữa bước k + 1 (t = k + 0,5), chỗ ảnh và chữ của bước đó đứng yên.
    const paged = isPaged();
    // Vùng vòng đời vừa cao thêm 4 màn → nếu khách mở thẳng một neo (vd. /#product) thì cuộn lại cho đúng
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));

    // --- Thanh tiến trình ---
    let barPath = null;
    let barLen = 0;
    let nodes = [];
    function buildBar() {
        if (!bar) return;
        const h = bar.clientHeight;
        const w = bar.clientWidth;
        const cx = w / 2;
        const span = h - 2 * BAR_PAD;
        const lambda = span / (scenes - 1); // nút rơi đúng chỗ sợi cắt trục giữa
        bar.setAttribute('viewBox', `0 0 ${w} ${h}`);
        let d = '';
        for (let y = 0; y <= span; y += 2) {
            const x = cx + BAR_AMP * Math.sin((2 * Math.PI * y) / lambda);
            d += `${y ? 'L' : 'M'}${x.toFixed(2)},${(BAR_PAD + y).toFixed(2)}`;
        }
        const track = document.createElementNS(SVG_NS, 'path');
        track.setAttribute('class', 'life-bar-track');
        track.setAttribute('d', d);
        barPath = document.createElementNS(SVG_NS, 'path');
        barPath.setAttribute('class', 'life-bar-line');
        barPath.setAttribute('d', d);
        bar.replaceChildren(track, barPath);
        barLen = barPath.getTotalLength();
        barPath.style.strokeDasharray = `${barLen} ${barLen}`;
        nodes = [];
        for (let k = 0; k < scenes; k += 1) {
            const c = document.createElementNS(SVG_NS, 'circle');
            c.setAttribute('class', 'life-bar-node');
            c.setAttribute('cx', cx.toFixed(2));
            c.setAttribute('cy', (BAR_PAD + k * lambda).toFixed(2));
            c.setAttribute('r', '4.5');
            bar.append(c);
            nodes.push(c);
        }
    }

    const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

    function update() {
        const vh = window.innerHeight;
        const y = window.scrollY;
        const stage = life.querySelector('.life-stage');
        const lifeTop = docTop(life);
        const run = Math.max(1, life.offsetHeight - stage.offsetHeight);
        const header = parseFloat(getComputedStyle(stage).top) || 0;
        const p = clamp((y + header - lifeTop) / run); // tiến độ cảnh 1–4
        const t = paged ? 0.5 + p * 3 : p * 4;

        // Ảnh + nền + chữ của cảnh 1–4 (ảnh 2–4 gắn src khi sắp cần)
        const scrolled = y > 0;
        shots.forEach((img, k) => {
            if (img.dataset.src && shotNeeded(k + 1, t, scrolled)) loadDeferred(img);
            const v = shotAt(k + 1, t);
            img.style.setProperty('--in', v.in.toFixed(3));
            img.style.setProperty('--out', v.out.toFixed(3));
        });
        life.style.setProperty('--wash', washAt(t).toFixed(3));
        life.style.setProperty('--nui', nuiAt(t).toFixed(3));
        life.style.setProperty('--life-p', p.toFixed(4));
        for (const [k, v] of Object.entries(swirlAt(t))) life.style.setProperty(`--${k}`, v.toFixed(3));
        const local = Math.min(4, Math.floor(t) + 1);
        steps.forEach((li, i) => {
            li.classList.toggle('is-current', i + 1 === local);
            li.classList.toggle('is-past', i + 1 < local);
        });
        life.dataset.scene = String(local);

        // Cảnh toàn vòng đời (cảnh nối = khi mục đó qua giữa màn hình); tiến độ sợi: 4 bước chiếm 3 khoảng đầu,
        // mỗi cảnh nối thêm một khoảng
        const mid = y + vh / 2;
        const gaps = scenes - 1;
        let scene = local;
        let f = (p * 3) / gaps;
        let from = lifeTop - header + run; // hết cảnh 4
        tail.forEach((el, k) => {
            if (mid >= docTop(el)) scene = 5 + k;
            const to = docTop(el) + el.offsetHeight / 2 - vh / 2;
            if (y > from) f = (3 + k) / gaps + clamp((y - from) / Math.max(1, to - from)) / gaps;
            from = to;
        });

        if (bar) {
            // Tờ "Chi tiết sản phẩm" đang mở trong màn: sợi tạm ẩn để không chạm mép tờ
            const sheet = product?.querySelector('.product-details[open] .leaflet')?.getBoundingClientRect();
            const sheetInView = !!sheet && sheet.top < vh && sheet.bottom > 0;
            const on = lifeTop - header <= y + 1 && docTop(use) + use.offsetHeight >= mid && !sheetInView;
            bar.classList.toggle('is-on', on);
            bar.dataset.scene = String(scene);
            // Cảnh Cách dùng nền vàng: thanh đổi sang nét tối (CSS .life-bar[data-gold="1"])
            bar.dataset.gold = scene > 4 && tail[scene - 5] === use ? '1' : '0';
            bar.dataset.progress = f.toFixed(3);
            if (barPath) barPath.style.strokeDashoffset = String(barLen * (1 - f));
            nodes.forEach((n, k) => {
                n.classList.toggle('is-done', k + 1 < scene);
                n.classList.toggle('is-current', k + 1 === scene);
            });
        }
    }

    // Chỉ chạy khi vòng đời (cảnh 1–6) có trong màn hình: mỗi lần cuộn một khung, không vòng lặp
    const visible = new Set();
    let pending = false;
    const schedule = () => {
        if (pending || !visible.size) return;
        pending = true;
        requestAnimationFrame(() => { pending = false; update(); });
    };
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
            if (!visible.size && bar) bar.classList.remove('is-on');
            schedule();
        });
        [life, product, use].filter(Boolean).forEach((el) => io.observe(el));
    } else {
        visible.add(life);
        shots.forEach(loadDeferred);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', () => { buildBar(); schedule(); }, { passive: true });
    product?.querySelector('.product-details')?.addEventListener('toggle', schedule);
    buildBar();
    update();
}
