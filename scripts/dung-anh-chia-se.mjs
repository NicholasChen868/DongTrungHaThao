// Dựng lại ảnh chia sẻ link (public/images/og-share.jpg, 1200 × 630) và biểu tượng web (icon-192.png, icon-512.png)
// bằng đúng font của web. Chạy lại khi đổi chữ banner hoặc đổi font:  node scripts/dung-anh-chia-se.mjs
// Cần Playwright (npx playwright install chromium). Màu lấy từ bảng màu trong src/css/tokens.css.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const b64 = (p) => fs.readFileSync(path.resolve(p)).toString('base64');
const font = (pkg, file, family, weight) => `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${b64(`node_modules/@fontsource/${pkg}/files/${file}`)}) format("woff2")}`;
const faces = [
    font('noto-serif-display', 'noto-serif-display-latin-600-normal.woff2', 'T', 600), font('noto-serif-display', 'noto-serif-display-vietnamese-600-normal.woff2', 'T', 600),
    font('be-vietnam-pro', 'be-vietnam-pro-latin-500-normal.woff2', 'B', 500), font('be-vietnam-pro', 'be-vietnam-pro-vietnamese-500-normal.woff2', 'B', 500),
    font('be-vietnam-pro', 'be-vietnam-pro-latin-600-normal.woff2', 'B', 600), font('be-vietnam-pro', 'be-vietnam-pro-vietnamese-600-normal.woff2', 'B', 600),
].join('');
const C = { bg: '#080505', crimson: '#7A1B1B', gold: '#C5962C', goldLight: '#D4A853', text: '#F5EFE6' };

const og = `<style>${faces}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:${C.bg};color:${C.text};font-family:B,sans-serif}
.glow{position:absolute;inset:0;background:radial-gradient(52% 70% at 76% 52%,${C.crimson}cc,transparent 72%),radial-gradient(30% 40% at 76% 60%,${C.gold}33,transparent 70%)}
.c{position:absolute;width:28px;height:28px;border:1px solid ${C.gold}99}.c1{left:36px;top:36px;border-right:0;border-bottom:0}.c2{right:36px;top:36px;border-left:0;border-bottom:0}.c3{left:36px;bottom:36px;border-right:0;border-top:0}.c4{right:36px;bottom:36px;border-left:0;border-top:0}
.t{position:absolute;left:84px;top:118px;width:620px}
.k{display:flex;align-items:center;gap:16px;font-weight:600;font-size:19px;letter-spacing:.16em;text-transform:uppercase;color:${C.text}cc}.k:before{content:"";width:40px;height:1px;background:${C.gold}}
h1{margin-top:22px;font-family:T,serif;font-weight:600;font-size:104px;line-height:1;letter-spacing:-.02em}
.b{margin-top:26px;font-family:T,serif;font-weight:600;font-size:38px;color:${C.text}cc}.b span{color:${C.goldLight}}
.f{margin-top:34px;padding-top:24px;width:332px;border-top:1px solid ${C.gold}66;font-weight:500;font-size:21px;color:${C.text}cc;white-space:nowrap}.f i{font-style:normal;color:${C.gold};margin:0 14px}
img{position:absolute;right:92px;top:28px;height:548px}.m{position:absolute;right:60px;bottom:58px;width:470px;height:1px;background:linear-gradient(to right,transparent,${C.goldLight}80,transparent)}
</style><div class="glow"></div><i class="c c1"></i><i class="c c2"></i><i class="c c3"></i><i class="c c4"></i>
<div class="t"><p class="k">Cordyceps sinensis · Tây Tạng</p><h1>Đông Trùng<br>Hạ Thảo</h1><p class="b">Maldala <span>Duy Đức</span></p><p class="f">GMP-WHO<i>·</i>60 viên × 500mg</p></div>
<div class="m"></div><img src="data:image/webp;base64,${b64('public/images/that-hop-mo-1144.webp')}">`;

const icon = (n) => `<style>${faces}*{margin:0}body{width:${n}px;height:${n}px;overflow:hidden;display:grid;place-items:center;background:radial-gradient(circle at 50% 42%,#4a1010,${C.bg} 78%)}
.r{width:76%;height:76%;border-radius:50%;border:${n * 0.012}px solid ${C.gold};display:grid;place-items:center;position:relative}.r:after{content:"";position:absolute;inset:${n * 0.022}px;border-radius:50%;border:${Math.max(1, n * 0.003)}px solid ${C.gold}99}
b{font-family:T,serif;font-weight:600;font-size:${n * 0.47}px;line-height:1;color:${C.goldLight};transform:translateY(-3%)}</style><div class="r"><b>M</b></div>`;

const browser = await chromium.launch();
const shot = async (html, w, h, file, opts) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(html);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
    await page.screenshot({ path: path.resolve(file), ...opts });
    await page.close();
    console.log(`Đã dựng ${file} (${Math.round(fs.statSync(path.resolve(file)).size / 1024)} kB)`);
};
await shot(og, 1200, 630, 'public/images/og-share.jpg', { type: 'jpeg', quality: 88 });
await shot(icon(512), 512, 512, 'public/images/icon-512.png', { type: 'png' });
await shot(icon(192), 192, 192, 'public/images/icon-192.png', { type: 'png' });
await browser.close();
