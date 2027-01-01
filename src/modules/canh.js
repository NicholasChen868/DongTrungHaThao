// ===================================
// CANH.JS — "chân dung giữa núi tuyết": phông nền của màn mở đầu trang chủ (01/01/2027, anh Kha duyệt)
// Bộ quà thật đứng trên một phiến đá, sau lưng là dãy núi tuyết lúc bình minh (ảnh AI anh Kha tạo, data-photo="mau").
// File này lo ba việc:
//   1. Đặt chỗ: phiến đá trong ảnh nền phải nằm đúng dưới chân bộ quà (tuTheCanh), máy quay tiến tới đâu thì
//      ảnh nền phóng theo tới đó (unbox.js gọi dat() mỗi khung hình).
//   2. Cho ảnh "sống": mây trên trời và sương dưới thung lũng trôi chậm, hậu cảnh mờ nhẹ như ống kính chân dung,
//      một vệt nắng rọi xuống phiến đá chỗ bộ quà đứng. Vẽ bằng WebGL viết tay (không thư viện). Máy không có WebGL
//      thì hiện ảnh tĩnh.
//   3. Bình minh lúc mở trang: trời hửng trước, rồi nắng mới chạm tới bộ quà (--nang: 0 … 1 cho các lớp sáng
//      trong css/canh.css).
// Chỉ chạy ở bản cuộn (.motion) và giao diện Tối. Đây là VÒNG LẶP DUY NHẤT của cả site: nó dừng khi màn mở đầu
// khuất (đã cuộn qua), khi tab ẩn, và sau đoạn bình minh thì chỉ vẽ 30 hình / giây (mây trôi rất chậm).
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
// sp = rộng / cao của ảnh bộ quà. Thay ảnh nền thì đo lại (và đo lại hình phiến đá trong FS bên dưới).
export const CANH = { tiLe: 1344 / 756, fx: 0.665, day: 0.8, q: 0.38, chan: 0.985, sp: 1800 / 1182 };

// Cuộn tới đâu thì cảnh tan tới đó: còn nguyên ở màn đầu, tan hết khi máy quay tiến sát cái lọ
export const canhAt = (p) => 1 - smooth(0.035, 0.15, p);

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

// ---------- Ảnh nền "sống" (WebGL) ----------
// T: ảnh gốc, B: bản mờ của nó (dựng một lần). t: giây; rise: trời hửng (0 … 1); nang: nắng chạm phiến đá (0 … 1);
// P: (tâm ngang, chân, bề rộng) của bộ quà theo tỉ lệ ảnh.
const VS = 'attribute vec2 a; varying vec2 v; void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }';
const FS = `precision highp float; uniform sampler2D T, B; uniform float t, rise, nang; uniform vec3 P; varying vec2 v;
// Phiến đá trong ảnh: mép xa và mép gần (gờ trước) của mặt trên, đo trên ảnh
float xa(float x){ return x<.44 ? mix(.795,.745,clamp((x-.375)/.065,0.,1.)) : x<.5 ? mix(.745,.727,(x-.44)/.06) : x<.6 ? mix(.727,.722,(x-.5)/.1) : mix(.722,.76,(x-.6)/.4); }
float gan(float x){ return x<.44 ? mix(.80,.845,clamp((x-.37)/.07,0.,1.)) : x<.47 ? mix(.845,.875,(x-.44)/.03) : x<.6 ? mix(.875,.885,(x-.47)/.13) : mix(.885,.893,clamp((x-.6)/.25,0.,1.)); }
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 u=v; vec3 b=texture2D(T,u).rgb; float lum=dot(b,vec3(.299,.587,.114));
  // Độ xa: phiến đá (chỗ bộ quà đứng) nét; núi, mây, trời mờ nhẹ như chụp ống kính chân dung; mép đá sát máy cũng hơi mờ
  float e2=xa(u.x); float near=smoothstep(e2-.03,e2+.006,u.y)*smoothstep(.335,.372,u.x); float mo=max((1.-near)*.9, smoothstep(.87,1.,u.y)*.6);
  // Vùng trời (trên đường đỉnh núi) và vùng sương thung lũng (dưới chân núi, trừ phiến đá); chỉ điểm ảnh sáng (mây) mới trôi
  float L=mix(.26,.125,smoothstep(.42,.58,u.x)); float sky=1.-smoothstep(L-.085,L,u.y);
  float f0=mix(.5,.605,smoothstep(.5,.66,u.x)); float edge=mix(.794,.722,clamp((u.x-.365)/.155,0.,1.));
  float slab=smoothstep(edge-.022,edge+.004,u.y)*smoothstep(.34,.372,u.x);
  float fog=smoothstep(f0,f0+.07,u.y)*(1.-slab)*smoothstep(.3,.58,lum);
  float wob=.55+.9*n(u*vec2(2.6,5.2)+vec2(t*.03,0.));
  vec2 flow=vec2(1.,-.04)*(fog*.058+sky*.034)*wob; float sp=mix(1./15.,1./26.,step(fog,sky*.999));
  float p0=fract(t*sp+n(u*3.1)*.4), p1=fract(p0+.5);
  vec2 q0=u-flow*p0, q1=u-flow*p1;
  vec3 c=mix(mix(texture2D(T,q0).rgb,texture2D(B,q0).rgb,mo), mix(texture2D(T,q1).rgb,texture2D(B,q1).rgb,mo), abs(.5-p0)*2.);
  // Vệt nắng đầu ngày rọi xuống mặt đá đúng chỗ bộ quà đứng (nhân với màu đá nên vân đá vẫn còn): bộ quà sáng là có lý do
  float mat=smoothstep(e2-.004,e2+.014,u.y)*(1.-smoothstep(gan(u.x)-.014,gan(u.x)+.004,u.y))*smoothstep(.36,.41,u.x);
  vec2 pd=(u-vec2(P.x+.03,P.y+.006))/vec2(P.z*1.45,.09); float vet=exp(-dot(pd,pd)*1.5)*mat;
  c*=1.+vet*nang*vec3(1.,.74,.46)*.72;
  // Nắng sớm hắt từ bên trái, lung linh rất chậm
  vec2 d=(u-vec2(-.04,.40))*vec2(1.,1.9); float r=length(d), a=atan(d.y,d.x);
  float ray=exp(-r*2.5)*(.72+.28*n(vec2(a*13.,t*.13))); c+=vec3(1.,.6,.26)*ray*.26*rise;
  // Trời hửng sáng lúc mở màn: từ lạnh, tối → đủ nắng
  c=mix(c*vec3(.34,.35,.5), c, rise); c*=1.+.07*sin(rise*3.1416);
  c*=1.-.2*pow(length((u-.5)*vec2(1.05,1.)),2.4);
  gl_FragColor=vec4(c,1.); }`;
// Làm mờ Gauss tách hai chiều (dựng bản mờ B một lần lúc tải)
const FS_MO = 'precision highp float; uniform sampler2D T; uniform vec2 d; varying vec2 v; void main(){ vec3 c=texture2D(T,v).rgb*.227027; c+=(texture2D(T,v+d*1.3846).rgb+texture2D(T,v-d*1.3846).rgb)*.316216; c+=(texture2D(T,v+d*3.2308).rgb+texture2D(T,v-d*3.2308).rgb)*.070270; gl_FragColor=vec4(c,1.); }';

function taoNen(canvas, img) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    // Vẽ bằng phần mềm (SwiftShader, llvmpipe…): không dựng gì thêm, trả máy lại ngay
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const ten = String((info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || '');
    if (/swiftshader|llvmpipe|software|basic render/i.test(ten)) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return { ve: null, mem: true };
    }
    const shader = (kind, src) => {
        const s = gl.createShader(kind);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
    };
    const program = (fs) => {
        const p = gl.createProgram();
        gl.attachShader(p, shader(gl.VERTEX_SHADER, VS));
        gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
        gl.bindAttribLocation(p, 0, 'a');
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        return p;
    };
    const texture = () => {
        const x = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, x);
        for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
        return x;
    };
    const main = program(FS);
    const blur = program(FS_MO);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const goc = texture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    // Bản mờ: 3 vòng ngang + dọc, dựng một lần; lúc chạy chỉ việc pha bản nét với bản mờ theo độ xa
    const fb = gl.createFramebuffer();
    const ping = [texture(), texture()];
    for (const x of ping) {
        gl.bindTexture(gl.TEXTURE_2D, x);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, iw, ih, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    gl.useProgram(blur);
    gl.viewport(0, 0, iw, ih);
    const ud = gl.getUniformLocation(blur, 'd');
    let src = goc;
    for (let i = 0; i < 6; i += 1) {
        const dst = ping[i % 2];
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dst, 0);
        gl.bindTexture(gl.TEXTURE_2D, src);
        gl.uniform2f(ud, i % 2 ? 0 : 1 / iw, i % 2 ? 1 / ih : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        src = dst;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(main);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, src);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, goc);
    gl.uniform1i(gl.getUniformLocation(main, 'T'), 0);
    gl.uniform1i(gl.getUniformLocation(main, 'B'), 1);
    const uT = gl.getUniformLocation(main, 't');
    const uR = gl.getUniformLocation(main, 'rise');
    const uN = gl.getUniformLocation(main, 'nang');
    const uP = gl.getUniformLocation(main, 'P');
    // Vẽ một khung hình vào canvas rộng w điểm ảnh
    const ve = (w, t, rise, nang, frac) => {
        const hh = Math.round(w / CANH.tiLe);
        if (canvas.width !== w || canvas.height !== hh) {
            canvas.width = w;
            canvas.height = hh;
        }
        gl.viewport(0, 0, w, hh);
        gl.uniform1f(uT, t);
        gl.uniform1f(uR, rise);
        gl.uniform1f(uN, nang);
        gl.uniform3f(uP, CANH.fx, CANH.day, frac);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    return { ve, mem: false };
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
    // Có dùng cảnh không: chỉ ở bản cuộn và giao diện Tối
    const bat = () => html.classList.contains('motion') && html.dataset.theme !== 'light';

    let tuThe = null; // tư thế mở đầu đang dùng (tuTheCanh)
    let vx = 0; // góc trên-trái của khung nhìn trong sân khấu
    let vy = 0;
    let veNen = null; // hàm vẽ WebGL (null: chưa có / không dựng được → ảnh tĩnh)
    let canvas = null;
    let hien = 0; // cảnh còn hiện bao nhiêu (0 … 1), theo tiến độ cuộn
    let hienCu = ''; // giá trị --canh đã ghi (chỉ ghi lại khi đổi)
    let t0 = 0; // mốc giờ của bình minh (0: chưa bắt đầu)
    let raf = 0;
    let trongMan = true;
    let nangCu = -1;
    let le = false; // sau đoạn bình minh: bỏ một khung, vẽ một khung
    let yeu = false; // máy yếu: không cho mây trôi (xem đầu file)
    let truoc = 0;
    let dem = 0; // đo nhịp khung hình trong đoạn bình minh
    let tong = 0;

    function dung() { // dựng phần WebGL khi ảnh nền đã về
        if (canvas || !img.naturalWidth) return;
        canvas = document.createElement('canvas');
        canvas.className = 'canh-song';
        canvas.setAttribute('aria-hidden', 'true');
        try {
            const kq = taoNen(canvas, img);
            veNen = kq?.ve ?? null;
            if (kq?.mem) {
                yeu = true;
                t0 = performance.now() - 60000; // không diễn bình minh: vào là sáng hẳn
            }
        } catch (e) {
            veNen = null; // máy không dựng được: giữ ảnh tĩnh
        }
        if (yeu) box.dataset.may = 'yeu';
        ve(performance.now()); // khung đầu (và --nang) trước khi cảnh hiện lên
        if (veNen) {
            canvas.addEventListener('webglcontextlost', () => { veNen = null; box.classList.remove('is-song'); });
            khung.append(canvas);
            box.classList.add('is-song');
        }
        box.classList.add('is-on');
        chay();
    }

    function tai() { // tải ảnh nền (chỉ khi thật sự dùng cảnh: giao diện Sáng và bản tĩnh không tải)
        if (img.dataset.src) {
            img.addEventListener('load', dung, { once: true });
            img.src = img.dataset.src;
            delete img.dataset.src;
        } else if (img.complete) dung();
    }

    function ve(now) {
        const s = t0 ? (now - t0) / 1000 : 0;
        const nang = em((s - 1.1) / 3.4);
        if (Math.abs(nang - nangCu) > 0.002 || (nang === 1 && nangCu !== 1)) {
            nangCu = nang;
            view.style.setProperty('--nang', nang.toFixed(3));
        }
        if (veNen && tuThe) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            // ảnh nguồn rộng 1344 điểm ảnh và hậu cảnh vốn mờ: vẽ lớn hơn cũng không nét thêm
            veNen(Math.round(Math.min(img.naturalWidth, tuThe.kw * dpr)), s, em(s / 3.6), nang, tuThe.w / tuThe.kw);
        }
        return s;
    }

    // Có nên lặp không: cảnh đang hiện, sân khấu trong màn hình, tab đang mở, giao diện Tối, và máy không yếu
    const nen = () => hien > 0.002 && trongMan && !document.hidden && bat();
    function khung1(now) {
        raf = 0;
        if (!nen()) { chay(); return; } // khuất thì dừng hẳn
        le = !le;
        const s = t0 ? (now - t0) / 1000 : 0;
        if (s < 6 || le) ve(now);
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

    return {
        bat,
        // Đổi giao diện Sáng ↔ Tối lúc đang xem: báo cho unbox.js đo lại
        khiDoi(fn) {
            new MutationObserver(fn).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
        },
        // Đo lại theo cỡ sân khấu; trả về tư thế mở đầu (null nếu không dùng cảnh)
        do(rect, doc, trai) {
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
            vx = rect.x;
            vy = rect.y;
            khung.style.width = `${tuThe.kw.toFixed(1)}px`;
            khung.style.height = `${tuThe.kh.toFixed(1)}px`;
            box.style.setProperty('--hv', `${Math.round(rect.y + rect.h)}px`);
            box.classList.toggle('canh--doc', doc);
            if (!t0) t0 = performance.now();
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
