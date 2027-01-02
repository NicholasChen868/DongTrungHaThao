// ===================================
// UNBOX.JS — cảnh "Mở hộp", mở đầu trang chủ (19/12/2026, anh Kha duyệt)
// Một sân khấu dính; tiến độ cuộn p (0 … 1) lái một "máy quay" đi qua bốn ảnh thật:
//   túi + hộp + lọ → tiến lại gần cái lọ → (màn trập tròn mở từ cái lọ) → hộp đã mở → cầm lọ → xuyên thủy tinh → viên nang
//   → (màn trập khép lại vào cái lọ) → lại bộ quà nguyên vẹn, kèm giá và nút Gọi / Zalo.
// Mẹo nối cảnh: dòng chữ "Đông Trùng Hạ Thảo" trên nhãn lọ có mặt ở cả ảnh túi lẫn ảnh hộp mở. Máy quay chỉ cần biết
// dòng chữ đó đang ở đâu và rộng bao nhiêu trên màn hình (x, y, U); mỗi ảnh tự đặt mình sao cho dòng chữ của nó
// trùng đúng chỗ đó. Nhờ vậy cái lọ đứng yên một chỗ, còn cảnh quanh nó đổi.
// Ảnh cận lọ (that-lo) là một phần cắt đúng từng điểm ảnh của ảnh hộp mở nên được dán chồng lên làm "miếng nét".
// Máy quay có quán tính: nó đuổi theo vị trí cuộn chứ không nhảy theo từng nấc bánh xe chuột, nên chuyển động liền mạch.
// Lần mở trang đầu chỉ tải ảnh đầu; ba ảnh còn lại tải khi khách bắt đầu cuộn, ảnh nào chưa về thì cảnh trước đứng lại chờ.
// Cuộn ngược thì lùi. Chỉ chạy khi cảnh đang trong màn hình và máy quay chưa tới nơi; đứng yên thì không tốn gì.
// Màn đầu và màn kết có phông núi tuyết (01/01/2027; màn kết + giao diện Sáng từ 02/01/2027): bộ quà dùng tư thế riêng,
// đứng trên phiến đá của ảnh nền (màn kết máy quay gần hơn); phần đặt chỗ + vẽ cảnh nằm ở canh.js, file này chỉ báo cho nó
// vị trí bộ quà ở mỗi khung hình.
// Bản tĩnh (giảm chuyển động / không JS) do CSS lo, file này không đụng tới.
// ===================================

import { isPaged, pagedP, pageAt } from './paged.js';
import { CANH, taoCanh } from './canh.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)); // gò nhỏ quanh c, rộng w

// Số đo trên ảnh nguồn (điểm ảnh): cỡ ảnh, tâm + bề rộng dòng chữ trên nhãn lọ, đỉnh nắp + đáy phần lọ nhìn thấy,
// nửa bề ngang lọ. Đo bằng lưới trên ảnh 19/12/2026. Thay ảnh thì đo lại.
export const SHOTS = {
    tui: { w: 1800, h: 1182, ax: 758, ay: 987, u: 243, top: 667, bottom: 1172, half: 172 },
    hop: { w: 1144, h: 1657, ax: 579.5, ay: 1123, u: 277, top: 798, bottom: 1250, half: 200 },
};

// Khung đặt ảnh đầu (tỉ lệ so với khung nhìn) — phải khớp .unbox-move trong css/unbox.css để lúc JS vào không giật
export const REST = {
    mobile: { cx: 0.5, w: 0.94, h: 0.8 }, // bố cục xếp dọc, điện thoại
    tablet: { cx: 0.5, w: 0.88, h: 0.84 }, // bố cục xếp dọc từ 680px: bộ quà có lề hai bên, dấu niêm không chạm mép
    laptop: { cx: 0.56, w: 0.74, h: 0.7 }, // bố cục ngang 960–1279px: khung nhìn hẹp, bộ quà lùi sang phải
    desktop: { cx: 0.53, w: 0.8, h: 0.74 }, // bố cục ngang từ 1280px
};

// Bố cục ngang (chữ trái, ảnh phải): cùng điều kiện với css/unbox.css
export const SIDE_QUERY = '(min-width: 960px) and (min-aspect-ratio: 5/4)';

// Các tư thế chính của máy quay trong khung nhìn rộng wV, cao hV. cx: vị trí ngang của cái lọ khi cận cảnh (0 … 1).
export function keyframes(wV, hV, cx = 0.5, rest = REST.mobile) {
    const T = SHOTS.tui;
    const H = SHOTS.hop;
    // K0: cả bộ quà nằm gọn trong khung
    const s0 = Math.min((rest.w * wV) / T.w, (rest.h * hV) / T.h);
    const K0 = { U: T.u * s0, x: wV * rest.cx + (T.ax - T.w / 2) * s0, y: hV / 2 + (T.ay - T.h / 2) * s0 };
    // K1: tiến lại gần cái lọ trong ảnh túi (lọ cao ~44% khung). Dừng ở đó: nhãn lọ trong ảnh này mờ, phóng nữa sẽ nhòe.
    // Từ K1 màn trập mở ra ảnh hộp (nhãn lọ nét) và máy tiếp tục tiến trên ảnh đó.
    const b1 = Math.min(0.44 * hV, (0.6 * wV * (T.bottom - T.top)) / (2 * T.half));
    const K1 = { U: (T.u * b1) / (T.bottom - T.top), x: wV * cx, y: hV / 2 + ((T.ay - T.top) / (T.bottom - T.top) - 0.5) * b1 };
    // K2: lùi ra, thấy trọn chiếc hộp đã mở
    const s2 = Math.min((0.9 * hV) / H.h, (0.8 * wV) / H.w);
    const K2 = { U: H.u * s2, x: wV / 2 + (H.ax - H.w / 2) * s2, y: hV / 2 + (H.ay - H.h / 2) * s2 };
    // K3: cầm lọ (lọ cao ~70% khung)
    const b3 = Math.min(0.7 * hV, (0.82 * wV * (H.bottom - H.top)) / (2 * H.half));
    const K3 = { U: (H.u * b3) / (H.bottom - H.top), x: wV * cx, y: hV / 2 + ((H.ay - H.top) / (H.bottom - H.top) - 0.5) * b3 };
    // K4: xuyên qua thủy tinh (thân lọ phủ kín khung)
    const K4 = { U: K3.U * 2.6, x: wV / 2, y: hV * 0.62 };
    return [K0, K1, K2, K3, K4];
}

// Lịch trình: tiến độ cuộn p → tư thế. Giữa hai mốc máy quay đi mượt (chậm đầu, chậm cuối), phóng theo cấp số nhân.
export function timeline(wV, hV, cx, rest) {
    const [K0, K1, K2, K3, K4] = keyframes(wV, hV, cx, rest);
    const z = (k, f) => ({ U: k.U * f, x: k.x, y: k.y });
    return [
        { p: 0, ...K0 }, { p: 0.035, ...K0 },
        { p: 0.17, ...K1 }, { p: 0.255, ...z(K1, 1.42) },
        { p: 0.39, ...K2 }, { p: 0.45, ...z(K2, 1.04) },
        { p: 0.565, ...K3 }, { p: 0.645, ...z(K3, 1.04) },
        { p: 0.76, ...K4 }, { p: 1, ...z(K4, 1.1) },
    ];
}

export function cameraAt(tl, p) {
    let i = 0;
    while (i < tl.length - 2 && p > tl[i + 1].p) i += 1;
    const a = tl[i];
    const b = tl[i + 1];
    const t = smooth(a.p, b.p, p);
    return { U: Math.exp(lerp(Math.log(a.U), Math.log(b.U), t)), x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

// Màn chữ nào đang hiện ở tiến độ p: [bắt đầu, kết thúc] của từng màn. Chữ gối lên lúc máy đang đi,
// giữa hai màn chỉ hở một nhịp ngắn để chữ cũ kịp tan trước khi chữ mới hiện.
// Năm màn: mở đầu · Hộp · Lọ · Viên nang · Thành phẩm (giá + Gọi / Zalo)
export const BEATS = [[-1, 0.1], [0.13, 0.43], [0.47, 0.645], [0.7, 0.865], [0.905, 2]];
export function beatAt(p) {
    return BEATS.findIndex(([a, b]) => p >= a && p < b);
}

// Quán tính: sau dt mili-giây, máy quay đi được bao nhiêu phần quãng còn lại (hằng số thời gian TAU)
export const TAU = 115;
// Chế độ từng màn, sau khi nhả tay: máy quay lướt tới màn kế tiếp chậm và êm hơn (đi được 95% quãng trong ~0,8 giây).
// Lúc ngón tay còn kéo thì dùng TAU thường để cảnh bám theo tay.
export const TAU_GLIDE = 260;
export function ease(cur, target, dt, tau = TAU) {
    const next = cur + (target - cur) * (1 - Math.exp(-dt / tau));
    return Math.abs(target - next) < 0.0004 ? target : next;
}

function loadDeferred(img, sizes) {
    if (!img) return;
    if (sizes) img.sizes = sizes;
    if (img.dataset.srcset) { img.srcset = img.dataset.srcset; delete img.dataset.srcset; }
    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
}

export function initUnbox() {
    const root = document.querySelector('.unbox');
    const stage = root?.querySelector('.unbox-stage');
    const view = root?.querySelector('.unbox-view');
    if (!root || !stage || !view) return;
    // Bản cuộn chỉ bật khi đầu trang đã gắn lớp .motion (máy không bật "giảm chuyển động")
    if (!document.documentElement.classList.contains('motion')) {
        root.dataset.mode = 'static';
        return;
    }
    const layer = (n) => root.querySelector(`.unbox-layer[data-layer="${n}"]`);
    const L = { tui: layer('tui'), hop: layer('hop'), vien: layer('vien') };
    const M = Object.fromEntries(Object.entries(L).map(([k, el]) => [k, el?.querySelector('.unbox-move')]));
    const iris = { hop: L.hop?.querySelector('.unbox-iris'), vien: L.vien?.querySelector('.unbox-iris') };
    const beats = [...root.querySelectorAll('.unbox-beat')];
    const flash = view.querySelector('.unbox-flash');
    if (!M.tui || !M.hop || !M.vien || beats.length !== BEATS.length) throw new Error('Thiếu phần tử của cảnh Mở hộp');
    root.dataset.mode = 'live';
    // Màn đầu + màn kết "chân dung giữa núi tuyết" (bản cuộn): bộ quà đứng trên phiến đá của ảnh nền (xem canh.js)
    const canh = taoCanh(root, stage, view);
    // Màn cảm ứng: mỗi lần vuốt một màn (năm điểm dừng, xem paged.js)
    const paged = isPaged();
    if (paged) {
        root.dataset.paged = '1';
        const cue = root.querySelector('.unbox-cue');
        if (cue) cue.textContent = 'Vuốt lên để mở hộp ↑';
    }

    const T = SHOTS.tui;
    const H = SHOTS.hop;
    const side = window.matchMedia(SIDE_QUERY);
    const wide = window.matchMedia('(min-width: 1280px)');
    const tablet = window.matchMedia('(min-width: 680px)');
    const gutterBox = stage.querySelector('.container');
    let wV = 0;
    let hV = 0;
    let tl = [];
    let K0 = { U: 1, x: 0, y: 0 }; // tư thế "phòng chụp": bộ quà nằm gọn giữa khung nhìn
    let KE = K0; // tư thế kết (bộ quà nguyên vẹn hiện lại, kèm giá). Có cảnh núi tuyết thì bộ quà đứng lại trên phiến đá
    let sTui = 1; // tỉ lệ ứng với bề rộng bố cục của ảnh túi (lúc to nhất)
    let sHop = 1; // … của ảnh hộp mở (lúc cầm lọ)
    let loaded = false;
    let header = 0;
    let top = 0;
    let run = 1;
    let vx = 0; // góc trên-trái của khung nhìn trong sân khấu
    let vy = 0;

    const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

    function measure() {
        wV = view.clientWidth;
        hV = view.clientHeight;
        header = parseFloat(getComputedStyle(stage).top) || 0;
        top = docTop(root);
        run = Math.max(1, root.offsetHeight - stage.offsetHeight);
        const rest = side.matches ? (wide.matches ? REST.desktop : REST.laptop) : (tablet.matches ? REST.tablet : REST.mobile);
        const cx = side.matches ? 0.56 : 0.5;
        tl = timeline(wV, hV, cx, rest);
        const K = keyframes(wV, hV, cx, rest);
        K0 = K[0];
        // Có cảnh núi tuyết: màn đầu và màn kết dùng tư thế riêng (bộ quà đứng đúng trên phiến đá; màn kết máy quay gần hơn)
        vx = view.offsetLeft;
        vy = view.offsetTop;
        // bố cục ngang: mép phải của khối chữ (+ một khe), bộ quà không lấn qua
        const mepChu = (beat) => {
            if (!canh || !side.matches) return 0;
            const left = stage.getBoundingClientRect().left;
            let r = 0;
            for (const el of beat.children) {
                const b = el.getBoundingClientRect();
                if (b.width && b.height) r = Math.max(r, b.right - left);
            }
            return r + 24;
        };
        const tt = canh?.do({ x: vx, y: vy, w: wV, h: hV }, !side.matches, mepChu(beats[0]), mepChu(beats[BEATS.length - 1]));
        KE = K0;
        if (tt) {
            const dung = (f) => { // bộ quà to gấp f lần tư thế mở đầu, chân vẫn đặt đúng chỗ trên phiến đá
                const w = tt.w * f;
                const s = w / T.w;
                return { U: T.u * s, x: tt.fx - w / 2 - vx + T.ax * s, y: tt.fy - (w / CANH.sp) * CANH.chan - vy + T.ay * s };
            };
            const KS = dung(1);
            tl[0] = { p: 0, ...KS };
            tl[1] = { p: 0.035, ...KS };
            KE = dung(tt.gan);
        }
        sTui = (K[1].U * 1.42) / T.u; // ảnh túi to nhất lúc màn trập mở
        sHop = (K[3].U * 1.04) / H.u; // ảnh hộp mở lúc cầm lọ
        M.tui.style.setProperty('--w', `${(T.w * sTui).toFixed(1)}px`);
        M.hop.style.setProperty('--w', `${(H.w * sHop).toFixed(1)}px`);
        M.tui.classList.add('is-driven');
        M.hop.classList.add('is-driven');
        // Dấu niêm "Hơn 15 năm": đè lên góc dưới-trái của bộ quà ở tư thế mở đầu (màn hình cao hay thấp đều bám theo ảnh)
        const seal = view.querySelector('.unbox-seal');
        // Xếp dọc (điện thoại, máy tính bảng, cửa sổ cao) có cảnh núi tuyết: bộ quà nhỏ hơn nên dấu niêm lên góc trời bên trái,
        // không che túi. Cỡ theo khoảng trời phía trên bộ quà (100 … 112px, từ 680px trở lên tới 128px)
        const troi = !!tt && !side.matches;
        seal?.classList.toggle('is-troi', troi);
        if (seal && troi) {
            const dinh = tt.fy - (tt.w / CANH.sp) * CANH.chan - vy; // đỉnh bộ quà trong khung nhìn
            const gutter = parseFloat(getComputedStyle(gutterBox).paddingLeft) || 10;
            const size = clamp(dinh - 18, 100, tablet.matches ? 128 : 112);
            seal.style.setProperty('--seal', `${size.toFixed(0)}px`);
            seal.style.setProperty('--sx', `${(gutter - 6).toFixed(1)}px`);
            seal.style.setProperty('--sy', `${clamp(dinh - size - 6, 6, 12).toFixed(1)}px`);
        } else if (seal) {
            seal.style.removeProperty('--seal');
            const s0 = tl[0].U / T.u;
            const size = seal.offsetWidth;
            // Xếp dọc: mép trái dấu niêm không ra ngoài lề chữ quá 6px (hình tròn nhô nhẹ để nhìn thẳng hàng với chữ)
            const gutter = side.matches || !gutterBox ? 10 : parseFloat(getComputedStyle(gutterBox).paddingLeft) || 10;
            const left = Math.max(gutter - 6, tl[0].x - T.ax * s0 - size * 0.3);
            const y = Math.min(hV - size - 4, tl[0].y - T.ay * s0 + T.h * s0 - size * 0.62);
            seal.style.setProperty('--sx', `${left.toFixed(1)}px`);
            seal.style.setProperty('--sy', `${y.toFixed(1)}px`);
        }
    }

    // Ảnh hộp mở, miếng nét, ảnh viên nang + bản nét hơn của ảnh đầu: tải khi khách bắt đầu cuộn (hoặc chạm / bấm phím),
    // để lần mở trang đầu tiên chỉ tải một ảnh. Ảnh nào chưa về thì cảnh trước nó đứng lại chờ (xem ready() trong render).
    function loadRest() {
        if (loaded) return;
        loaded = true;
        const dpr = window.devicePixelRatio || 1;
        // Ảnh đầu: đổi sang bản đủ nét cho lúc tiến lại gần. Tải + giải mã bản lớn ở một ảnh phụ TRƯỚC rồi mới đổi,
        // để ảnh đang hiện không bị trống một nhịp lúc trình duyệt thay file.
        const first = M.tui.querySelector('img');
        if (first) {
            // cần khoảng (bề rộng lúc to nhất × độ nét màn hình, tối đa 2×) điểm ảnh: máy tính nét cao lấy bản 2700, điện thoại lấy bản 1800
            const sizes = `${Math.round((T.w * sTui * Math.min(dpr, 2) * 0.9) / dpr)}px`;
            const swap = () => { first.decoding = 'sync'; first.sizes = sizes; };
            const pre = new Image();
            pre.srcset = first.srcset;
            pre.sizes = sizes;
            if (pre.decode) pre.decode().then(swap, swap);
            else swap();
        }
        loadDeferred(M.hop.querySelector('.unbox-shot'), `${Math.round(H.w * sHop)}px`);
        loadDeferred(M.hop.querySelector('.unbox-patch'), `${Math.round(534 * sHop)}px`);
        loadDeferred(M.vien.querySelector('img'), `${Math.round(Math.max(wV, hV))}px`);
    }

    const far = (x, y) => Math.max(Math.hypot(x, y), Math.hypot(wV - x, y), Math.hypot(x, hV - y), Math.hypot(wV - x, hV - y));
    const put = (el, vars) => { for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v); };
    const show = (el, o) => {
        el.style.setProperty('--o', o.toFixed(3));
        el.style.setProperty('--vis', o > 0.002 ? 'visible' : 'hidden');
    };

    // Ảnh đã tải + giải mã xong chưa (chưa thì cảnh trước nó đứng lại thay vì để lộ một khung trống)
    const shotHop = M.hop.querySelector('.unbox-shot');
    const shotVien = M.vien.querySelector('.unbox-shot');
    const ready = (img) => !!img && img.complete && img.naturalWidth > 0 && !img.dataset.src;

    // Vẽ một khung hình ở tiến độ p
    function render(p) {
        const cam = cameraAt(tl, p);
        const hopOk = ready(shotHop);
        const vienOk = ready(shotVien);
        const jar0 = { x: KE.x, y: KE.y - KE.U * 0.55 }; // tâm cái lọ trong bộ quà ở tư thế kết

        // Ảnh túi + hộp + lọ: mở đầu đi theo máy quay; tắt khi màn trập mở ra ảnh hộp; cuối cảnh hiện lại ở tư thế kết
        const c1 = p > 0.6 ? KE : cam;
        const s1 = c1.U / T.u;
        const x1 = c1.x - T.ax * s1;
        const y1 = c1.y - T.ay * s1;
        put(M.tui, { '--x': `${x1.toFixed(2)}px`, '--y': `${y1.toFixed(2)}px`, '--s': (s1 / sTui).toFixed(5) });
        put(L.tui, { '--el': clamp(-x1 / 120).toFixed(3), '--et': clamp(-y1 / 80).toFixed(3), '--eb': clamp((y1 + T.h * s1 - hV) / 80).toFixed(3) });
        show(L.tui, hopOk ? 1 - smooth(0.175, 0.212, p) + smooth(0.855, 0.875, p) : 1);
        canh?.dat(p, vx + x1, vy + y1, T.w * s1);

        // Ảnh hộp mở (+ miếng nét của cái lọ): mở ra bằng màn trập tròn từ nhãn lọ
        const s2 = cam.U / H.u;
        const x2 = cam.x - H.ax * s2;
        const y2 = cam.y - H.ay * s2;
        put(M.hop, { '--x': `${x2.toFixed(2)}px`, '--y': `${y2.toFixed(2)}px`, '--s': (s2 / sHop).toFixed(5), '--patch': smooth(0.5, 0.8, s2 / sHop).toFixed(3) });
        put(L.hop, { '--el': clamp(-x2 / 120).toFixed(3), '--et': clamp(-y2 / 80).toFixed(3), '--eb': clamp((y2 + H.h * s2 - hV) / 80).toFixed(3) });
        // tan sớm để chữ trên nhãn không vương trên ảnh viên nang; ảnh viên nang chưa về thì ở lại tới màn kết
        show(L.hop, hopOk ? smooth(0.162, 0.19, p) * (1 - (vienOk ? smooth(0.715, 0.75, p) : smooth(0.855, 0.875, p))) : 0);
        if (p < 0.262) {
            const t = smooth(0.165, 0.25, p) ** 1.35;
            // bắt đầu đã trùm kín cái lọ (để không thấy hai cái nắp chồng nhau), rồi lan ra hết khung
            const r = lerp(cam.U * 2.3, far(cam.x, cam.y) * 1.5, t);
            put(iris.hop, { '--ix': `${cam.x.toFixed(1)}px`, '--iy': `${(cam.y - cam.U * 0.55).toFixed(1)}px`, '--ir': `${r.toFixed(1)}px` });
        } else {
            iris.hop.style.setProperty('--ir', '99999px');
        }

        // Ảnh viên nang: mở từ giữa thân lọ, phóng nhẹ rồi đứng lại; cuối cảnh màn trập khép lại vào cái lọ của bộ quà
        const iy = clamp(cam.y - 0.42 * cam.U, hV * 0.3, hV * 0.5);
        show(L.vien, vienOk ? smooth(0.675, 0.705, p) * (1 - smooth(0.935, 0.952, p)) : 0);
        if (p < 0.8) {
            const t = smooth(0.68, 0.775, p) ** 1.5;
            const r = lerp(hV * 0.1, far(wV / 2, hV / 2) * 1.5, t);
            put(iris.vien, { '--ix': `${cam.x.toFixed(1)}px`, '--iy': `${iy.toFixed(1)}px`, '--ir': `${r.toFixed(1)}px` });
        } else if (p > 0.86) {
            const t = smooth(0.865, 0.945, p) ** 0.8;
            const r = lerp(far(jar0.x, jar0.y) * 1.5, KE.U * 0.4, t);
            put(iris.vien, { '--ix': `${jar0.x.toFixed(1)}px`, '--iy': `${jar0.y.toFixed(1)}px`, '--ir': `${r.toFixed(1)}px` });
        } else {
            iris.vien.style.setProperty('--ir', '99999px');
        }
        M.vien.style.setProperty('--s', (lerp(1.22, 1, smooth(0.68, 0.83, p)) * lerp(1, 0.94, smooth(0.865, 0.945, p))).toFixed(4));
        put(L.vien, { '--el': '1', '--et': '1', '--eb': '1' });

        // Ánh sáng lóe nhẹ từ cái lọ đúng ba lúc đổi cảnh
        if (flash) {
            const f = [bell(p, 0.2, 0.028) * 0.5, bell(p, 0.7, 0.03) * 0.42, bell(p, 0.94, 0.02) * 0.45];
            const k = f.indexOf(Math.max(...f));
            const at = [{ x: cam.x, y: cam.y - cam.U * 0.55, r: cam.U * 2.6 }, { x: cam.x, y: iy, r: hV * 0.5 }, { x: jar0.x, y: jar0.y, r: KE.U * 2.4 }][k];
            put(flash, { '--flash': f[k].toFixed(3), '--fx': `${at.x.toFixed(1)}px`, '--fy': `${at.y.toFixed(1)}px`, '--fr': `${at.r.toFixed(1)}px` });
        }

        // Chữ, dấu niêm, vạch tiến độ
        const cur = beatAt(p);
        beats.forEach((b, i) => {
            b.classList.toggle('is-current', i === cur);
            b.classList.toggle('is-past', p >= BEATS[i][1]);
        });
        put(root, {
            '--unbox-p': p.toFixed(4),
            '--b0': (1 - smooth(0.03, 0.09, p)).toFixed(3), // màn đầu: dấu niêm, bụi vàng, lời mời cuộn
            '--b4': smooth(0.9, 0.96, p).toFixed(3), // màn kết: mặt bàn dưới bộ quà hiện lại
            '--glow': (1 - 0.6 * smooth(0.7, 0.76, p) + 0.6 * smooth(0.86, 0.93, p)).toFixed(3),
            '--end': smooth(0.86, 0.93, p).toFixed(3),
            '--unbox-fill': ((pageAt(p) + 1) / BEATS.length).toFixed(2), // vạch năm đoạn của chế độ từng màn
        });
        if (root.dataset.beat !== String(cur)) {
            root.dataset.beat = String(cur);
            root.dispatchEvent(new CustomEvent('unbox-beat')); // menu: đang ở màn chào giá thì đánh dấu "Sản phẩm"
        }
        root.dataset.progress = p.toFixed(3);
    }

    // Vị trí cuộn → tiến độ đích; máy quay (cur) đuổi theo đích bằng quán tính
    const targetP = () => {
        const s = clamp((window.scrollY + header - top) / run);
        return paged ? pagedP(s) : s;
    };
    let cur = 0;
    let target = 0;
    let raf = 0;
    let last = 0;
    let inView = true;
    let touching = false; // ngón tay đang đặt trên màn hình (chế độ từng màn)
    if (paged) {
        window.addEventListener('touchstart', () => { touching = true; }, { passive: true });
        for (const ev of ['touchend', 'touchcancel']) window.addEventListener(ev, () => { touching = false; }, { passive: true });
    }
    function frame(now) {
        raf = 0;
        cur = ease(cur, target, Math.min(64, Math.max(1, now - last)), paged && !touching ? TAU_GLIDE : TAU);
        last = now;
        render(cur);
        if (cur !== target && inView) raf = requestAnimationFrame(frame);
    }
    function onScroll() {
        if (window.scrollY > 0) loadRest();
        target = targetP();
        // Nhảy xa (bấm menu, nút lên đầu trang, mở thẳng /#product): đặt thẳng vào chỗ, không tua nhanh qua cả cảnh.
        // Chế độ từng màn: hai màn liền nhau cách nhau tới 0,41 (mở đầu → Hộp) nên ngưỡng "nhảy xa" cao hơn.
        if (Math.abs(target - cur) > (paged ? 0.5 : 0.3)) {
            cur = target;
            render(cur);
            return;
        }
        if (!raf && inView && cur !== target) {
            last = performance.now();
            raf = requestAnimationFrame(frame);
        }
    }
    function snap() { // đặt thẳng vào vị trí (lúc tải trang, đổi cỡ cửa sổ): không chạy đuổi
        measure();
        target = targetP();
        cur = target;
        render(cur);
    }

    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            inView = entries.some((e) => e.isIntersecting);
            if (inView) onScroll();
        }).observe(root);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', snap, { passive: true });
    // Khung nhìn đổi cỡ vì lý do khác (font tải xong làm khối chữ cao thêm, thanh địa chỉ điện thoại co giãn): đo lại
    if ('ResizeObserver' in window) {
        let seen = false;
        new ResizeObserver(() => { if (seen) snap(); seen = true; }).observe(view);
    }
    document.fonts?.ready?.then(snap).catch(() => {});
    canh?.khiDoi(snap); // đổi giao diện Sáng ↔ Tối: cảnh đổi giữa bình minh và ban ngày (máy yếu không lặp thì vẽ lại một khung)
    for (const ev of ['touchstart', 'pointerdown', 'keydown', 'wheel']) window.addEventListener(ev, loadRest, { once: true, passive: true });
    // Chế độ từng màn: cú vuốt đầu tiên đã sang ngay màn Hộp, nên ba ảnh sau tải sớm (ngay khi trang tải xong, lúc rảnh)
    // thay vì chờ chạm — không ảnh hưởng lần vẽ đầu
    if (paged) {
        const soon = () => setTimeout(loadRest, 250);
        if (document.readyState === 'complete') soon();
        else window.addEventListener('load', soon, { once: true });
    }
    if (document.readyState !== 'complete') window.addEventListener('load', snap, { once: true });
    for (const img of [shotHop, shotVien]) img?.addEventListener('load', () => render(cur));

    snap();
    if (window.scrollY > 0) loadRest();
}
