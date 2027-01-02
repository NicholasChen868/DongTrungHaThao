// ===================================
// CANH-VE.JS — vẽ ảnh nền núi tuyết "sống" của màn mở đầu trang chủ bằng WebGL viết tay (không thư viện).
// Chỗ DUY NHẤT của site dùng WebGL. Bình thường chạy ở luồng phụ (canh-tho.js) để lúc mở trang không khựng; trình duyệt
// không cho vẽ ở luồng phụ thì canh.js gọi thẳng. Nói chuyện với trang ở canh.js, file này chỉ biết vẽ.
// ===================================
// T: ảnh gốc, B: bản mờ của nó (dựng một lần). t: giây; rise: trời hửng (0 … 1); nang: nắng chạm phiến đá (0 … 1);
// P: (tâm ngang, chân, bề rộng) của bộ quà theo tỉ lệ ảnh. ngay: 0 = bình minh (giao diện Tối), 1 = ban ngày (giao diện Sáng):
// cùng một ảnh, nâng sáng nhưng giữ tương phản và màu (trong, rực), và "rise" thành sương tan (núi hiện dần ra từ màn
// sương màu ngà) thay cho trời hửng.
const VS = 'attribute vec2 a; varying vec2 v; void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }';
const FS = `precision highp float; uniform sampler2D T, B; uniform float t, rise, nang, ngay; uniform vec3 P; uniform vec2 px, M; varying vec2 v;
// Phiến đá trong ảnh: mép xa và mép gần (gờ trước) của mặt trên, đo trên ảnh
float xa(float x){ return x<.44 ? mix(.795,.745,clamp((x-.375)/.065,0.,1.)) : x<.5 ? mix(.745,.727,(x-.44)/.06) : x<.6 ? mix(.727,.722,(x-.5)/.1) : mix(.722,.76,(x-.6)/.4); }
float gan(float x){ return x<.44 ? mix(.80,.845,clamp((x-.37)/.07,0.,1.)) : x<.47 ? mix(.845,.875,(x-.44)/.03) : x<.6 ? mix(.875,.885,(x-.47)/.13) : mix(.885,.893,clamp((x-.6)/.25,0.,1.)); }
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 u=v;
  // Chiều sâu theo con trỏ (02/01/2027): rê chuột thì hậu cảnh (núi, mây, trời) xê dịch rất nhẹ ngược hướng, còn phiến đá và
  // bộ quà đứng yên — như nhìn qua cửa sổ. M = độ lệch (theo tỉ lệ ảnh); hậu cảnh phóng thêm 1,8% để mép ảnh không lộ khi lệch.
  float e0=xa(v.x); float xa0=1.-smoothstep(e0-.03,e0+.006,v.y)*smoothstep(.335,.372,v.x);
  u=(v-.5)*(1.-.018*xa0)+.5+M*xa0;
  vec3 b=texture2D(T,u).rgb; float lum=dot(b,vec3(.299,.587,.114));
  // Độ xa: phiến đá (chỗ bộ quà đứng) nét; núi, mây, trời chỉ mềm đi một chút (pha 34% bản mờ) cho có chiều sâu; mép đá sát
  // máy cũng hơi mờ. Bản đầu pha tới 90%: bộ quà tách khỏi nền rõ nhưng núi nhòe, mất vẻ hùng vĩ — 02/01/2027 giảm lại
  float e2=xa(u.x); float near=smoothstep(e2-.03,e2+.006,u.y)*smoothstep(.335,.372,u.x); float mo=max((1.-near)*.34, smoothstep(.87,1.,u.y)*.5);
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
  // Làm nét (02/01/2027): ảnh nguồn chỉ rộng 1344 điểm ảnh, màn hình nét cao phải phóng nó lên 1,4 – 1,7 lần nên núi và đá
  // bị mềm. Cộng lại phần chi tiết (điểm ảnh trừ trung bình bốn điểm bên cạnh) ở chỗ ảnh đứng yên: thân núi, phiến đá.
  // Chỗ mây / sương đang trôi thì không (chi tiết lấy ở vị trí gốc sẽ lệch với mây đã trôi).
  vec3 ct=4.*b-texture2D(T,u+vec2(px.x,0.)).rgb-texture2D(T,u-vec2(px.x,0.)).rgb-texture2D(T,u+vec2(0.,px.y)).rgb-texture2D(T,u-vec2(0.,px.y)).rgb;
  c+=clamp(ct,-.1,.1)*.4*(1.-sky)*(1.-fog)*(1.-.5*mo);
  // Vệt nắng đầu ngày rọi xuống mặt đá đúng chỗ bộ quà đứng (nhân với màu đá nên vân đá vẫn còn): bộ quà sáng là có lý do
  float mat=smoothstep(e2-.004,e2+.014,u.y)*(1.-smoothstep(gan(u.x)-.014,gan(u.x)+.004,u.y))*smoothstep(.36,.41,u.x);
  vec2 pd=(u-vec2(P.x+.03,P.y+.006))/vec2(P.z*1.45,.09); float vet=exp(-dot(pd,pd)*1.5)*mat;
  c*=1.+vet*nang*mix(vec3(1.,.74,.46)*.72, vec3(1.,.9,.74)*.34, ngay);
  // Nắng sớm hắt từ bên trái, lung linh rất chậm
  vec2 d=(u-vec2(-.04,.40))*vec2(1.,1.9); float r=length(d), a=atan(d.y,d.x);
  float ray=exp(-r*2.5)*(.72+.28*n(vec2(a*13.,t*.13))); c+=vec3(1.,.6,.26)*ray*.26*rise*(1.-.55*ngay);
  // Bình minh (giao diện Tối): trời hửng sáng lúc mở màn, từ lạnh, tối → đủ nắng; bốn góc tối nhẹ
  vec3 dem=mix(c*vec3(.34,.35,.5), c, rise)*(1.+.07*sin(rise*3.1416));
  dem*=1.-.2*pow(length((u-.5)*vec2(1.05,1.)),2.4);
  // Ban ngày (giao diện Sáng): nâng sáng (gamma), màu đậm thêm một chút, tương phản giữ bằng đường cong chữ S nhẹ, bớt ám vàng.
  // Sương màu ngà (--paper) chỉ có lúc mở màn: dày rồi tan HẲN cho núi hiện ra (bản đầu để lại 10–17% sương: anh Kha chê nhạt);
  // xa (trời, núi) sương nhiều hơn phiến đá
  vec3 sang=pow(clamp(c,0.,1.),vec3(.66))*1.1; float xam=dot(sang,vec3(.299,.587,.114));
  sang=mix(vec3(xam),sang,1.16); sang=mix(sang,sang*sang*(3.-2.*sang),.35); sang*=vec3(1.,.992,.965);
  float suong=mix(.78,0.,rise)*(1.-.45*near);
  sang=mix(clamp(sang,0.,1.),vec3(.961,.937,.902),clamp(suong,0.,1.));
  gl_FragColor=vec4(mix(dem,sang,ngay),1.); }`;
// Làm mờ Gauss tách hai chiều (dựng bản mờ B một lần lúc tải)
const FS_MO = 'precision highp float; uniform sampler2D T; uniform vec2 d; varying vec2 v; void main(){ vec3 c=texture2D(T,v).rgb*.227027; c+=(texture2D(T,v+d*1.3846).rgb+texture2D(T,v-d*1.3846).rgb)*.316216; c+=(texture2D(T,v+d*3.2308).rgb+texture2D(T,v-d*3.2308).rgb)*.070270; gl_FragColor=vec4(c,1.); }';

const TI_LE = 1344 / 756; // tỉ lệ ảnh nền (như CANH.tiLe trong canh.js)
const FX = 0.665; // chỗ bộ quà đứng trên phiến đá (như CANH.fx, CANH.day)
const DAY = 0.8;

// canvas: thẻ canvas hoặc OffscreenCanvas; img: ảnh nền (thẻ img hoặc ImageBitmap).
// Trả về { ve } (hàm vẽ một khung), { mem: true } nếu máy chỉ vẽ được bằng phần mềm, null nếu không có WebGL.
export async function taoNen(canvas, img) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    // Vẽ bằng phần mềm (SwiftShader, llvmpipe…): không dựng gì thêm, trả máy lại ngay
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const ten = String((info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || '');
    if (/swiftshader|llvmpipe|software|basic render/i.test(ten)) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return { mem: true };
    }
    // Giao việc biên dịch rồi để đó, chưa hỏi kết quả: hỏi ngay thì phải đứng chờ card đồ họa biên dịch xong
    const shader = (kind, src) => {
        const s = gl.createShader(kind);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
    };
    const program = (fs) => {
        const p = gl.createProgram();
        gl.attachShader(p, shader(gl.VERTEX_SHADER, VS));
        gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
        gl.bindAttribLocation(p, 0, 'a');
        gl.linkProgram(p);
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
    const song = gl.getExtension('KHR_parallel_shader_compile');
    for (let k = 0; song && k < 400 && !gl.isContextLost(); k += 1) {
        if (gl.getProgramParameter(main, song.COMPLETION_STATUS_KHR) && gl.getProgramParameter(blur, song.COMPLETION_STATUS_KHR)) break;
        await new Promise((r) => { setTimeout(r, 10); });
    }
    for (const p of [main, blur]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'Không dựng được hiệu ứng nền');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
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
    const uG = gl.getUniformLocation(main, 'ngay');
    gl.uniform2f(gl.getUniformLocation(main, 'px'), 1 / iw, 1 / ih); // bước một điểm ảnh của ảnh nguồn (cho bước làm nét)
    // Vẽ một khung hình vào canvas rộng w điểm ảnh
    const uM = gl.getUniformLocation(main, 'M');
    const ve = (w, t, rise, nang, frac, ngay = 0, mx = 0, my = 0) => {
        const hh = Math.round(w / TI_LE);
        if (canvas.width !== w || canvas.height !== hh) {
            canvas.width = w;
            canvas.height = hh;
        }
        gl.viewport(0, 0, w, hh);
        gl.uniform1f(uT, t);
        gl.uniform1f(uR, rise);
        gl.uniform1f(uN, nang);
        gl.uniform3f(uP, FX, DAY, frac);
        gl.uniform1f(uG, ngay);
        gl.uniform2f(uM, -mx * 0.0075, -my * 0.003);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    return { ve };
}
