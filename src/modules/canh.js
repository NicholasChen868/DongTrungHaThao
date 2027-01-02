// ===================================
// CANH.JS — "chân dung giữa núi tuyết": phông nền của màn mở đầu + màn kết trang chủ (01/01/2027, anh Kha duyệt)
// Bộ quà thật đứng trên một phiến đá, sau lưng là dãy núi tuyết lúc bình minh (ảnh AI anh Kha tạo, data-photo="mau").
// File này lo ba việc:
//   1. Đặt chỗ: phiến đá trong ảnh nền phải nằm đúng dưới chân bộ quà (tuTheCanh), máy quay tiến tới đâu thì
//      ảnh nền phóng theo tới đó (unbox.js gọi dat() mỗi khung hình).
//   2. Cho ảnh "sống": mây trên trời và sương dưới thung lũng trôi chậm, hậu cảnh mờ nhẹ như ống kính chân dung,
//      một vệt nắng rọi xuống phiến đá chỗ bộ quà đứng. Phần vẽ (WebGL) nằm ở canh-ve.js và chạy ở LUỒNG PHỤ
//      (canh-tho.js) để lúc mở trang không khựng; file này chỉ gửi số cho nó. Máy không có WebGL thì hiện ảnh tĩnh.
//   3. Bình minh lúc mở trang: trời hửng trước, rồi nắng mới chạm tới bộ quà (--nang: 0 … 1 cho các lớp sáng
//      trong css/canh.css).
// Chỉ chạy ở bản cuộn (.motion). Có ở hai chỗ: màn mở đầu và màn kết (chào giá) của cảnh Mở hộp; có ở cả hai giao diện
// (02/01/2027): Tối = bình minh, Sáng = ban ngày, núi hiện dần ra từ sương. Đây là VÒNG LẶP DUY NHẤT của cả site: nó dừng
// khi cảnh khuất (đang ở các màn giữa, hoặc đã cuộn qua), khi tab ẩn, và sau đoạn bình minh thì chỉ vẽ 30 hình / giây.
// Máy yếu thì không lặp: máy chỉ vẽ được WebGL bằng phần mềm (không có card đồ họa; trình duyệt chạy test cũng vậy) thì
// không dựng WebGL, hiện ảnh tĩnh đã sáng hẳn (mỗi khung hình vẽ bằng CPU làm cả trang khựng nửa giây); máy có card mà
// đoạn bình minh chạy dưới ~22 hình / giây thì xong bình minh là cho mây đứng yên.
// ===================================

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};
const em = (x) => 1 - (1 - clamp(x)) ** 4; // nhanh đầu, chậm đuôi

// Số đo trên ảnh nền (tỉ lệ): tiLe = rộng / cao; fx, day = chỗ bộ quà đứng trên phiến đá (tâm ngang, chân);
// q = bề rộng bộ quà so với bề rộng ảnh nền; chan = chân bộ quà nằm ở bao nhiêu phần chiều cao ảnh bộ quà;
// sp = rộng / cao của ảnh bộ quà. Thay ảnh nền thì đo lại (và sửa theo ở canh-ve.js: TI_LE, FX, DAY, hình phiến đá trong FS).
export const CANH = { tiLe: 1344 / 756, fx: 0.665, day: 0.8, q: 0.38, chan: 0.985, sp: 1800 / 1182 };

// Cuộn tới đâu thì cảnh tan tới đó: còn nguyên ở màn đầu, tan hết khi máy quay tiến sát cái lọ. Tới màn kết (bộ quà
// nguyên vẹn hiện lại, kèm giá) thì cảnh trở lại: mở hộp xong, bộ quà lại đứng trên đỉnh núi, lúc này trời đã sáng hẳn.
export const canhAt = (p) => Math.max(1 - smooth(0.035, 0.15, p), smooth(0.86, 0.9, p));

// Màn kết: máy quay đứng gần hơn màn đầu (bộ quà to hơn tối đa GAN lần). Trả về hệ số phóng quanh điểm chân bộ quà —
// ảnh nền phóng theo quanh cùng điểm đó nên vẫn phủ kín sân khấu. tt = tư thế mở đầu (tuTheCanh); trai = mép phải khối chữ
// màn kết (bố cục ngang). Không đủ chỗ (chữ bên trái, mép phải, mép trên khung nhìn) thì giữ nguyên cỡ màn đầu.
export const GAN = 1.18;
export function ganKet(tt, W, view, doc, trai = 0) {
    const { chan, sp } = CANH;
    const tr = doc ? view.x + 8 : Math.max(0.42 * W, trai);
    const ph = Math.min(W - (doc ? 8 : 0.03 * W), view.x + view.w - 8);
    const cao = (((tt.fy - view.y - 8) / chan) * sp) / tt.w;
    return Math.max(1, Math.min(GAN, (2 * (tt.fx - tr)) / tt.w, (2 * (ph - tt.fx)) / tt.w, cao));
}

// Tư thế mở đầu khi có cảnh, theo toạ độ sân khấu (rộng W, cao H): khung ảnh nền (x, y, kw, kh) và bộ quà
// (fx, fy = tâm ngang + chân; w = bề rộng). view = khung nhìn của máy quay trong sân khấu {x, y, w, h};
// doc = bố cục xếp dọc (ảnh trên, chữ dưới). trai = mép phải của khối chữ màn đầu (bố cục ngang): bộ quà đứng bên phải mốc này.
export function tuTheCanh(W, H, view, doc, trai = 0) {
    const { tiLe, fx, day, q, chan, sp } = CANH;
    let kw;
    let kh;
    let x;
    let y;
    let w;
    if (doc) {
        // Xếp dọc: bộ quà đứng sát đáy khung nhìn, nửa trên của khung dành cho núi và trời
        w = Math.min(0.84 * W, 0.52 * view.h * sp, 0.36 * H * sp);
        const fy = view.y + view.h - Math.max(10, 0.05 * (w / sp));
        kw = Math.max((fy / day) * tiLe, W / 2 / (1 - fx), w / q);
        kh = kw / tiLe;
        x = W / 2 - fx * kw;
        y = fy - day * kh;
    } else {
        // Ngang: ảnh nền phủ kín sân khấu, bộ quà lệch phải cho cột chữ bên trái thoáng
        kw = Math.max(W, H * tiLe);
        kh = kw / tiLe;
        y = (H - kh) * 0.75;
        // Bộ quà nằm giữa hai mốc: bên trái là khối chữ (ít nhất 47% bề ngang: tiêu đề lớn chiếm tới ~43%), bên phải là lề 3%.
        // Đủ chỗ thì đứng ở 70% bề ngang; khối chữ rộng (cửa sổ cỡ laptop) thì dịch sang phải trước, hết chỗ mới thu nhỏ.
        const moc = Math.max(0.47 * W, trai);
        const le = 0.03 * W;
        w = Math.min(q * kw, 0.46 * H * sp, W - le - moc);
        const cx = Math.min(Math.max(0.7 * W, moc + w / 2), W - le - w / 2);
        x = Math.min(0, Math.max(W - kw, cx - kw * fx)); // ảnh nền luôn phủ kín: không dời quá mép
        w = Math.min(w, 2 * (x + fx * kw - moc), 2 * (W - le - x - fx * kw));
    }
    const foot = { x: x + fx * kw, y: y + day * kh };
    // Bộ quà phải nằm gọn trong khung nhìn (khung nhìn cắt phần tràn)
    const fit = Math.min(2 * (foot.x - view.x - 8), 2 * (view.x + view.w - foot.x - 8), ((foot.y - view.y - 8) / chan) * sp);
    w = Math.max(40, Math.min(w, fit));
    return { kw, kh, x, y, w, fx: foot.x, fy: foot.y };
}

// Gắn cảnh vào sân khấu của cảnh Mở hộp. root: #hero; stage: sân khấu dính; view: khung nhìn của máy quay.
// Hai khối lớp phủ nằm trong khung nhìn, đặt đúng lên ảnh bộ quà: .canh-dat (bóng trên mặt đá, SAU ảnh) và
// .canh-as (ánh sáng trên từng mặt, TRƯỚC ảnh). Chúng có cỡ bằng bộ quà ở màn đầu (vài trăm điểm ảnh), không nằm trong
// khối ảnh phóng to của máy quay, nên nhẹ máy. Trả về null nếu trang không có phần tử của cảnh.
export function taoCanh(root, stage, view) {
    const box = stage.querySelector('.canh');
    const khung = box?.querySelector('.canh-khung');
    const img = khung?.querySelector('.canh-nen');
    const lop = [view?.querySelector('.canh-dat'), view?.querySelector('.canh-as')];
    if (!box || !khung || !img || !lop[0] || !lop[1]) return null;
    const html = document.documentElement;
    // Có dùng cảnh không: chỉ ở bản cuộn (cả hai giao diện: Tối là bình minh, Sáng là ban ngày — xem canh-ve.js)
    const bat = () => html.classList.contains('motion');
    const ngay = () => (html.dataset.theme === 'light' ? 1 : 0);

    let tuThe = null; // tư thế mở đầu đang dùng (tuTheCanh)
    let vx = 0; // góc trên-trái của khung nhìn trong sân khấu
    let vy = 0;
    let veNen = null; // hàm vẽ WebGL (null: chưa có / không dựng được → ảnh tĩnh)
    let canvas = null;
    let hien = 0; // cảnh còn hiện bao nhiêu (0 … 1), theo tiến độ cuộn
    let hienCu = ''; // giá trị --canh đã ghi (chỉ ghi lại khi đổi)
    let t0 = 0; // mốc giờ của bình minh (0: chưa bắt đầu). Bắt đầu khi cảnh dựng xong, chậm nhất 1,5 giây sau khi vào
    let hen = 0;
    let daDung = false;
    let raf = 0;
    let trongMan = true;
    let nangCu = -1;
    let le = false; // sau đoạn bình minh: bỏ một khung, vẽ một khung
    let yeu = false; // máy yếu: không cho mây trôi (xem đầu file)
    let truoc = 0;
    let dem = 0; // đo nhịp khung hình trong đoạn bình minh
    let tong = 0;
    // Chiều sâu theo con trỏ (chỉ chuột): mx, my = vị trí con trỏ trên sân khấu (-1 … 1) đã làm mượt; dx, dy = đích
    let mx = 0;
    let my = 0;
    let dx = 0;
    let dy = 0;
    let veTruoc = 0;

    const batDau = (giay = 0) => { // bình minh bắt đầu (giay > 0: coi như đã diễn xong từng ấy giây)
        clearTimeout(hen);
        if (!t0 || giay) t0 = performance.now() - giay * 1000;
    };
    // Số của một khung hình gửi cho phần vẽ. Ảnh nguồn rộng 1344 điểm ảnh và hậu cảnh vốn mờ: vẽ lớn hơn cũng không nét thêm
    const so = (s, nang) => [Math.round(Math.min(img.naturalWidth, tuThe.kw * Math.min(window.devicePixelRatio || 1, 2))), s, em(s / 3.6), nang, tuThe.w / tuThe.kw, ngay(), mx, my];
    function canvasMoi() {
        canvas?.remove();
        canvas = document.createElement('canvas');
        canvas.className = 'canh-song';
        canvas.setAttribute('aria-hidden', 'true');
        khung.append(canvas);
        return canvas;
    }
    function mat() { // card đồ họa bị thu lại: về ảnh tĩnh
        veNen = null;
        box.classList.remove('is-song');
        canvas?.remove();
    }

    // Dựng ở luồng phụ → 've' (chạy), 'mem' (máy chỉ vẽ được bằng phần mềm), 'khong' (trình duyệt không cho)
    async function dungLuongPhu() {
        if (!window.Worker || !window.createImageBitmap || !HTMLCanvasElement.prototype.transferControlToOffscreen) return 'khong';
        const anh = await createImageBitmap(img);
        const tho = new Worker(new URL('./canh-tho.js', import.meta.url), { type: 'module' });
        const off = canvasMoi().transferControlToOffscreen();
        const kq = await new Promise((xong) => {
            tho.onmessage = ({ data }) => (data.kq === 'mat' ? mat() : xong(data.kq));
            tho.onerror = () => xong('khong');
            tho.postMessage({ canvas: off, anh, dau: so(0, 0) }, [off, anh]);
        });
        if (kq === 've') veNen = (...a) => tho.postMessage(a);
        else tho.terminate();
        return kq;
    }
    async function dungLuongChinh() { // trình duyệt cũ (Safari trước bản 17): chờ trang rảnh rồi dựng ngay trên trang
        await new Promise((r) => { (window.requestIdleCallback ?? ((f) => setTimeout(f, 200)))(r, { timeout: 1000 }); });
        const { taoNen } = await import('./canh-ve.js');
        const c = canvasMoi();
        const kq = await taoNen(c, img);
        if (!kq?.ve) return kq?.mem ? 'mem' : 'khong';
        veNen = kq.ve;
        veNen(...so(0, 0));
        c.addEventListener('webglcontextlost', mat);
        return 've';
    }

    async function dung() { // dựng phần vẽ khi ảnh nền đã về, xong mới cho cảnh hiện lên
        if (daDung || !img.naturalWidth || !tuThe) return;
        daDung = true;
        let kq = 'khong';
        try { kq = await dungLuongPhu(); } catch (e) { /* thử cách dưới */ }
        try { if (kq === 'khong') kq = await dungLuongChinh(); } catch (e) { /* ảnh tĩnh */ }
        if (kq === 've') {
            batDau();
            box.classList.add('is-song');
        } else { // ảnh tĩnh: không diễn bình minh, vào là sáng hẳn
            mat();
            yeu = true;
            box.dataset.may = 'yeu';
            batDau(60);
        }
        ve(performance.now());
        box.classList.add('is-on');
        chay();
    }

    function tai() { // tải ảnh nền (chỉ khi thật sự dùng cảnh: bản tĩnh không tải)
        if (img.dataset.src) {
            img.addEventListener('load', dung, { once: true });
            img.src = img.dataset.src;
            delete img.dataset.src;
        } else if (img.complete) dung();
    }

    const dangRe = () => Math.abs(dx - mx) > 0.003 || Math.abs(dy - my) > 0.003; // hậu cảnh còn đang trôi theo con trỏ
    function ve(now) {
        const s = t0 ? (now - t0) / 1000 : 0;
        // con trỏ: đuổi theo đích bằng quán tính (đi được ~63% quãng còn lại mỗi 0,22 giây), dừng hẳn khi tới nơi
        const k = 1 - Math.exp(-Math.min(64, Math.max(1, now - veTruoc)) / 220);
        veTruoc = now;
        mx = Math.abs(dx - mx) < 0.003 ? dx : mx + (dx - mx) * k;
        my = Math.abs(dy - my) < 0.003 ? dy : my + (dy - my) * k;
        const nang = em((s - 1.1) / 3.4);
        if (Math.abs(nang - nangCu) > 0.002 || (nang === 1 && nangCu !== 1)) {
            nangCu = nang;
            view.style.setProperty('--nang', nang.toFixed(3));
        }
        if (veNen && tuThe) veNen(...so(s, nang));
    }

    // Có nên lặp không: cảnh đang hiện, sân khấu trong màn hình, tab đang mở, và máy không yếu
    const nen = () => hien > 0.002 && trongMan && !document.hidden && bat();
    function khung1(now) {
        raf = 0;
        if (!nen()) { chay(); return; } // khuất thì dừng hẳn
        le = !le;
        const s = t0 ? (now - t0) / 1000 : 0;
        if (s < 6 || le || dangRe()) ve(now); // đang trôi theo con trỏ thì vẽ đủ 60 hình / giây cho mượt
        // Đo nhịp trong đoạn bình minh (giây 1 → 5); chậm quá thì xong bình minh cho mây đứng yên
        if (truoc && s > 1 && s < 5) { dem += 1; tong += now - truoc; }
        truoc = now;
        if (!yeu && s >= 5 && dem > 20 && tong / dem > 45) { yeu = true; box.dataset.may = 'yeu'; }
        if (yeu && s > 5.5) { chay(); return; }
        raf = requestAnimationFrame(khung1);
    }
    function chay() {
        const s = t0 ? (performance.now() - t0) / 1000 : 0;
        const lap = nen() && !(yeu && s > 5.5);
        box.dataset.chay = lap ? '1' : '0';
        if (!lap) truoc = 0;
        if (!raf && lap) raf = requestAnimationFrame(khung1);
    }

    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            trongMan = entries.some((e) => e.isIntersecting);
            chay();
        }).observe(stage);
    }
    document.addEventListener('visibilitychange', chay);
    // Rê chuột trên sân khấu: hậu cảnh xê dịch nhẹ (xem canh-ve.js). Chỉ chuột — màn cảm ứng không có; rời sân khấu thì về giữa.
    stage.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = stage.getBoundingClientRect();
        dx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        dy = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { dx = 0; dy = 0; }, { passive: true });

    return {
        bat,
        // Đổi giao diện Sáng ↔ Tối lúc đang xem: báo cho unbox.js đo lại (máy yếu không lặp thì do() vẽ lại một khung)
        khiDoi(fn) {
            new MutationObserver(fn).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
        },
        // Đo lại theo cỡ sân khấu; trả về tư thế mở đầu (null nếu không dùng cảnh)
        do(rect, doc, trai, traiKet = trai) {
            if (!bat()) {
                tuThe = null;
                hien = 0;
                delete root.dataset.canh;
                root.style.removeProperty('--canh');
                hienCu = '';
                chay();
                return null;
            }
            tuThe = tuTheCanh(stage.clientWidth, stage.clientHeight, rect, doc, trai);
            tuThe.gan = ganKet(tuThe, stage.clientWidth, rect, doc, traiKet); // màn kết: bộ quà to hơn bấy nhiêu lần
            vx = rect.x;
            vy = rect.y;
            khung.style.width = `${tuThe.kw.toFixed(1)}px`;
            khung.style.height = `${tuThe.kh.toFixed(1)}px`;
            box.style.setProperty('--hv', `${Math.round(rect.y + rect.h)}px`);
            box.classList.toggle('canh--doc', doc);
            if (!t0 && !hen) hen = setTimeout(() => { if (!t0) { batDau(); chay(); } }, 1500); // mạng chậm: nắng vẫn tới bộ quà
            tai();
            if (yeu && veNen) ve(performance.now()); // máy yếu không lặp: đổi cỡ thì vẽ lại một khung
            return tuThe;
        },
        // Mỗi khung hình của máy quay: p = tiến độ cuộn; (x, y, w) = góc trên-trái + bề rộng ảnh bộ quà trên sân khấu
        dat(p, x, y, w) {
            if (!tuThe) return;
            hien = canhAt(p);
            const on = hien > 0.002;
            if (root.dataset.canh !== (on ? 'on' : 'off')) root.dataset.canh = on ? 'on' : 'off';
            const v = hien.toFixed(3);
            if (v !== hienCu) {
                hienCu = v;
                root.style.setProperty('--canh', v);
            }
            if (on) {
                // phiến đá bám theo chân bộ quà: máy quay phóng bộ quà bao nhiêu thì ảnh nền phóng bấy nhiêu
                const sc = w / tuThe.w;
                const tx = x + w / 2 - CANH.fx * tuThe.kw * sc;
                const ty = y + (w / CANH.sp) * CANH.chan - CANH.day * tuThe.kh * sc;
                khung.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${sc.toFixed(5)})`;
                // hai khối lớp phủ bám đúng khung ảnh bộ quà (đặt bằng left / top / width: không tạo lớp xếp chồng riêng,
                // để các lớp sáng hoà trộn được với ảnh bộ quà bên dưới)
                for (const el of lop) {
                    el.style.left = `${(x - vx).toFixed(2)}px`;
                    el.style.top = `${(y - vy).toFixed(2)}px`;
                    el.style.width = `${w.toFixed(2)}px`;
                    el.style.height = `${(w / CANH.sp).toFixed(2)}px`;
                }
            }
            chay();
        },
    };
}
