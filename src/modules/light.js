// ===================================
// LIGHT.JS — nền hero trang chủ: dải lụa vàng trôi chậm sau viên nang (canvas 2D);
// chùm đèn chiếu xuống là CSS (home.css). Nền hero là chỗ duy nhất có vòng lặp (DESIGN.md).
// Thuần trang trí: aria-hidden, không bắt sự kiện chuột. JS lỗi / không chạy → trang vẫn dùng bình thường.
// Màu đọc từ token CSS (--gold-primary, --gold-light, --crimson), không viết mã màu trong file này.
// ===================================

const prefersReducedMotion = () =>
    !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Đọc token màu CSS → [r, g, b] (token viết dạng #RRGGBB / #RGB / rgb())
function tokenRGB(name) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    let m = value.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (m) return m.slice(1, 4).map((h) => parseInt(h, 16));
    m = value.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i);
    if (m) return m.slice(1, 4).map((h) => parseInt(h + h, 16));
    m = value.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
    if (m) return m.slice(1, 4).map(Number);
    return null;
}

const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;

// ===================================
// 1. NỀN HERO — dải lụa vàng
// data-light trên lớp: "static" (đứng yên: giảm chuyển động / chưa chạy), "running", "paused"
// ===================================

// Mỗi dải: vị trí dọc (theo cỡ khung ảnh), biên độ, số sóng ngang, tốc độ, độ sáng
const RIBBONS_WIDE = [
    { y: -0.62, amp: 0.08, freq: 0.8, speed: 0.05, phase: 0.0, alpha: 0.11, tone: 'light', glow: 0.8 },
    { y: -0.3, amp: 0.11, freq: 0.6, speed: -0.04, phase: 1.7, alpha: 0.09, tone: 'gold', glow: 0.65 },
    { y: 0.05, amp: 0.13, freq: 0.7, speed: 0.035, phase: 3.1, alpha: 0.12, tone: 'light', glow: 1 },
    { y: 0.36, amp: 0.1, freq: 0.9, speed: -0.05, phase: 4.4, alpha: 0.09, tone: 'gold', glow: 0.7 },
    { y: 0.62, amp: 0.08, freq: 0.75, speed: 0.045, phase: 5.6, alpha: 0.11, tone: 'light', glow: 0.85 },
];
// Khổ < 768: bản nhẹ — 3 dải, ít sợi, 30 khung/giây
const RIBBONS_SMALL = [
    { y: -0.62, amp: 0.07, freq: 0.7, speed: 0.05, phase: 0.4, alpha: 0.12, tone: 'light', glow: 1 },
    { y: -0.22, amp: 0.09, freq: 0.6, speed: -0.04, phase: 2.2, alpha: 0.1, tone: 'gold', glow: 0.9 },
    { y: 0.38, amp: 0.07, freq: 0.8, speed: 0.045, phase: 4.0, alpha: 0.12, tone: 'light', glow: 0.95 },
];

// Lớp sáng của thân dải: [bề rộng theo cỡ khung ảnh, độ đậm] — rộng-mờ (quầng) → hẹp-sáng (thân)
const GLOW_LAYERS = [[0.16, 0.035], [0.085, 0.06], [0.04, 0.11], [0.016, 0.22]];
const CORE_ALPHA = 0.7; // lõi vàng sáng giữa dải
const THREAD_GAIN = 1.4; // vân sợi mảnh

// Độ nghiêng của dải: đi lên từ góc dưới-trái tới trên-phải (qua sau lọ), tránh khối chữ
const SLOPE_WIDE = -0.42;
const SLOPE_SMALL = -0.32;

export function initHeroLight() {
    const hero = document.getElementById('hero');
    const layer = hero?.querySelector('.hero-light');
    const canvas = layer?.querySelector('canvas');
    const media = hero?.querySelector('.hero-media');
    const copy = hero?.querySelector('.hero-copy');
    if (!layer || !canvas || !media || !copy || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const colors = { gold: tokenRGB('--gold-primary'), light: tokenRGB('--gold-light'), crimson: tokenRGB('--crimson') };
    if (!ctx || !colors.gold || !colors.light || !colors.crimson) return;

    const reduce = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let small = false;
    let focus = { x: 0, y: 0, size: 1 };
    let text = { x: 0, y: 0, rx: 1, ry: 1 };
    let ribbons = [];

    function measure() {
        const box = layer.getBoundingClientRect();
        // Kích thước bố cục thật của khung ảnh (bỏ qua hiệu ứng phóng lúc mở trang)
        const mBox = media.getBoundingClientRect();
        const size = media.offsetWidth || mBox.width;
        w = box.width;
        h = box.height;
        small = window.innerWidth < 768;
        // Dải lụa là ánh sáng mềm → vẽ ở độ phân giải thấp hơn màn rồi để trình duyệt phóng (nhẹ hơn ~2–4 lần)
        const dpr = Math.min(window.devicePixelRatio || 1, 2) * (small ? 0.5 : 0.6);
        canvas.width = Math.max(1, Math.round(w * dpr));
        canvas.height = Math.max(1, Math.round(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        focus = {
            x: mBox.left - box.left + mBox.width / 2,
            y: mBox.top - box.top + mBox.height / 2,
            size,
        };
        const c = copy.getBoundingClientRect();
        text = {
            x: c.left - box.left + c.width / 2, y: c.top - box.top + c.height / 2,
            rx: c.width * 0.95, ry: c.height * 0.95,
        };

        const fade = (x) => Math.min(1, Math.max(0, x / w));
        ribbons = (small ? RIBBONS_SMALL : RIBBONS_WIDE).map((r) => {
            const tone = colors[r.tone];
            const grad = ctx.createLinearGradient(0, 0, w, 0);
            if (small) {
                grad.addColorStop(0, rgba(tone, 0.5));
                grad.addColorStop(0.5, rgba(tone, 1));
                grad.addColorStop(1, rgba(tone, 0.5));
            } else {
                // Sáng nhất quanh lọ, dịu dần về hai mép
                grad.addColorStop(0, rgba(tone, 0.45));
                grad.addColorStop(fade(focus.x - size * 0.9), rgba(tone, 0.75));
                grad.addColorStop(fade(focus.x), rgba(tone, 1));
                grad.addColorStop(1, rgba(tone, 0.6));
            }
            const core = ctx.createLinearGradient(0, 0, w, 0);
            core.addColorStop(0, rgba(colors.light, small ? 0.5 : 0.35));
            core.addColorStop(small ? 0.5 : fade(focus.x), rgba(colors.light, 1));
            core.addColorStop(1, rgba(colors.light, 0.5));
            return { ...r, grad, core, threads: small ? 8 : 13 };
        });
    }

    function draw(now) {
        const t = now / 1000;
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, w, h);

        // Quầng ấm sau lọ: đỏ thẫm pha vàng, rất nhẹ
        const halo = ctx.createRadialGradient(focus.x, focus.y, 0, focus.x, focus.y, focus.size * 0.95);
        halo.addColorStop(0, rgba(colors.gold, 0.2));
        halo.addColorStop(0.45, rgba(colors.crimson, 0.22));
        halo.addColorStop(1, rgba(colors.crimson, 0));
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        // Dải lụa phát sáng: thân dày (quầng tỏa → thân → lõi vàng sáng) + vân sợi mảnh, cộng sáng ('lighter')
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const step = small ? 14 : 10;
        for (const r of ribbons) {
            const cy = focus.y + r.y * focus.size;
            const slope = small ? SLOPE_SMALL : SLOPE_WIDE;
            const amp = r.amp * focus.size;
            const k = 2 * Math.PI * r.freq / w;
            const drift = t * r.speed * 2 * Math.PI;

            // Thân dải: cùng một đường giữa, vẽ nhiều lớp từ rộng-mờ tới hẹp-sáng
            ctx.beginPath();
            for (let x = -step; x <= w + step; x += step) {
                const y = cy + slope * (x - focus.x)
                    + amp * Math.sin(x * k + drift + r.phase)
                    + amp * 0.35 * Math.sin(x * k * 1.9 - drift * 0.8 + r.phase * 1.3);
                if (x === -step) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = r.grad;
            for (const [width, alpha] of GLOW_LAYERS) {
                ctx.lineWidth = Math.max(1, width * focus.size);
                ctx.globalAlpha = alpha * r.glow;
                ctx.stroke();
            }
            ctx.strokeStyle = r.core;
            ctx.lineWidth = small ? 1.5 : 2;
            ctx.globalAlpha = CORE_ALPHA * r.glow;
            ctx.stroke();

            // Vân lụa: các sợi mảnh lệch nhau quanh thân dải
            ctx.strokeStyle = r.grad;
            ctx.lineWidth = 1;
            for (let j = 0; j < r.threads; j += 1) {
                const mid = (r.threads - 1) / 2;
                const center = 1 - Math.abs(j - mid) / (mid + 1);
                ctx.globalAlpha = r.alpha * THREAD_GAIN * (0.35 + center * 1.3);
                ctx.beginPath();
                for (let x = -step; x <= w + step; x += step) {
                    const twist = Math.sin(x * k * 0.5 - drift * 0.6 + r.phase);
                    const y = cy + slope * (x - focus.x)
                        + amp * Math.sin(x * k + drift + r.phase + j * 0.045)
                        + amp * 0.35 * Math.sin(x * k * 1.9 - drift * 0.8 + r.phase * 1.3)
                        + (j - mid) * 1.6 * (1 + 0.8 * twist);
                    if (x === -step) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
        }
        ctx.globalAlpha = 1;

        // Che mềm vùng chữ hero: dải sáng lùi lại sau tiêu đề để chữ giữ tương phản
        ctx.globalCompositeOperation = 'destination-out';
        ctx.save();
        ctx.translate(text.x, text.y);
        ctx.scale(1, text.ry / text.rx);
        const shield = ctx.createRadialGradient(0, 0, 0, 0, 0, text.rx);
        shield.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
        shield.addColorStop(0.75, 'rgba(0, 0, 0, 0.88)');
        shield.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shield;
        ctx.fillRect(-text.rx, -text.rx, text.rx * 2, text.rx * 2);
        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
    }

    // --- Vòng vẽ: chỉ chạy khi hero đang hiện và tab đang mở ---
    let raf = 0;
    let running = false;
    let heroVisible = true;
    let last = 0;
    let cost = 0; // thời gian vẽ trung bình (ms)

    function frame(now) {
        raf = requestAnimationFrame(frame);
        // Bản nhẹ (mobile) hoặc máy yếu (vẽ > 8ms/khung): ~30 khung/giây để cuộn trang luôn mượt
        if ((small || cost > 8) && now - last < 33) return;
        last = now;
        const t0 = performance.now();
        draw(now);
        cost = cost * 0.9 + (performance.now() - t0) * 0.1;
    }

    function setState() {
        if (reduce) return;
        const shouldRun = heroVisible && !document.hidden;
        if (shouldRun && !running) {
            running = true;
            raf = requestAnimationFrame(frame);
            layer.dataset.light = 'running';
            hero.dataset.light = 'running';
        } else if (!shouldRun && running) {
            running = false;
            cancelAnimationFrame(raf);
            layer.dataset.light = 'paused';
            hero.dataset.light = 'paused';
        }
    }

    measure();
    // Giảm chuyển động: một khung tĩnh đẹp (vẫn có ánh sáng), không vòng vẽ
    draw(reduce ? 14000 : performance.now());
    layer.classList.add('is-ready');
    layer.dataset.light = 'static';

    const redraw = () => {
        measure();
        if (!running) draw(reduce ? 14000 : performance.now());
    };
    if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(layer);
    media.addEventListener('animationend', redraw, { once: true });

    if (reduce) return;
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            heroVisible = entries[entries.length - 1].isIntersecting;
            setState();
        }).observe(hero);
    }
    document.addEventListener('visibilitychange', setState);
    setState();
}
