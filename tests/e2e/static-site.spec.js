// @ts-check
// Kiểm tra website tĩnh — MD-UI-02 (một hệ giao diện "sân khấu + vòng đời viên nang", DESIGN.md):
// mọi trang mở được, console sạch, không gọi database, liên hệ (gọi / Zalo / form) luôn có đường ra,
// nav/footer giống nhau trên 7 trang, trang chủ ≤ 120 từ, vòng đời 6 cảnh, một hệ chữ / nút / nền.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { CONTACT, WEB3FORMS_ACCESS_KEY } from '../../src/config.js';
import { processSteps } from '../../data/processSteps.js';

// Bề ngang vùng nội dung ở màn 1280: màn hình trừ phần lề trái nới thêm cho thanh menu dọc (84 − 32 = 52px)
const CONTENT_1280 = 1280 - 52;

const PAGES = [
    '/',
    '/cau-chuyen.html',
    '/tuyen-dai-ly.html',
    '/chinh-sach-bao-mat.html',
    '/chinh-sach-doi-tra.html',
    '/dieu-khoan-su-dung.html',
    '/404.html',
];

// Domain database / hệ thống cũ — website tĩnh không được gọi tới
const BACKEND = /supabase|firebase|firestore|\/rest\/v1\/|\/auth\/v1\//i;

// Đếm từ tiếng Việt kiểu chặt: mỗi cụm cách nhau bởi khoảng trắng có chữ hoặc số là một từ
// (mỗi âm tiết là một từ; "–", "·", "/" đứng riêng không tính).
// Tên thương hiệu "Maldala Duy Đức" là một danh xưng → đếm 1 từ (luôn viết đủ tên, không cắt cho vừa số chữ)
const countWords = (text) => text.replace(/Maldala\s+Duy\s+Đức/g, 'Maldala').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// Hero có hiệu ứng mở đầu (phóng nhẹ 0.96 → 1) — đo kích thước sau khi hiệu ứng chạy xong
// (bỏ qua chùm đèn đung đưa lặp vô hạn của CR-1, nó không đổi kích thước ảnh)
const waitHeroAnimations = (page) => page.locator('#hero').evaluate((hero) =>
    Promise.all(hero.getAnimations({ subtree: true })
        .filter((a) => a.effect?.getComputedTiming?.().iterations !== Infinity)
        .map((a) => a.finished)));

// Chờ mọi hiệu ứng có hồi kết trên trang chạy xong (bỏ qua nền hero lặp vô hạn)
const waitAnimations = (page) => page.evaluate(() =>
    Promise.all(document.getAnimations()
        .filter((a) => a.effect?.getComputedTiming?.().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {}))));

// Cảnh Mở hộp (mở đầu trang chủ, 19/12/2026): cuộn tới tiến độ p (0 … 1) rồi chờ máy quay (có quán tính) tới nơi
const unboxGeo = (page) => page.evaluate(() => {
    const root = document.getElementById('hero');
    const st = root.querySelector('.unbox-stage');
    return { top: root.getBoundingClientRect().top + window.scrollY, run: root.offsetHeight - st.offsetHeight, header: parseFloat(getComputedStyle(st).top) || 0 };
});
const scrollUnbox = async (page, p) => {
    const g = await unboxGeo(page);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), g.top - g.header + g.run * p);
    await expect.poll(() => page.locator('#hero').evaluate((el) => Number(el.dataset.progress)), { timeout: 4000 }).toBeCloseTo(Math.min(1, p), 2);
    await page.waitForTimeout(700); // chữ của màn mới hiện xong (tối đa ~0,9 giây có độ trễ từng dòng)
};
// Tờ Chi tiết sản phẩm mở từ link "Chi tiết" ở màn chào giá (điện thoại và, từ 01/01/2027, cả máy tính);
// thanh "Chi tiết sản phẩm" chỉ hiện khi tờ đang mở (bấm để đóng)
const openSheet = async (page, { keyboard = false } = {}) => {
    await scrollUnbox(page, 1);
    const link = page.locator('.offer-more');
    if (keyboard) { await link.focus(); await page.keyboard.press('Enter'); } else await link.click();
    await expect(page.locator('#product details.product-details')).toHaveAttribute('open', '');
    await page.waitForTimeout(700); // trang trượt tới tờ
};
// Ảnh túi + hộp + lọ của cảnh (lớp đầu): khung thật trên màn hình
const unboxTui = (page) => page.locator('.unbox-move[data-shot="tui"] img').boundingBox();

// Font Google + Vercel Analytics chỉ chạy trên mạng thật / trên Vercel.
// Trong test trả về rỗng để kết quả không phụ thuộc mạng và không báo 404 giả.
test.beforeEach(async ({ page }) => {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) =>
        route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await page.route(/\/_vercel\/|va\.vercel-scripts\.com/, (route) =>
        route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
});

// Test đo bề rộng chữ phải đo bằng FONT THẬT như khách thấy: font dự phòng (Georgia / Arial) dựng chữ rộng hẹp khác nhau
// giữa Mac và Windows nên cho kết quả giả. Các test này cần có mạng; gọi fontThat trước goto, coFontThat sau mỗi goto.
const fontThat = (page) => page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.continue());
const coFontThat = async (page) => {
    await expect.poll(() => page.evaluate(async () => {
        await document.fonts.ready;
        const loaded = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, ''));
        return ['Noto Serif Display', 'Be Vietnam Pro'].filter((name) => !loaded.includes(name));
    }), { message: 'chưa tải được font thật từ Google Fonts (test này cần có mạng)', timeout: 10000 }).toEqual([]);
};

for (const path of PAGES) {
    test(`${path} mở được, console sạch, không gọi database`, async ({ page }) => {
        const errors = [];
        const backendCalls = [];
        page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
        page.on('console', (msg) => {
            if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
        });
        page.on('request', (req) => {
            if (BACKEND.test(req.url())) backendCalls.push(req.url());
        });

        const res = await page.goto(path);
        expect(res?.status()).toBeLessThan(400);
        await page.waitForLoadState('networkidle');

        expect(errors, errors.join('\n')).toEqual([]);
        expect(backendCalls).toEqual([]);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.locator('main#main')).toHaveCount(1);
        await expect(page.locator('a.skip-link[href="#main"]')).toHaveCount(1);
    });
}

test('chế độ giảm chuyển động: nội dung hiện ngay, không chờ hiệu ứng', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
    await page.goto('/');
    await page.locator('#process').scrollIntoViewIfNeeded();
    const opacity = await page.locator('#processSteps > li').last()
        .evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(opacity)).toBe(1);
    await context.close();
});

test('mọi trang dùng chung một file CSS hệ thiết kế, không có :root riêng, không script inline', async ({ request }) => {
    for (const path of PAGES) {
        const html = await (await request.get(path)).text();
        // Cùng nạp style.css (bản dev) hoặc cùng một file CSS đã build
        expect(html, path).toMatch(/<link[^>]+rel="stylesheet"[^>]+href="\/(src\/style\.css|assets\/[^"]+\.css)"/);
        expect(html, `${path}: còn <style> riêng`).not.toMatch(/<style[\s>]/i);
        expect(html, `${path}: còn :root riêng`).not.toMatch(/:root\s*\{/);
        expect(html, `${path}: còn font Playfair`).not.toMatch(/Playfair/i);
        // CSP production chặn handler inline → không được có onclick/onload...
        expect(html, `${path}: còn handler inline`).not.toMatch(/\son[a-z]+\s*=\s*["']/i);
        const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/gi)]
            .filter((m) => !/application\/ld\+json/.test(m[1]));
        expect(inlineScripts.length, `${path}: còn script inline`).toBe(0);
    }
});

test('CSP của vercel.json không chặn gì trên mọi trang (giả lập header production)', async ({ page }) => {
    const vercel = JSON.parse(fs.readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
    const csp = vercel.headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;
    expect(csp).toContain('https://api.web3forms.com');
    expect(csp).not.toMatch(/supabase/i);

    const violations = [];
    page.on('console', (msg) => {
        if (/Content Security Policy|Refused to (execute|load|apply|connect)/i.test(msg.text())) {
            violations.push(`${page.url()}: ${msg.text()}`);
        }
    });
    await page.route('**/*', async (route) => {
        if (route.request().resourceType() !== 'document') return route.fallback();
        const res = await route.fetch();
        await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': csp } });
    });

    for (const path of PAGES) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
    }
    expect(violations, violations.join('\n')).toEqual([]);
});

test('nav và footer giống hệt nhau trên mọi trang', async ({ page }) => {
    let navRef = null;
    let footerRef = null;
    for (const path of PAGES) {
        await page.goto(path);
        const nav = await page.locator('.site-header .nav-links a').evaluateAll((links) =>
            links.map((a) => `${a.textContent.trim()}|${a.getAttribute('href')}`));
        const footer = await page.locator('footer.site-footer').evaluate((f) => f.innerHTML.replace(/\s+/g, ' '));
        navRef ??= nav;
        footerRef ??= footer;
        expect(nav, path).toEqual(navRef);
        expect(footer, path).toBe(footerRef);
    }
    expect(navRef.join(' ')).toMatch(/Đại lý/);
});

test('không còn link tới trang đã gỡ / đăng nhập / dashboard', async ({ page }) => {
    for (const path of PAGES) {
        await page.goto(path);
        const dead = await page.$$eval('a[href]', (links) => links
            .map((a) => `${a.textContent.trim()} ${a.getAttribute('href')}`)
            .filter((t) => /(admin|ctv-dashboard|chia-se|tra-cuu|thanh-vien|tuyen-ctv)\.html|đăng nhập|dashboard/i.test(t)));
        expect(dead, `${path}: ${dead.join(', ')}`).toEqual([]);
    }
});

test('nút nổi: tối đa một cụm Gọi + Zalo, đúng số trong config.js', async ({ page }) => {
    for (const path of PAGES) {
        await page.goto(path);
        const fabs = page.locator('.fab');
        expect(await fabs.count(), path).toBeLessThanOrEqual(1);
        if (await fabs.count()) {
            await expect(page.locator('#cwCall')).toHaveAttribute('href', `tel:${CONTACT.phone}`);
            await expect(page.locator('#cwZalo')).toHaveAttribute('href', `https://zalo.me/${CONTACT.zalo}`);
            await expect(fabs.locator('a')).toHaveCount(2);
        }
        await expect(page.locator('#ctvFloatingWidget, .sticky-cta-bar, [class*="livechat" i]')).toHaveCount(0);
    }
});

test('màn 1024 / 1280: nút nổi Gọi / Zalo vẫn hiện (anh Kha 21/12/2026), hiện ngay từ màn đầu trang chủ; ẩn ở mục Liên hệ và chân trang', async ({ page }) => {
    for (const [w, h] of [[1024, 768], [1280, 800]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await expect(page.locator('.fab'), `${w}: màn đầu`).toBeVisible();
        await expect(page.locator('#cwZalo .zalo-icon')).toBeVisible();
        await page.locator('#partnership').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await expect(page.locator('.fab'), `${w}: mục Liên hệ`).toBeHidden();
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        await expect(page.locator('.fab'), `${w}: chân trang`).toBeHidden();
    }
    // Header dính trên cùng ở MỌI trang, nút "Liên hệ hợp tác" luôn thấy
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const path of PAGES) {
        await page.goto(path);
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        const box = await page.locator('#siteHeader').boundingBox();
        expect(Math.round(box?.y ?? -1), path).toBe(0);
        await expect(page.locator('#navLinks .nav-cta'), path).toBeVisible();
    }
});

test('màn 390: nút nổi không đè nút ở màn đầu, cuộn xuống giữa trang thì hiện lại', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const fab = page.locator('.fab');
    const overlaps = async (sel) => {
        const a = await fab.boundingBox();
        const b = await page.locator(sel).first().boundingBox();
        return !!(a && b && a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y);
    };

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    for (const sel of ['#hero .unbox-beat--hero a[href^="tel:"]', '#hero .unbox-beat--hero a[href*="zalo"]']) {
        if (await fab.isVisible()) expect(await overlaps(sel), sel).toBe(false);
    }
    // Cảnh Mở hộp có sẵn nút Gọi / Zalo ở màn đầu và màn chào giá → nút nổi ẩn suốt cảnh, hiện lại từ vòng đời
    await expect(fab).toBeHidden();
    await page.locator('#process').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(fab).toBeVisible();

    await page.goto('/tuyen-dai-ly.html');
    await page.waitForLoadState('networkidle');
    await expect(fab).toBeHidden();
    // Giữa trang: nút ẩn khi dòng chữ thẻ đi qua chỗ đặt nút (N-5), hiện lại ở khoảng trống giữa các thẻ
    const scan = await fabScan(page, 'section:has(#formsTitle)', 'section:has(#formsTitle)');
    expect(scan.shown, 'nút hiện lại ở giữa trang').toBeGreaterThan(0);
    expect(scan.bad).toEqual([]);
});

// ===================================
// TRANG CHỦ — cấu trúc vòng đời viên nang (CR-2)
// ===================================
// 19/12/2026: mở đầu là cảnh Mở hộp (#hero, kết bằng màn chào giá), ngay sau là tờ Chi tiết (#product), rồi vòng đời
const HOME_SECTIONS = ['hero', 'product', 'process', 'use', 'voice', 'dealer', 'partnership'];

test('trang chủ: đúng 7 section theo thứ tự, 1 h1, 4 bước đúng nhãn trong data, giá có sẵn trong HTML, cảnh Mở hộp: bốn ảnh sản phẩm là ảnh thật + đúng một phông nền AI có đánh dấu, không ảnh nào có nhãn', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main#main > section').evaluateAll((s) => s.map((x) => x.id));
    expect(ids).toEqual(HOME_SECTIONS);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.locator('#processSteps > li h2').allInnerTexts()).toEqual(processSteps.map((s) => s.title));
    expect(await page.locator('#processSteps .life-num').allTextContents()).toEqual(processSteps.map((s) => s.figure).filter(Boolean));
    await expect(page.locator('#productPrice')).toHaveText('1.450.000₫');
    expect(await page.locator('main').evaluate((m) => m.textContent)).not.toMatch(/&nbsp;|&#\d+;/);
    // Cảnh Mở hộp: đúng bốn ảnh THẬT (túi + hộp + lọ, hộp mở, cận lọ, viên nang); vòng đời + Cách dùng là ảnh AI.
    // Từ 19/12/2026 anh Kha bỏ nhãn "Ảnh mẫu": không ảnh nào còn nhãn
    // (data-photo="that" / "mau" vẫn giữ trong mã để biết ảnh nào là ảnh thật, ảnh nào là ảnh AI).
    await expect(page.locator('#actor, .art-defs, main .stage svg')).toHaveCount(0);
    const stages = await page.locator('main .stage').evaluateAll((st) => st.map((f) => ({
        type: f.dataset.photo, badges: [...f.querySelectorAll('.sample-badge')].map((b) => b.textContent),
    })));
    for (const st of stages) {
        expect(['that', 'mau']).toContain(st.type);
        expect(st.badges).toEqual([]);
    }
    const shots = await page.locator('#hero .unbox-view img').evaluateAll((im) => im.map((i) => i.getAttribute('src') || i.dataset.src));
    expect(shots).toEqual(['/images/that-tui-hop-lo-1200.webp', '/images/that-hop-mo-1144.webp', '/images/that-lo-1068.webp', '/images/that-vien-nang-850.webp']);
    // 01/01/2027 (anh Kha duyệt): màn đầu có phông núi tuyết. Đó là ảnh AI DUY NHẤT của cảnh: có đánh dấu, chỉ trang trí,
    // nằm ngoài khung ảnh sản phẩm (bộ quà phía trước vẫn là ảnh thật)
    const nen = await page.locator('#hero img[data-photo="mau"]').evaluateAll((im) => im.map((i) => ({ src: i.getAttribute('src') || i.dataset.src, hidden: i.getAttribute('aria-hidden'), alt: i.alt, trongKhung: !!i.closest('.unbox-view') })));
    expect(nen).toEqual([{ src: '/images/canh-nui-1344.webp', hidden: 'true', alt: '', trongKhung: false }]);
    const SHOTS = ['vong-doi-1-nguyen-lieu', 'vong-doi-2-kiem-dinh', 'vong-doi-3-say-thang-hoa', 'vong-doi-4-dong-nang'];
    expect(await page.locator('#processSteps .life-fig img').evaluateAll((im) => im.map((i) => i.getAttribute('src') || i.dataset.src))).toEqual(SHOTS.map((n) => `/images/${n}-1200.webp`));
    expect(await page.locator('.life-live .life-shot').evaluateAll((im) => im.map((i) => i.getAttribute('src') || i.dataset.src))).toEqual(SHOTS.map((n) => `/images/${n}-1200.webp`));
    expect(await page.locator('#use .stage img').evaluateAll((im) => im.map((i) => i.getAttribute('src')))).toEqual(['/images/vong-doi-6-su-dung-1200.webp']);
    // Tờ Chi tiết chỉ có ảnh lọ; mục Đại lý không dùng lại ảnh viên nang (đã là màn 3 của cảnh Mở hộp)
    expect(await page.locator('#product img').evaluateAll((im) => im.map((i) => i.getAttribute('src')))).toEqual(['/images/that-lo-534.webp', '/images/qr-zalo.svg']); // mã QR: chỉ hiện trên tờ in A4
    // 02/01/2027 (anh Kha cho push): cảnh Đại lý có phông "núi xa" — cùng tấm ảnh nền của màn đầu, có đánh dấu ảnh AI,
    // chỉ trang trí (aria-hidden, alt rỗng), tải chậm; ngoài ra mục này không có ảnh nào khác
    const nuiXa = (sel) => page.locator(sel).evaluateAll((im) => im.map((i) => ({ src: i.getAttribute('src'), mau: i.dataset.photo, an: !!i.closest('[aria-hidden="true"]'), alt: i.alt, nui: !!i.closest('.nui-xa') })));
    expect(await nuiXa('#dealer img')).toEqual([{ src: '/images/canh-nui-1344.webp', mau: 'mau', an: true, alt: '', nui: true }]);
    expect(await page.locator('#dealer img').getAttribute('loading')).toBe('lazy');
    expect(await page.locator('#dealer .nui-xa').evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
    await expect(page.locator('.sample-badge'), 'không còn nhãn "Ảnh mẫu" trên trang chủ (anh Kha bỏ 19/12/2026)').toHaveCount(0);
    // Ảnh có alt (trừ ảnh trang trí aria-hidden), có width/height. Chỉ ảnh đầu của cảnh tải ngay; ảnh khác lazy hoặc hoãn tải
    for (const im of await page.locator('main img').evaluateAll((a) => a.map((i) => ({ alt: i.alt, hidden: i.getAttribute('aria-hidden'), w: i.getAttribute('width'), h: i.getAttribute('height'), lazy: i.loading, first: !!i.closest('.unbox-move[data-shot="tui"]'), deferred: !!i.dataset.src })))) {
        if (im.hidden !== 'true') expect(im.alt.length).toBeGreaterThan(10);
        expect(Number(im.w) * Number(im.h)).toBeGreaterThan(0);
        if (!im.deferred) expect(im.lazy).toBe(im.first ? 'auto' : 'lazy');
    }
    // Hai lối sang trang Câu chuyện: nút ở vòng đời và nút dưới câu trích của cảnh "Lời người làm ra sản phẩm"
    await expect(page.locator('main a[href="/cau-chuyen.html"]')).toHaveCount(2);
    // Không còn kiểu cũ
    await expect(page.locator('.flow, .light-thread, .process-line, .stage-word, #story, .hero-stats, #benefitsList, .hero-stage, .hero-bg')).toHaveCount(0);
});

// AC-1: đếm như PM chốt + đếm cả chữ của các cảnh chưa hiện (chữ cảnh ẩn bằng opacity vẫn nằm trong innerText)
// 07/12/2026 anh Kha yêu cầu nội dung đầy đủ hơn (nhãn mỗi mục + 1 dòng mô tả mỗi bước): nâng 120 → 180.
// 19/12/2026 "nội dung đầy đủ, không thừa không thiếu": thêm hàng ba con số cách dùng ở cảnh 6 (13 từ, chữ đã có
// trong tờ Chi tiết): nâng 180 → 200, vẫn là trang ít chữ.
// 19/12/2026 trang chủ mở đầu bằng cảnh Mở hộp (anh Kha duyệt): thêm ba màn Hộp / Lọ / Viên nang (mỗi màn nhãn + tiêu đề +
// một câu) và màn chào giá (ba con số, giá theo ngày); mục Đại lý thêm ba ý "chúng tôi tìm ai" thay cho ảnh viên nang.
// Đếm cả chữ các màn chưa hiện: 276 từ → nâng 200 → 280. Thêm chữ nữa thì bỏ bớt chỗ khác.
// 01/01/2027: thêm cảnh "Lời người làm ra sản phẩm" (một câu trích 29 từ + người nói + nút): 280 → 320
const HOME_WORD_BUDGET = 320;

test('AC-1 trang chủ: chữ trong <main> ≤ 280 từ (tính cả chữ các màn chưa hiện của cảnh Mở hộp và vòng đời)', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const result = await page.evaluate(() => {
        document.querySelectorAll('main details').forEach((d) => { d.open = false; });
        const style = document.createElement('style');
        style.textContent = 'main label, main select, main option, main .sample-badge, '
            + 'main [aria-hidden="true"], main .disclaimer-tpbvsk { display: none !important; } '
            + 'main .life-step, main .unbox-beat > * { opacity: 1 !important; } main .unbox-beat { visibility: visible !important; } '
            + 'main .unbox-beat, main .unbox-beat > * { transition: none !important; }';
        document.head.append(style);
        const main = document.querySelector('main');
        const out = { total: main.innerText, sections: [...main.querySelectorAll(':scope > section')].map((s) => [s.id, s.innerText]) };
        style.remove();
        return out;
    });
    const total = countWords(result.total);
    const perSection = result.sections.map(([id, text]) => `${id}=${countWords(text)}`).join(', ');
    testInfo.annotations.push({ type: 'số từ trang chủ', description: `${total} (${perSection})` });
    console.log(`[AC-1] Số từ <main> trang chủ: ${total} / ${HOME_WORD_BUDGET} — ${perSection}`);
    expect(total, `Trang chủ đang có ${total} từ (${perSection})`).toBeLessThanOrEqual(HOME_WORD_BUDGET);
});

test('AC-2 mở đầu (cảnh Mở hộp, máy tính): 1 h1, nhãn ngắn, Gọi + Zalo, ảnh thật túi + hộp + lọ là neo nhìn (≥ 38% bề ngang, đứng trên phiến đá, trọn màn đầu)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#hero h1')).toHaveCount(1);
    await expect(page.locator('#hero .unbox-beat--hero')).toHaveClass(/is-current/);
    await expect(page.locator('#hero .hero-kicker')).toHaveCount(1);
    expect(countWords(await page.locator('#hero .hero-kicker').innerText())).toBeLessThanOrEqual(6);
    const links = await page.locator('#hero .unbox-beat--hero a.btn').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(links).toEqual(['tel:0903940171', 'https://zalo.me/0903940171']);
    await waitAnimations(page);
    const tui = await unboxTui(page);
    // 01/01/2027: màn đầu có phông núi tuyết (anh Kha duyệt) nên bộ quà nhỏ hơn trước (trước là ≥ 45%) để còn thấy núi
    expect(tui.width / CONTENT_1280).toBeGreaterThanOrEqual(0.38);
    expect(tui.y).toBeGreaterThanOrEqual(68);
    expect(tui.y + tui.height).toBeLessThanOrEqual(800);
    // Ảnh thật túi + hộp + lọ: có alpha (webp tách nền), tải ưu tiên, có width/height, không nhãn; được tải trước
    const img = page.locator('.unbox-move[data-shot="tui"] img');
    await expect(img).toHaveAttribute('fetchpriority', 'high');
    await expect(img).toHaveAttribute('width', '1800');
    await expect(img).toHaveAttribute('height', '1182');
    expect(await img.evaluate((i) => i.currentSrc)).toMatch(/that-tui-hop-lo-(640|1200|1800|2700)\.webp$/);
    await expect(page.locator('link[rel="preload"][as="image"][href="/images/that-tui-hop-lo-1200.webp"]')).toHaveCount(1);
    const alpha = await img.evaluate(async (i) => {
        await i.decode();
        const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
        const x = c.getContext('2d'); x.drawImage(i, 0, 0);
        return [x.getImageData(1, 1, 1, 1).data[3], x.getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3]];
    });
    expect(alpha[0]).toBe(0);
    expect(alpha[1]).toBe(255);
});

test('AC-2 mở đầu 390: bộ quà trên tiêu đề, tiêu đề + 2 nút thấy ngay màn đầu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await waitAnimations(page);
    const tui = await unboxTui(page);
    const title = await page.locator('#heroTitle').boundingBox();
    expect(tui.y).toBeGreaterThanOrEqual(68);
    expect(tui.y + tui.height).toBeLessThanOrEqual(title.y + 1);
    for (const sel of ['#heroTitle', '#hero .unbox-beat--hero a[href^="tel:"]', '#hero .unbox-beat--hero a[href*="zalo"]']) {
        const box = await page.locator(sel).boundingBox();
        expect(box.y + box.height, sel).toBeLessThanOrEqual(844);
    }
});

test('AC-3 màn chào giá (kết cảnh Mở hộp) + tờ Chi tiết: giá, giá theo ngày, ba con số, Gọi / Zalo; thông số gập sẵn, mở bằng bàn phím', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await scrollUnbox(page, 1);
    const offer = page.locator('#hero .unbox-beat--offer');
    await expect(offer).toHaveClass(/is-current/);
    await expect(offer.locator('h2')).toHaveText('Một hộp, một tháng');
    await expect(page.locator('#productPrice')).toBeVisible();
    await expect(page.locator('#productPerDay')).toHaveText('Khoảng 48.000đ mỗi ngày');
    expect((await offer.locator('.use-fact').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim())).toEqual(['60 viên mỗi hộp', '2 viên mỗi ngày', '30 ngày trọn hộp']);
    expect(await offer.locator('a.btn').evaluateAll((a) => a.map((x) => x.getAttribute('href')))).toEqual(['tel:0903940171', 'https://zalo.me/0903940171']);
    // Không có nút / chữ đặt hàng (web giới thiệu, CLAUDE.md "Luật ngành")
    expect(await page.locator('main').innerText()).not.toMatch(/đặt hàng|đặt mua|giỏ hàng|thanh toán/i);
    const details = page.locator('#product details.product-details');
    await expect(details).not.toHaveAttribute('open');
    await expect(details.locator('summary')).toHaveText('Chi tiết sản phẩm');
    for (const sel of ['.leaflet-specs', '#productUsage', '#productCert']) await expect(page.locator(`#product ${sel}`), sel).toBeHidden();
    await openSheet(page, { keyboard: true });
    await expect(page.locator('#productCapsules')).toHaveText('60 viên/hộp');
    await expect(page.locator('#productUsage')).toContainText('Ngày 2 viên');
    await expect(page.locator('#productCert .cert-name')).toContainText('GMP-WHO');
    await expect(page.locator('#productIngredients > li')).toHaveCount(3);
});

test('AC-4/AC-5 trang chủ: 0 lưới lợi ích; vòng đời đúng 4 bước sản xuất, nhãn ≤ 4 từ, mỗi bước đúng 1 dòng mô tả ≤ 10 từ (trùng data)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(await page.locator('main').innerText()).not.toMatch(/Người dùng thường chia sẻ|Ngủ ngon hơn/);
    const steps = page.locator('#processSteps > li');
    await expect(steps).toHaveCount(4);
    for (const label of await steps.locator('h2').allInnerTexts()) expect(countWords(label), label).toBeLessThanOrEqual(4);
    await expect(page.locator('#process details, #process summary, #processSteps p:not(.life-desc)')).toHaveCount(0);
    // 07/12/2026: mỗi bước một dòng mô tả (lấy từ tờ Chi tiết + hộp), trùng đúng data để trang chạy cả khi tắt JS
    expect(await page.locator('#processSteps > li .life-desc').allTextContents()).toEqual(processSteps.map((s) => s.desc));
    for (const s of processSteps) expect(countWords(s.desc), s.desc).toBeLessThanOrEqual(10);
    for (const p of await page.locator('#process p').allInnerTexts()) expect(countWords(p), p).toBeLessThanOrEqual(12);
});

test('mỗi màn: chữ lớn ngắn, ≤ 1 dòng phụ ≤ 12 từ; Đại lý ≤ 1 tiêu đề; cảnh Cách dùng chỉ cách dùng, 0 claim công dụng', async ({ page }) => {
    await page.goto('/');
    // Màn chào giá + Cách dùng: tiêu đề ≤ 4 từ. Ba màn Hộp / Lọ / Viên nang: tiêu đề ≤ 5 từ ("Tên in trên từng viên")
    for (const [sel, max] of [['#hero .unbox-beat--offer', 4], ['#use', 4], ['#hero .unbox-beat[data-beat="1"]', 5], ['#hero .unbox-beat[data-beat="2"]', 5], ['#hero .unbox-beat[data-beat="3"]', 5]]) {
        const h2 = await page.locator(`${sel} h2`).textContent();
        expect(countWords(h2), `${sel}: ${h2}`).toBeLessThanOrEqual(max);
        const kicker = await page.locator(`${sel} .page-kicker`).textContent();
        expect(countWords(kicker), kicker).toBeLessThanOrEqual(6);
        const paragraphs = await page.locator(`${sel} p`).evaluateAll((ps) => ps.filter((p) => !p.matches('.product-price, .page-kicker')).map((p) => p.textContent.replace(/\s+/g, ' ').trim()));
        expect(paragraphs.length, sel).toBeLessThanOrEqual(1);
        for (const p of paragraphs) expect(countWords(p), p).toBeLessThanOrEqual(12);
    }
    await expect(page.locator('#dealer h2')).toHaveCount(1);
    const use = (await page.locator('#use').innerText()).toLowerCase();
    expect(use).toContain('sáng 1, tối 1');
    for (const banned of ['chữa', 'trị', 'tăng cường', 'hỗ trợ điều trị', 'khỏi bệnh', 'phòng bệnh', 'miễn dịch', 'giảm', 'cải thiện', 'bồi bổ']) {
        expect(use, banned).not.toContain(banned);
    }
    // Chữ mới của cảnh Mở hộp cũng không nói công dụng
    const unbox = (await page.locator('#hero').textContent()).toLowerCase();
    for (const banned of ['chữa', 'điều trị', 'tăng cường', 'khỏi bệnh', 'phòng bệnh', 'miễn dịch', 'cải thiện', 'bồi bổ']) expect(unbox, banned).not.toContain(banned);
});

test('AC-6 khối đại lý trang chủ: tiêu đề + đúng 2 nút + ba ý "chúng tôi tìm ai" (giống trang Đại lý), không nói về thu nhập', async ({ page }) => {
    await page.goto('/tuyen-dai-ly.html');
    const want = await page.locator('.plain-list .plain-item p').allTextContents();
    await page.goto('/');
    const links = await page.locator('#dealer a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(links).toEqual(['#partnership', '/tuyen-dai-ly.html']);
    expect(await page.locator('#dealer .plain-list .plain-item p').allTextContents()).toEqual(want);
    expect(want).toHaveLength(3);
    expect(await page.locator('main').innerText()).not.toMatch(/thu nhập/i);
});

test('form hợp tác: giữ đủ ô, honeypot, ô đồng ý bắt buộc; giờ làm việc một dòng dưới số điện thoại', async ({ page }) => {
    await page.goto('/');
    for (const id of ['partnerName', 'partnerPhone', 'partnerEmail', 'partnerType', 'partnerLocation', 'partnerNote']) {
        await expect(page.locator(`#partnershipForm #${id}`), id).toHaveCount(1);
    }
    for (const id of ['partnerName', 'partnerPhone', 'partnerConsent']) await expect(page.locator(`#${id}`)).toHaveAttribute('required', '');
    await expect(page.locator('#partnershipForm [name="botcheck"]')).toHaveCount(1);
    const call = await page.locator('#partnership a[href="tel:0903940171"]').boundingBox();
    const h = await page.locator('#partnership .contact-hours').boundingBox();
    expect(h.y).toBeGreaterThanOrEqual(call.y + call.height - 1);
});

// ===================================
// VÒNG ĐỜI — cuộn, trạng thái viên nang, thanh tiến trình, neo, dự phòng
// ===================================
const lifeGeo = (page) => page.evaluate(() => {
    const l = document.getElementById('process');
    const st = l.querySelector('.life-stage');
    return { top: l.getBoundingClientRect().top + window.scrollY, run: l.offsetHeight - st.offsetHeight, header: parseFloat(getComputedStyle(st).top) || 0 };
});
const scrollToY = async (page, y) => {
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y);
    await page.waitForTimeout(120);
};

// 02/01/2027 (anh Kha cho push): phông "núi xa" — cùng tấm ảnh nền của màn đầu làm phông mờ phía sau ở bước 1 của vòng đời, trang 404
test('núi xa: bước 1 vòng đời ("nguồn gốc Tây Tạng") có dãy núi phía sau, sang bước 2 thì tan, bước 3 không hiện lại; giảm chuyển động thì không có và không tải ảnh; trang 404 có phông núi sau khối chữ; in ra giấy thì phông ẩn', async ({ page, browser }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('#process')).toHaveClass(/is-live/);
    const g = await lifeGeo(page);
    const nui = page.locator('#process .life-nui');
    expect(await nui.locator('img').evaluate((i) => ({ src: i.getAttribute('src'), mau: i.dataset.photo, an: i.getAttribute('aria-hidden'), alt: i.alt }))).toEqual({ src: '/images/canh-nui-1344.webp', mau: 'mau', an: 'true', alt: '' });
    const mo = async () => Number(await nui.evaluate((el) => getComputedStyle(el).opacity));
    await scrollToY(page, g.top - g.header + g.run * 0.12);
    await expect.poll(mo, { message: 'bước 1: núi hiện' }).toBe(1);
    await expect(nui).toBeVisible();
    // chữ của bước 1 nằm trên phông, không bị che
    expect(await page.evaluate(() => { const h = document.querySelector('#process .life-step h3, #process .life-step h2'); const b = h.getBoundingClientRect(); return !!document.elementFromPoint(b.left + 12, b.top + b.height / 2)?.closest('.life-step'); })).toBe(true);
    await scrollToY(page, g.top - g.header + g.run * 0.37);
    await expect.poll(mo, { message: 'bước 2: núi tan' }).toBe(0);
    await scrollToY(page, g.top - g.header + g.run * 0.62);
    await expect.poll(mo, { message: 'bước 3 (nền tối): núi không hiện lại' }).toBe(0);
    await scrollToY(page, g.top - g.header + g.run * 0.12);
    await expect.poll(mo, { message: 'cuộn ngược về bước 1: núi hiện lại' }).toBe(1);

    // giảm chuyển động: danh sách bước tĩnh, không có lớp núi, không tải ảnh nền
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const tinh = await ctx.newPage();
    const nen = [];
    tinh.on('request', (r) => { if (/canh-nui/.test(r.url())) nen.push(r.url()); });
    await tinh.goto('/');
    await tinh.locator('#process').scrollIntoViewIfNeeded();
    await tinh.waitForTimeout(500);
    await expect(tinh.locator('#process .life-nui')).toBeHidden();
    // lớp núi của vòng đời bị ẩn (display: none) nên ảnh lazy của nó không tải; nếu có một lượt tải thì đó là của cảnh Đại lý phía dưới
    expect(nen.length, 'ảnh nền không được tải thêm vì vòng đời').toBeLessThanOrEqual(1);
    await ctx.close();

    // trang 404: khối chữ đứng giữa một màn cao, phông núi nằm sau chữ
    await page.goto('/404.html');
    const l = await page.evaluate(() => {
        const hero = document.querySelector('.page-hero--lost');
        const img = hero.querySelector('.nui-xa img');
        const h1 = hero.querySelector('h1').getBoundingClientRect();
        return { cao: hero.getBoundingClientRect().height, vh: window.innerHeight, src: img.getAttribute('src'), mau: img.dataset.photo, an: img.getAttribute('aria-hidden'), tren: !!document.elementFromPoint(h1.left + 20, h1.top + h1.height / 2)?.closest('h1'), pe: getComputedStyle(hero.querySelector('.nui-xa')).pointerEvents };
    });
    expect(l.cao).toBeGreaterThanOrEqual(l.vh * 0.6);
    expect([l.src, l.mau, l.an, l.tren, l.pe]).toEqual(['/images/canh-nui-1344.webp', 'mau', 'true', true, 'none']);
    await page.getByRole('link', { name: 'Về trang chủ' }).first().click();
    await expect(page).toHaveURL(/\/$/);

    // in ra giấy: phông núi (chỉ trang trí) không in
    for (const url of ['/404.html', '/tuyen-dai-ly.html']) {
        await page.goto(url);
        await page.emulateMedia({ media: 'print' });
        await expect(page.locator('.nui-xa').first(), url).toBeHidden();
        await page.emulateMedia({ media: 'screen' });
    }
});

test('vòng đời: cuộn xuống thì cảnh 1→5 (4 bước + Cách dùng), cuộn lên thì lùi; mỗi cảnh 1–4 hiện đúng ảnh của nó', async ({ page }) => {
    for (const [w, h] of [[1280, 800], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await expect(page.locator('#process')).toHaveClass(/is-live/);
        const g = await lifeGeo(page);
        const scene = async () => Number(await page.locator('.life-bar').getAttribute('data-scene'));
        // Ảnh đang hiện (độ mờ > 0.9) trên sân khấu dính
        const shown = async () => page.locator('.life-live .life-shot').evaluateAll((im) => im.filter((i) => Number(getComputedStyle(i).opacity) > 0.9).map((i) => i.dataset.shot));
        const seen = [];
        for (const p of [0.12, 0.37, 0.62, 0.87]) {
            await scrollToY(page, g.top - g.header + g.run * p);
            const sc = await scene();
            seen.push(sc);
            expect(await shown(), `${w}: p=${p}`).toEqual([String(sc)]);
        }
        // Thành phẩm giờ nằm trong cảnh Mở hộp phía trên → sau 4 bước chỉ còn Cách dùng
        const y = await page.locator('#use').evaluate((el) => el.getBoundingClientRect().top + window.scrollY + el.offsetHeight / 2 - window.innerHeight / 2);
        await scrollToY(page, y);
        seen.push(await scene());
        expect(seen, `${w}`).toEqual([1, 2, 3, 4, 5]);
        // Cuộn ngược thì lùi
        await scrollToY(page, g.top - g.header + g.run * 0.37);
        expect(await scene()).toBe(2);
        await expect(page.locator('#processSteps > li.is-current h2')).toHaveText(processSteps[1].title);
        expect(await shown(), `${w}: lùi về ảnh 2`).toEqual(['2']);
    }
});

test('thanh tiến trình: một sợi sin đều, đúng 5 nút cách đều (4 bước + Cách dùng), nút cảnh hiện tại sáng', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const g = await lifeGeo(page);
    await scrollToY(page, g.top - g.header + g.run * 0.62);
    const bar = page.locator('.life-bar');
    await expect(bar).toHaveClass(/is-on/);
    await expect(bar).toHaveAttribute('aria-hidden', 'true');
    const m = await bar.evaluate((svg) => {
        const nodes = [...svg.querySelectorAll('.life-bar-node')].map((n) => ({ x: Number(n.getAttribute('cx')), y: Number(n.getAttribute('cy')), cur: n.classList.contains('is-current') }));
        const d = svg.querySelector('.life-bar-line').getAttribute('d');
        const xs = [...d.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map((x) => Number(x[1]));
        return { nodes, xs };
    });
    expect(m.nodes).toHaveLength(5);
    const gaps = m.nodes.slice(1).map((n, i) => n.y - m.nodes[i].y);
    for (const gp of gaps) expect(Math.abs(gp - gaps[0])).toBeLessThanOrEqual(1);
    const cx = m.nodes[0].x;
    for (const n of m.nodes) expect(Math.abs(n.x - cx)).toBeLessThanOrEqual(0.5);
    expect(Math.abs((Math.max(...m.xs) - cx) - (cx - Math.min(...m.xs)))).toBeLessThanOrEqual(0.5);
    expect(m.nodes.findIndex((n) => n.cur)).toBe(2);
    // Chỉ còn đúng một đường này
    await expect(page.locator('main svg path[class*="bar-line"], main .flow, main .light-thread')).toHaveCount(1);
});

test('neo #process → đầu vòng đời; #product → màn chào giá của cảnh Mở hộp (giá + nút trong màn); menu đánh dấu mục đang xem', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const id of ['process', 'product']) {
        await page.goto('about:blank'); // mở mới mỗi lần (đổi neo trên cùng trang thì trình duyệt cuộn mượt)
        await page.goto('/#' + id);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(600);
        if (id === 'process') {
            const header = await page.locator('#siteHeader').boundingBox();
            const top = (await page.locator('#process').boundingBox()).y;
            expect(Math.abs(top - (header.y + header.height)), id).toBeLessThanOrEqual(24);
        } else {
            expect(Number(await page.locator('#hero').getAttribute('data-progress')), 'dừng ở cuối cảnh Mở hộp').toBeGreaterThanOrEqual(0.97);
            await expect(page.locator('#hero .unbox-beat--offer')).toHaveClass(/is-current/);
            for (const sel of ['#productPrice', '#hero .unbox-beat--offer a[href^="tel:"]']) {
                const b = await page.locator(sel).boundingBox();
                expect(b.y, sel).toBeGreaterThanOrEqual(68);
                expect(b.y + b.height, sel).toBeLessThanOrEqual(800);
            }
        }
        await expect(page.locator(`#navLinks a[href="/#${id}"]`)).toHaveAttribute('aria-current', 'true');
    }
    const html = await (await page.request.get('/')).text();
    expect(html).not.toMatch(/nav-link[^>]*aria-current="true"/);
});

test('giảm chuyển động: danh sách 4 bước tĩnh, mỗi bước một ảnh, 0 requestAnimationFrame, nền hero đứng yên', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
    await page.addInitScript(() => {
        window.__raf = 0;
        const raf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (cb) => { window.__raf += 1; return raf(cb); };
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(300);
    const before = await page.evaluate(() => window.__raf);
    await page.mouse.wheel(0, 1500);
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => window.__raf)).toBe(before);
    await expect(page.locator('#process')).not.toHaveClass(/is-live/);
    await expect(page.locator('#process')).toHaveAttribute('data-mode', 'static');
    await expect(page.locator('#processSteps .life-fig:visible')).toHaveCount(4);
    await expect(page.locator('#processSteps .life-fig img')).toHaveCount(4);
    // Danh sách tĩnh hiện → ảnh từng bước đã được gắn src
    expect(await page.locator('#processSteps .life-fig img').evaluateAll((im) => im.filter((i) => i.getAttribute('src')).length)).toBe(4);
    await expect(page.locator('.life-live')).toBeHidden();
    await expect(page.locator('.life-bar')).not.toHaveClass(/is-on/);
    await context.close();
});

test('tắt JS: trang vẫn đọc và dùng đủ — 6 section, 4 bước có hình, giá + nút, cách dùng, form', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('main#main > section')).toHaveCount(7);
    expect(await page.locator('#processSteps > li h2').allTextContents()).toEqual(processSteps.map((s) => s.title));
    await expect(page.locator('#processSteps .life-fig')).toHaveCount(4);
    await expect(page.locator('#processSteps .life-fig').first()).toBeVisible();
    // Tắt JS: ảnh bước tĩnh có src thật + lazy, hiện đủ 4
    await expect(page.locator('#processSteps .life-fig img:visible')).toHaveCount(4);
    await expect(page.locator('#processSteps .life-fig noscript')).toHaveCount(0);
    await expect(page.locator('#productPrice')).toHaveText('1.450.000₫');
    // Tắt JS: cảnh Mở hộp hiện năm khối chữ + ảnh xếp dọc, có màn chào giá với nút Gọi / Zalo
    await expect(page.locator('#hero .unbox-beat')).toHaveCount(5);
    await expect(page.locator('#hero .unbox-beat--offer a.btn').first()).toBeVisible();
    expect(await page.locator('#hero .unbox-stage').evaluate((el) => getComputedStyle(el).position), 'không có sân khấu dính khi không có JS').toBe('relative');
    await expect(page.locator('#use h2')).toHaveText('Ngày hai viên');
    await expect(page.locator('#partnershipForm')).toBeVisible();
    await context.close();
});

// ===================================
// MỘT HỆ GIAO DIỆN — nền, sân khấu, lưới, chữ / nút / nền đồng nhất trên 7 trang
// ===================================
test('nền theo quy luật: tối ấm / đỏ thẫm xen kẽ, cảnh Sử dụng nền vàng (chữ tối); vòng đời đổi nền theo cảnh', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const bg = await page.evaluate(() => {
        const probe = (v) => { const d = document.createElement('div'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
        const t = { dark: probe('--bg-primary'), crimson: probe('--crimson'), gold: probe('--gold-primary'), ink: probe('--text-on-gold') };
        const secs = Object.fromEntries([...document.querySelectorAll('main#main > section')].map((s) => [s.id, getComputedStyle(s).backgroundColor]));
        return { t, secs, useText: getComputedStyle(document.getElementById('useTitle')).color };
    });
    expect(bg.secs).toEqual({ hero: bg.t.dark, process: bg.t.dark, product: bg.t.dark, use: bg.t.gold, voice: bg.t.crimson, dealer: bg.t.dark, partnership: bg.t.crimson });
    expect(bg.useText).toBe(bg.t.ink);
    const g = await lifeGeo(page);
    const wash = async () => Number(await page.locator('#process').evaluate((el) => getComputedStyle(el.querySelector('.life-wash')).opacity));
    await scrollToY(page, g.top - g.header + g.run * 0.12);
    expect(await wash(), 'cảnh 1 tối').toBeLessThan(0.05);
    await scrollToY(page, g.top - g.header + g.run * 0.37);
    expect(await wash(), 'cảnh 2 đỏ thẫm').toBeGreaterThan(0.95);
    await scrollToY(page, g.top - g.header + g.run * 0.62);
    expect(await wash(), 'cảnh 3 tối').toBeLessThan(0.05);
    await scrollToY(page, g.top - g.header + g.run * 0.9);
    expect(await wash(), 'cảnh 4 đỏ thẫm').toBeGreaterThan(0.95);
});

test('sân khấu trôi nhẹ theo cuộn (--stage-p), giảm chuyển động thì đứng yên', async ({ page, browser }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const stage = page.locator('#use .stage');
    const read = () => stage.evaluate((st) => ({ p: Number(getComputedStyle(st).getPropertyValue('--stage-p')), tr: getComputedStyle(st.querySelector('img')).translate }));
    await stage.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await page.waitForTimeout(200);
    const a = await read();
    await stage.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await page.waitForTimeout(200);
    const b = await read();
    expect(a.p).toBeLessThan(b.p);
    expect(a.tr).not.toBe(b.tr);
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
    const rp = await ctx.newPage();
    await rp.goto('/');
    await expect(rp.locator('#use .stage')).toHaveAttribute('data-motion', 'static');
    await ctx.close();
});

test('lưới 1280 trang chủ (tỷ lệ vàng 19/12): một trục chữ trái, chữ : hình = 5 : 8 trên lưới 13 cột, mọi sân khấu cùng cột 6–13 + khung chữ nhật vàng 1,618 : 1, form cùng cột, đệm dọc bằng nhau', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await waitAnimations(page);
    const m = await page.evaluate(() => {
        const c = document.querySelector('#use .container');
        const cs = getComputedStyle(c);
        const r = c.getBoundingClientRect();
        const left = r.left + parseFloat(cs.paddingLeft);
        const right = r.right - parseFloat(cs.paddingRight);
        const firstText = (s) => s.querySelector('h1, h2, .page-kicker, summary, blockquote');
        return {
            left, right,
            axis: [...document.querySelectorAll('main#main > section')].map((s) => [s.id, firstText(s).getBoundingClientRect().left]),
            stages: [...document.querySelectorAll('main .stage:not(.life-live)')].filter((s) => s.offsetParent).map((s) => { const b = s.getBoundingClientRect(); return { left: b.left, right: b.right, ratio: b.width / b.height }; }),
            // Sân khấu dính của vòng đời: cột 6–12 (bên phải trục chữ), tỉ lệ 6:5, trong lề container
            live: (() => { const l = document.querySelector('#process .life-live'); const b = l.getBoundingClientRect(); const cont = l.parentElement.getBoundingClientRect(); const copy = document.querySelector('#process .life-copy').getBoundingClientRect(); return { left: b.left, right: b.right, ratio: b.width / b.height, contLeft: cont.left, contRight: cont.right, copyRight: copy.right, w: b.width }; })(),
            form: document.getElementById('partnershipForm').getBoundingClientRect().left,
            // Cảnh Mở hộp (sân khấu dính, tự canh) và tờ Chi tiết (một thanh, đệm gọn) có đệm riêng
            pad: [...document.querySelectorAll('main#main > section:not(#process):not(#hero):not(#product)')].map((s) => `${getComputedStyle(s).paddingTop}/${getComputedStyle(s).paddingBottom}`),
            // Cảnh Mở hộp: khung ảnh 62% bên phải; chữ ba màn Hộp / Lọ / Viên nang + màn chào giá nằm trong 5 cột bên trái
            unbox: (() => { const v = document.querySelector('#hero .unbox-view').getBoundingClientRect(); const c = document.querySelector('#hero .unbox-copy').getBoundingClientRect(); return { viewLeft: v.left, viewRight: v.right, copyLeft: c.left, copyRight: c.right }; })(),
            contact: [document.querySelector('#partnership .split-text').getBoundingClientRect().top, document.getElementById('partnershipForm').getBoundingClientRect().top],
        };
    });
    for (const [id, l] of m.axis) expect(Math.abs(l - m.left), id).toBeLessThanOrEqual(1);
    // Một sân khấu tĩnh (Cách dùng); mở đầu là cảnh Mở hộp, Thành phẩm nằm trong cảnh đó, Đại lý không có ảnh
    expect(m.stages).toHaveLength(1);
    for (const s of m.stages) {
        expect(Math.abs(s.left - m.stages[0].left)).toBeLessThanOrEqual(1);
        expect(Math.abs(s.right - m.right)).toBeLessThanOrEqual(1);
        expect(Math.abs(s.ratio - 1.618), 'khung sân khấu = hình chữ nhật vàng').toBeLessThanOrEqual(0.01);
    }
    // Lưới 13 cột, khe 32px: phần hình bắt đầu ở cột 6; hình : chữ ≈ 1,618 (8 cột : 5 cột)
    const col13 = (m.right - m.left - 12 * 32) / 13;
    expect(Math.abs(m.stages[0].left - (m.left + 5 * (col13 + 32)))).toBeLessThanOrEqual(1);
    const textW = 5 * col13 + 4 * 32;
    const mediaW = m.stages[0].right - m.stages[0].left;
    expect(Math.abs(mediaW / textW - 1.618), `hình : chữ = ${(mediaW / textW).toFixed(3)}`).toBeLessThanOrEqual(0.04);
    // Vòng đời cùng cách chia với mọi mục khác
    expect(Math.abs(m.live.left - m.stages[0].left), 'sân khấu vòng đời cùng cột 6–13').toBeLessThanOrEqual(1);
    expect(Math.abs(m.form - m.stages[0].left)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.live.ratio - 1.2), 'sân khấu vòng đời 6:5').toBeLessThanOrEqual(0.01);
    expect(m.live.left, 'sân khấu vòng đời bên phải khối chữ').toBeGreaterThanOrEqual(m.live.copyRight);
    expect(m.live.right).toBeLessThanOrEqual(m.right + 1);
    expect(m.live.w / 1280, 'sân khấu vòng đời ≥ 48% bề ngang').toBeGreaterThanOrEqual(0.48);
    expect(new Set(m.pad).size, m.pad.join()).toBe(1);
    expect(Math.abs(m.contact[0] - m.contact[1])).toBeLessThanOrEqual(1);
    // Cảnh Mở hộp: khối chữ bắt đầu ở trục trái, rộng đúng 5 cột; khung ảnh sát mép phải màn hình, rộng 62% (tỷ lệ vàng)
    expect(Math.abs(m.unbox.copyLeft - m.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.unbox.copyRight - (m.left + textW))).toBeLessThanOrEqual(1);
    expect(Math.abs(m.unbox.viewRight - 1280)).toBeLessThanOrEqual(1);
    expect(Math.abs((m.unbox.viewRight - m.unbox.viewLeft) / 1280 - 0.62)).toBeLessThanOrEqual(0.005);
});

test('vòng đời (v8): số luôn đi liền đơn vị trong một khối; khối chữ không chồng vật thể (1280 / 1000 / 390); không có lớp số nền', async ({ page }) => {
    await fontThat(page);
    await page.goto('/');
    // Không còn số trang trí nằm sau vật thể ở bất kỳ sân khấu nào
    await expect(page.locator('.stage-giant, .life-num-big, main .stage [aria-hidden="true"]:not(.life-shot)')).toHaveCount(0);
    // Mỗi cảnh: số và đơn vị trong cùng một phần tử .life-num
    for (const t of await page.locator('#processSteps .life-num').allTextContents()) expect(t).toMatch(/^\d+\s?(mg|viên)$/);
    for (const [w, h, minPct] of [[1280, 800, 0.48], [1000, 720, 0.48], [390, 844, 0.75]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await coFontThat(page);
        const geo = await page.evaluate(() => { const l = document.getElementById('process'); const st = l.querySelector('.life-stage'); return { top: l.getBoundingClientRect().top + scrollY, run: l.offsetHeight - st.offsetHeight, header: parseFloat(getComputedStyle(st).top) || 0 }; });
        for (const p of [0.17, 0.42, 0.66, 0.97]) {
            await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), geo.top - geo.header + geo.run * p);
            await page.waitForTimeout(450);
            const m = await page.evaluate(() => {
                const r = (el) => el.getBoundingClientRect();
                const fig = r(document.querySelector('#process .life-live'));
                const cur = document.querySelector('#process .life-step.is-current');
                const numEl = cur.querySelector('.life-num');
                const block = [numEl, cur.querySelector('h2'), document.querySelector('#process .life-story'), document.querySelector('#lifeKicker')].filter(Boolean).map(r);
                const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
                const h2 = r(cur.querySelector('h2'));
                return { pct: fig.width / innerWidth, overlap: block.some((b) => hit(b, fig)), order: !numEl || r(numEl).bottom <= h2.top + 1, inView: block.every((b) => b.bottom <= innerHeight && b.top >= 0) };
            });
            expect(m.overlap, `${w} @${p}`).toBe(false);
            expect(m.order, `${w} @${p}`).toBe(true);
            expect(m.inView, `${w} @${p}`).toBe(true);
            expect(m.pct, `${w} @${p}`).toBeGreaterThanOrEqual(minPct);
        }
    }
});

test('ảnh sân khấu: mọi ảnh webp có nền trong suốt (góc trong, giữa đặc), cỡ lớn ≤ 150 kB', async ({ page }) => {
    const fs = await import('node:fs');
    for (const path of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(path);
        const srcs = [...new Set(await page.locator('main .stage img').evaluateAll((im) => im.map((i) => i.getAttribute('src') || i.dataset.src)))];
        // Mọi cỡ trong srcset (kể cả cỡ LỚN NHẤT): ảnh thật ≤ 200 kB, ảnh AI ≤ 150 kB
        const allSizes = [...new Set(await page.locator('main img').evaluateAll((im) => im.flatMap((i) => (i.getAttribute('srcset') || i.dataset.srcset || '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean))))];
        expect(allSizes.length).toBeGreaterThan(0);
        for (const s of allSizes) expect(fs.statSync('public' + s).size, s).toBeLessThanOrEqual((s.startsWith('/images/that-') ? 200 : 150) * 1024);
        for (const s of srcs) {
            expect(fs.statSync('public' + s).size, s).toBeLessThanOrEqual((s.startsWith('/images/that-') ? 200 : 150) * 1024);
            const a = await page.evaluate(async (u) => {
                const i = new Image(); i.src = u; await i.decode();
                const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
                const x = c.getContext('2d'); x.drawImage(i, 0, 0);
                let solid = 0; const d = x.getImageData(0, 0, c.width, c.height).data;
                for (let k = 3; k < d.length; k += 4 * 97) if (d[k] === 255) solid += 1;
                return { corner: x.getImageData(0, 0, 1, 1).data[3], solid };
            }, s);
            expect(a.corner, s).toBe(0);
            expect(a.solid, s).toBeGreaterThan(50);
        }
    }
});

// Quyết định Sponsor 06/12/2026: tên đúng "Maldala", sản phẩm là Cordyceps sinensis Tây Tạng (không nuôi cấy)
test('tên thương hiệu "Maldala" + đúng loài: 0 "Maldalla" trong mọi trang build (trừ tên miền viết thường), 0 "militaris", 0 "nuôi cấy" ở trang chủ / đại lý / data', async ({ page }) => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const dist = path.resolve('dist');
    for (const f of fs.readdirSync(dist).filter((x) => x.endsWith('.html'))) {
        const html = fs.readFileSync(path.join(dist, f), 'utf8').replace(/maldalladuyduc/g, '');
        expect(html.match(/Maldalla/gi) || [], f).toEqual([]);
        expect(html.match(/militaris/gi) || [], f).toEqual([]);
        // anh Kha chốt 07/12/2026: không gọi trống "Maldala", luôn là "Maldala Duy Đức" (cả chữ hiển thị, alt, meta)
        const bare = html.replace(/<span class="brand-accent">/g, '').match(/.{0,30}Maldala(?!\s+Duy Đức).{0,10}/g) || [];
        expect(bare, f).toEqual([]);
    }
    const manifest = JSON.parse(fs.readFileSync(path.resolve('public/manifest.json'), 'utf8'));
    for (const k of ['name', 'short_name']) expect(manifest[k], k).toContain('Maldala Duy Đức');
    for (const f of ['data/products.js', 'data/processSteps.js']) {
        const src = fs.readFileSync(path.resolve(f), 'utf8');
        expect(src, f).not.toMatch(/militaris|nuôi cấy/i);
    }
    for (const p of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(p);
        const text = await page.locator('body').innerText();
        expect(text, p).not.toMatch(/nuôi cấy|militaris|45 ngày|35 ngày|Hà Giang/i);
        expect(text, p).toContain('Maldala');
    }
});

test('lưới 390: không tràn ngang, cùng lề, mọi sân khấu cùng bề rộng + tỉ lệ, nút cùng bề rộng', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
        const lefts = await page.locator('main#main > section').evaluateAll((secs) => secs.map((s) => s.querySelector('h1, h2, .page-kicker, summary, blockquote').getBoundingClientRect().left));
        expect(Math.max(...lefts) - Math.min(...lefts), path).toBeLessThanOrEqual(1);
        // Nút trong hàng nút cùng bề rộng; riêng cảnh Mở hộp đặt hai nút Gọi / Zalo cạnh nhau (hai nửa bằng nhau)
        const widths = await page.locator('main .btn-row .btn').evaluateAll((b) => b.filter((x) => x.offsetParent && !x.closest('.unbox')).map((x) => Math.round(x.getBoundingClientRect().width)));
        expect(new Set(widths).size, `${path}: ${widths}`).toBe(1);
        const halves = await page.locator('.unbox .btn-row').evaluateAll((rows) => rows.map((r) => [...r.querySelectorAll('.btn')].map((x) => Math.round(x.getBoundingClientRect().width))));
        for (const h of halves) expect(new Set(h).size, `${path}: nút Mở hộp ${h}`).toBe(1);
        await waitAnimations(page);
        // Sân khấu 5 : 4; riêng banner ảnh ngang (túi + hộp + lọ, trang Đại lý) dẹt theo ảnh 3 : 2 (19/12/2026: hết khoảng trống)
        const stages = await page.locator('main .stage:not(.life-live)').evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.width, r.width / r.height, e.classList.contains('hero-stage--wide')]; }));
        for (const [l, w, ratio, wide] of stages) {
            expect(Math.abs(l - stages[0][0]), path).toBeLessThanOrEqual(2);
            expect(Math.abs(w - stages[0][1]), path).toBeLessThanOrEqual(2);
            expect(Math.abs(ratio - (wide ? 1.5 : 1.25)), path).toBeLessThanOrEqual(0.01);
        }
    }
});

test('khổ 768: một cột gọn, h1 hero ≤ 3 dòng, sân khấu trên chữ, không tràn ngang', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    for (const path of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
    }
    await page.goto('/');
    await waitAnimations(page);
    const lines = await page.locator('#hero .hero-title-main').evaluate((h) => Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h.parentElement).lineHeight)));
    expect(lines).toBeLessThanOrEqual(2);
    const tui = await unboxTui(page);
    const title = await page.locator('#heroTitle').boundingBox();
    expect(tui.y + tui.height).toBeLessThanOrEqual(title.y + 1);
});

// Tập giá trị cho phép (DESIGN.md) — đọc từ token để không có giá trị lạ
const SYSTEM_PAGES = PAGES;
test('một hệ giao diện trên 7 trang (1280 + 390): cỡ/độ đậm h1 h2, nút, lề container, đệm section, nền, font đều thuộc bộ quy tắc', async ({ page }) => {
    for (const [w, h] of [[1280, 800], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        for (const path of SYSTEM_PAGES) {
            await page.goto(path);
            await page.waitForLoadState('networkidle');
            const r = await page.evaluate(() => {
                const probe = (prop, v) => { const d = document.createElement('div'); d.style.setProperty(prop, `var(${v})`); document.body.append(d); const c = getComputedStyle(d).getPropertyValue(prop); d.remove(); return c; };
                const allowed = {
                    h1: probe('font-size', '--fs-display'),
                    h2: [probe('font-size', '--fs-2xl')],
                    h2Named: [probe('font-size', '--fs-sm'), probe('font-size', '--fs-md')], // nhãn footer / điều khoản pháp lý
                    gutter: probe('padding-left', '--gutter'),
                    pad: [probe('padding-top', '--section-y')],
                    padDetails: probe('padding-top', '--space-7'),
                    bg: ['rgba(0, 0, 0, 0)', probe('background-color', '--bg-primary'), probe('background-color', '--crimson'), probe('background-color', '--gold-primary')],
                    btnBg: ['rgba(0, 0, 0, 0)', probe('background-color', '--gold-primary')],
                    radius: probe('border-radius', '--radius-sm'),
                    fonts: [probe('font-family', '--font-body'), probe('font-family', '--font-quote')],
                };
                const halfPad = `${parseFloat(allowed.pad[0]) / 2}px`;
                allowed.pad.push(halfPad);
                const bad = [];
                const cs = (el) => getComputedStyle(el);
                // h1: Noto Serif Display 600 trên mọi trang (vòng 4, chất "nhà làm lâu năm"), cỡ --fs-display
                document.querySelectorAll('h1').forEach((el) => { if (cs(el).fontSize !== allowed.h1 || cs(el).fontWeight !== '600' || !/Noto Serif Display/.test(cs(el).fontFamily)) bad.push(`h1 ${cs(el).fontSize}/${cs(el).fontWeight}/${cs(el).fontFamily}`); });
                document.querySelectorAll('h2').forEach((el) => {
                    const named = el.matches('.footer-heading, .legal-article h2');
                    const ok = named ? allowed.h2Named.includes(cs(el).fontSize) : allowed.h2.includes(cs(el).fontSize) && cs(el).fontWeight === '600';
                    if (!ok) bad.push(`h2 "${el.textContent.trim().slice(0, 24)}" ${cs(el).fontSize}/${cs(el).fontWeight}`);
                });
                document.querySelectorAll('main .btn').forEach((el) => {
                    if (!el.offsetParent) return;
                    const s = cs(el);
                    if (Math.round(el.getBoundingClientRect().height) < 52 || s.borderTopLeftRadius !== allowed.radius || !allowed.btnBg.includes(s.backgroundColor)) {
                        bad.push(`nút "${el.textContent.trim().slice(0, 20)}" ${Math.round(el.getBoundingClientRect().height)}/${s.borderTopLeftRadius}/${s.backgroundColor}`);
                    }
                });
                // Lề phải luôn là gutter; lề trái từ 960 đến 1383px rộng 84px (12 + 56 + 16) chừa chỗ thanh menu dọc
                const leftGutter = innerWidth >= 960 && innerWidth <= 1383 ? '84px' : allowed.gutter;
                document.querySelectorAll('.container').forEach((el) => { if (cs(el).paddingLeft !== leftGutter || cs(el).paddingRight !== allowed.gutter) bad.push(`container lề ${cs(el).paddingLeft} / ${cs(el).paddingRight}`); });
                document.querySelectorAll('main > section').forEach((el) => {
                    const s = cs(el);
                    // Cảnh ảnh nền (.scene-photo): điện thoại ảnh sát mép trên (đệm trên 0) là cố ý
                    // Cảnh Mở hộp khi đang chạy (html.motion): sân khấu dính tự canh, đệm 0; tờ Chi tiết: đệm gọn --space-7
                    const unboxLive = el.classList.contains('unbox') && document.documentElement.classList.contains('motion') && s.paddingTop === '0px';
                    // (tờ đang đóng: mục thu về 0, mở từ link "Chi tiết" ở màn chào giá)
                    const details = el.classList.contains('section-details') && (s.paddingTop === allowed.padDetails || (!el.querySelector('details[open]') && s.paddingTop === '0px'));
                    if (!el.classList.contains('is-live') && !unboxLive && !details && !(el.classList.contains('scene-photo') && s.paddingTop === '0px') && !allowed.pad.includes(s.paddingTop)) bad.push(`section ${el.id || el.className} đệm ${s.paddingTop}`);
                    if (!allowed.bg.includes(s.backgroundColor)) bad.push(`section ${el.id || el.className} nền ${s.backgroundColor}`);
                });
                document.querySelectorAll('body, h1, h2, h3, p, .btn').forEach((el) => { if (!allowed.fonts.includes(cs(el).fontFamily)) bad.push(`font ${el.tagName} ${cs(el).fontFamily}`); });
                return bad;
            });
            expect(r, `${path} @${w}: ${r.join(' | ')}`).toEqual([]);
        }
    }
});

test('nguồn: 0 Three.js, WebGL chỉ ở canh-ve.js (phông núi tuyết của màn đầu, viết tay), dependencies không đổi, màu hình vẽ + lớp sáng chỉ từ token', async () => {
    const read = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
    for (const file of ['src/modules/lifecycle.js', 'src/main.js', 'index.html', 'tuyen-dai-ly.html', 'cau-chuyen.html']) {
        expect(read(file), file).not.toMatch(/three|webgl/i);
    }
    // 01/01/2027 (anh Kha duyệt màn đầu núi tuyết): WebGL được dùng ở ĐÚNG MỘT file, viết tay, không nhập thư viện nào;
    // canvas do file đó tự tạo (không có thẻ <canvas> trong HTML)
    const canh = read('src/modules/canh-ve.js');
    expect(canh).toMatch(/getContext\('webgl'/);
    expect(canh).not.toMatch(/three|^import /im);
    for (const file of ['src/modules/canh.js', 'src/modules/canh-tho.js']) expect(read(file), file).not.toMatch(/getContext\(|three/i);
    for (const file of ['src/modules/unbox.js', 'src/modules/paged.js', 'src/modules/render-sections.js', 'src/site.js']) expect(read(file), file).not.toMatch(/webgl|getContext\(/i);
    for (const file of ['src/modules/lifecycle.js', 'src/site.js']) expect(read(file), file).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    // Nền dải lụa (canvas) + chùm đèn nón đã gỡ hẳn
    expect(fs.existsSync(new URL('../../src/modules/light.js', import.meta.url))).toBe(false);
    for (const file of ['index.html', 'tuyen-dai-ly.html', 'cau-chuyen.html', 'src/css/home.css', 'src/css/layout.css']) expect(read(file), file).not.toMatch(/hero-light|<canvas|beam-sway|conic-gradient/);
    // Hình vẽ SVG không viết mã màu: màu lấy từ class (token)
    for (const file of ['index.html', 'tuyen-dai-ly.html', 'cau-chuyen.html']) expect(read(file), file).not.toMatch(/(fill|stroke|stop-color)="#/i);
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.dependencies ?? {}).toEqual({});
    expect(Object.keys(pkg.devDependencies).sort()).toEqual(['@fontsource/be-vietnam-pro', '@fontsource/noto-serif-display', '@playwright/test', '@testing-library/dom', '@vercel/analytics', '@vitest/coverage-v8', 'jsdom', 'qrcode', 'terser', 'vite', 'vitest']);
});

test('mở đầu (cảnh Mở hộp): nền + hoa văn + bụi vàng + khung ngắm chỉ trang trí (aria-hidden, không bắt chuột), một canvas duy nhất (mây trôi của phông núi tuyết) / 0 animation lặp vô hạn, dấu niêm "Hơn 15 năm · Một sản phẩm", dòng thông tin, h1 Noto Serif Display; nút bấm được', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    for (const sel of ['#hero .unbox-bg', '#hero .canh', '#hero .canh-dat', '#hero .canh-as', '#hero .unbox-glow', '#hero .unbox-dust', '#hero .unbox-flash', '#hero .hero-hud']) {
        await expect(page.locator(sel), sel).toHaveAttribute('aria-hidden', 'true');
        expect(await page.locator(sel).evaluate((el) => getComputedStyle(el).pointerEvents), sel).toBe('none');
    }
    // Canvas: chỉ có tấm vẽ mây trôi của phông núi tuyết (canh.js tạo; máy không có WebGL thì không có canvas nào)
    await expect(page.locator('#hero .canh')).toHaveClass(/is-on/);
    expect(await page.locator('canvas').evaluateAll((c) => c.map((x) => [x.className, x.getAttribute('aria-hidden'), !!x.closest('#hero .canh')]))).toEqual(await page.locator('#hero .canh').evaluate((c) => (c.classList.contains('is-song') ? [['canh-song', 'true', true]] : [])));
    await expect(page.locator('.hero-light')).toHaveCount(0);
    // Không có hiệu ứng lặp vô hạn nào trên trang
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getComputedTiming?.().iterations === Infinity).length)).toBe(0);
    await expect(page.locator('#hero .hud-corner')).toHaveCount(4);
    await expect(page.locator('#hero .hud-bar')).toBeVisible();
    // Cảnh cao hơn một màn (quãng cuộn của cú máy), sân khấu dính cao đúng một màn trừ header
    expect((await page.locator('#hero').boundingBox()).height).toBeGreaterThan(800 * 3);
    expect(Math.round((await page.locator('#hero .unbox-stage').boundingBox()).height)).toBe(800 - 68);
    await expect(page.locator('#hero .hero-seal')).toHaveText(/Hơn\s+15 năm\s+Một sản phẩm/);
    expect(await page.locator('#hero .hero-seal').evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('double');
    await expect(page.locator('#hero .hero-facts')).toHaveText(/GMP-WHO\s*·\s*60 viên × 500mg/);
    await expect(page.locator('#hero .hero-kicker')).toHaveText('Cordyceps sinensis · Tây Tạng');
    // 07/12/2026 anh Kha bỏ dấu "//": không còn ở chữ, nhãn hay vạch ngắm
    expect(await page.locator('main').innerText()).not.toContain('//');
    expect(await page.locator('#heroTitle').evaluate((h) => getComputedStyle(h).fontFamily)).toMatch(/Noto Serif Display/);
    // Menu: nút "Liên hệ hợp tác" là nút viền (không tranh nút vàng của mở đầu)
    expect(await page.locator('#navLinks .nav-cta').evaluate((a) => getComputedStyle(a).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    for (const sel of ['a[href^="tel:"]', 'a[href*="zalo"]']) {
        const box = await page.locator(`#hero .unbox-beat--hero ${sel}`).boundingBox();
        const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href'), [box.x + box.width / 2, box.y + box.height / 2]);
        expect(hit, sel).toMatch(sel.includes('tel') ? /^tel:/ : /zalo/);
    }
    // Bộ quà nằm trọn trong khung ảnh (không bị cắt) ở màn đầu
    const tui = await unboxTui(page);
    const view = await page.locator('#hero .unbox-view').boundingBox();
    expect(tui.x).toBeGreaterThanOrEqual(view.x - 1);
    expect(tui.y).toBeGreaterThanOrEqual(view.y - 1);
    expect(tui.x + tui.width).toBeLessThanOrEqual(view.x + view.width + 1);
    expect(tui.y + tui.height).toBeLessThanOrEqual(view.y + view.height + 1);
});

// 01/01/2027 — màn đầu "chân dung giữa núi tuyết" (anh Kha duyệt): bộ quà thật đứng trên phiến đá của ảnh nền (src/modules/canh.js)
test('màn đầu núi tuyết (giao diện Tối): bộ quà đứng đúng trên phiến đá ở 1440 / 1280 / 1024 / 768 / 390, lớp sáng phủ đúng bộ quà; cuộn thì cảnh tan, cuộn về thì hiện lại, rời cảnh Mở hộp thì vòng vẽ dừng', async ({ page }) => {
    test.setTimeout(90000);
    for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await expect(page.locator('#hero .canh'), `${w}`).toHaveClass(/is-on/);
        await expect(page.locator('#hero')).toHaveAttribute('data-canh', 'on');
        const g = await page.evaluate(() => {
            const root = document.getElementById('hero');
            const box = (sel) => { const b = root.querySelector(sel).getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; };
            return { k: box('.canh-khung'), t: box('.unbox-move[data-shot="tui"] img'), st: box('.unbox-stage'), as: box('.canh-as'), dat: box('.canh-dat') };
        });
        // chân bộ quà (tâm ngang; 98,5% chiều cao ảnh) nằm đúng điểm (66,5%; 80%) của ảnh nền
        expect(Math.abs(g.t[0] + g.t[2] / 2 - (g.k[0] + 0.665 * g.k[2])), `${w}: chân bộ quà lệch ngang khỏi phiến đá`).toBeLessThanOrEqual(1.5);
        expect(Math.abs(g.t[1] + g.t[3] * 0.985 - (g.k[1] + 0.8 * g.k[3])), `${w}: chân bộ quà lệch dọc khỏi phiến đá`).toBeLessThanOrEqual(1.5);
        // ảnh nền phủ kín hai bên + phía trên sân khấu; bộ quà không quá 38% bề ngang ảnh nền (còn thấy núi)
        expect(g.k[0], `${w}: hở mép trái`).toBeLessThanOrEqual(g.st[0] + 0.5);
        expect(g.k[0] + g.k[2], `${w}: hở mép phải`).toBeGreaterThanOrEqual(g.st[0] + g.st[2] - 0.5);
        expect(g.k[1], `${w}: hở mép trên`).toBeLessThanOrEqual(g.st[1] + 0.5);
        expect(g.t[2] / g.k[2], `${w}: bộ quà quá to so với ảnh nền`).toBeLessThanOrEqual(0.381);
        // lớp sáng và lớp bóng phủ đúng khung ảnh bộ quà
        for (let i = 0; i < 4; i += 1) {
            expect(Math.abs(g.as[i] - g.t[i]), `${w}: lớp sáng lệch`).toBeLessThanOrEqual(1);
            expect(Math.abs(g.dat[i] - g.t[i]), `${w}: lớp bóng lệch`).toBeLessThanOrEqual(1);
        }
    }
    // 1280: cuộn sang màn Hộp → cảnh tan hẳn, lớp sáng + bóng ẩn, vòng vẽ dừng
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('#hero .canh')).toHaveClass(/is-on/);
    await scrollUnbox(page, 0.3);
    await expect(page.locator('#hero')).toHaveAttribute('data-canh', 'off');
    for (const sel of ['#hero .canh', '#hero .canh-as', '#hero .canh-dat']) await expect(page.locator(sel), sel).toBeHidden();
    expect(await page.locator('#hero .canh').getAttribute('data-chay')).toBe('0');
    // hai màn giữa còn lại (Lọ, Viên nang): vẫn không có cảnh
    for (const p of [0.605, 0.82]) {
        await scrollUnbox(page, p);
        await expect(page.locator('#hero'), `p = ${p}`).toHaveAttribute('data-canh', 'off');
    }
    // cuộn về đầu: cảnh hiện lại
    await scrollUnbox(page, 0);
    await expect(page.locator('#hero')).toHaveAttribute('data-canh', 'on');
    await expect(page.locator('#hero .canh')).toBeVisible();
    // rời hẳn cảnh Mở hộp: vòng vẽ dừng
    await page.locator('#use').evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'instant' }));
    await expect.poll(() => page.locator('#hero .canh').getAttribute('data-chay')).toBe('0');
});

// 02/01/2027 (anh Kha cho push): mở hộp xong, bộ quà trở lại đỉnh núi ở màn kết (chào giá), máy quay gần hơn màn đầu
test('màn kết núi tuyết: ở màn chào giá bộ quà đứng lại đúng trên phiến đá ở 1440 / 1280 / 1024 / 856 / 768 / 390, không nhỏ hơn màn đầu, ảnh nền vẫn phủ kín, lớp sáng phủ đúng bộ quà; mặt bàn + quầng sáng phòng chụp ẩn; chữ giá không bị bộ quà đè', async ({ page }) => {
    test.setTimeout(120000);
    for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [856, 794], [768, 1024], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await expect(page.locator('#hero .canh'), `${w}`).toHaveClass(/is-on/);
        const dau = (await page.locator('#hero .unbox-move[data-shot="tui"] img').boundingBox()).width;
        await scrollUnbox(page, 1);
        await expect(page.locator('#hero'), `${w}`).toHaveAttribute('data-canh', 'on');
        await expect(page.locator('#hero'), `${w}`).toHaveAttribute('data-beat', '4');
        await expect.poll(() => page.locator('#hero').evaluate((el) => el.style.getPropertyValue('--canh')), { message: `${w}: cảnh hiện đủ` }).toBe('1.000');
        const g = await page.evaluate(() => {
            const root = document.getElementById('hero');
            const box = (sel) => { const b = root.querySelector(sel).getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; };
            const tui = root.querySelector('.unbox-move[data-shot="tui"]');
            let chu = 0; // mép phải của chữ thật trong khối giá (không tính khung khối)
            for (const el of root.querySelectorAll('.unbox-beat--offer :is(h2, .use-fact, .offer-price, .product-price-day, .offer-more, .btn)')) chu = Math.max(chu, el.getBoundingClientRect().right);
            return {
                k: box('.canh-khung'), t: box('.unbox-move[data-shot="tui"] img'), st: box('.unbox-stage'), as: box('.canh-as'), dat: box('.canh-dat'),
                ban: getComputedStyle(tui, '::after').opacity, glow: getComputedStyle(root.querySelector('.unbox-glow')).opacity, chu,
                ngang: window.matchMedia('(min-width: 960px) and (min-aspect-ratio: 5/4)').matches,
            };
        });
        expect(Math.abs(g.t[0] + g.t[2] / 2 - (g.k[0] + 0.665 * g.k[2])), `${w}: chân bộ quà lệch ngang khỏi phiến đá`).toBeLessThanOrEqual(1.5);
        expect(Math.abs(g.t[1] + g.t[3] * 0.985 - (g.k[1] + 0.8 * g.k[3])), `${w}: chân bộ quà lệch dọc khỏi phiến đá`).toBeLessThanOrEqual(1.5);
        expect(g.k[0], `${w}: hở mép trái`).toBeLessThanOrEqual(g.st[0] + 0.5);
        expect(g.k[0] + g.k[2], `${w}: hở mép phải`).toBeGreaterThanOrEqual(g.st[0] + g.st[2] - 0.5);
        expect(g.k[1], `${w}: hở mép trên`).toBeLessThanOrEqual(g.st[1] + 0.5);
        expect(g.t[2], `${w}: màn kết bộ quà không nhỏ hơn màn đầu`).toBeGreaterThanOrEqual(dau - 0.5);
        expect(g.t[2], `${w}: gần hơn tối đa 1,18 lần`).toBeLessThanOrEqual(dau * 1.18 + 0.5);
        expect(g.t[0], `${w}: bộ quà chạm mép trái`).toBeGreaterThanOrEqual(g.st[0] + 7.5);
        expect(g.t[0] + g.t[2], `${w}: bộ quà chạm mép phải`).toBeLessThanOrEqual(g.st[0] + g.st[2] - 7.5);
        if (g.ngang) expect(g.t[0], `${w}: bộ quà đè lên chữ giá`).toBeGreaterThanOrEqual(g.chu + 12);
        for (let i = 0; i < 4; i += 1) {
            expect(Math.abs(g.as[i] - g.t[i]), `${w}: lớp sáng lệch`).toBeLessThanOrEqual(1);
            expect(Math.abs(g.dat[i] - g.t[i]), `${w}: lớp bóng lệch`).toBeLessThanOrEqual(1);
        }
        expect(Number(g.ban), `${w}: mặt bàn phòng chụp phải ẩn`).toBe(0);
        expect(Number(g.glow), `${w}: quầng sáng phòng chụp phải ẩn`).toBeLessThan(0.01);
    }
    // máy tính rộng: đủ chỗ thì màn kết gần hơn hẳn màn đầu (bộ quà to hơn ít nhất 10%)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('#hero .canh')).toHaveClass(/is-on/);
    const dau = (await page.locator('#hero .unbox-move[data-shot="tui"] img').boundingBox()).width;
    await scrollUnbox(page, 1);
    await expect.poll(async () => (await page.locator('#hero .unbox-move[data-shot="tui"] img').boundingBox()).width).toBeGreaterThan(dau * 1.1);
});

// 02/01/2027 (anh Kha cho push): giao diện Sáng cũng có cảnh núi (bản "ban ngày": cùng ảnh nền, phần vẽ nâng sáng + sương ngà)
test('cảnh núi tuyết có ở cả hai giao diện, chỉ ở bản cuộn: giảm chuyển động giữ màn đầu cũ, không tải ảnh nền; giao diện Sáng bộ quà đứng đúng trên phiến đá, chữ màn đầu tối trên sương ngà; bấm đổi Sáng ↔ Tối thì cảnh vẫn hiện, bộ quà đứng yên', async ({ browser }) => {
    {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
        const page = await ctx.newPage();
        const nen = [];
        page.on('request', (r) => { if (/canh-(nui|mat-na)/.test(r.url())) nen.push(r.url()); });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(600);
        expect(nen, 'giảm chuyển động: không tải ảnh nền / mặt nạ').toEqual([]);
        for (const sel of ['#hero .canh', '#hero .canh-as', '#hero .canh-dat']) await expect(page.locator(sel), sel).toBeHidden();
        await expect(page.locator('canvas')).toHaveCount(0);
        expect(await page.locator('#hero').getAttribute('data-canh')).toBeNull();
        await expect(page.locator('#hero .unbox-move[data-shot="tui"] img')).toBeVisible();
        await ctx.close();
    }
    for (const [w, h] of [[1280, 800], [390, 844]]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h } });
        const page = await ctx.newPage();
        await page.addInitScript(() => localStorage.setItem('giao-dien', 'sang'));
        await page.goto('/');
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
        await expect(page.locator('#hero .canh'), `${w}`).toHaveClass(/is-on/);
        await expect(page.locator('#hero'), `${w}`).toHaveAttribute('data-canh', 'on');
        const g = await page.evaluate(() => {
            const root = document.getElementById('hero');
            const box = (sel) => { const b = root.querySelector(sel).getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; };
            const mau = (el) => getComputedStyle(el).color.match(/[\d.]+/g).slice(0, 3).map(Number);
            return { k: box('.canh-khung'), t: box('.unbox-move[data-shot="tui"] img'), st: box('.unbox-stage'), h1: mau(root.querySelector('h1')) };
        });
        expect(Math.abs(g.t[0] + g.t[2] / 2 - (g.k[0] + 0.665 * g.k[2])), `${w}: chân bộ quà lệch ngang khỏi phiến đá`).toBeLessThanOrEqual(1.5);
        expect(Math.abs(g.t[1] + g.t[3] * 0.985 - (g.k[1] + 0.8 * g.k[3])), `${w}: chân bộ quà lệch dọc khỏi phiến đá`).toBeLessThanOrEqual(1.5);
        expect(g.k[0] + g.k[2], `${w}: hở mép phải`).toBeGreaterThanOrEqual(g.st[0] + g.st[2] - 0.5);
        // chữ tối trên sương ngà: từ 02/01/2027 là đỏ thẫm tối (--crimson-deep) như chữ in trên mặt hộp, không còn đen
        expect(0.2126 * g.h1[0] + 0.7152 * g.h1[1] + 0.0722 * g.h1[2], `${w}: tiêu đề giao diện Sáng phải là chữ tối`).toBeLessThan(40);
        expect(g.h1[0], `${w}: tiêu đề giao diện Sáng ngả đỏ`).toBeGreaterThan(g.h1[1] + 30);
        await ctx.close();
    }
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('#hero')).toHaveAttribute('data-canh', 'on');
    const truoc = await page.locator('#hero .unbox-move[data-shot="tui"] img').boundingBox();
    await page.locator('#themeToggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('#hero')).toHaveAttribute('data-canh', 'on');
    await expect(page.locator('#hero .canh')).toBeVisible();
    const sau = await page.locator('#hero .unbox-move[data-shot="tui"] img').boundingBox();
    for (const k of ['x', 'y', 'width']) expect(Math.abs(sau[k] - truoc[k]), `đổi giao diện: bộ quà xê dịch (${k})`).toBeLessThanOrEqual(1);
    await page.locator('#themeToggle').click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');
    await expect(page.locator('#hero')).toHaveAttribute('data-canh', 'on');
    await expect(page.locator('#hero .canh')).toBeVisible();
    await ctx.close();
});

test('màn đầu núi tuyết: phần vẽ dựng ở luồng phụ, luồng chính của trang không mở WebGL lần nào (lúc mở trang không khựng); trình duyệt không cho vẽ ở luồng phụ thì cảnh vẫn hiện', async ({ browser }) => {
    for (const cu of [false, true]) { // cu: giả lập trình duyệt cũ (không có transferControlToOffscreen)
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        const page = await ctx.newPage();
        const loi = [];
        page.on('pageerror', (e) => loi.push(e.message));
        const tho = [];
        page.on('worker', (w) => tho.push(w.url()));
        await page.addInitScript((cuLa) => {
            window.__gl = 0;
            const goc = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (kieu, ...a) { if (/webgl/.test(kieu)) window.__gl += 1; return goc.call(this, kieu, ...a); };
            if (cuLa) delete HTMLCanvasElement.prototype.transferControlToOffscreen;
        }, cu);
        await page.goto('/');
        await expect(page.locator('#hero .canh')).toHaveClass(/is-on/);
        expect(await page.evaluate(() => window.__gl), cu ? 'trình duyệt cũ: dựng trên trang' : 'luồng chính không được mở WebGL').toBe(cu ? 1 : 0);
        expect(tho.filter((u) => /canh-tho/.test(u)).length).toBe(cu ? 0 : 1);
        // nắng vẫn tới bộ quà (không kẹt ở lúc trời tối)
        await expect.poll(() => page.locator('#hero .unbox-view').evaluate((v) => Number(getComputedStyle(v).getPropertyValue('--nang'))), { timeout: 9000 }).toBe(1);
        expect(loi).toEqual([]);
        await ctx.close();
    }
});

// Lỗi anh Kha gặp trên điện thoại 02/01/2027: trình duyệt bỏ qua chế độ hòa trộn nên lớp nhuộm nắng đè kín bộ quà thành khối trắng.
// Test ép mọi chế độ hòa trộn về "thường" rồi đo: chi tiết của ảnh thật (chữ, hình in) phải còn rõ dưới các lớp ánh sáng.
test('màn đầu trên điện thoại: lớp ánh sáng không che ảnh sản phẩm, kể cả khi trình duyệt không hòa trộn màu (Tối và Sáng)', async ({ browser }) => {
    for (const che of ['toi', 'sang']) {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await page.addInitScript((c) => localStorage.setItem('giao-dien', c), che);
        await page.goto('/');
        await expect(page.locator('#hero')).toHaveAttribute('data-canh', 'on');
        await expect.poll(() => page.locator('#hero .unbox-view').evaluate((v) => Number(getComputedStyle(v).getPropertyValue('--nang'))), { timeout: 9000 }).toBe(1);
        // Vệt sáng lướt qua mặt hộp một lần (giây 3,6 → 5,6) đúng lúc nắng vừa tới: chờ nó đi hết rồi mới đo trạng thái đứng yên
        // (máy đang tải nặng thì ảnh chụp rơi đúng lúc vệt sáng nằm trên hộp, số đo tụt xuống 0,49)
        await page.locator('#hero .canh-as--loe').evaluate((el) => Promise.all(el.getAnimations().map((x) => x.finished)));
        await page.addStyleTag({ content: '*, *::before, *::after { mix-blend-mode: normal !important; } #hero .unbox-dust, #hero .hero-seal { visibility: hidden !important; }' });
        const clip = await page.locator('#hero .unbox-move[data-shot="tui"] img').boundingBox();
        const coPhu = (await page.screenshot({ clip })).toString('base64');
        await page.addStyleTag({ content: '#hero .canh-as { visibility: hidden !important; } #hero .unbox-move img { filter: none !important; }' });
        const anhGoc = (await page.screenshot({ clip })).toString('base64');
        const giu = await page.evaluate(async (hai) => {
            const [a, b] = await Promise.all(hai.map(async (s) => {
                const im = new Image(); im.src = `data:image/png;base64,${s}`; await im.decode();
                const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
                const x = c.getContext('2d'); x.drawImage(im, 0, 0);
                return x.getImageData(0, 0, c.width, c.height);
            }));
            // Độ tương phản còn giữ được so với ảnh gốc (1 = nguyên vẹn, 0 = bị che kín) ở mặt túi, mặt hộp, cái lọ
            const vung = { tui: [0.13, 0.3, 0.44, 0.7], hop: [0.56, 0.5, 0.84, 0.85], lo: [0.36, 0.68, 0.48, 0.94] };
            return Object.fromEntries(Object.entries(vung).map(([ten, [x0, y0, x1, y1]]) => {
                const P = []; const Q = [];
                for (let y = Math.round(y0 * a.height); y < y1 * a.height; y += 1) {
                    for (let x = Math.round(x0 * a.width); x < x1 * a.width; x += 1) {
                        const i = (y * a.width + x) * 4;
                        const sang = (d) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
                        P.push(sang(b.data)); Q.push(sang(a.data));
                    }
                }
                const tb = (m) => m.reduce((t, v) => t + v, 0) / m.length;
                const mp = tb(P); const mq = tb(Q);
                let tren = 0; let duoi = 0;
                P.forEach((v, i) => { tren += (v - mp) * (Q[i] - mq); duoi += (v - mp) ** 2; });
                return [ten, tren / duoi];
            }));
        }, [coPhu, anhGoc]);
        for (const [ten, v] of Object.entries(giu)) expect(v, `${che} / ${ten}: ảnh bị lớp phủ che (${v.toFixed(2)})`).toBeGreaterThan(0.5);
        await ctx.close();
    }
});

test('bố cục xếp dọc, màn đầu núi tuyết: dấu niêm "Hơn 15 năm" ở góc trời bên trái, không che bộ quà (điện thoại 360 … 430, cửa sổ 708 và 856, máy tính bảng 768, cửa sổ cao 1089), nằm trọn khung, chữ ≥ 10px', async ({ page }) => {
    for (const [w, h] of [[360, 640], [375, 667], [390, 844], [430, 932], [708, 656], [768, 1024], [856, 794], [1089, 1009]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await expect(page.locator('#hero')).toHaveAttribute('data-canh', 'on');
        // chỉ chờ dấu niêm hiện xong (không chờ vệt sáng lướt qua hộp, dài hơn 5 giây mỗi cỡ)
        await page.locator('#hero .hero-seal').evaluate((el) => Promise.all(el.getAnimations().map((x) => x.finished)));
        const r = await page.evaluate(() => {
            const root = document.getElementById('hero');
            const n = root.querySelector('.hero-seal').getBoundingClientRect();
            const t = root.querySelector('.unbox-move[data-shot="tui"] img').getBoundingClientRect();
            const v = root.querySelector('.unbox-view').getBoundingClientRect();
            const cx = n.left + n.width / 2; const cy = n.top + n.height / 2;
            // khoảng cách từ tâm dấu niêm tới điểm gần nhất của khung ảnh bộ quà
            const d = Math.hypot(Math.max(t.left - cx, 0, cx - t.right), Math.max(t.top - cy, 0, cy - t.bottom));
            return { ho: d - n.width / 2, trai: n.left, tren: n.top - v.top, co: n.width, chu: parseFloat(getComputedStyle(root.querySelector('.hero-seal-small')).fontSize) };
        });
        expect(r.ho, `${w}: dấu niêm che bộ quà`).toBeGreaterThanOrEqual(0);
        expect(r.trai, `${w}`).toBeGreaterThanOrEqual(8);
        expect(r.tren, `${w}`).toBeGreaterThanOrEqual(4);
        expect(r.co, `${w}`).toBeGreaterThanOrEqual(100);
        expect(r.chu, `${w}`).toBeGreaterThanOrEqual(10);
    }
});

test('cảnh Mở hộp: ở mọi cỡ màn hình và mọi màn, chữ không bị ảnh đè (C-2), không tràn ngang', async ({ page }) => {
    test.setTimeout(150000); // 7 cỡ màn hình × 5 màn
    // Hai bố cục: xếp dọc (ảnh trên, chữ dưới) và ngang (chữ 5 cột trái, ảnh 62% phải; mép trái ảnh mờ dần).
    // 1026 × 1071 là khung Browser lúc anh Kha chấm (cửa sổ rộng mà cao hơn rộng → xếp dọc).
    for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [1026, 1071], [1024, 768], [1280, 800], [1440, 900]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await waitAnimations(page);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${w}×${h}`).toBeLessThanOrEqual(0);
        for (const p of [0, 0.3, 0.55, 0.8, 1]) {
            await scrollUnbox(page, p);
            const r = await page.evaluate(() => {
                const root = document.getElementById('hero');
                const side = matchMedia('(min-width: 960px) and (min-aspect-ratio: 5/4)').matches;
                const view = root.querySelector('.unbox-view').getBoundingClientRect();
                const beat = root.querySelector('.unbox-beat.is-current');
                const texts = [...beat.children].map((el) => el.getBoundingClientRect()).filter((b) => b.width && b.height);
                const tuiShown = Number(getComputedStyle(root.querySelector('.unbox-layer[data-layer="tui"]')).opacity) > 0.5;
                const t = root.querySelector('.unbox-move[data-shot="tui"] img').getBoundingClientRect();
                const vis = { left: Math.max(t.left, view.left), right: Math.min(t.right, view.right), top: Math.max(t.top, view.top), bottom: Math.min(t.bottom, view.bottom) };
                const seal = Number(getComputedStyle(root.querySelector('.hero-seal')).opacity) > 0.5 ? root.querySelector('.hero-seal').getBoundingClientRect() : null;
                const hit = (a, c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1;
                const bad = [];
                for (const b of texts) {
                    if (side) {
                        // Ngang: chữ chỉ được lấn vào dải mờ ở mép trái khung ảnh (≤ 12% bề ngang khung)
                        if (!beat.classList.contains('unbox-beat--hero') && b.right > view.left + view.width * 0.12) bad.push(`chữ vượt sang ảnh ${Math.round(b.right - view.left)}px`);
                    } else if (b.top < view.bottom - 1) bad.push(`chữ nằm trong khung ảnh ${Math.round(view.bottom - b.top)}px`);
                    if (tuiShown && hit(b, vis)) bad.push('chữ chạm bộ quà');
                    if (seal && hit(b, seal)) bad.push('chữ chạm dấu niêm');
                    if (b.bottom > innerHeight + 1) bad.push(`chữ tràn đáy màn ${Math.round(b.bottom - innerHeight)}px`);
                }
                return { beat: beat.dataset.beat, bad };
            });
            expect(r.bad, `${w}×${h} @${p} (màn ${r.beat}): ${r.bad.join(', ')}`).toEqual([]);
        }
    }
});

for (const path of ['/tuyen-dai-ly.html', '/cau-chuyen.html']) {
    test(`hero ${path}: ở 390 / 600 / 768 / 834 / 959 / 960 / 1024 / 1100 / 1280 / 1440 chữ hero không giao phần ảnh nhìn thấy (C-2), không tràn ngang`, async ({ page }) => {
        // 19/12/2026: thêm 960 / 1024 / 1100 / 1440 vì cột chữ hero nới sang phần hình (lưới 5 : 8) — canh ở mọi cỡ hai cột
        for (const w of [390, 600, 768, 834, 959, 960, 1024, 1100, 1280, 1440]) {
            await page.setViewportSize({ width: w, height: 900 });
            await page.goto(path);
            await page.waitForLoadState('networkidle');
            await waitAnimations(page);
            const r = await page.evaluate(() => {
                const hero = document.querySelector('main > section.hero');
                const img = hero.querySelector('.stage img');
                const b = img.getBoundingClientRect();
                const ratio = img.naturalHeight / img.naturalWidth;
                // object-fit: contain, object-position: giữa ngang, đáy dọc → vùng ảnh nhìn thấy
                const visH = Math.min(b.height, b.width * ratio);
                const visW = visH / ratio;
                const vis = { left: b.left + (b.width - visW) / 2, right: b.left + (b.width + visW) / 2, top: b.bottom - visH, bottom: b.bottom };
                const seal = hero.querySelector('.hero-seal')?.getBoundingClientRect();
                const texts = [...hero.querySelectorAll('.split-text > *')].map((el) => el.getBoundingClientRect());
                const hit = (a, c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1;
                return { overlap: texts.some((t) => hit(t, vis) || (seal && hit(t, seal))), overflow: document.documentElement.scrollWidth - innerWidth };
            });
            expect(r.overlap, `${path} @${w}: chữ hero chạm ảnh`).toBe(false);
            expect(r.overflow, `${path} @${w}`).toBeLessThanOrEqual(0);
        }
    });
}

test('JS chính bị chặn: vòng đời hiện đủ 4 bước có ảnh, không để khoảng tối trống lớn (N-9)', async ({ browser }) => {
    for (const [w, h] of [[1280, 800], [390, 844]]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h } });
        const page = await ctx.newPage();
        await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
        await page.route(/\/assets\/main-[^/]*\.js$|\/src\/main\.js$/, (route) => route.abort());
        await page.goto('/');
        await page.waitForLoadState('load');
        await page.waitForTimeout(3000); // quá 2,5 giây chờ JS → ảnh tự hiện
        await expect(page.locator('#process')).not.toHaveClass(/is-live/);
        // Cảnh Mở hộp: lớp .motion đã gắn ở đầu trang nhưng JS chính không chạy → quá 2,5 giây tự bỏ, về bản tĩnh
        expect(await page.evaluate(() => document.documentElement.classList.contains('motion')), `${w}: bỏ .motion`).toBe(false);
        expect(await page.locator('#hero .unbox-stage').evaluate((el) => getComputedStyle(el).position), `${w}: hết sân khấu dính`).toBe('relative');
        await expect(page.locator('#hero .unbox-beat--offer a.btn').first()).toBeVisible();
        const imgs = page.locator('#processSteps .life-fig img');
        await expect(imgs).toHaveCount(4);
        for (let i = 0; i < 4; i += 1) {
            await imgs.nth(i).scrollIntoViewIfNeeded();
            await expect.poll(() => imgs.nth(i).evaluate((im) => im.complete && im.naturalWidth > 0), { timeout: 5000 }).toBe(true);
            await expect(imgs.nth(i)).toBeVisible();
        }
        // Không khoảng trống: chiều cao vòng đời ≈ chiều cao nội dung (+ đệm), dư không quá 0,3 màn
        const gap = await page.evaluate(() => {
            const life = document.getElementById('process');
            const inner = life.querySelector('.life-stage > .container').getBoundingClientRect().height;
            const pad = parseFloat(getComputedStyle(life).paddingTop) + parseFloat(getComputedStyle(life).paddingBottom);
            return life.getBoundingClientRect().height - inner - pad;
        });
        expect(gap, `${w}: khoảng trống ${Math.round(gap)}px`).toBeLessThanOrEqual(h * 0.3);
        await ctx.close();
    }
});

// ===================================
// TRANG ĐẠI LÝ — cùng hệ (AC-7 giữ nguyên nội dung)
// ===================================
test('AC-7 trang đại lý: hero 1 h1 + ≤ 1 câu ≤ 12 từ + Gọi (vàng) + Zalo; mục giữa ngắn; giữ câu thu nhập + đường tới form', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/tuyen-dai-ly.html');
    const hero = page.locator('main > section').first();
    // Banner có sẵn nút Gọi / Zalo: nút nổi chỉ ẩn ở màn hẹp (dễ đè), máy tính vẫn hiện (21/12/2026)
    await expect(hero).toHaveAttribute('data-hide-fab', 'narrow');
    await expect(page.locator('h1')).toHaveCount(1);
    const sentences = await hero.locator('p:not(.page-kicker)').allInnerTexts();
    expect(sentences.length).toBeLessThanOrEqual(1);
    for (const p of sentences) expect(countWords(p), p).toBeLessThanOrEqual(12);
    const btns = hero.locator('a.btn');
    await expect(btns).toHaveCount(2);
    await expect(btns.nth(0)).toHaveAttribute('href', `tel:${CONTACT.phone}`);
    await expect(btns.nth(0)).toHaveClass(/btn-primary/);
    await expect(btns.nth(0)).toContainText(`Gọi ${CONTACT.phoneDisplay}`);
    await expect(btns.nth(1)).toHaveAttribute('href', `https://zalo.me/${CONTACT.zalo}`);
    for (const t of await page.locator('main .section-lead').allInnerTexts()) expect(countWords(t), t).toBeLessThanOrEqual(12);
    // 02/01/2027: mục giữa không còn thẻ — ba hàng lựa chọn (tên + một dòng) và bảng quyền lợi năm dòng (tên · nội dung), mỗi mục vẫn ≤ 12 từ
    // (không tính dòng ghi chú thu nhập và chữ chỉ dành cho máy đọc màn hình)
    const items = await page.locator('main .choice, main .term').evaluateAll((els) => els.map((el) => {
        const c = el.cloneNode(true);
        c.querySelectorAll('.note, .visually-hidden, .choice-go').forEach((x) => x.remove());
        return [...c.children].map((x) => x.textContent).join(' ');
    }));
    expect(items.length).toBe(8);
    for (const t of items) expect(countWords(t), t).toBeLessThanOrEqual(12);
    for (const t of await page.locator('main .step h3').allInnerTexts()) expect(countWords(t), t).toBeLessThanOrEqual(4);
    const text = (await page.locator('main').innerText()).toLowerCase();
    expect(text).toContain('thu nhập phụ thuộc nỗ lực, không đảm bảo');
    expect(text).toContain('trao đổi trực tiếp khi hợp tác');
    expect(await page.locator('main a[href="/#partnership"]').count()).toBeGreaterThanOrEqual(1);
});

test('trang đại lý: hero cùng khuôn sân khấu (cột 6–13 của lưới 13 cột), ảnh sản phẩm chỉ là ảnh thật (túi + hộp + lọ, viên nang), không nhãn; phông "núi xa" là ảnh AI duy nhất, chỉ trang trí, không che chữ', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/tuyen-dai-ly.html');
    await waitAnimations(page);
    const m = await page.evaluate(() => {
        const c = document.querySelector('main .container');
        const r = c.getBoundingClientRect();
        const st = document.querySelector('main > section .stage').getBoundingClientRect();
        return { left: r.left + parseFloat(getComputedStyle(c).paddingLeft), right: r.right - parseFloat(getComputedStyle(c).paddingRight), sl: st.left, sr: st.right };
    });
    const col = (m.right - m.left - 12 * 32) / 13;
    expect(Math.abs(m.sl - (m.left + 5 * (col + 32)))).toBeLessThanOrEqual(1);
    expect(Math.abs(m.sr - m.right)).toBeLessThanOrEqual(1);
    const srcs = await page.locator('main img:not(.nui-xa img)').evaluateAll((im) => im.map((i) => i.getAttribute('src')));
    expect(srcs).toEqual(['/images/that-tui-hop-lo-1200.webp', '/images/that-vien-nang-850.webp']);
    await expect(page.locator('main [data-photo="that"] .sample-badge')).toHaveCount(0);
    // Ảnh sản phẩm của trang đại lý chỉ là ảnh thật (viên nang thật thay ảnh AI từ 07/12/2026). Từ 02/01/2027 (anh Kha
    // cho push) hero có thêm phông "núi xa": cùng tấm ảnh nền của trang chủ, là ảnh AI DUY NHẤT của trang, có đánh dấu, chỉ trang trí
    const mau = await page.locator('main [data-photo="mau"]').evaluateAll((im) => im.map((i) => ({ src: i.getAttribute('src'), an: !!i.closest('[aria-hidden="true"]'), alt: i.alt, nui: !!i.closest('.hero > .nui-xa') })));
    expect(mau).toEqual([{ src: '/images/canh-nui-1344.webp', an: true, alt: '', nui: true }]);
    // phông nằm sau chữ và sau ảnh sản phẩm, không bắt chuột; tiêu đề vẫn đủ tương phản (chữ sáng trên phông đã chìm vào nền tối)
    const lop = await page.evaluate(() => {
        const hero = document.querySelector('main > section.hero');
        const nui = hero.querySelector('.nui-xa');
        const h1 = hero.querySelector('h1').getBoundingClientRect();
        const tren = document.elementFromPoint(h1.left + 20, h1.top + h1.height / 2);
        return { pe: getComputedStyle(nui).pointerEvents, trenLaChu: !!tren?.closest('h1'), mo: Number(getComputedStyle(nui.querySelector('img')).opacity) };
    });
    expect(lop.pe).toBe('none');
    expect(lop.trenLaChu).toBe(true);
    expect(lop.mo).toBeLessThanOrEqual(0.75);
    await expect(page.locator('#actor, .art-defs, main .stage svg')).toHaveCount(0);
});

test('AC-7 trang đại lý 390: tiêu đề + 2 nút Gọi / Zalo thấy ngay màn đầu, không tràn ngang', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/tuyen-dai-ly.html');
    await page.waitForLoadState('networkidle');
    for (const sel of ['#dealerHeroTitle', 'main > section:first-of-type a[href^="tel:"]', 'main > section:first-of-type a[href*="zalo.me"]']) {
        const box = await page.locator(sel).boundingBox();
        expect(box.y + box.height, sel).toBeLessThanOrEqual(844);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

// ===================================
// FORM, BẢN ĐỒ, CHI TIẾT SẢN PHẨM, KHẢ DỤNG — giữ từ các vòng trước
// ===================================
test('menu mobile mở / đóng được', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/cau-chuyen.html');
    const toggle = page.locator('#navToggle');
    await expect(page.locator('#navLinks')).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#navLinks a[href="/tuyen-dai-ly.html"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#navLinks')).toBeHidden();
});

test('trang đại lý: 0 chữ của hệ thống cũ, không hiện % hoa hồng, CTA = gọi / Zalo / form', async ({ page }) => {
    await page.goto('/tuyen-dai-ly.html');
    const text = (await page.locator('body').innerText()).toLowerCase();
    for (const banned of ['đăng nhập', 'dashboard', 'tài khoản', 'chiết khấu tự động', 'mã giới thiệu',
        'link giới thiệu', 'rút tiền', 'duyệt rút', '48h', 'hoa hồng cao nhất']) {
        expect(text, banned).not.toContain(banned);
    }
    // Không hiện tỉ lệ hoa hồng cho tới khi Bố chốt (chỉ cho phép dòng thành phần "100% … nguyên con")
    expect(text.replace(/100% đông trùng hạ thảo tây tạng nguyên con/g, '')).not.toMatch(/\d+\s*%/);
    expect(text).toContain('thu nhập phụ thuộc nỗ lực, không đảm bảo');

    const hrefs = await page.locator('main a.btn').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThanOrEqual(3);
    for (const h of hrefs) {
        expect([`tel:${CONTACT.phone}`, `https://zalo.me/${CONTACT.zalo}`, '/#partnership']).toContain(h);
    }
});

test('không lộ chữ mẫu pháp lý trên mọi trang', async ({ request }) => {
    for (const path of PAGES) {
        const html = await (await request.get(path)).text();
        expect(html, path).not.toMatch(/\[(MST|Tên pháp lý|Tên\]|Số ĐKKD|email|Địa chỉ|Ngày|Cơ quan)/);
    }
});

test('form hợp tác báo lỗi khi thiếu tên / SĐT', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('#partnershipForm').evaluate((f) => f.dispatchEvent(new Event('submit', { cancelable: true })));
    await expect(page.locator('#toast')).toHaveClass(/show/);
    await expect(page.locator('#toastMessage')).toContainText('họ tên');
});

test('form hợp tác: có key → gửi Web3Forms; chưa có key → chỉ khách gọi / Zalo đúng số config.js', async ({ page }) => {
    let payload = null;
    await page.route('https://api.web3forms.com/submit', async (route) => {
        payload = route.request().postDataJSON();
        await route.fulfill({ json: { success: true } });
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.fill('#partnerName', 'Nguyễn Văn Test');
    await page.fill('#partnerPhone', '0900000000');
    await page.locator('#partnerConsent').check({ force: true });
    await page.locator('#partnershipForm').evaluate((f) => f.requestSubmit());

    await expect(page.locator('#toast')).toHaveClass(/show/);
    const text = await page.locator('#toastMessage').textContent();
    if (WEB3FORMS_ACCESS_KEY) {
        expect(payload?.access_key).toBe(WEB3FORMS_ACCESS_KEY);
        expect(payload['Họ tên']).toBe('Nguyễn Văn Test');
        expect(payload['Số điện thoại']).toBe('0900000000');
        expect(text).toContain('Cảm ơn');
    } else {
        expect(payload).toBeNull();
        expect(text).toContain(CONTACT.phoneDisplay);
        expect(text).toContain('Zalo');
    }
});

// Trang Bản đồ sức khỏe (Ngũ Hành) đã bỏ 06/12/2026: nội dung dễ bị coi là quảng cáo công dụng
// thực phẩm bảo vệ sức khỏe. Link cũ đã chia sẻ phải về trang chủ, không trang nào còn trỏ tới.
test('trang Ngũ Hành đã bỏ: link cũ về trang chủ, không còn link nào trỏ tới', async ({ page }) => {
    const vercel = JSON.parse(fs.readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
    for (const source of ['/ban-do-suc-khoe.html', '/ban-do-suc-khoe']) {
        expect(vercel.redirects, source).toContainEqual({ source, destination: '/', permanent: true });
    }
    expect(fs.readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8')).not.toContain('ban-do-suc-khoe');
    for (const path of PAGES) {
        await page.goto(path);
        await expect(page.locator('a[href*="ban-do-suc-khoe"]'), path).toHaveCount(0);
    }
});

test('CR-1 (e) mở "Chi tiết sản phẩm": không tràn ngang, không lỗi console', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await openSheet(page, { keyboard: true });
        // Hiệu ứng "đặt xuống" ngắn (≤ 400ms)
        const ms = await page.locator('.product-details-body').evaluate((el) => parseFloat(getComputedStyle(el).animationDuration) * 1000);
        expect(ms).toBeLessThanOrEqual(400);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}`).toBeLessThanOrEqual(0);
        await page.locator('#product summary').focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('#product details')).not.toHaveAttribute('open');
    }
    expect(errors, errors.join('\n')).toEqual([]);
});

test('Liên hệ 1280: hai cột cùng đỉnh, đáy lệch ≤ 24px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const [l, f] = await page.evaluate(() => ['#partnership .split-text', '#partnershipForm']
        .map((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }));
    expect(Math.abs(l.top - f.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(l.bottom - f.bottom)).toBeLessThanOrEqual(24);
});

test('form: lỗi hiện ngay dưới ô, gắn aria-describedby + aria-invalid, sửa thì mất', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('#partnershipForm button[type="submit"]').click();
    for (const id of ['partnerName', 'partnerPhone', 'partnerConsent']) {
        const input = page.locator(`#${id}`);
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toHaveAttribute('aria-describedby', new RegExp(`${id}Error`));
        await expect(page.locator(`#${id}Error`)).toBeVisible();
    }
    await expect(page.locator('#partnerName')).toBeFocused();
    await page.fill('#partnerName', 'An');
    await expect(page.locator('#partnerNameError')).toBeHidden();
    await expect(page.locator('#partnerName')).not.toHaveAttribute('aria-invalid', 'true');
    // Lỗi ẩn không tính vào chữ trang
    expect(await page.locator('#partnerPhoneError').isVisible()).toBe(true);
});

test('form: nút gửi có trạng thái đang gửi → đã gửi (khi có nơi nhận email)', async ({ page }) => {
    test.skip(!WEB3FORMS_ACCESS_KEY, 'Chưa cấu hình Web3Forms — form hướng khách gọi / Zalo');
    await page.route('https://api.web3forms.com/submit', async (route) => {
        await new Promise((r) => setTimeout(r, 300));
        await route.fulfill({ json: { success: true } });
    });
    await page.goto('/');
    await page.fill('#partnerName', 'Nguyễn Văn Test');
    await page.fill('#partnerPhone', '0900000000');
    await page.locator('#partnerConsent').check({ force: true });
    const btn = page.locator('#partnershipForm button[type="submit"]');
    await btn.click();
    await expect(btn).toHaveText('Đang gửi…');
    await expect(btn).toBeDisabled();
    await expect(btn).toHaveText('Đã gửi ✓');
});

test('menu mobile: mở thì khóa cuộn nền, đóng thì mở lại; đã cuộn xuống vẫn thấy header + menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/', '/cau-chuyen.html']) {
        await page.goto(path);
        await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
        await page.waitForTimeout(200);
        // Bấm bằng JS: click của Playwright tự cuộn phần tử vào tầm nhìn, sẽ che mất lỗi header trôi
        await page.evaluate(() => document.getElementById('navToggle').click());
        await expect(page.locator('#navLinks'), path).toBeVisible();
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), path).toBe('hidden');
        // Lỗi cũ: khóa cả body → body thành khung cuộn, header dính trôi lên trên cùng menu (top -900)
        expect(await page.evaluate(() => getComputedStyle(document.body).overflow), path).toBe('visible');
        const header = await page.locator('#siteHeader').boundingBox();
        const menu = await page.locator('#navLinks').boundingBox();
        expect(header.y, path).toBe(0);
        expect(menu.y, path).toBeGreaterThan(0);
        expect(menu.y + menu.height, path).toBeLessThanOrEqual(844);
        await page.keyboard.press('Escape');
        await expect(page.locator('#navLinks'), path).toBeHidden();
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), path).not.toBe('hidden');
        expect(await page.evaluate(() => Math.round(window.scrollY)), path).toBe(900);
    }
});

test('trang con có nút về trang chủ: "‹" ở logo + mục "Trang chủ"; từ trang chủ sang thì về đúng chỗ đang xem', async ({ page }) => {
    for (const path of PAGES.filter((p) => p !== '/')) {
        await page.goto(path);
        await expect(page.locator('.site-header .nav-logo[data-back-home] .nav-back-icon'), path).toHaveCount(1);
        await expect(page.locator('#navLinks a[href="/"][data-back-home]'), path).toHaveText('Trang chủ');
    }
    await page.goto('/');
    await expect(page.locator('.site-header .nav-logo .nav-back-icon')).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }));
    await page.waitForTimeout(200);
    await page.evaluate(() => document.querySelector('#navLinks a[href="/cau-chuyen.html"]').click());
    await page.waitForURL('**/cau-chuyen.html');
    await page.evaluate(() => document.querySelector('.nav-logo[data-back-home]').click());
    await page.waitForURL((u) => u.pathname === '/');
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(1000);
});

test('vùng bấm ≥ 44px ở 390 (trừ link nằm trong câu chữ và ô tick đã có nhãn)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const small = await page.evaluate(() => [...document.querySelectorAll('a[href], button, summary, input, select, textarea')]
            .filter((el) => el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden')
            .filter((el) => !el.closest('p, dd, label, .footer-contact'))
            .filter((el) => !(el.type === 'checkbox' && document.querySelector(`label[for="${el.id}"]`)))
            .filter((el) => el.tabIndex !== -1)
            .map((el) => { const r = el.getBoundingClientRect(); return [el.outerHTML.slice(0, 60), Math.round(r.width), Math.round(r.height)]; })
            .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, `${path}: ${JSON.stringify(small)}`).toEqual([]);
    }
});

test('CLS < 0.05 khi tải trang chủ và trang đại lý (1280 + 390)', async ({ page }) => {
    for (const [w, h] of [[1280, 800], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        for (const path of ['/', '/tuyen-dai-ly.html']) {
            await page.addInitScript(() => {
                window.__cls = 0;
                new PerformanceObserver((list) => {
                    for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
                }).observe({ type: 'layout-shift', buffered: true });
            });
            await page.goto(path);
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(1500);
            expect(await page.evaluate(() => window.__cls), `${path} @${w}`).toBeLessThan(0.05);
        }
    }
});

test('mở Chi tiết sản phẩm: tờ thông tin trọn bề ngang, đủ 5 mục + con dấu GMP, dòng chữ đủ dài, Thành phần là mục chính, không tràn ngang', async ({ page }) => {
    for (const [w, h] of [[1280, 800], [1024, 768], [1000, 760], [850, 900], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await openSheet(page);
        const m = await page.evaluate(() => {
            const c = document.querySelector('#product .container');
            const cs = getComputedStyle(c);
            const cw = c.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            const sheet = document.querySelector('.leaflet').getBoundingClientRect();
            const items = [...document.querySelectorAll('.leaflet-specs .leaf-item')].map((it) => {
                const dd = it.querySelector('dd');
                const textEl = dd.querySelector('li, .leaf-note') || dd;
                const fs = parseFloat(getComputedStyle(textEl).fontSize);
                return { label: it.querySelector('dt').textContent.trim(), width: it.getBoundingClientRect().width, chars: textEl.getBoundingClientRect().width / (fs * 0.55), area: it.getBoundingClientRect().width * it.getBoundingClientRect().height };
            });
            const name = document.getElementById('productName');
            return { sheetPct: sheet.width / cw, items, overflow: document.documentElement.scrollWidth - innerWidth,
                bodyH: document.querySelector('.product-details-body').getBoundingClientRect().height,
                nameFont: getComputedStyle(name).fontFamily, seal: !!document.querySelector('.cert-seal #productCert .cert-name'),
                photo: document.querySelector('.leaflet-photo img')?.getAttribute('src') };
        });
        expect(m.overflow, `${w}`).toBeLessThanOrEqual(0);
        expect(m.items.map((i) => i.label)).toEqual(['Thành phần', 'Cách dùng', 'Quy cách', 'Bảo quản', 'Xuất xứ']);
        expect(m.sheetPct, `${w}: tờ trọn bề ngang`).toBeGreaterThanOrEqual(0.98);
        expect(m.seal).toBe(true);
        expect(m.nameFont).toMatch(/Noto Serif Display/);
        expect(m.photo).toMatch(/^\/images\/that-lo-/);
        // Thành phần là mục chính: diện tích lớn nhất
        expect(Math.max(...m.items.map((i) => i.area))).toBe(m.items[0].area);
        // Dòng chữ của Thành phần / Cách dùng đủ dài để đọc (≥ 20 ký tự; 1280: ≥ 28)
        for (const it of m.items.slice(0, 2)) expect(it.chars, `${w}: ${it.label} ký tự / dòng`).toBeGreaterThanOrEqual(w >= 1280 ? 28 : 20);
        if (w === 1280) expect(m.bodyH, 'phần mở ≤ 1 màn hình').toBeLessThanOrEqual(800);
        await expect(page.locator('.cert-badge .cert-name')).toContainText('GMP-WHO');
        // Sợi tiến trình tạm ẩn khi tờ đang trong màn (không chạm mép tờ)
        await page.locator('.leaflet').scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        await expect(page.locator('.life-bar')).not.toHaveClass(/is-on/);
        // Màn hẹp: nút nổi tự ẩn khi tờ đang mở trong màn, để không che chữ
        if (w < 960) await expect(page.locator('.fab')).toBeHidden();
    }
});

test('tờ Chi tiết: mỗi mục đúng 1 icon nhỏ + 1 watermark aria-hidden cùng hình, watermark nằm sau chữ, chữ trên watermark ≥ 4.5:1; trang Đại lý không còn thẻ có icon', async ({ page }) => {
    const check = async (sel, iconSel) => page.evaluate(([sel, iconSel]) => {
        // Màu tính ra có thể là rgb()/rgba() (0–255) hoặc color(srgb …) (0–1) khi CSS dùng color-mix
        const parse = (c) => {
            const srgb = c.startsWith('color(');
            const v = c.replace(/^color\(srgb/, '').match(/[\d.]+/g).map(Number);
            return { rgb: v.slice(0, 3).map((x) => (srgb ? x * 255 : x)), a: v.length > 3 ? v[3] : 1 };
        };
        const lum = (c) => {
            const [r, g, b] = parse(c).rgb.map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const mix = (top, bottom) => { const t = parse(top); const b = parse(bottom); return `rgb(${t.rgb.map((x, i) => Math.round(x * t.a + b.rgb[i] * (1 - t.a))).join(',')})`; };
        // Nền thật dưới chữ: thẻ kính có nền trong suốt nên cộng dồn các lớp nền từ lớp đặc đầu tiên trở lên
        const bgOf = (el) => {
            const layers = [];
            let base = getComputedStyle(document.body).backgroundColor;
            for (let e = el; e; e = e.parentElement) {
                const c = getComputedStyle(e).backgroundColor;
                const a = parse(c).a;
                if (a >= 1) { base = c; break; }
                if (a > 0) layers.push(c);
            }
            return layers.reverse().reduce((under, top) => mix(top, under), base);
        };
        const ratio = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        return [...document.querySelectorAll(sel)].map((it) => {
            const icons = [...it.querySelectorAll(iconSel)];
            const wms = [...it.querySelectorAll('.wm')];
            const wm = wms[0];
            const wmColor = wm ? getComputedStyle(wm).color : 'rgba(0,0,0,0)';
            const under = bgOf(it);
            const withWm = mix(wmColor, under);
            // Mọi chữ trong mục: tương phản trên nền có watermark (trường hợp xấu nhất: chữ nằm trên nét watermark)
            const texts = [...it.querySelectorAll('h3, p, li, dd, dt, span:not(.wm)')].filter((t) => t.childNodes.length && [...t.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
            const worst = Math.min(...texts.map((t) => ratio(getComputedStyle(t).color, withWm)));
            const z = wm ? getComputedStyle(wm).zIndex : null;
            return {
                icons: icons.length, wms: wms.length,
                hidden: [...icons, ...wms].every((s) => s.getAttribute('aria-hidden') === 'true'),
                same: icons[0]?.querySelector('use')?.getAttribute('href') === wm?.querySelector('use')?.getAttribute('href'),
                behind: z !== null && Number(z) < 0 && getComputedStyle(it).isolation === 'isolate',
                noPointer: wm ? getComputedStyle(wm).pointerEvents === 'none' : false,
                clipped: getComputedStyle(it).overflow === 'hidden' || getComputedStyle(it).overflow === 'clip',
                worst,
            };
        });
    }, [sel, iconSel]);

    await page.goto('/');
    await openSheet(page);
    const items = await check('.leaflet-specs .leaf-item', '.leaf-label > .icon');
    expect(items).toHaveLength(5);
    for (const it of items) {
        expect(it, JSON.stringify(it)).toMatchObject({ icons: 1, wms: 1, hidden: true, same: true, behind: true, noPointer: true, clipped: true });
        expect(it.worst).toBeGreaterThanOrEqual(4.5);
    }
    // Con dấu GMP: khiên tích + watermark khiên
    const seal = await page.evaluate(() => {
        const s = document.querySelector('.cert-seal');
        return { icon: s.querySelectorAll('.cert-seal-icon').length, wm: s.querySelectorAll('.wm').length, href: s.querySelector('.cert-seal-icon use').getAttribute('href') };
    });
    expect(seal).toEqual({ icon: 1, wm: 1, href: '#i-shield' });
    console.log(`[tương phản] tờ Chi tiết, chữ trên watermark (xấu nhất): ${Math.min(...items.map((i) => i.worst)).toFixed(2)}:1`);

    // 02/01/2027: trang Đại lý bỏ cả 8 thẻ có icon + watermark. "Chúng tôi tìm ai" = danh sách trơn (19/12/2026), "Hình thức hợp tác" =
    // ba hàng chữ lớn bấm được, "Chúng tôi hỗ trợ gì" = bảng năm dòng (gồm cả "Chiết khấu và thanh toán"). Icon + watermark chỉ còn ở tờ Chi tiết.
    await page.goto('/tuyen-dai-ly.html');
    await expect(page.locator('main .card, main .wm, main .icon, symbol')).toHaveCount(0);
    await expect(page.locator('section:has(#whoTitle) .plain-list > li')).toHaveCount(3);
    await expect(page.locator('section:has(#formsTitle) .choice-list > li > a.choice')).toHaveCount(3);
    await expect(page.locator('section:has(#supportTitle) .term-list > .term')).toHaveCount(5);
    await expect(page.locator('section:has(#stepsTitle) .steps > .step')).toHaveCount(3);
    // Mọi <use> trỏ tới một symbol có thật trong trang
    for (const path of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(path);
        const missing = await page.evaluate(() => [...document.querySelectorAll('use')].map((u) => u.getAttribute('href')).filter((h) => !document.querySelector(`symbol${h}`)));
        expect(missing, path).toEqual([]);
    }
});

test('không tràn ngang ở 390 / 768 / 850 / 1024 / 1280 / 1440 (trang chủ + đại lý)', async ({ page }) => {
    for (const width of [390, 768, 850, 1024, 1280, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const path of ['/', '/tuyen-dai-ly.html']) {
            await page.goto(path);
            await page.waitForLoadState('networkidle');
            expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${path} @${width}`).toBeLessThanOrEqual(0);
        }
    }
});

// ===================================
// LUẬT VIẾT (CONTENT.md) — quét chữ hiển thị
// ===================================
const WRITE_PAGES = PAGES; // MD-UI-03: quét MỌI trang (kể cả 3 trang chính sách, trừ hai đoạn pháp lý giữ nguyên)
const HYPE_WORDS = ['hành trình', 'tinh hoa', 'trọn vẹn', 'đánh thức', 'nâng tầm', 'đích thực', 'đỉnh cao', 'kỳ diệu',
    'vượt trội', 'hoàn hảo', 'đồng hành', 'sẵn sàng nói chuyện', 'thật lòng mà nói', 'uy tín', 'tốt nhất', 'cao nhất'];
// Tên riêng được viết hoa từng chữ (tên thương hiệu, tên sản phẩm trên hộp, địa danh, chứng nhận)
const PROPER = ['Maldala Duy Đức', 'Đông Trùng Hạ Thảo', 'Tây Tạng', 'Sài Gòn', 'Hà Giang', 'Việt Nam', 'GMP-WHO', 'Cordyceps', 'Zalo', 'Maldala', 'Duy Đức'];
const writingIssues = (text) => {
    const issues = [];
    if (text.includes('—')) issues.push(`gạch dài: …${text.slice(Math.max(0, text.indexOf('—') - 30), text.indexOf('—') + 30)}…`);
    for (const m of text.matchAll(/(.)–(.)/g)) if (!(/\d/.test(m[1]) && /\d/.test(m[2]))) issues.push(`gạch ngắn ngoài khoảng số: ${m[0]}`);
    if (/không phải[^.!?\n]{0,80}mà là/i.test(text) || /không phải[^.!?]{0,80}[.!?]\s*mà là/i.test(text)) issues.push('mẫu "không phải … mà là"');
    if (/không (?:chỉ|đơn thuần)[^.!?\n]{0,80}\bmà còn\b|chứ không phải/i.test(text)) issues.push('mẫu "không chỉ … mà còn" / "chứ không phải"');
    for (const w of HYPE_WORDS) if (text.toLowerCase().includes(w)) issues.push(`từ thổi phồng: ${w}`);
    if (/nhộng/i.test(text)) issues.push('chữ "nhộng" (sót từ loài militaris)');
    if (/maldalladuyduc(?!\.com)/i.test(text)) issues.push('tên miền viết liền "maldalladuyduc" thay cho tên thương hiệu');
    return issues;
};
// Tiêu đề Viết Hoa Từng Chữ: bỏ tên riêng rồi xem còn ≥ 3 chữ mà chữ nào cũng viết hoa
const titleCase = (t) => {
    let rest = t;
    for (const p of PROPER) rest = rest.split(p).join(' ');
    const words = rest.split(/[\s|·:,.()]+/).filter((w) => /\p{L}/u.test(w) && !/^\d/.test(w));
    return words.length >= 3 && words.every((w) => w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase());
};

test('luật viết: 0 gạch dài, 0 "không phải … mà", 0 từ thổi phồng, 0 "nhộng", 0 "maldalladuyduc", tiêu đề không Viết Hoa Từng Chữ trên MỌI trang (trừ Điều 5 Điều khoản + đoạn Cookie phiên)', async ({ page }) => {
    for (const path of WRITE_PAGES) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const { text, heads } = await page.evaluate(() => {
            // Mở mọi <details> để quét cả chữ đang gập
            document.querySelectorAll('details').forEach((d) => { d.open = true; });
            // Hai đoạn pháp lý giữ nguyên từng dấu câu (PM chốt): Điều 5 Điều khoản sử dụng, đoạn "Cookie phiên"
            const skip = [];
            document.querySelectorAll('.legal-article h2').forEach((h) => {
                if (/^Điều 5\. Hệ thống Đại lý và tài khoản/.test(h.textContent.trim())) { skip.push(h); for (let n = h.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) skip.push(n); }
            });
            document.querySelectorAll('.legal-article p').forEach((p) => { if (p.textContent.includes('Cookie phiên')) skip.push(p); });
            skip.forEach((n) => { n.hidden = true; });
            const out = { text: document.body.innerText, heads: [...document.querySelectorAll('h1, h2, h3, summary, dt')].map((h) => { const c = h.cloneNode(true); c.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }) }; // bỏ ký hiệu trang trí (aria-hidden, vd. "//" trong h1 hero)
            skip.forEach((n) => { n.hidden = false; });
            return out;
        });
        expect(writingIssues(text), path).toEqual([]);
        expect(heads.filter(titleCase), `${path}: tiêu đề Viết Hoa Từng Chữ`).toEqual([]);
    }
});

test('luật viết cho máy đọc: <title>, meta description / og / twitter, JSON-LD (parse được, 0 aggregateRating), manifest', async ({ request }) => {
    const fs = await import('node:fs');
    for (const path of PAGES) {
        const html = await (await request.get(path)).text();
        const head = html.slice(0, html.indexOf('</head>'));
        const title = (head.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
        expect(title, `${path}: thiếu <title>`).not.toBe('');
        const metas = [...head.matchAll(/<meta[^>]+(?:name|property)="([^"]+)"[^>]+content="([^"]*)"/g)]
            .filter((m) => /description|title|site_name/.test(m[1])).map((m) => [m[1], m[2].replace(/&amp;/g, '&')]);
        for (const [k, v] of [['title', title], ...metas]) {
            expect(writingIssues(v), `${path} ${k}: ${v}`).toEqual([]);
            if (/title/.test(k)) expect(titleCase(v), `${path} ${k} Viết Hoa Từng Chữ: ${v}`).toBe(false);
        }
        expect(head.match(/<meta[^>]+property="og:title"[^>]+content="[^"]*maldalladuyduc/i), `${path}: og:title dùng slug`).toBeNull();
        for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
            const data = JSON.parse(m[1]);
            const strings = JSON.stringify(data);
            expect(strings, `${path}: JSON-LD còn aggregateRating / review`).not.toMatch(/aggregateRating|"review"/i);
            const walk = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(walk) : []);
            for (const str of walk(data).filter((x) => !/^https?:/.test(x))) expect(writingIssues(str), `${path} JSON-LD: ${str}`).toEqual([]);
        }
    }
    const manifest = JSON.parse(fs.readFileSync('public/manifest.json', 'utf8'));
    for (const k of ['name', 'short_name', 'description']) expect(writingIssues(manifest[k]), `manifest ${k}`).toEqual([]);
    // Bản build: 0 aggregateRating ở mọi trang
    for (const f of fs.readdirSync('dist').filter((x) => x.endsWith('.html'))) {
        expect(fs.readFileSync(`dist/${f}`, 'utf8'), f).not.toMatch(/aggregateRating/);
    }
});

test('mọi file trong public/images đều được dùng (HTML / JS / CSS / manifest / sitemap)', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const sources = ['index.html', 'cau-chuyen.html', 'tuyen-dai-ly.html', '404.html', 'chinh-sach-bao-mat.html', 'chinh-sach-doi-tra.html',
        'dieu-khoan-su-dung.html', 'generate_policies.cjs', 'public/manifest.json', 'public/sitemap.xml', 'vercel.json']
        .filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8'));
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
    for (const dir of ['src', 'data']) for (const f of walk(dir)) sources.push(fs.readFileSync(f, 'utf8'));
    const all = sources.join('\n');
    // Windows viết đường dẫn bằng dấu \ còn trong mã luôn là /
    const unused = walk('public/images').map((f) => path.relative('public', f).split(path.sep).join('/')).filter((rel) => !all.includes(`/${rel}`));
    expect(unused).toEqual([]);
});

test('màn đầu trang chủ nhẹ: ảnh tải trước khi cuộn ≤ 250 kB (1280 + 390), không tải ảnh cảnh 2–4 và ảnh bước tĩnh', async ({ browser }) => {
    for (const [w, h] of [[1280, 800], [390, 844]]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h } });
        const page = await ctx.newPage();
        await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
        const imgs = [];
        page.on('response', async (res) => {
            if (res.request().resourceType() !== 'image') return;
            try { imgs.push([new URL(res.url()).pathname, (await res.body()).length]); } catch { /* bỏ qua */ }
        });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(800);
        const total = imgs.reduce((s, [, n]) => s + n, 0);
        console.log(`[màn đầu ${w}] ${Math.round(total / 1024)} kB: ${imgs.map(([u, n]) => `${u.replace('/images/', '')} ${Math.round(n / 1024)}k`).join(', ')}`);
        expect(total, `${w}: ${JSON.stringify(imgs)}`).toBeLessThanOrEqual(250 * 1024);
        expect(imgs.filter(([u]) => /vong-doi-[234]/.test(u)), `${w}: ảnh cảnh 2–4 tải sớm`).toEqual([]);
        // Mỗi ảnh chỉ tải một cỡ
        const names = imgs.map(([u]) => u.replace(/-\d+\.webp$/, ''));
        expect(new Set(names).size, `${w}: một ảnh tải 2 cỡ`).toBe(names.length);
        // Cuộn vào vòng đời thì ảnh cảnh 2 được tải
        await page.locator('#process').evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + 50, behavior: 'instant' }));
        await expect.poll(() => imgs.some(([u]) => /vong-doi-2/.test(u)), { timeout: 5000 }).toBe(true);
        await ctx.close();
    }
});

test('không còn tên / tuổi / nơi ở / kết quả sức khỏe của khách hàng trên mọi trang', async ({ page }) => {
    for (const path of PAGES) {
        await page.goto(path);
        const text = (await page.locator('body').innerText()).toLowerCase();
        for (const banned of ['chị hoa', 'anh minh', 'bác tám', 'vị trí rất cao', 'mẹ ngủ được', 'năng lượng khác hẳn']) {
            expect(text, `${path}: ${banned}`).not.toContain(banned);
        }
    }
});

// ===================================
// MD-UI-03 vòng 4 — TRANG CÂU CHUYỆN: bài đọc ngắn kiểu tâm sự (một cột, không chương / mục lục)
// ===================================
test('Câu chuyện: chữ chính trực + bố cục bài ngắn (0 "Chương", 0 mục lục, 1 câu trích, "Đọc khoảng 3 phút", câu "không phải thuốc")', async ({ page }) => {
    await page.goto('/cau-chuyen.html');
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/100\s*%[^.]*nguyên chất/i);
    expect(text).not.toMatch(/militaris|nuôi cấy|45 ngày|nhộng/i);
    expect(text).not.toMatch(/Hà Giang, nơi tôi đặt|nhà máy ở Hà Giang/i);
    expect(text).not.toMatch(/chứ không phải|tốt nhất|gần như toàn bộ dưỡng chất/i);
    expect(writingIssues(text)).toEqual([]);
    expect(text).not.toMatch(/Chương\s+[IVX]+/);
    await expect(page.locator('main .chapter, #storyToc, .story-toc')).toHaveCount(0);
    expect(text).toContain('không phải thuốc, không thay thế thuốc chữa bệnh');
    await expect(page.locator('main blockquote')).toHaveCount(1);
    expect(text.match(/mình có dám cho bố mẹ mình uống không/g) || []).toHaveLength(1);
    await expect(page.locator('.story-hero .page-kicker')).toHaveText('Đọc khoảng 3 phút');
    await expect(page.locator('h1')).toHaveText('Mười lăm năm làm một sản phẩm');
    await expect(page.locator('#readingProgress')).toHaveCount(1);
    // Đoạn ngắn: mỗi đoạn khoảng ≤ 70 chữ (đoạn dài nhất của bản Sponsor đang duyệt: 74 chữ → ngưỡng 75)
    const paras = await page.locator('.story-col > p').allInnerTexts();
    expect(paras.length).toBeGreaterThan(8);
    for (const p of paras) expect(countWords(p), p.slice(0, 40)).toBeLessThanOrEqual(75);
    // Câu trích Noto Serif Display nghiêng, viền trái vàng
    const q = await page.locator('main blockquote').evaluate((el) => {
        const p = getComputedStyle(el.querySelector('p'));
        const probe = document.createElement('div');
        probe.style.color = 'var(--gold-primary)';
        document.body.append(probe);
        const gold = getComputedStyle(probe).color;
        probe.remove();
        return { font: p.fontFamily, style: p.fontStyle, border: getComputedStyle(el).borderLeftColor, gold };
    });
    expect(q.font).toMatch(/Noto Serif Display/);
    expect(q.style).toBe('italic');
    expect(q.border).toBe(q.gold);
});

test('Câu chuyện: ảnh đều là ảnh thật không nhãn, không lặp, ảnh trong bài có chú thích; 0 ảnh AI', async ({ page }) => {
    await page.goto('/cau-chuyen.html');
    const photos = await page.locator('main [data-photo]').evaluateAll((els) => els.map((el) => ({
        kind: el.dataset.photo, badges: el.querySelectorAll('.sample-badge').length, src: el.querySelector('img').getAttribute('src'),
    })));
    // 02/01/2027: bài có hai ảnh thật — lọ trong hộp và viên nang (ảnh thật anh Kha cho dùng 07/12/2026), mỗi ảnh một chú thích
    expect(photos.map((p) => p.kind)).toEqual(['that', 'that', 'that']);
    for (const p of photos) expect(p.badges, p.src).toBe(0);
    expect(new Set(photos.map((p) => p.src)).size).toBe(photos.length);
    await expect(page.locator('.story-hero img')).toHaveAttribute('src', /that-hop-mo-/);
    expect(await page.locator('.story-col img').evaluateAll((im) => im.map((i) => i.getAttribute('src').replace(/-\d+\.webp$/, '')))).toEqual(['/images/that-lo', '/images/that-vien-nang']);
    await expect(page.locator('.story-col figure figcaption')).toHaveCount(2);
    // Không ảnh AI (vòng đời, phông núi), không ảnh túi + hộp (chữ in trên hộp đang chờ Bố quyết)
    expect(await page.locator('main img').evaluateAll((im) => im.filter((i) => /vong-doi|canh-nui|that-tui-hop-lo/.test(i.getAttribute('src') || '')).length)).toBe(0);
    await expect(page.locator('main [data-photo="mau"]')).toHaveCount(0);
});

test('Câu chuyện 1280: khối đọc 55–70 ký tự / dòng, chữ thân 19–20px, giãn dòng ~1.75, tương phản ≥ 4.5:1', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/cau-chuyen.html');
    await page.waitForLoadState('networkidle');
    const m = await page.locator('.story-col > p').nth(1).evaluate((p) => {
        const cs = getComputedStyle(p);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const text = p.textContent.replace(/\s+/g, ' ').trim();
        const avg = ctx.measureText(text).width / text.length;
        const lum = (c) => {
            const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { const s = Number(v) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const fg = lum(cs.color);
        const bg = lum(getComputedStyle(document.body).backgroundColor);
        return {
            chars: p.clientWidth / avg,
            size: parseFloat(cs.fontSize),
            lh: parseFloat(cs.lineHeight) / parseFloat(cs.fontSize),
            contrast: (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05),
        };
    });
    expect(m.chars).toBeGreaterThanOrEqual(55);
    expect(m.chars).toBeLessThanOrEqual(70);
    expect(m.size).toBeGreaterThanOrEqual(19);
    expect(m.size).toBeLessThanOrEqual(20);
    expect(Math.abs(m.lh - 1.75)).toBeLessThanOrEqual(0.06);
    expect(m.contrast).toBeGreaterThanOrEqual(4.5);
});

test('Câu chuyện: không tràn ngang ở 390 / 768 / 1280; kết trang là khối liên hệ chung (form hợp tác + Gọi + Zalo)', async ({ page }) => {
    for (const [w, h] of [[390, 844], [768, 1024], [1280, 800]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/cau-chuyen.html');
        await page.waitForLoadState('networkidle');
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `@${w}`).toBeLessThanOrEqual(0);
    }
    const cta = page.locator('main > section:last-child');
    await expect(cta.locator('a[href="/#partnership"]')).toHaveCount(1);
    await expect(cta.locator(`a[href="tel:${CONTACT.phone}"]`)).toHaveCount(1);
    await expect(cta.locator(`a[href="https://zalo.me/${CONTACT.zalo}"]`)).toHaveCount(1);
});

test('Câu chuyện: tắt JS vẫn đọc đủ bài; giảm chuyển động không lỗi', async ({ browser }) => {
    const noJs = await browser.newContext({ javaScriptEnabled: false });
    const p2 = await noJs.newPage();
    await p2.goto('/cau-chuyen.html');
    expect((await p2.locator('.story-col > p').count())).toBeGreaterThan(8);
    await expect(p2.locator('main blockquote')).toBeVisible();
    await noJs.close();
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
    await page.goto('/cau-chuyen.html');
    await expect(page.locator('.story-quote')).toBeVisible();
    expect(Number(await page.locator('.story-quote').evaluate((el) => getComputedStyle(el).opacity))).toBe(1);
    await ctx.close();
});

// ===================================
// MD-UI-03 vòng 3 — nút nổi chỉ ẩn khi chữ thật sự đi qua chỗ đặt nút (N-3, N-5)
// ===================================
// Cuộn từng nấc 60px qua vùng [from, to] (px tính từ đầu trang); ở mỗi nấc nếu nút đang hiện thì khung nút
// không được chạm dòng chữ nào trong các vùng data-fab-avoid. Trả về số nấc nút hiện + các nấc vi phạm.
const fabScan = (page, fromSel, toSel) => page.evaluate(async ([fromSel, toSel]) => {
    const abs = (sel, edge) => { const r = document.querySelector(sel).getBoundingClientRect(); return (edge === 'top' ? r.top : r.bottom) + window.scrollY; };
    const from = fromSel ? Math.max(0, abs(fromSel, 'top') - window.innerHeight) : 0;
    const to = toSel ? abs(toSel, 'bottom') : document.documentElement.scrollHeight - window.innerHeight;
    const fab = document.querySelector('.fab');
    const blocks = [...document.querySelectorAll('[data-fab-avoid]')].flatMap((r) => [...r.querySelectorAll('p, li, h1, h2, h3, blockquote, figcaption, dt, dd, summary, a.btn, .sample-badge, .choice-go')]);
    const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    let shown = 0;
    const bad = [];
    for (let y = from; y <= to; y += 60) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await frame();
        await new Promise((res) => setTimeout(res, 30));
        if (fab.classList.contains('is-hidden')) continue;
        shown += 1;
        const cs = getComputedStyle(fab);
        const vw = document.documentElement.clientWidth;
        const right = vw - parseFloat(cs.right);
        const bottom = window.innerHeight - parseFloat(cs.bottom);
        const f = { left: right - fab.offsetWidth, top: bottom - fab.offsetHeight, right, bottom };
        const range = document.createRange();
        // Nút / nhãn "Ảnh mẫu" / nút tròn mũi tên của hàng lựa chọn: so cả khung; chữ khác: so từng nút chữ (bỏ icon / watermark SVG)
        outer: for (const el of blocks) {
            if (el.matches('a.btn, .sample-badge, .choice-go')) {
                const b = el.getBoundingClientRect();
                if (b.width && b.right > f.left && b.left < f.right && b.bottom > f.top && b.top < f.bottom) { bad.push(`${Math.round(y)}: [khung] ${el.textContent.trim().slice(0, 40)}`); break; }
                continue;
            }
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                if (!node.textContent.trim() || node.parentElement.closest('svg')) continue;
                range.selectNodeContents(node);
                const hit = [...range.getClientRects()].find((l) => l.width && l.right > f.left && l.left < f.right && l.bottom > f.top && l.top < f.bottom);
                if (hit) { bad.push(`${Math.round(y)}: ${node.textContent.trim().slice(0, 40)}`); break outer; }
            }
        }
    }
    return { shown, bad };
}, [fromSel, toSel]);

for (const [w, h] of [[390, 844], [414, 896]]) {
    test(`nút nổi ${w}: trang Câu chuyện không ẩn cả trang, không chạm chữ bài ở mọi nấc cuộn 60px; trang chủ (cảnh 5, Đại lý) cũng vậy`, async ({ page }) => {
        await fontThat(page);
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/cau-chuyen.html');
        await page.waitForLoadState('networkidle');
        await coFontThat(page);
        const r = await fabScan(page, null, '.story-article');
        expect(r.bad, r.bad.join('\n')).toEqual([]);
        // Số nấc nút hiện tùy bài xuống dòng thế nào: Windows / Mac 4 nấc, Linux (GitHub) 3 nấc. Điều cần canh: nút KHÔNG ẩn suốt cả bài.
        expect(r.shown, 'nút có hiện ở các khoảng trống giữa chữ').toBeGreaterThanOrEqual(3);
        // N-8: trang chủ — khối Đại lý (màn chào giá nằm trong cảnh Mở hộp, nơi nút nổi ẩn hẳn)
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await coFontThat(page);
        const b = await fabScan(page, '#dealer', '#dealer');
        expect(b.bad, b.bad.join('\n')).toEqual([]);
    });
}

test('nút nổi 390: trang Đại lý (hàng lựa chọn, bảng quyền lợi, các bước) và cảnh Sử dụng trang chủ không bị nút che ở mọi nấc cuộn 60px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/tuyen-dai-ly.html');
    await page.waitForLoadState('networkidle');
    const a = await fabScan(page, 'section:has(#whoTitle)', 'section:has(#stepsTitle)');
    expect(a.bad, a.bad.join('\n')).toEqual([]);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const b = await fabScan(page, '#use', '#use');
    expect(b.bad, b.bad.join('\n')).toEqual([]);
});

test('Noto Serif Display chỉ ở tiêu đề (h1, h2), số lớn, câu trích Câu chuyện, tên sản phẩm, tên hình thức hợp tác, dấu niêm; sprite mỗi trang chỉ có symbol được dùng; không dùng ảnh túi + hộp ở trang Câu chuyện', async ({ page }) => {
    const loraOf = () => page.evaluate(() => [...document.querySelectorAll('main *')]
        .filter((el) => /Noto Serif Display/.test(getComputedStyle(el).fontFamily) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
        .map((el) => (el.closest('h1') ? 'h1' : el.closest('h2') ? 'h2' : el.closest('.story-quote, .voice-quote') ? 'trích dẫn' : el.closest('#productName') ? 'tên sản phẩm' : el.closest('.hero-seal') ? 'dấu niêm'
            // 19/12/2026: số lớn (500mg, giá, thông số tờ Chi tiết, ba con số cách dùng) cùng giọng Noto Serif Display với tiêu đề
            // 02/01/2027: tên ba hình thức hợp tác (trang Đại lý) và số trong vòng của danh sách bước cũng dùng chữ tiêu đề
            : el.closest('.life-num, .product-price, .spec-figure, .use-fact-figure, .plain-num, .step-num') ? 'số lớn' : el.closest('.choice-name') ? 'tên hình thức' : `${el.tagName}.${el.className}`)));
    await page.goto('/cau-chuyen.html');
    expect([...new Set(await loraOf())].sort()).toEqual(['h1', 'h2', 'trích dẫn']);
    expect(await page.locator('main img').evaluateAll((im) => im.filter((i) => /that-tui-hop-lo/.test(i.getAttribute('src') || '')).length)).toBe(0);
    for (const path of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(path);
        const r = await page.evaluate(() => {
            const used = new Set([...document.querySelectorAll('use')].map((u) => u.getAttribute('href').slice(1)));
            return [...document.querySelectorAll('symbol')].map((s) => s.id).filter((id) => !used.has(id));
        });
        expect(r, `${path}: symbol thừa`).toEqual([]);
    }
    await page.goto('/tuyen-dai-ly.html');
    expect([...new Set(await loraOf())].sort()).toEqual(['h1', 'h2', 'số lớn', 'tên hình thức'].sort());
    await page.goto('/');
    await openSheet(page);
    expect([...new Set(await loraOf())].sort()).toEqual(['dấu niêm', 'h1', 'h2', 'số lớn', 'trích dẫn', 'tên sản phẩm'].sort());
    // Chữ thân, h3, nút, nhãn vẫn là Be Vietnam Pro; đơn vị cạnh số lớn cũng vậy
    expect(await page.evaluate(() => [...document.querySelectorAll('main h3:not(#productName, .choice-name), main .btn, main .section-lead, main .use-fact-unit, main .life-desc')]
        .filter((el) => /Noto Serif Display/.test(getComputedStyle(el).fontFamily)).map((el) => el.className))).toEqual([]);
    // Watermark con dấu GMP ≥ 120px (đo sau hiệu ứng "đặt xuống")
    expect((await page.locator('.wm--seal').boundingBox()).height).toBeGreaterThanOrEqual(119.5);
});

// ===================================
// MD-UI-03 vòng 5 — vào thẳng neo ở CPU chậm (N-10), dấu niêm + dòng thông tin ở màn hẹp (N-11)
// ===================================
test('vào thẳng /#product, /#use, /#dealer ở CPU chậm 4×: CLS < 0.1 và dừng đúng mục (lặp 3 lần)', async ({ browser }) => {
    test.setTimeout(60000); // 9 lần tải trang ở CPU chậm 4×; từ khi font tự lưu (tải thật trong test) mất ~30 giây
    for (const hash of ['#product', '#use', '#dealer']) {
        for (let i = 0; i < 3; i += 1) {
            const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
            const page = await ctx.newPage();
            await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
            const cdp = await ctx.newCDPSession(page);
            await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
            await page.addInitScript(() => {
                window.__cls = 0;
                new PerformanceObserver((list) => {
                    for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
                }).observe({ type: 'layout-shift', buffered: true });
            });
            await page.goto(`/${hash}`);
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(1500);
            const r = await page.evaluate((id) => ({ cls: window.__cls, top: document.querySelector(id).getBoundingClientRect().top, progress: Number(document.getElementById('hero').dataset.progress), offer: document.querySelector('.unbox-beat--offer').classList.contains('is-current') }), hash);
            expect(r.cls, `${hash} lần ${i + 1}: CLS ${r.cls.toFixed(3)}`).toBeLessThan(0.1);
            if (hash === '#product') {
                // "Sản phẩm" = màn chào giá ở cuối cảnh Mở hộp
                expect(r.progress, `${hash} lần ${i + 1}: tiến độ cảnh ${r.progress}`).toBeGreaterThanOrEqual(0.97);
                expect(r.offer, `${hash} lần ${i + 1}: màn chào giá đang hiện`).toBe(true);
            } else {
                // Mục đích nằm ngay dưới menu (sai số ±40px)
                expect(Math.abs(r.top - 68), `${hash} lần ${i + 1}: mục cách đỉnh ${Math.round(r.top)}px`).toBeLessThanOrEqual(40);
            }
            await ctx.close();
        }
    }
});

test('màn < 600px: chữ trong dấu niêm nằm gọn trong vòng trong; dòng thông tin không có dấu "·" lẻ cuối dòng', async ({ page }) => {
    await fontThat(page); // đo bằng font thật: font dự phòng trên Linux rộng hơn, chữ trong dấu niêm lệch 3px (kết quả giả)
    for (const [w, h] of [[360, 780], [390, 844], [414, 896], [599, 900]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await coFontThat(page);
        await waitAnimations(page);
        const seal = await page.locator('#hero .hero-seal').evaluate((el) => {
            const c = el.getBoundingClientRect();
            const cx = c.left + c.width / 2; const cy = c.top + c.height / 2;
            const inner = c.width / 2 - parseFloat(getComputedStyle(el).borderTopWidth) - 2;
            const range = document.createRange();
            const out = [];
            el.querySelectorAll('span').forEach((s) => {
                range.selectNodeContents(s);
                for (const r of range.getClientRects()) {
                    for (const [x, y] of [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]) {
                        const d = Math.hypot(x - cx, y - cy);
                        if (d > inner) out.push(`${s.textContent} lệch ${Math.round(d - inner)}px`);
                    }
                }
            });
            return out;
        });
        expect(seal, `${w}: ${seal.join(', ')}`).toEqual([]);
        const dangling = await page.locator('#hero .hero-facts').evaluate((p) => {
            // Mỗi dấu "·" đang hiện phải nằm cùng dòng với chữ ngay sau nó
            return [...p.querySelectorAll('.hero-facts-dot')].filter((d) => d.offsetParent).filter((d) => {
                const next = d.nextSibling; const range = document.createRange(); range.selectNodeContents(next.nodeType === 3 ? next : next);
                const a = d.getBoundingClientRect(); const b = range.getClientRects()[0];
                return !b || Math.abs(a.top - b.top) > 4;
            }).length;
        });
        expect(dangling, `${w}: dấu "·" lẻ`).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${w}`).toBeLessThanOrEqual(0);
    }
});

// 07/12/2026 anh Kha: nút lên đầu trang
test('nút lên đầu trang: ẩn ở đầu trang, hiện sau một màn (máy tính, lề trái), điện thoại chỉ ở chân trang; bấm là lên đầu + tiêu điểm về nội dung chính', async ({ page }) => {
    for (const path of ['/', '/tuyen-dai-ly.html', '/cau-chuyen.html', '/chinh-sach-bao-mat.html']) {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(path);
        const btn = page.locator('#toTop');
        await expect(btn).toHaveAttribute('aria-label', 'Lên đầu trang');
        await expect(btn).toBeHidden();
        await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, innerHeight * 2); });
        await expect(btn).toBeVisible();
        // Nằm trong lề trái (không đè nội dung container)
        const box = await btn.boundingBox();
        const contentLeft = await page.evaluate(() => { const c = document.querySelector('main .container'); return c.getBoundingClientRect().left + parseFloat(getComputedStyle(c).paddingLeft); });
        expect(box.x + box.width, path).toBeLessThanOrEqual(contentLeft);
        await btn.click();
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
        expect(await page.evaluate(() => document.activeElement?.id)).toBe('main');
    }
    // Điện thoại: không hiện ở mục Liên hệ (khỏi lấn ô nhập), chỉ hiện khi tới chân trang
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const p = document.getElementById('partnership'); scrollTo(0, p.getBoundingClientRect().top + scrollY + 300); });
    await page.waitForTimeout(400);
    await expect(page.locator('#toTop')).toBeHidden();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('#toTop')).toBeVisible();
});

// ===================================
// Đợt nâng độ hoàn thiện 19/12/2026 — số điện thoại trên header (máy tính), ba con số cách dùng,
// thanh mở "Chi tiết sản phẩm", mép dưới sân khấu vòng đời tan về nền tối
// ===================================
test('19/12: header máy tính có số điện thoại bấm gọi được trên mọi trang (điện thoại thì ẩn, đã có nút nổi)', async ({ page }) => {
    for (const path of PAGES) {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(path);
        const phone = page.locator('#siteHeader .nav-phone');
        await expect(phone, path).toHaveCount(1);
        await expect(phone, path).toBeVisible();
        await expect(phone, path).toHaveAttribute('href', `tel:${CONTACT.phone}`);
        await expect(phone, path).toHaveText(CONTACT.phoneDisplay);
        // Không đè logo, nằm trong header
        const [logo, box, header] = await Promise.all([page.locator('.nav-logo').boundingBox(), phone.boundingBox(), page.locator('#siteHeader').boundingBox()]);
        expect(box.x, path).toBeGreaterThan(logo.x + logo.width);
        expect(box.y + box.height, path).toBeLessThanOrEqual(header.y + header.height + 1);
        expect(box.height, path).toBeGreaterThanOrEqual(44);
        await page.setViewportSize({ width: 390, height: 844 });
        await expect(phone, `${path} @390`).toBeHidden();
    }
});

test('19/12 cảnh 6: ba con số cách dùng trùng chữ trong data (2 viên, 30 phút, 2–3 tháng), số đi liền đơn vị, không tràn ở 390', async ({ page }) => {
    const { product } = await import('../../data/products.js');
    for (const [w, h] of [[1280, 800], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        const facts = page.locator('#use .use-facts > li');
        await expect(facts).toHaveCount(3);
        const items = await facts.evaluateAll((lis) => lis.map((li) => ({
            figure: li.querySelector('.use-fact-figure').textContent.replace(/\s+/g, ' ').trim(),
            unitInside: !!li.querySelector('.use-fact-figure .use-fact-unit'),
            label: li.querySelector('.use-fact-label').textContent.trim(),
            right: li.getBoundingClientRect().right,
            oneLine: li.querySelector('.use-fact-figure').getClientRects().length === 1,
        })));
        expect(items.map((i) => i.figure)).toEqual(['2 viên', '30 phút', '2–3 tháng']);
        expect(items.map((i) => i.label)).toEqual(['mỗi ngày', 'trước bữa ăn', 'dùng đều']);
        // Chỉ nhắc lại hướng dẫn đã có trong data.usage, không thêm liều dùng mới
        for (const part of ['Ngày 2 viên', '30 phút', '2–3 tháng']) expect(product.usage).toContain(part);
        for (const i of items) {
            expect(i.unitInside, i.figure).toBe(true);
            expect(i.oneLine, i.figure).toBe(true);
            expect(i.right, `${i.figure} @${w}`).toBeLessThanOrEqual(w);
        }
    }
});

test('19/12 thanh "Chi tiết sản phẩm" (hiện khi tờ đang mở): trọn bề ngang, vùng bấm ≥ 44px, bấm chuột để đóng, đóng rồi thì ẩn; rời cảnh 4 không còn đường cắt cứng', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const details = page.locator('#product details.product-details');
    const summary = details.locator('summary');
    await openSheet(page);
    const [sb, cb] = await Promise.all([summary.boundingBox(), page.locator('#product .container').evaluate((c) => { const cs = getComputedStyle(c); const r = c.getBoundingClientRect(); return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight) }; })]);
    expect(Math.abs(sb.x - cb.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(sb.x + sb.width - cb.right)).toBeLessThanOrEqual(1);
    expect(sb.height).toBeGreaterThanOrEqual(44);
    await summary.click();
    await expect(details).not.toHaveAttribute('open');
    await expect(summary).toBeHidden();
    await expect(page.locator('#hero .unbox-beat--offer'), 'đóng tờ thì về lại màn chào giá').toHaveClass(/is-current/);
    // Mép dưới sân khấu vòng đời: lớp tan về đúng nền tối của trang (không phải màu viết tay)
    const fade = await page.locator('#process .life-stage').evaluate((st) => { const a = getComputedStyle(st, '::after'); return { content: a.content, bg: a.backgroundImage, h: parseFloat(a.height), stage: st.offsetHeight, events: a.pointerEvents }; });
    expect(fade.content).not.toBe('none');
    expect(fade.bg).toContain('linear-gradient');
    expect(fade.bg).toContain('rgb(8, 5, 5)');
    expect(fade.h / fade.stage).toBeGreaterThan(0.2);
    expect(fade.events).toBe('none');
});

test('19/12 mở đầu ở màn thấp / màn lớn: bộ quà không chui dưới header, trọn màn đầu, nút không chạm dấu niêm (1366 × 768, 1280 × 720, 1024 × 700, 1920 × 1080); màn 1920 khung nội dung rộng 1408px, vẫn chia 5 : 8', async ({ page }) => {
    for (const [w, h] of [[1366, 768], [1280, 720], [1024, 700], [1920, 1080]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await waitAnimations(page);
        const r = await page.evaluate(() => {
            const hero = document.getElementById('hero');
            const t = hero.querySelector('.unbox-move[data-shot="tui"] img').getBoundingClientRect();
            const header = document.getElementById('siteHeader').getBoundingClientRect().bottom;
            const seal = hero.querySelector('.hero-seal').getBoundingClientRect();
            const btns = [...hero.querySelectorAll('.unbox-beat--hero a.btn')].map((a) => a.getBoundingClientRect());
            const hit = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
            return { top: t.top, bottom: t.bottom, header, sealHit: btns.some((x) => hit(x, seal)), vh: innerHeight };
        });
        expect(r.top, `${w}×${h}: bộ quà dưới header`).toBeGreaterThanOrEqual(r.header + 8);
        expect(r.bottom, `${w}×${h}: bộ quà trọn màn đầu`).toBeLessThanOrEqual(r.vh);
        expect(r.sealHit, `${w}×${h}: nút chạm dấu niêm`).toBe(false);
    }
    const wide = await page.evaluate(() => {
        const c = document.querySelector('#use .container'); const cs = getComputedStyle(c);
        const inner = c.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const st = document.querySelector('#use .stage').getBoundingClientRect();
        const tx = document.querySelector('#use .split-text').getBoundingClientRect();
        return { inner, k: st.width / tx.width };
    });
    expect(Math.round(wide.inner)).toBe(1408);
    expect(Math.abs(wide.k - 1.618)).toBeLessThanOrEqual(0.04);
});

test('19/12 chi tiết hoàn thiện: trang khai nền tối cho điều khiển gốc (color-scheme), ô đồng ý tick được bằng chuột và phím cách, tick rồi nền vàng', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('dark');
    const box = page.locator('#partnerConsent');
    await box.scrollIntoViewIfNeeded();
    const size = await box.boundingBox();
    expect(size.width).toBeGreaterThanOrEqual(20);
    await box.click();
    await expect(box).toBeChecked();
    const gold = await page.evaluate(() => { const d = document.createElement('div'); d.style.color = 'var(--gold-primary)'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; });
    await expect.poll(() => box.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(gold);
    await box.focus();
    await page.keyboard.press('Space');
    await expect(box).not.toBeChecked();
});

// ===================================
// 19/12/2026 — đợt 9,5: ảnh thật phục chế (cỡ cho màn hình nét cao), font dự phòng khớp kích thước,
// tiêu đề bước không nằm sát mép cột, sân khấu Thành phẩm có ánh sáng nền
// ===================================
test('19/12 ảnh thật: lọ có cỡ 1068, viên nang có cỡ 1700 cho màn hình nét cao; file tải được, đúng bề ngang khai báo, ≤ 200 kB', async ({ page }) => {
    await page.goto('/');
    const sets = await page.evaluate(() => ({
        lo: document.querySelector('.leaflet-photo img').getAttribute('srcset'),
        vien: document.querySelector('.unbox-move[data-shot="vien"] img').dataset.srcset,
        tui: document.querySelector('.unbox-move[data-shot="tui"] img').getAttribute('srcset'),
    }));
    expect(sets.lo).toContain('/images/that-lo-1068.webp 1068w');
    expect(sets.vien).toContain('/images/that-vien-nang-1700.webp 1700w');
    // Ảnh đầu của cảnh Mở hộp có thêm cỡ 2700 cho lúc máy quay tiến lại gần trên màn hình nét cao
    expect(sets.tui).toContain('/images/that-tui-hop-lo-2700.webp 2700w');
    for (const [src, w] of [['/images/that-lo-1068.webp', 1068], ['/images/that-vien-nang-1700.webp', 1700], ['/images/that-tui-hop-lo-1800.webp', 1800], ['/images/that-tui-hop-lo-2700.webp', 2700]]) {
        const size = fs.statSync('public' + src).size;
        expect(size, src).toBeGreaterThan(20 * 1024);
        expect(size, src).toBeLessThanOrEqual(200 * 1024);
        const nat = await page.evaluate((s) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => rej(new Error('không tải được ' + s)); i.src = s; }), src);
        expect(nat, src).toBe(w);
    }
    for (const p of ['/cau-chuyen.html', '/tuyen-dai-ly.html']) {
        await page.goto(p);
        const all = await page.locator('main img').evaluateAll((im) => im.map((i) => i.getAttribute('srcset') || '').join(' '));
        expect(all, p).toMatch(p === '/cau-chuyen.html' ? /that-lo-1068\.webp 1068w/ : /that-vien-nang-1700\.webp 1700w/);
    }
});

test('19/12 font dự phòng khớp kích thước: đứng ngay sau font web, chỉ dùng font có sẵn trên máy (local), có size-adjust', async ({ page }) => {
    await page.goto('/');
    const r = await page.evaluate(() => {
        const faces = [];
        for (const sheet of document.styleSheets) {
            let rules;
            try { rules = sheet.cssRules; } catch { continue; } // file CSS của Google Fonts: khác nguồn, không đọc được
            for (const rule of rules) if (rule instanceof CSSFontFaceRule) faces.push(rule.cssText);
        }
        return { body: getComputedStyle(document.body).fontFamily, h1: getComputedStyle(document.querySelector('h1')).fontFamily, faces: faces.filter((t) => /Du Phong/.test(t)) };
    });
    expect(r.body).toMatch(/^"?Be Vietnam Pro"?, "?Sans Du Phong"?,/);
    expect(r.h1).toMatch(/^"?Noto Serif Display"?, "?Serif Du Phong"?,/);
    expect(r.faces.filter((t) => /Serif Du Phong/.test(t))).toHaveLength(3);
    expect(r.faces.filter((t) => /Sans Du Phong/.test(t))).toHaveLength(4);
    for (const t of r.faces) {
        expect(t).toMatch(/size-adjust:\s*[\d.]+%/);
        expect(t).toMatch(/ascent-override:\s*[\d.]+%/);
        expect(t).toMatch(/src:\s*local\(/);
        expect(t, 'không tải thêm file font nào').not.toContain('url(');
    }
});

test('19/12 vòng đời: tiêu đề bước luôn một dòng ở điện thoại (360, 390) và máy tính từ 1280, chữ không nằm sát mép', async ({ page }) => {
    await fontThat(page);
    for (const [w, h] of [[360, 740], [390, 844], [1280, 800], [1440, 900]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await coFontThat(page);
        const r = await page.evaluate(() => {
            const copy = document.querySelector('#process .life-copy');
            const cs = getComputedStyle(copy);
            const desktop = innerWidth >= 960;
            // Máy tính: tiêu đề được lấn vào khe lưới 32px giữa cột chữ và sân khấu.
            // Điện thoại: được lấn sang lề phải chừa cho nút nổi (nút nổi sát đáy màn hình, không cùng hàng tiêu đề).
            const room = copy.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - (desktop ? parseFloat(cs.paddingRight) - 32 : 0);
            return {
                live: document.getElementById('process').classList.contains('is-live'), room, desktop,
                titles: [...document.querySelectorAll('#process .life-step h2')].map((el) => {
                    const range = document.createRange(); range.selectNodeContents(el); const hs = getComputedStyle(el);
                    return { t: el.textContent, w: range.getBoundingClientRect().width, lines: Math.round(el.getBoundingClientRect().height / parseFloat(hs.lineHeight)), ws: hs.whiteSpace };
                }),
            };
        });
        expect(r.live, `${w}: vòng đời đang ở chế độ cuộn`).toBe(true);
        expect(r.titles).toHaveLength(processSteps.length);
        for (const t of r.titles) {
            expect(t.ws, `${w}: "${t.t}"`).toBe('nowrap');
            expect(t.lines, `${w}: "${t.t}" một dòng`).toBe(1);
            // Máy tính: không được chạm khung sân khấu (ảnh còn lùi vào thêm 4% bên trong khung). Điện thoại: dư ≥ 10%.
            expect(t.w / r.room, `${w}: "${t.t}" còn dư chỗ`).toBeLessThanOrEqual(r.desktop ? 0.99 : 0.9);
        }
    }
});

test('19/12 màn chào giá: ba con số một hàng, giá lớn hơn chữ thân, giá theo ngày màu vàng; câu dẫn mục Đại lý hai dòng; bảng Quyền lợi trang Đại lý thẳng cột', async ({ page }) => {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await scrollUnbox(page, 1);
        const m = await page.evaluate(() => {
            const offer = document.querySelector('.unbox-beat--offer');
            const facts = [...offer.querySelectorAll('.use-fact')].map((f) => f.getBoundingClientRect());
            const gold = (() => { const d = document.createElement('div'); d.style.color = 'var(--gold-light)'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; })();
            return {
                oneRow: facts.every((f) => Math.abs(f.top - facts[0].top) <= 1),
                price: parseFloat(getComputedStyle(offer.querySelector('.offer-price')).fontSize),
                body: parseFloat(getComputedStyle(document.body).fontSize),
                dayColor: getComputedStyle(document.getElementById('productPerDay')).color, gold,
                noScroll: document.documentElement.scrollWidth <= innerWidth,
            };
        });
        expect(m.oneRow, `${w}: ba con số một hàng`).toBe(true);
        expect(m.price, `${w}: giá lớn`).toBeGreaterThanOrEqual(m.body * 1.8);
        expect(m.dayColor).toBe(m.gold);
        expect(m.noScroll).toBe(true);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const lead = await page.locator('#dealer .section-lead').evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
    expect(lead).toBe(2);
    await page.goto('/tuyen-dai-ly.html');
    await page.waitForLoadState('networkidle');
    // 02/01/2027: bốn thẻ Quyền lợi thành bảng năm dòng: mọi tên quyền lợi nằm một dòng, cột nội dung thẳng một mép trái
    const bang = await page.locator('.term-list > .term').evaluateAll((rows) => rows.map((r) => {
        const dt = r.querySelector('dt'), dd = r.querySelector('dd');
        return { dong: Math.round(dt.getBoundingClientRect().height / parseFloat(getComputedStyle(dt).lineHeight)), x: Math.round(dd.getBoundingClientRect().left), phai: dt.getBoundingClientRect().right < dd.getBoundingClientRect().left };
    }));
    expect(bang).toHaveLength(5);
    expect(bang.map((r) => r.dong), 'tên quyền lợi một dòng').toEqual([1, 1, 1, 1, 1]);
    expect(new Set(bang.map((r) => r.x)).size, 'cột nội dung thẳng một mép').toBe(1);
    expect(bang.every((r) => r.phai)).toBe(true);
});

// ===================================
// 19/12/2026 — CẢNH MỞ HỘP (mở đầu trang chủ): năm màn, ảnh thật, máy quay có quán tính, bản tĩnh khi giảm chuyển động
// ===================================
test('Mở hộp: lớp .motion gắn trước lần vẽ đầu (script nhỏ đứng trước CSS), cuộn xuống đi đủ năm màn theo thứ tự, cuộn lên thì lùi', async ({ page }) => {
    const html = await (await page.request.get('/')).text();
    const head = html.slice(0, html.indexOf('</head>'));
    expect(head.indexOf('/chuyen-dong.js'), 'có script gắn lớp chuyển động').toBeGreaterThan(-1);
    expect(head.indexOf('/chuyen-dong.js'), 'script đứng trước CSS').toBeLessThan(head.search(/<link[^>]+stylesheet/));
    expect(head).not.toMatch(/<script src="\/chuyen-dong\.js"[^>]*(async|defer|type="module")/);
    for (const [w, h] of [[1280, 800], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await expect(page.locator('#hero')).toHaveAttribute('data-mode', 'live');
        expect(await page.evaluate(() => document.documentElement.classList.contains('motion'))).toBe(true);
        const seen = [];
        // Lớp ảnh đang hiện ở mỗi màn: túi + hộp + lọ (mở đầu, chào giá), hộp mở (Hộp, Lọ), viên nang (Viên nang)
        const want = { 0: 'tui', 1: 'hop', 2: 'hop', 3: 'vien', 4: 'tui' };
        for (const p of [0, 0.3, 0.56, 0.8, 1]) {
            await scrollUnbox(page, p);
            const r = await page.evaluate(() => {
                const root = document.getElementById('hero');
                const shown = [...root.querySelectorAll('.unbox-layer')].filter((l) => Number(getComputedStyle(l).opacity) > 0.9).map((l) => l.dataset.layer);
                return { beat: Number(root.dataset.beat), current: [...root.querySelectorAll('.unbox-beat.is-current')].map((b) => Number(b.dataset.beat)), shown };
            });
            seen.push(r.beat);
            expect(r.current, `${w} @${p}`).toEqual([r.beat]);
            expect(r.shown, `${w} @${p}: lớp ảnh`).toEqual([want[r.beat]]);
        }
        expect(seen, `${w}`).toEqual([0, 1, 2, 3, 4]);
        await scrollUnbox(page, 0.3);
        await expect(page.locator('#hero .unbox-beat.is-current')).toHaveAttribute('data-beat', '1');
    }
});

test('Mở hộp: lần mở trang đầu chỉ tải ảnh đầu; ba ảnh còn lại tải khi bắt đầu cuộn; lăn chuột một nấc thì máy quay lướt liền một mạch sang màn kế (không đứng rồi giật)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const imgs = [];
    page.on('request', (r) => { if (r.resourceType() === 'image' && /that-(hop-mo|lo-|vien-nang)/.test(r.url())) imgs.push(r.url()); });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    expect(imgs, 'chưa cuộn: chưa tải ảnh hộp mở / lọ / viên nang').toEqual([]);
    await page.mouse.move(640, 400);
    await page.evaluate(() => {
        window.__s = []; const root = document.getElementById('hero');
        const tick = () => { window.__s.push([window.scrollY, Number(root.dataset.progress)]); window.__raf = requestAnimationFrame(tick); };
        tick();
    });
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(1800);
    expect(await page.locator('#hero').getAttribute('data-beat'), 'một nấc = sang màn Hộp').toBe('1');
    const s = await page.evaluate(() => { cancelAnimationFrame(window.__raf); return window.__s; });
    expect(imgs.some((u) => /that-hop-mo/.test(u)), 'đã cuộn: tải ảnh hộp mở').toBe(true);
    // Lúc trang đang trượt: phần lớn khung hình máy quay đều nhích
    const moving = s.map((r, i) => (i ? r[0] !== s[i - 1][0] : false));
    const a = moving.indexOf(true); const b = moving.lastIndexOf(true);
    const steps = s.slice(a, b + 1).map((r, i, arr) => (i ? Math.abs(r[1] - arr[i - 1][1]) : 0)).slice(1);
    const still = steps.filter((d) => d === 0).length;
    expect(still / steps.length, `${still}/${steps.length} khung máy quay đứng yên`).toBeLessThan(0.1);
});

test('Mở hộp: giảm chuyển động → bản tĩnh: không .motion, cảnh không kéo dài, năm khối chữ + ảnh xếp dọc, 0 requestAnimationFrame của cảnh', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => document.documentElement.classList.contains('motion'))).toBe(false);
    await expect(page.locator('#hero')).toHaveAttribute('data-mode', 'static');
    const beats = await page.locator('#hero .unbox-beat').evaluateAll((bs) => bs.map((b) => ({ o: getComputedStyle(b).visibility, h: b.getBoundingClientRect().height })));
    expect(beats).toHaveLength(5);
    for (const b of beats) { expect(b.o).toBe('visible'); expect(b.h).toBeGreaterThan(40); }
    await expect(page.locator('#hero .unbox-fig img:visible')).toHaveCount(3);
    await expect(page.locator('#hero .unbox-beat--offer a[href^="tel:"]')).toBeVisible();
    expect(await page.locator('#hero .unbox-stage').evaluate((el) => getComputedStyle(el).position)).toBe('relative');
    await context.close();
});

// ===================================
// 19/12/2026 — GIAO DIỆN SÁNG / TỐI: nút ở header mọi trang, nhớ lựa chọn, gắn trước lần vẽ đầu, chữ đủ tương phản
// ===================================
// Độ tương phản WCAG giữa hai màu đọc từ getComputedStyle. Màu pha (color-mix) trả về dạng "color(srgb 0.9 …)", nên đổi
// mọi màu sang 0–255 bằng cách tô một điểm ảnh trên canvas rồi đọc lại.
const contrastFn = () => {
    window.__rgb = (c) => {
        const cv = document.createElement('canvas'); cv.width = 1; cv.height = 1;
        const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillStyle = c; x.fillRect(0, 0, 1, 1);
        return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    window.__contrast = (fg, bg) => {
        const L = (c) => { const [r, g, b] = window.__rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const a = L(fg); const b = L(bg);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
};

test('Sáng / Tối: nút có ở header cả 7 trang (vùng bấm ≥ 44px, role switch), script gắn giao diện đứng trước CSS; mặc định giao diện Tối', async ({ page }) => {
    for (const path of PAGES) {
        const html = await (await page.request.get(path)).text();
        const head = html.slice(0, html.indexOf('</head>'));
        expect(head.indexOf('/giao-dien.js'), `${path}: có script giao diện`).toBeGreaterThan(-1);
        expect(head.indexOf('/giao-dien.js'), `${path}: script đứng trước CSS`).toBeLessThan(head.search(/<link[^>]+stylesheet/));
        await page.goto(path);
        const t = page.locator('#siteHeader #themeToggle');
        await expect(t, path).toHaveCount(1);
        await expect(t).toHaveAttribute('role', 'switch');
        await expect(t).toHaveAttribute('aria-checked', 'false');
        await expect(t).toHaveAttribute('aria-label', 'Giao diện sáng');
        const box = await t.boundingBox();
        expect(box.height, path).toBeGreaterThanOrEqual(44);
        expect(box.width, path).toBeGreaterThanOrEqual(44);
        expect(await page.evaluate(() => document.documentElement.dataset.theme || 'dark'), path).toBe('dark');
    }
});

test('Sáng / Tối: bấm (hoặc phím cách) là đổi cả trang, nhớ sang trang khác và lần mở sau; màu thanh trình duyệt theo nền', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const t = page.locator('#themeToggle');
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const dark = await bg();
    await t.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(t).toHaveAttribute('aria-checked', 'true');
    await expect.poll(bg).not.toBe(dark);
    expect(await page.evaluate(() => localStorage.getItem('giao-dien'))).toBe('sang');
    expect(await page.locator('meta[name="theme-color"]').getAttribute('content')).toMatch(/#F5EFE6/i);
    // Sang trang khác và tải lại: vẫn Sáng ngay từ khung đầu (data-theme có trước khi CSS áp dụng)
    await page.goto('/tuyen-dai-ly.html');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('#themeToggle')).toHaveAttribute('aria-checked', 'true');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    // Phím cách trên nút: về Tối
    await page.locator('#themeToggle').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('giao-dien'))).toBe('toi');
});

test('Sáng: lần mở đầu không chớp nền tối (giao diện gắn trước lần vẽ đầu tiên)', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('giao-dien', 'sang'); } catch (e) { /* */ } });
    const page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
    // Ghi màu nền ở thời điểm sớm nhất có thể: ngay khi <body> xuất hiện
    await page.addInitScript(() => {
        new MutationObserver((_, obs) => {
            if (document.body) { window.__firstTheme = document.documentElement.dataset.theme; obs.disconnect(); }
        }).observe(document, { childList: true, subtree: true }); // lúc init script chạy chưa có <html>: theo dõi cả document
    });
    await page.goto('/');
    expect(await page.evaluate(() => window.__firstTheme)).toBe('light');
    // data-theme có trước cả <body> → khi CSS áp dụng lần đầu đã là giao diện Sáng (không có khung nền tối nào)
    await ctx.close();
});

test('Sáng: chữ chính, chữ phụ, chữ mờ, chữ vàng, "Duy Đức", nút đều đủ tương phản trên nền ngà (≥ 4,5 : 1; chữ lớn ≥ 3 : 1)', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('giao-dien', 'sang'); } catch (e) { /* */ } });
    const page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
    await page.addInitScript(contrastFn);
    for (const path of ['/', '/tuyen-dai-ly.html', '/cau-chuyen.html']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const r = await page.evaluate(() => {
            const bg = getComputedStyle(document.body).backgroundColor;
            const probe = (v) => { const d = document.createElement('span'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
            const out = {};
            for (const v of ['--text-primary', '--text-secondary', '--text-muted', '--accent-text', '--accent-strong']) out[v] = window.__contrast(probe(v), bg);
            out.brand = window.__contrast(getComputedStyle(document.querySelector('.nav-logo .brand-accent')).color, bg);
            const btn = document.querySelector('main .btn-primary');
            out.btn = btn ? window.__contrast(getComputedStyle(btn).color, getComputedStyle(btn).backgroundImage.match(/rgba?\([^)]+\)/g)?.pop() || getComputedStyle(btn).backgroundColor) : 99;
            return out;
        });
        for (const [k, v] of Object.entries(r)) expect(v, `${path} ${k}: ${v.toFixed(2)}`).toBeGreaterThanOrEqual(k === 'brand' ? 3 : 4.5);
    }
    await ctx.close();
});

test('Sáng: các mục màu không còn mảng tối — cảnh đỏ thẫm thành dải kem lụa, cảnh vàng giữ vàng với chữ tối; Tối không đổi', async ({ browser }) => {
    for (const theme of ['dark', 'light']) {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        if (theme === 'light') await ctx.addInitScript(() => { try { localStorage.setItem('giao-dien', 'sang'); } catch (e) { /* */ } });
        const page = await ctx.newPage();
        await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
        await page.addInitScript(contrastFn);
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        const r = await page.evaluate(() => {
            const lum = (c) => { const [r, g, b] = window.__rgb(c); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
            const contact = getComputedStyle(document.getElementById('partnership')).backgroundColor;
            const use = getComputedStyle(document.getElementById('use')).backgroundColor;
            const label = document.querySelector('#partnershipForm label');
            return { contact: lum(contact), use: lum(use), useText: window.__contrast(getComputedStyle(document.getElementById('useTitle')).color, use), label: window.__contrast(getComputedStyle(label).color, contact) };
        });
        if (theme === 'light') expect(r.contact, 'mục Liên hệ sáng').toBeGreaterThan(0.75);
        else expect(r.contact, 'mục Liên hệ đỏ thẫm').toBeLessThan(0.2);
        expect(r.useText, `${theme}: chữ trên nền vàng`).toBeGreaterThanOrEqual(4.5);
        expect(r.label, `${theme}: nhãn form trên nền mục Liên hệ`).toBeGreaterThanOrEqual(4.5);
        await ctx.close();
    }
});

// ===================================
// 19/12/2026 — NÚT NỔI ZALO: biểu tượng Zalo đúng màu thương hiệu (anh Kha yêu cầu), phân biệt rõ với nút Gọi
// ===================================
test('nút nổi Zalo: nền xanh Zalo #0068FF, bong bóng trắng có chữ "Zalo", khác hẳn nút Gọi vàng; hai giao diện như nhau', async ({ browser }) => {
    for (const theme of ['toi', 'sang']) {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
        await ctx.addInitScript((t) => { try { localStorage.setItem('giao-dien', t); } catch (e) { /* */ } }, theme);
        const page = await ctx.newPage();
        await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
        for (const path of ['/', '/tuyen-dai-ly.html', '/cau-chuyen.html']) {
            await page.goto(path);
            const zalo = page.locator('#cwZalo');
            await expect(zalo).toHaveAttribute('href', 'https://zalo.me/0903940171');
            await expect(zalo).toHaveAttribute('aria-label', 'Nhắn Zalo 0903.940.171');
            await expect(zalo.locator('svg.zalo-icon text')).toHaveText('Zalo');
            const c = await page.evaluate(() => {
                const z = document.getElementById('cwZalo');
                return {
                    bg: getComputedStyle(z).backgroundColor,
                    bubble: getComputedStyle(z.querySelector('.zalo-bubble')).fill,
                    word: getComputedStyle(z.querySelector('.zalo-word')).fill,
                    call: getComputedStyle(document.getElementById('cwCall')).backgroundColor,
                };
            });
            expect(c.bg, `${theme} ${path}`).toBe('rgb(0, 104, 255)');
            expect(c.bubble).toBe('rgb(255, 255, 255)');
            expect(c.word).toBe('rgb(0, 104, 255)');
            expect(c.call).not.toBe(c.bg);
        }
        await ctx.close();
    }
    // Màu Zalo chỉ dùng cho nút này (ngoại lệ ngoài bảng màu, CLAUDE.md)
    const fs = await import('node:fs');
    for (const f of fs.readdirSync('src/css')) {
        const css = fs.readFileSync(`src/css/${f}`, 'utf8');
        const uses = [...css.matchAll(/var\(--zalo-(blue|white)\)/g)].length;
        if (f === 'layout.css') expect(uses).toBeGreaterThan(0);
        else expect(uses, f).toBe(0);
    }
});

test('19/12 polish cảnh Mở hộp: cỡ trung — nhãn trên tiêu đề, hai nút cùng bề rộng, giá một dòng, bộ quà có lề; 1280 — hai nút màn chào giá một hàng', async ({ page }) => {
    for (const [w, h] of [[680, 960], [813, 1122], [768, 1024], [1026, 1071]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        await waitAnimations(page);
        const a = await page.evaluate(() => {
            const r = (s) => document.querySelector(s).getBoundingClientRect();
            const btns = [...document.querySelectorAll('.unbox-beat--hero .btn-row .btn')].map((b) => b.getBoundingClientRect());
            const tui = r('.unbox-move[data-shot="tui"] img');
            return { kicker: r('.unbox-beat--hero .hero-kicker').bottom, title: r('#heroTitle').top, kickerH: r('.unbox-beat--hero .hero-kicker').height, widths: btns.map((b) => Math.round(b.width)), left: tui.left, right: innerWidth - tui.right };
        });
        expect(a.kicker, `${w}: nhãn nằm trên tiêu đề`).toBeLessThanOrEqual(a.title + 1);
        expect(a.kickerH, `${w}: nhãn một dòng`).toBeLessThan(30);
        expect(new Set(a.widths).size, `${w}: hai nút ${a.widths}`).toBe(1);
        expect(a.left, `${w}: lề trái bộ quà`).toBeGreaterThanOrEqual(16);
        expect(a.right, `${w}: lề phải bộ quà`).toBeGreaterThanOrEqual(16);
        await scrollUnbox(page, 1);
        const o = await page.evaluate(() => {
            const p = document.querySelector('.unbox-beat--offer .offer-price');
            const btns = [...document.querySelectorAll('.unbox-beat--offer .btn-row .btn')].map((b) => Math.round(b.getBoundingClientRect().width));
            return { lines: Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).fontSize)), widths: btns };
        });
        expect(o.lines, `${w}: giá một dòng`).toBeLessThanOrEqual(1);
        expect(new Set(o.widths).size, `${w}: hai nút màn chào giá ${o.widths}`).toBe(1);
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await scrollUnbox(page, 1);
    const tops = await page.locator('.unbox-beat--offer .btn-row .btn').evaluateAll((bs) => bs.map((b) => Math.round(b.getBoundingClientRect().top)));
    expect(new Set(tops).size, `1280: hai nút một hàng ${tops}`).toBe(1);
});

// ===================================
// 21/12/2026 — đuôi chữ tiêu đề không bị cắt; nút nổi ở ba màn giữa cảnh Mở hộp (màn hẹp); máy tính không che chữ
// ===================================
test('tiêu đề h2 hiện xong không còn mask / clip-path (đuôi chữ "g" trong "Ngày hai viên" không bị cắt)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    for (const id of ['useTitle', 'dealerTitle']) {
        await page.locator('#' + id).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await expect(page.locator('#' + id)).toHaveClass(/is-visible/);
        await page.waitForTimeout(1500); // hiệu ứng mở màn 1,2 giây chạy xong
        const st = await page.locator('#' + id).evaluate((el) => { const cs = getComputedStyle(el); return { mask: cs.maskImage || cs.webkitMaskImage || 'none', clip: cs.clipPath }; });
        expect(st.mask, id).toBe('none');
        expect(st.clip, id).toBe('none');
    }
});

test('màn 390: cảnh Mở hộp — nút nổi ẩn ở màn đầu và màn chào giá (đã có nút Gọi / Zalo), hiện ở màn Hộp, Lọ, Viên nang', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const fab = page.locator('.fab');
    await expect(fab).toBeHidden();
    for (const p of [0.3, 0.56, 0.8]) {
        await scrollUnbox(page, p);
        await expect(fab, `p=${p}`).toBeVisible();
    }
    await scrollUnbox(page, 1);
    await expect(fab, 'màn chào giá').toBeHidden();
});

test('biểu tượng trong vòng vàng (khung Gọi điện / Nhắn Zalo) không bị cắt góc: thẻ svg không bo tròn, không cắt phần tràn', async ({ page }) => {
    await page.goto('/');
    const icons = await page.locator('#partnership .contact-line svg').evaluateAll((ss) => ss.map((s) => { const cs = getComputedStyle(s); return { radius: cs.borderTopLeftRadius, overflow: cs.overflow, w: s.getBoundingClientRect().width }; }));
    expect(icons).toHaveLength(2);
    for (const i of icons) {
        expect(i.radius).toBe('0px');
        expect(i.overflow).toBe('visible');
        expect(i.w).toBeGreaterThanOrEqual(44); // vòng 44px (điện thoại) – 54px (màn rộng)
    }
    // Không còn chỗ nào bo tròn chính thẻ svg có lề trong (cách làm cắt góc hình vẽ)
    const bad = await page.evaluate(() => [...document.querySelectorAll('svg')].filter((s) => { const cs = getComputedStyle(s); return parseFloat(cs.paddingTop) > 0 && parseFloat(cs.borderTopLeftRadius) > 0 && cs.overflow !== 'visible'; }).map((s) => s.className.baseVal || s.parentElement.className));
    expect(bad).toEqual([]);
});

// ===================================
// 01/01/2027 — MÀN CẢM ỨNG: MỖI LẦN VUỐT MỘT MÀN (anh Kha: "lực vuốt bình thường so với nội dung hiển thị ra nó bị trượt nhau")
// Cảnh Mở hộp (5 màn) → vòng đời (4 bước) → Cách dùng → Đại lý: mỗi màn là một điểm dừng bắt buộc (CSS scroll-snap).
// ===================================
const touchPage = async (browser, size = { width: 390, height: 844 }) => {
    const ctx = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com|\/_vercel\//, (route) => route.fulfill({ status: 200, body: '' }));
    return { ctx, page };
};
const pagedState = (page) => page.evaluate(() => ({
    y: Math.round(window.scrollY),
    beat: Number(document.getElementById('hero').dataset.beat),
    progress: Number(document.getElementById('hero').dataset.progress),
    life: Number(document.getElementById('process').dataset.scene),
}));

test('từng màn: màn cảm ứng có lớp .paged + scroll-snap bắt buộc; cuộn tới chỗ bất kỳ thì trang về điểm dừng gần nhất, mỗi điểm dừng đúng một màn chữ', async ({ browser }) => {
    const { ctx, page } = await touchPage(browser);
    const html = await (await page.request.get('/')).text();
    expect(html.match(/class="snap-stop"/g), 'điểm dừng có sẵn trong HTML (5 màn Mở hộp + 4 bước vòng đời)').toHaveLength(9);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(600);
    const g = await page.evaluate(() => {
        const top = (id) => Math.round(document.getElementById(id).getBoundingClientRect().top + window.scrollY);
        return { paged: document.documentElement.classList.contains('paged'), snap: getComputedStyle(document.documentElement).scrollSnapType, step: window.innerHeight * 0.64, head: document.getElementById('siteHeader').offsetHeight, life: top('process'), use: top('use'), voice: top('voice'), dealer: top('dealer') };
    });
    expect(g.paged).toBe(true);
    expect(g.snap).toBe('y mandatory');
    expect((await pagedState(page)).y, 'mở trang: đứng ở đầu trang (không bị kéo xuống điểm dừng khác)').toBe(0);
    // Cảnh Mở hộp: năm điểm dừng cách nhau một bước; lệch ±35% bước vẫn về đúng điểm đó
    for (let k = 0; k < 5; k += 1) {
        for (const off of [-0.35, 0.35]) {
            const want = Math.round(k * g.step);
            await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), Math.max(0, want + off * g.step));
            await expect.poll(async () => Math.abs((await pagedState(page)).y - want), { timeout: 4000 }).toBeLessThanOrEqual(2);
        }
        await expect.poll(async () => (await pagedState(page)).beat, { timeout: 4000 }).toBe(k);
        await expect(page.locator('#hero .unbox-beat.is-current')).toHaveAttribute('data-beat', String(k));
    }
    // Vòng đời: bốn điểm dừng, mỗi điểm một bước; rồi tới Cách dùng và Đại lý
    for (let k = 0; k < 4; k += 1) {
        const want = Math.round(g.life - g.head + k * g.step);
        await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), want + 0.3 * g.step * (k % 2 ? 1 : -1));
        await expect.poll(async () => Math.abs((await pagedState(page)).y - want), { timeout: 4000 }).toBeLessThanOrEqual(2);
        await expect.poll(async () => (await pagedState(page)).life, { timeout: 4000 }).toBe(k + 1);
    }
    for (const id of ['use', 'voice', 'dealer']) {
        await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), g[id] - g.head - 120);
        await expect.poll(async () => Math.abs((await pagedState(page)).y - (g[id] - g.head)), { timeout: 4000 }).toBeLessThanOrEqual(2);
    }
    await ctx.close();
});

test('từng màn: vuốt thật bằng cử chỉ cảm ứng — vuốt vừa hay vuốt rất mạnh cũng chỉ đi đúng một màn; vuốt ngược thì lùi một màn', async ({ playwright }) => {
    // Chrome đầy đủ (đi kèm "npx playwright install chromium"): bản rút gọn các test khác dùng không có quán tính sau khi nhả tay,
    // nên vuốt mạnh hay nhẹ đều như nhau và không bao giờ thấy lỗi lướt qua màn.
    const browser = await playwright.chromium.launch({ channel: 'chromium' });
    const { ctx, page } = await touchPage(browser);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(600);
    const cdp = await ctx.newCDPSession(page);
    // Ngón tay thật: chạm → kéo đúng nhịp thời gian (120 lần / giây) → nhả khi đang còn đà (dist > 0: vuốt lên; speed: px / giây).
    // Không chờ trình duyệt trả lời từng bước, vì chờ thì cú vuốt chậm lại và mất đà.
    // Không dùng Input.synthesizeScrollGesture: trên Windows lệnh đó không cuộn được trang nào, kể cả trang trắng.
    const swipe = async (from, dist, speed) => {
        const ms = (Math.abs(dist) / speed) * 1000;
        const steps = Math.max(4, Math.round(ms / 8));
        const sent = [];
        const touch = (type, y) => sent.push(cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === null ? [] : [{ x: 195, y }] }));
        await page.evaluate(() => { window.__last = null; });
        const start = performance.now();
        touch('touchStart', from);
        for (let i = 1; i <= steps; i += 1) {
            while (performance.now() < start + (ms * i) / steps) await new Promise((r) => setTimeout(r, 1));
            touch('touchMove', from - (dist * i) / steps);
        }
        touch('touchEnd', null);
        await Promise.all(sent);
        // Chờ trang trượt xong và máy quay đứng yên 0,4 giây (máy chậm thì chờ lâu hơn, không đoán một con số)
        await page.waitForFunction(() => {
            const now = [window.scrollY, document.getElementById('hero').dataset.progress, document.getElementById('hero').dataset.beat, document.getElementById('process').dataset.scene].join('|');
            if (window.__last !== now) { window.__last = now; window.__since = performance.now(); }
            return performance.now() - window.__since > 400;
        }, null, { polling: 50, timeout: 6000 });
    };
    const fling = (dist, speed) => swipe(780, dist, speed);
    const seen = [(await pagedState(page)).beat];
    for (const [dist, speed] of [[350, 2500], [700, 9000], [400, 3000], [700, 9000]]) {
        await fling(dist, speed);
        seen.push((await pagedState(page)).beat);
    }
    expect(seen, 'mỗi cú vuốt một màn, không lướt qua màn nào').toEqual([0, 1, 2, 3, 4]);
    // Vuốt mạnh tiếp: sang bước 1 của vòng đời, rồi từng bước
    const life = [];
    for (let i = 0; i < 3; i += 1) {
        await fling(700, 9000);
        life.push((await pagedState(page)).life);
    }
    expect(life).toEqual([1, 2, 3]);
    // Mạnh nữa: hết vòng đời → Cách dùng → Đại lý, mỗi mục dừng đúng ở đầu mục (tiêu đề không khuất dưới header)
    const offTop = (id) => page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)), id);
    await fling(700, 9000);
    expect((await pagedState(page)).life).toBe(4);
    for (const id of ['use', 'voice', 'dealer']) {
        await fling(700, 9000);
        expect(Math.abs(await offTop(id)), `${id}: dừng ở đầu mục`).toBeLessThanOrEqual(2);
    }
    // Vuốt ngược (kéo xuống) mạnh: lùi đúng một màn mỗi lần
    for (const id of ['voice', 'use']) {
        await swipe(100, -700, 9000);
        expect(Math.abs(await offTop(id)), `${id}: lùi một màn`).toBeLessThanOrEqual(2);
    }
    for (const step of [4, 3, 2]) {
        await swipe(100, -700, 9000);
        expect((await pagedState(page)).life).toBe(step);
    }
    // Trang đứng yên: mọi điểm dừng bật lại, menu và link tới được mọi mục
    await expect(page.locator('.snap-off, .snap-next')).toHaveCount(0);
    await browser.close();
});

test('từng màn: link "Chi tiết" ở màn chào giá mở tờ Chi tiết (cuộn tự do bên trong), đóng tờ thì về lại màn chào giá; neo /#product dừng ở màn chào giá', async ({ browser }) => {
    const { ctx, page } = await touchPage(browser);
    await page.goto('/#product');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(900);
    const offer = await pagedState(page);
    expect(offer.beat).toBe(4);
    expect(offer.progress).toBeGreaterThanOrEqual(0.99);
    // Thanh "Chi tiết sản phẩm" đang đóng không chiếm chỗ; link nằm cùng hàng với giá theo ngày
    expect(Math.round((await page.locator('#product').boundingBox()).height)).toBe(0);
    const link = page.locator('.offer-more');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('aria-label', 'Chi tiết sản phẩm');
    const row = await page.evaluate(() => { const a = document.querySelector('.offer-more').getBoundingClientRect(); const d = document.getElementById('productPerDay').getBoundingClientRect(); return { sameRow: Math.abs((a.top + a.bottom) / 2 - (d.top + d.bottom) / 2) <= 6, tap: a.height, dayLines: Math.round(d.height / parseFloat(getComputedStyle(document.getElementById('productPerDay')).lineHeight)) }; });
    expect(row.sameRow).toBe(true);
    expect(row.tap, 'vùng bấm ≥ 44px').toBeGreaterThanOrEqual(44);
    expect(row.dayLines).toBe(1);
    await link.tap();
    await expect(page.locator('#product .product-details')).toHaveAttribute('open', '');
    await expect.poll(async () => Math.round((await page.locator('#product').boundingBox()).y), { timeout: 4000 }).toBeLessThanOrEqual(70);
    await expect(page.locator('#productCapsules')).toBeVisible();
    // Trong tờ: cuộn tự do, không bị kéo về điểm dừng
    const y0 = (await pagedState(page)).y;
    await page.evaluate(() => window.scrollBy({ top: 430, behavior: 'instant' }));
    await page.waitForTimeout(700);
    expect(Math.abs((await pagedState(page)).y - (y0 + 430))).toBeLessThanOrEqual(2);
    // Đóng tờ → về màn chào giá
    await page.locator('#product summary').evaluate((el) => el.click());
    await expect.poll(async () => Math.abs((await pagedState(page)).y - offer.y), { timeout: 4000 }).toBeLessThanOrEqual(2);
    await expect(page.locator('#hero .unbox-beat--offer')).toHaveClass(/is-current/);
    await ctx.close();
});

test('từng màn: máy tính (chuột) không dùng .paged / scroll-snap của màn cảm ứng mà dùng lớp .stepped (mỗi lần lăn một cảnh), tờ Chi tiết cũng mở từ link "Chi tiết"; điện thoại xoay ngang màn thấp dùng bản xếp dọc', async ({ page, browser }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const d = await page.evaluate(() => ({ paged: document.documentElement.classList.contains('paged'), stepped: document.documentElement.classList.contains('stepped'), snap: getComputedStyle(document.documentElement).scrollSnapType, stops: [...document.querySelectorAll('.snap-stop')].filter((s) => getComputedStyle(s).display !== 'none').length }));
    expect(d).toEqual({ paged: false, stepped: true, snap: 'none', stops: 0 });
    await scrollUnbox(page, 1);
    await expect(page.locator('.offer-more')).toBeVisible();
    await expect(page.locator('#product summary')).toBeHidden();
    const { ctx, page: land } = await touchPage(browser, { width: 844, height: 390 });
    await land.goto('/');
    await land.waitForLoadState('networkidle');
    const s = await land.evaluate(() => ({ motion: document.documentElement.classList.contains('motion'), paged: document.documentElement.classList.contains('paged'), hero: document.getElementById('hero').dataset.mode, life: document.getElementById('process').dataset.mode, over: document.documentElement.scrollWidth - window.innerWidth }));
    expect(s).toEqual({ motion: false, paged: false, hero: 'static', life: 'static', over: 0 });
    expect(await land.evaluate(() => document.documentElement.classList.contains('stepped')), 'bản tĩnh: cuộn thường').toBe(false);
    await expect(land.locator('#hero .unbox-beat')).toHaveCount(5);
    await ctx.close();
});

// ===================================
// 01/01/2027 — MÁY TÍNH: MỖI LẦN LĂN MỘT CẢNH (anh Kha: "chuyển cảnh không phụ thuộc con lăn, khi lăn thì qua cảnh mượt mà")
// Mở hộp (5 màn) → vòng đời (4 bước) → Cách dùng → Đại lý: lăn chuột, bàn rê, phím đều đi từng cảnh một nhịp cố định.
// ===================================
const stepStops = (page) => page.evaluate(() => {
    const top = (el) => el.getBoundingClientRect().top + window.scrollY;
    const hero = document.getElementById('hero'); const hs = hero.querySelector('.unbox-stage');
    const life = document.getElementById('process'); const ls = life.querySelector('.life-stage');
    const head = parseFloat(getComputedStyle(hs).top);
    return [...[0, 0.41, 0.605, 0.82, 1].map((p) => top(hero) - head + (hero.offsetHeight - hs.offsetHeight) * p),
        ...[0, 0.375, 0.625, 0.875].map((p) => top(life) - head + (life.offsetHeight - ls.offsetHeight) * p),
        ...['use', 'voice', 'dealer'].map((id) => top(document.getElementById(id)) - head)].map(Math.round);
});
const stepAt = (page, stops) => page.evaluate((st) => st.findIndex((v) => Math.abs(v - window.scrollY) <= 2), stops);
// Gửi các nấc lăn [lúc (ms), deltaY] đúng nhịp thật, không chờ trình duyệt trả lời từng nấc (chờ thì nhịp lăn bị giãn ra)
const roll = async (cdp, ticks) => {
    const sent = []; const t0 = performance.now();
    for (const [at, dy] of ticks) {
        while (performance.now() - t0 < at) await new Promise((r) => setTimeout(r, 1));
        sent.push(cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 640, y: 400, deltaX: 0, deltaY: dy }));
    }
    await Promise.all(sent);
};
// Chờ trang và máy quay đứng yên 0,35 giây
const stepStill = async (page) => {
    await page.evaluate(() => { window.__last = null; });
    await page.waitForFunction(() => {
        const now = [window.scrollY, document.getElementById('hero').dataset.progress, document.getElementById('process').style.getPropertyValue('--life-p')].join('|');
        if (window.__last !== now) { window.__last = now; window.__since = performance.now(); }
        return performance.now() - window.__since > 350;
    }, null, { polling: 50, timeout: 6000 });
};
const stepPage = async (page) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);
    await page.mouse.move(640, 400);
    return { cdp: await page.context().newCDPSession(page), stops: await stepStops(page) };
};
const toTop = async (page) => { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await stepStill(page); };

test('từng cảnh (máy tính): lăn một nấc, lăn một hơi 8 nấc hay vuốt bàn rê đều sang đúng một cảnh, thời gian chuyển cảnh như nhau; phím ↓ / Space / Page Up cũng đi từng cảnh', async ({ page }) => {
    const { cdp, stops } = await stepPage(page);
    const time = async (ticks) => {
        await toTop(page);
        const t0 = Date.now();
        await roll(cdp, ticks);
        await stepStill(page);
        return { ms: Date.now() - t0, at: await stepAt(page, stops), beat: await page.locator('#hero').getAttribute('data-beat') };
    };
    const one = await time([[0, 100]]);
    const slow = await time([[0, 100], [90, 100], [180, 100]]);
    const burst = await time(Array.from({ length: 8 }, (_, i) => [i * 40, 100]));
    // Bàn rê: một cú vuốt, đà trượt 1,5 giây với nấc nhỏ dần
    const pad = await time(Array.from({ length: 94 }, (_, i) => [i * 16, Math.max(1, Math.round(60 * Math.exp(-(i * 16) / 350)))]));
    for (const [name, r] of Object.entries({ one, slow, burst, pad })) {
        expect(r.at, `${name}: dừng đúng cảnh 2`).toBe(1);
        expect(r.beat, `${name}: chữ màn Hộp`).toBe('1');
    }
    // Chuyển cảnh không phụ thuộc con lăn: một nấc, ba nấc chậm hay tám nấc nhanh đều mất chừng ấy thời gian
    expect(Math.max(one.ms, slow.ms, burst.ms) - Math.min(one.ms, slow.ms, burst.ms), JSON.stringify({ one: one.ms, slow: slow.ms, burst: burst.ms })).toBeLessThan(350);
    expect(one.ms).toBeLessThan(2200);
    // Phím
    await toTop(page);
    const keys = [];
    for (const k of ['ArrowDown', 'Space', 'PageDown', 'PageUp']) { await page.keyboard.press(k); await stepStill(page); keys.push(await stepAt(page, stops)); }
    expect(keys).toEqual([1, 2, 3, 2]);
});

test('từng cảnh (máy tính): lăn từng nấc đi hết 12 cảnh theo thứ tự rồi cuộn tự do dưới mục Đại lý; lăn ngược lùi từng cảnh; cảnh đang chuyển mà lăn thêm thì không nhảy cóc', async ({ page }) => {
    test.setTimeout(60000);
    const { cdp, stops } = await stepPage(page);
    const seen = [await stepAt(page, stops)];
    for (let i = 0; i < 11; i += 1) { await roll(cdp, [[0, 100]]); await stepStill(page); seen.push(await stepAt(page, stops)); }
    expect(seen).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(await page.locator('#process').getAttribute('data-scene'), 'qua đủ bốn bước vòng đời').toBe('4');
    // Dưới mục Đại lý: cuộn thường, mỗi nấc đi đúng quãng của trình duyệt
    await roll(cdp, [[0, 100]]);
    await stepStill(page);
    const free = await page.evaluate(() => window.scrollY);
    expect(free).toBeGreaterThan(stops[11] + 50);
    expect(free).toBeLessThan(stops[11] + 200);
    // Lăn ngược: về lại mục Đại lý rồi lùi từng cảnh
    const back = [];
    for (let i = 0; i < 4; i += 1) { await roll(cdp, [[0, -100]]); await stepStill(page); back.push(await stepAt(page, stops)); }
    expect(back).toEqual([11, 10, 9, 8]);
    // Đang chuyển cảnh mà lăn thêm (0,4 giây sau): vẫn chỉ đi một cảnh
    await roll(cdp, [[0, -100], [40, -100], [400, -100], [440, -100]]);
    await stepStill(page);
    expect(await stepAt(page, stops)).toBe(7);
    // Menu vẫn nhảy thẳng tới mục, dừng đúng chỗ của cảnh
    await page.evaluate(() => { window.location.hash = '#use'; });
    await stepStill(page);
    expect(await stepAt(page, stops)).toBe(9);
});

test('từng cảnh (máy tính): tờ Chi tiết đang mở là vùng cuộn tự do, lăn hết tờ thì sang vòng đời; cửa sổ 877 × 755 mỗi cảnh nằm trọn một màn (nút "Đọc câu chuyện", mục Cách dùng)', async ({ page }) => {
    const { cdp, stops } = await stepPage(page);
    await openSheet(page);
    const top0 = await page.evaluate(() => Math.round(document.getElementById('product').getBoundingClientRect().top));
    await roll(cdp, [[0, 100]]);
    await stepStill(page);
    const moved = top0 - await page.evaluate(() => Math.round(document.getElementById('product').getBoundingClientRect().top));
    expect(moved, 'trong tờ: một nấc cuộn một quãng thường').toBeGreaterThan(50);
    expect(moved).toBeLessThan(200);
    await page.locator('#product summary').click();
    await stepStill(page);
    expect(await stepAt(page, stops), 'đóng tờ: về màn chào giá').toBe(4);
    await page.setViewportSize({ width: 877, height: 755 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const st = await stepStops(page);
    for (const i of [5, 6, 7, 8]) {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), st[i]);
        await page.waitForTimeout(500);
        expect(await page.evaluate(() => Math.round(document.querySelector('#process .life-story').getBoundingClientRect().bottom - window.innerHeight)), `bước ${i - 4}: nút nằm trong màn`).toBeLessThanOrEqual(0);
    }
    const use = await page.evaluate(() => { const u = document.getElementById('use'); return { h: u.offsetHeight, view: window.innerHeight - document.getElementById('siteHeader').offsetHeight }; });
    expect(use.h, 'mục Cách dùng nằm trọn một màn').toBeLessThanOrEqual(use.view);
});

// ===================================
// 01/01/2027 — font tự lưu, mã QR Zalo, tờ giới thiệu in A4
// ===================================
test('font tự lưu: 7 trang không gọi Google Fonts, Noto Serif Display + Be Vietnam Pro tải từ chính web; CSP không còn mở cho Google', async ({ page }) => {
    const outside = [];
    page.on('request', (r) => { if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) outside.push(r.url()); });
    const fonts = [];
    page.on('response', (r) => { if (/\.woff2$/.test(new URL(r.url()).pathname)) fonts.push([new URL(r.url()).origin, r.status()]); });
    for (const path of PAGES) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        expect(await (await page.request.get(path)).text(), path).not.toMatch(/fonts\.(googleapis|gstatic)/);
    }
    await page.goto('/');
    await coFontThat(page);
    expect(outside).toEqual([]);
    expect(fonts.length).toBeGreaterThan(0);
    for (const [origin, status] of fonts) { expect(origin).toBe(new URL(page.url()).origin); expect(status).toBe(200); }
    expect(fs.readFileSync('vercel.json', 'utf8')).not.toMatch(/fonts\.(googleapis|gstatic)/);
});

test('mã QR Zalo ở mục Liên hệ: hiện từ 960px (vuông, tải xong, có chú thích), ẩn trên điện thoại', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const qr = page.locator('#partnership .contact-qr');
    await qr.scrollIntoViewIfNeeded();
    await expect(qr).toBeVisible();
    await expect(qr.locator('figcaption')).toHaveText('Quét để nhắn Zalo');
    // Ảnh tải kiểu lazy: chờ trình duyệt tự tải xong rồi mới đo. (Trước đây gọi decode() ngay sau khi cuộn tới; nếu gọi trước
    // khi trình duyệt kịp bắt đầu tải thì Chrome hủy lời gọi đó — test hỏng tùy nhịp máy chứ ảnh vẫn hiện bình thường.)
    await expect.poll(() => qr.locator('img').evaluate((i) => i.complete && i.naturalWidth > 0), { message: 'mã QR chưa tải xong' }).toBe(true);
    const img = await qr.locator('img').evaluate((i) => { const b = i.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), ok: i.naturalWidth > 0, alt: i.alt }; });
    expect(img).toEqual({ w: 116, h: 116, ok: true, alt: `Mã QR mở Zalo ${CONTACT.phoneDisplay}` });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('#partnership .contact-qr')).toBeHidden();
});

// 02/01/2027: chữ nằm trên ảnh nền phải đọc được. Đo bằng điểm ảnh thật: chụp cảnh khi chữ trong suốt (quầng mờ quanh chữ vẫn vẽ),
// lấy điểm ảnh xấu nhất sau từng dòng chữ (3% sáng nhất với chữ sáng, 3% tối nhất với chữ tối) rồi tính tương phản với màu chữ.
// Trình duyệt chạy test hiện ảnh nền tĩnh (không có card đồ họa); bản vẽ WebGL tối hơn ở mép nên không kém hơn bản này.
const tuongPhanTrenAnh = async (page, sels) => {
    const els = await page.evaluate((list) => {
        const out = [];
        for (const sel of list) {
            for (const el of document.querySelectorAll(sel)) {
                const cs = getComputedStyle(el);
                const rg = document.createRange();
                rg.selectNodeContents(el);
                const t = rg.getBoundingClientRect();
                if (!t.width || t.bottom < 0 || t.top > window.innerHeight || cs.visibility !== 'visible' || Number(cs.opacity) < 0.9) continue;
                const x = Math.max(0, t.left);
                const y = Math.max(0, t.top);
                // Màu pha (color-mix) trình duyệt trả về dạng "color(srgb 0.48 0.36 0.11)" (thang 0–1), màu thường là "rgb(121, 92, 28)"
                const so = cs.color.match(/[\d.]+/g).slice(0, 3).map(Number);
                const c = /^color\(srgb/.test(cs.color) ? so.map((v) => v * 255) : so;
                out.push({ txt: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 28), x, y, w: Math.min(window.innerWidth - x, t.width), h: Math.min(window.innerHeight - y, t.height), c, fs: parseFloat(cs.fontSize), fw: Number(cs.fontWeight) });
            }
        }
        return out;
    }, sels);
    const an = await page.addStyleTag({ content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important} svg{visibility:hidden!important}' });
    const shot = (await page.screenshot({ type: 'png' })).toString('base64');
    await an.evaluate((el) => el.remove());
    return page.evaluate(async ({ png, list }) => {
        const im = new Image();
        im.src = `data:image/png;base64,${png}`;
        await im.decode();
        const cv = document.createElement('canvas');
        cv.width = im.width;
        cv.height = im.height;
        const g = cv.getContext('2d');
        g.drawImage(im, 0, 0);
        const lin = (v) => { const u = v / 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; };
        const L = (r, gg, b) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b);
        return list.filter((e) => e.w >= 2 && e.h >= 2).map((e) => {
            const d = g.getImageData(Math.round(e.x), Math.round(e.y), Math.round(e.w), Math.round(e.h)).data;
            const ls = [];
            for (let i = 0; i < d.length; i += 12) ls.push(L(d[i], d[i + 1], d[i + 2]));
            ls.sort((p, q) => p - q);
            const lt = L(...e.c);
            const nen = lt < 0.3 ? ls[Math.floor(ls.length * 0.03)] : ls[Math.floor(ls.length * 0.97)];
            const lon = e.fs >= 24 || (e.fs >= 18.66 && e.fw >= 700);
            return { txt: e.txt, tp: Number(((Math.max(lt, nen) + 0.05) / (Math.min(lt, nen) + 0.05)).toFixed(2)), can: lon ? 3 : 4.5 };
        });
    }, { png: shot, list: els });
};
test('chữ trên cảnh núi đọc được: màn đầu và màn chào giá, giao diện Tối + Sáng, 1280 / 1920 / 390 — chữ thường ≥ 4,5 : 1, chữ lớn ≥ 3 : 1 (đo bằng điểm ảnh xấu nhất sau từng dòng chữ)', async ({ browser }) => {
    test.setTimeout(120000);
    const DAU = ['.unbox-beat--hero .hero-kicker', '.unbox-beat--hero h1', '.unbox-beat--hero .hero-title-brand', '.unbox-beat--hero .hero-fact'];
    const GIA = ['.unbox-beat--offer .page-kicker', '.unbox-beat--offer h2', '.unbox-beat--offer .use-fact-figure', '.unbox-beat--offer .use-fact-label', '.unbox-beat--offer .offer-price', '.unbox-beat--offer .product-price-unit', '.unbox-beat--offer .product-price-day', '.unbox-beat--offer .offer-more'];
    for (const [w, h, sang] of [[1280, 800, false], [1920, 1080, false], [390, 844, false], [1280, 800, true], [390, 844, true]]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(w < 700 ? { isMobile: true, hasTouch: true } : {}) });
        const page = await ctx.newPage();
        if (sang) await page.addInitScript(() => localStorage.setItem('giao-dien', 'sang'));
        const ten = `${w} ${sang ? 'Sáng' : 'Tối'}`;
        await page.goto('/');
        await expect(page.locator('#hero .canh'), ten).toHaveClass(/is-on/);
        await page.locator('#hero .canh-nen').evaluate((img) => img.decode());
        await page.waitForTimeout(1300); // cảnh hiện xong (0,9 giây) + chữ màn đầu hiện lần lượt
        const dau = await tuongPhanTrenAnh(page, DAU);
        expect(dau.length, `${ten}: màn đầu`).toBeGreaterThanOrEqual(3);
        for (const k of dau) expect(k.tp, `${ten}, màn đầu: "${k.txt}"`).toBeGreaterThanOrEqual(k.can);
        await scrollUnbox(page, 1);
        await expect.poll(() => page.locator('#hero').evaluate((el) => el.style.getPropertyValue('--canh')), { message: ten }).toBe('1.000');
        await page.waitForTimeout(600);
        const gia = await tuongPhanTrenAnh(page, GIA);
        expect(gia.length, `${ten}: màn giá`).toBeGreaterThanOrEqual(8);
        for (const k of gia) expect(k.tp, `${ten}, màn giá: "${k.txt}"`).toBeGreaterThanOrEqual(k.can);
        await ctx.close();
    }
});

// 02/01/2027 (đợt tối): chữ trên phông "núi xa" (hero trang Đại lý, trang 404) cũng phải đọc được ở cả hai giao diện. Giao diện Sáng trước đó:
// dòng phụ vàng đồng của tiêu đề trang Đại lý ~3,1 : 1 trên điện thoại, câu dẫn trang 404 ~3,3 : 1 trên máy tính → có quầng sương ngà quanh khối chữ.
// Kèm: link trong câu chữ trên nền đỏ thẫm ("Đổi trả" ở bảng quyền lợi, giao diện Tối) ≥ 4,5 : 1.
test('chữ trên phông núi xa đọc được: hero trang Đại lý và trang 404, giao diện Tối + Sáng, 1280 / 768 / 390 (đo điểm ảnh xấu nhất sau từng dòng chữ); link "Đổi trả" trên nền đỏ thẫm ≥ 4,5 : 1', async ({ browser }) => {
    test.setTimeout(120000);
    for (const [w, h, sang] of [[1280, 800, false], [390, 844, false], [1280, 800, true], [768, 1024, true], [390, 844, true]]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(w < 700 ? { isMobile: true, hasTouch: true } : {}) });
        const page = await ctx.newPage();
        if (sang) await page.addInitScript(() => localStorage.setItem('giao-dien', 'sang'));
        const ten = `${w} ${sang ? 'Sáng' : 'Tối'}`;
        for (const [url, sels, it] of [['/tuyen-dai-ly.html', ['main .hero .page-kicker', 'main .hero h1', 'main .hero .page-title-line', 'main .hero .hero-lead'], 4], ['/404.html', ['main .page-kicker', 'main h1', 'main .page-lead'], 3]]) {
            await page.goto(url);
            await page.locator('.nui-xa img').evaluate((img) => img.decode());
            await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
            const kq = await tuongPhanTrenAnh(page, sels);
            expect(kq.length, `${ten} ${url}`).toBeGreaterThanOrEqual(it);
            for (const k of kq) expect(k.tp, `${ten} ${url}: "${k.txt}"`).toBeGreaterThanOrEqual(k.can);
        }
        if (!sang && w === 1280) {
            await page.goto('/tuyen-dai-ly.html');
            await page.locator('.term-list a').scrollIntoViewIfNeeded();
            await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
            await page.waitForTimeout(900); // bảng hiện dần xong
            const lk = await tuongPhanTrenAnh(page, ['.term-list a', '.term-list dt', '.term-list dd']);
            expect(lk.length).toBeGreaterThanOrEqual(3);
            for (const k of lk) expect(k.tp, `bảng quyền lợi: "${k.txt}"`).toBeGreaterThanOrEqual(k.can);
        }
        await ctx.close();
    }
});

// 02/01/2027: dùng bàn phím ở giao diện Sáng — vòng tiêu điểm trước đây là vàng nhạt trên nền ngà (1,9 : 1), gần như không thấy
test('vòng tiêu điểm khi dùng phím Tab: đủ tương phản với nền trang ở cả hai giao diện (≥ 3 : 1; giao diện Sáng cả trên nền vàng của cảnh Cách dùng); giao diện Sáng dòng báo lỗi form màu đỏ thẫm', async ({ browser }) => {
    const doTp = (page) => page.evaluate(() => {
        const lin = (v) => { const u = v / 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; };
        const L = (s) => { const m = s.match(/[\d.]+/g).map(Number); return 0.2126 * lin(m[0]) + 0.7152 * lin(m[1]) + 0.0722 * lin(m[2]); };
        const mau = (v) => { const d = document.createElement('i'); d.style.color = v; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
        const tp = (a, b) => (Math.max(L(a), L(b)) + 0.05) / (Math.min(L(a), L(b)) + 0.05);
        const el = document.activeElement;
        const cs = getComputedStyle(el);
        return { the: el.tagName, kieu: cs.outlineStyle, rong: parseFloat(cs.outlineWidth), nen: tp(cs.outlineColor, mau('var(--bg-primary)')), vang: tp(cs.outlineColor, mau('var(--gold-primary)')) };
    });
    for (const sang of [false, true]) {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        const page = await ctx.newPage();
        if (sang) await page.addInitScript(() => localStorage.setItem('giao-dien', 'sang'));
        await page.goto('/404.html');
        await page.keyboard.press('Tab'); // link "Bỏ qua menu"
        await page.keyboard.press('Tab'); // tên thương hiệu ở header
        const v = await doTp(page);
        const ten = sang ? 'Sáng' : 'Tối';
        expect(v.the, ten).toBe('A');
        expect(v.kieu, ten).not.toBe('none');
        expect(v.rong, ten).toBeGreaterThanOrEqual(2);
        expect(v.nen, `${ten}: vòng tiêu điểm so với nền trang`).toBeGreaterThanOrEqual(3);
        if (sang) expect(v.vang, 'Sáng: vòng tiêu điểm trên nền vàng').toBeGreaterThanOrEqual(3);
        if (sang) {
            await page.goto('/#partnership');
            await page.locator('.contact-form button[type="submit"]').click();
            const loi = page.locator('.contact-form .form-error').first();
            await expect(loi).toBeVisible();
            const [r, g, b] = await loi.evaluate((el) => getComputedStyle(el).color.match(/[\d.]+/g).map(Number));
            expect(r, 'dòng báo lỗi ngả đỏ').toBeGreaterThan(g + 60);
            expect(r, 'dòng báo lỗi ngả đỏ').toBeGreaterThan(b + 60);
        }
        await ctx.close();
    }
});

// 02/01/2027: màn ngoài của điện thoại gập rộng 280px, khách lớn tuổi phóng to trang cũng ra bề ngang cỡ đó. Trước đó header
// (tên thương hiệu + nút Sáng / Tối + nút menu) không đủ chỗ, cả trang tràn ngang 15–19px
test('màn rất hẹp 280px: 5 trang không tràn ngang; header đủ ba thành phần trong màn hình; ở trang chủ chữ và nút của cảnh Đại lý, màn chào giá không thò ra ngoài mép phải; điện thoại nhỏ 320–359px: nút menu không bị ép, vùng bấm header ≥ 44px, mở được menu', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 280, height: 653 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    for (const url of ['/', '/tuyen-dai-ly.html', '/cau-chuyen.html', '/404.html', '/chinh-sach-bao-mat.html']) {
        await page.goto(url);
        await page.waitForTimeout(400);
        const m = await page.evaluate(() => {
            const W = document.documentElement.clientWidth;
            const phai = (sel) => Math.max(0, ...[...document.querySelectorAll(sel)].map((el) => el.getBoundingClientRect()).filter((r) => r.width).map((r) => r.right));
            return { W, tran: document.documentElement.scrollWidth - W, header: phai('.site-header .nav-logo, .site-header .theme-toggle, .site-header .nav-toggle'), noiDung: phai('main :is(#dealer, .hero, .page-hero, .story-article, .legal) :is(h1, h2, p, a.btn, li)') };
        });
        expect(m.tran, `${url}: tràn ngang`).toBeLessThanOrEqual(0);
        expect(m.header, `${url}: header thò ra ngoài`).toBeLessThanOrEqual(m.W);
        expect(m.noiDung, `${url}: chữ / nút thò ra ngoài mép phải`).toBeLessThanOrEqual(m.W + 0.5);
    }
    await page.goto('/');
    await expect(page.locator('#hero')).toHaveAttribute('data-mode', 'live');
    await scrollUnbox(page, 1);
    const gia = await page.evaluate(() => Math.max(...[...document.querySelectorAll('.unbox-beat--offer :is(h2, .use-fact, .offer-price, .product-price-day, .offer-more, .btn)')].map((el) => el.getBoundingClientRect().right)));
    expect(gia, 'màn chào giá: chữ / nút thò ra ngoài mép phải').toBeLessThanOrEqual(280.5);
    await ctx.close();
    // Điện thoại nhỏ 320–359px: trước 02/01/2027 hàng header thiếu chỗ nên nút menu bị ép còn 3–7px bề ngang (gần như không mở được menu).
    // Nút menu, nút Sáng / Tối, tên thương hiệu đều phải có vùng bấm ≥ 44px và nằm trọn trong màn hình, ở cả trang chủ lẫn trang con
    for (const w of [280, 320, 340, 359]) {
        const ctx2 = await browser.newContext({ viewport: { width: w, height: 640 }, isMobile: true, hasTouch: true });
        const p2 = await ctx2.newPage();
        for (const url of ['/', '/cau-chuyen.html']) {
            await p2.goto(url);
            const h = await p2.evaluate(() => ['.nav-logo', '#themeToggle', '#navToggle'].map((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.right)]; }));
            for (const [rong, cao, phai] of h) {
                expect(rong, `${w} ${url}: vùng bấm header hẹp hơn 44px`).toBeGreaterThanOrEqual(44);
                expect(cao, `${w} ${url}: vùng bấm header thấp hơn 44px`).toBeGreaterThanOrEqual(44);
                expect(phai, `${w} ${url}: header thò ra ngoài`).toBeLessThanOrEqual(w);
            }
            expect(await p2.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${w} ${url}: tràn ngang`).toBeLessThanOrEqual(0);
        }
        // nút menu bấm được: mở ra đủ 6 mục
        await p2.goto('/');
        await p2.locator('#navToggle').click();
        await expect(p2.locator('#navLinks a:visible'), `${w}: menu mở`).toHaveCount(6);
        await ctx2.close();
    }
    // từ 360px trở lên header không đổi: tên thương hiệu giữ cỡ 21px
    const ctx3 = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
    const p3 = await ctx3.newPage();
    await p3.goto('/');
    expect(await p3.locator('.nav-logo').evaluate((el) => getComputedStyle(el).fontSize)).toBe('21px');
    expect(await p3.locator('#navToggle').evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBeGreaterThanOrEqual(44);
    await ctx3.close();
});

// 02/01/2027: trang con đang ở giao diện Tối mà in thì chữ sáng nằm trên giấy trắng (máy in thường không in nền) → lúc in đổi tạm sang chữ tối
test('in trang con (Câu chuyện, Đại lý, chính sách) ở giao diện Tối: lúc in chữ thân là chữ tối, in xong trả lại giao diện Tối, không ghi đè lựa chọn đã lưu; đang ở giao diện Sáng thì giữ nguyên', async ({ page }) => {
    const sangChu = (sel) => page.locator(sel).first().evaluate((el) => { const [r, g, b] = getComputedStyle(el).color.match(/[\d.]+/g).map(Number); return 0.2126 * r + 0.7152 * g + 0.0722 * b; });
    for (const [url, sel] of [['/cau-chuyen.html', '.story-col > p'], ['/tuyen-dai-ly.html', 'main .hero-lead'], ['/chinh-sach-bao-mat.html', '.legal-article p']]) {
        await page.goto(url);
        await expect(page.locator('html'), url).not.toHaveAttribute('data-theme', 'light');
        expect(await sangChu(sel), `${url}: giao diện Tối chữ sáng`).toBeGreaterThan(150);
        await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
        await expect(page.locator('html'), url).toHaveAttribute('data-theme', 'light');
        expect(await sangChu(sel), `${url}: lúc in chữ phải tối`).toBeLessThan(110);
        await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
        await expect(page.locator('html'), url).not.toHaveAttribute('data-theme', 'light');
        expect(await page.evaluate(() => localStorage.getItem('giao-dien')), `${url}: không lưu giao diện lúc in`).toBeNull();
    }
    await page.evaluate(() => localStorage.setItem('giao-dien', 'sang'));
    await page.goto('/cau-chuyen.html');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => { window.dispatchEvent(new Event('beforeprint')); window.dispatchEvent(new Event('afterprint')); });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Bản in trang Đại lý phải có đủ nội dung (trước 02/01/2027 từ trang 2 trở đi trắng trơn): các mục "hiện khi cuộn tới" hiện sẵn
    // dù chưa cuộn, không phần tử nào còn lớp kính mờ (Chrome bỏ hẳn phần tử có backdrop-filter khi in), phông nền trang trí ẩn
    await page.goto('/tuyen-dai-ly.html');
    await page.emulateMedia({ media: 'print' });
    const inRa = await page.evaluate(() => {
        const an = (el) => { for (let c = el; c && c !== document.documentElement; c = c.parentElement) { const s = getComputedStyle(c); if (s.display === 'none' || s.visibility !== 'visible' || Number(s.opacity) < 1) return true; } return false; };
        const the = [...document.querySelectorAll('main :is(.plain-item, .choice, .term, .step)')];
        return {
            soThe: the.length,
            theAn: the.filter(an).length,
            kinh: the.filter((el) => { const s = getComputedStyle(el); return (s.backdropFilter || s.webkitBackdropFilter || 'none') !== 'none'; }).length,
            chuAn: [...document.querySelectorAll('main :is(h2, h3, p, li)')].filter((el) => !el.closest('.nui-xa, .scene-photo-bg') && an(el)).length,
            nen: [...document.querySelectorAll('.nui-xa, .scene-photo-bg')].filter((el) => getComputedStyle(el).display !== 'none').length,
        };
    });
    expect(inRa.soThe).toBe(14); // 3 câu "tìm ai" + 3 hình thức + 5 quyền lợi + 3 bước
    expect(inRa, 'bản in trang Đại lý').toMatchObject({ theAn: 0, kinh: 0, chuAn: 0, nen: 0 });
    // 02/01/2027 (đợt tối): bản in gọn trang — chữ cỡ sách báo, khối hai cột dàn ngang, mỗi mục nằm trọn một trang giấy, nút mũi tên không in
    const gon = await page.evaluate(() => ({
        co: parseFloat(getComputedStyle(document.documentElement).fontSize),
        haiCot: [...document.querySelectorAll('main .split--top')].every((s) => { const a = s.querySelector('.split-text').getBoundingClientRect(), b = s.querySelector('.split-side').getBoundingClientRect(); return a.right <= b.left + 1 && Math.abs(a.top - b.top) < 12; }),
        mucTron: [...document.querySelectorAll('main > .section')].every((el) => getComputedStyle(el).breakInside === 'avoid'),
        hangTron: [...document.querySelectorAll('main :is(.plain-item, .choice, .term, .step)')].every((el) => getComputedStyle(el).breakInside === 'avoid'),
        muiTen: [...document.querySelectorAll('.choice-go')].filter((el) => getComputedStyle(el).display !== 'none').length,
    }));
    expect(gon.co, 'cỡ chữ gốc lúc in').toBeLessThan(13);
    expect(gon).toMatchObject({ haiCot: true, mucTron: true, hangTron: true, muiTen: 0 });
    await page.emulateMedia({ media: null }); // bỏ giả lập hẳn (để 'screen' thì page.pdf() sẽ in theo kiểu màn hình)
    // In thật ra PDF: trang Đại lý ≤ 3 trang giấy (trước 5), trang Câu chuyện ≤ 4 (trước 5)
    const soTrang = async (url) => { await page.goto(url); await page.waitForLoadState('networkidle'); const pdf = await page.pdf({ format: 'A4' }); return (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; };
    expect(await soTrang('/tuyen-dai-ly.html'), 'số trang giấy của trang Đại lý').toBeLessThanOrEqual(3);
    expect(await soTrang('/cau-chuyen.html'), 'số trang giấy của trang Câu chuyện').toBeLessThanOrEqual(4);
});

test('tờ giới thiệu in A4: in trang chủ ra đúng MỘT trang có tên sản phẩm, giá, số Zalo, câu "không phải là thuốc"; in xong trang trở lại như cũ', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const state = () => page.evaluate(() => ({ open: document.querySelector('#product .product-details').open, theme: document.documentElement.getAttribute('data-theme'), y: window.scrollY }));
    const before = await state();
    await page.waitForTimeout(4600); // ảnh trong tờ tải sẵn sau 4 giây
    expect(await page.locator('#product .leaflet img').evaluateAll((im) => im.map((i) => i.complete && i.naturalWidth > 0)), 'ảnh lọ + mã QR đã tải trước khi in').toEqual([true, true]);
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true });
    expect((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length, 'số trang').toBe(1);
    expect(await state(), 'in xong: tờ đóng lại, giao diện và vị trí cuộn như trước').toEqual(before);
    // Nội dung tờ in (giả lập lúc in)
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    const sheet = page.locator('#product .leaflet');
    await expect(sheet).toBeVisible();
    await expect(page.locator('#siteHeader, .site-footer, .fab, #hero, #process, #partnership, #printSheet')).toHaveCount(7);
    for (const sel of ['#siteHeader', '.site-footer', '.fab', '#hero', '#process', '#partnership', '#printSheet']) await expect(page.locator(sel), sel).toBeHidden();
    const text = await sheet.innerText();
    expect(text).toContain('Maldala Duy Đức');
    expect(text).toContain('1.450.000₫');
    expect(text).toContain(CONTACT.phoneDisplay);
    expect(text).toContain('Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.');
    // Cuối tờ trải trọn bề ngang tờ (không bị nhét vào một cột), giá và dòng liên hệ mỗi thứ một dòng, cùng một hàng
    const foot = await page.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const lines = (s) => { const e = document.querySelector(s); return Math.round(r(s).height / parseFloat(getComputedStyle(e).lineHeight)); }; const sheet = r('#product .leaflet'), f = r('.leaflet-print'), price = r('.leaflet-print-price'), contact = r('.leaflet-print-contact'); return { wide: f.width / sheet.width, priceLines: Math.round(price.height / r('#printPrice').height), contactLines: lines('.leaflet-print-contact p'), sameRow: Math.abs((price.top + price.bottom) / 2 - (contact.top + contact.bottom) / 2) < 12, noteLines: lines('.leaflet-print-note') }; });
    expect(foot.wide).toBeGreaterThan(0.85);
    expect(foot).toMatchObject({ priceLines: 1, contactLines: 3, sameRow: true, noteLines: 1 });
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await page.emulateMedia({ media: 'screen' });
    // Trên màn hình: nút in nằm trong tờ Chi tiết (máy tính)
    await openSheet(page);
    await expect(page.locator('#printSheet')).toBeVisible();
    await expect(page.locator('#product .leaflet-print')).toBeHidden();
});

// ===================================
// 02/01/2027 — TRANG ĐẠI LÝ dàn lại: ba hình thức hợp tác là ba hàng chữ lớn bấm được (không còn thẻ có icon),
// mỗi hàng dẫn tới form liên hệ ở trang chủ với đúng hình thức đó đã chọn sẵn. Ba bước nối nhau bằng một sợi chỉ.
// ===================================
test('trang Đại lý: mỗi hình thức hợp tác dẫn tới form liên hệ với đúng hình thức đó chọn sẵn (giá trị lạ thì giữ mục đầu); nút nổi không đè nút mũi tên; tên hình thức ≤ 2 dòng ở điện thoại; số bước là vòng mảnh có sợi chỉ nối', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const values = await page.locator('#partnerType option').evaluateAll((os) => os.map((o) => o.value));
    await page.goto('/tuyen-dai-ly.html');
    await page.waitForLoadState('networkidle');
    const hrefs = await page.locator('.choice').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(['/?hinh-thuc=dealer#partnership', '/?hinh-thuc=investor#partnership', '/?hinh-thuc=wholesale#partnership']);
    for (const h of hrefs) expect(values, h).toContain(new URL(h, 'http://x').searchParams.get('hinh-thuc'));
    // Cả hàng là một link: tên hình thức + mô tả + chữ cho máy đọc màn hình; nút mũi tên chỉ trang trí
    const names = await page.locator('.choice').evaluateAll((as) => as.map((a) => ({ h3: a.querySelectorAll('h3.choice-name').length, p: a.querySelectorAll('p.choice-desc').length, sr: a.querySelector('.visually-hidden')?.textContent.trim(), go: a.querySelector('.choice-go')?.getAttribute('aria-hidden') })));
    for (const n of names) expect(n).toEqual({ h3: 1, p: 1, sr: 'Liên hệ về hình thức này', go: 'true' });
    // Máy tính: hai cột thẳng mép trên, đường kẻ đầu danh sách thẳng hàng với gạch vàng của nhãn mục (lệch ≤ 1px)
    // (đo theo bố cục — offsetTop — để không dính hiệu ứng trượt lên lúc chữ đang hiện dần)
    const thang = await page.evaluate(() => [...document.querySelectorAll('.split--top')].map((s) => {
        const top = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
        const k = s.querySelector('.page-kicker'); const st = getComputedStyle(k, '::before');
        const dash = top(k) + parseFloat(st.marginTop || 0) + parseFloat(st.height) / 2;
        return Math.abs(top(s.querySelector('.split-side')) + 0.5 - dash);
    }));
    expect(thang).toHaveLength(3);
    for (const d of thang) expect(d).toBeLessThanOrEqual(1);
    // Nút nổi Gọi / Zalo đứng đúng cột của nút mũi tên: phải ẩn khi một nút mũi tên đi qua
    const quet = await fabScan(page, 'section:has(#formsTitle)', 'section:has(#formsTitle)');
    expect(quet.bad, quet.bad.join('\n')).toEqual([]);
    // Ba bước: số trong vòng mảnh (không còn đĩa vàng đặc), hai sợi chỉ nối ba vòng
    const buoc = await page.evaluate(() => [...document.querySelectorAll('.steps > .step')].map((li) => {
        const n = getComputedStyle(li.querySelector('.step-num')); const day = getComputedStyle(li, '::before');
        return { vien: parseFloat(n.borderTopWidth), tron: n.borderRadius !== '0px', chi: day.content !== 'none' && parseFloat(day.width) === 1 };
    }));
    expect(buoc).toEqual([{ vien: 1, tron: true, chi: true }, { vien: 1, tron: true, chi: true }, { vien: 1, tron: true, chi: false }]);
    // Bấm hàng thứ hai → trang chủ, mục Liên hệ, ô chọn đúng "Hợp tác kinh doanh / Đầu tư"
    await page.locator('.choice').nth(1).click();
    await page.waitForURL(/hinh-thuc=investor#partnership$/);
    await expect(page.locator('#partnerType')).toHaveValue('investor');
    await expect(page.locator('#partnershipForm')).toBeInViewport();
    // Ô chọn sẵn có viền vàng (khác viền thường của ô bên cạnh); khách tự đổi thì trở lại viền thường
    const vien = () => page.evaluate(() => [getComputedStyle(document.getElementById('partnerType')).borderTopColor, getComputedStyle(document.getElementById('partnerLocation')).borderTopColor]);
    await expect(page.locator('#partnerType')).toHaveAttribute('data-chon-san', '');
    let [chon, thuong] = await vien();
    expect(chon).not.toBe(thuong);
    await page.locator('#partnerType').selectOption('dealer');
    await expect(page.locator('#partnerType')).not.toHaveAttribute('data-chon-san');
    await page.mouse.move(5, 5);
    await page.locator('#partnerName').focus();
    await expect.poll(async () => { [chon, thuong] = await vien(); return chon === thuong; }).toBe(true);
    // Giá trị lạ hoặc không có tham số: giữ mục đầu
    await page.goto('/?hinh-thuc=khong-co#partnership');
    await expect(page.locator('#partnerType')).toHaveValue(values[0]);
    await expect(page.locator('#partnerType')).not.toHaveAttribute('data-chon-san');
    await page.goto('/#partnership');
    await expect(page.locator('#partnerType')).toHaveValue(values[0]);
    // Điện thoại: tên hình thức ≤ 2 dòng, không tràn ngang
    for (const w of [390, 360, 320]) {
        await page.setViewportSize({ width: w, height: 780 });
        await page.goto('/tuyen-dai-ly.html');
        const m = await page.evaluate(() => ({
            dong: [...document.querySelectorAll('.choice-name')].map((n) => Math.round(n.getBoundingClientRect().height / parseFloat(getComputedStyle(n).lineHeight))),
            tran: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            nut: [...document.querySelectorAll('.choice-go')].map((g) => Math.round(g.getBoundingClientRect().width)),
        }));
        expect(Math.max(...m.dong), `${w}px: số dòng tên hình thức`).toBeLessThanOrEqual(2);
        expect(m.tran, `${w}px: tràn ngang`).toBeLessThanOrEqual(0);
        expect(m.nut, `${w}px: nút mũi tên`).toEqual([44, 44, 44]);
    }
});

// ===================================
// 02/01/2027 — CÂU CHUYỆN: ảnh ở lề (máy tính) đổi theo đoạn đang đọc: lọ trong hộp → viên nang khi tới câu trích "Mỗi viên nang tôi làm ra…"
// ===================================
test('Câu chuyện: máy tính — ảnh ở lề là lọ trong hộp, tới câu trích thì đổi sang viên nang, cuộn ngược hoặc nhảy thẳng lên đầu bài thì đổi lại; điện thoại và khi không có JS: hai ảnh nằm trong dòng bài; câu trích dùng ngoặc kép cong', async ({ browser }) => {
    const hinh = (page) => page.evaluate(() => {
        const col = document.querySelector('.story-col');
        return { doi: col.classList.contains('story-doi'), sau: col.classList.contains('is-sau'),
            anh: [...col.querySelectorAll('.story-photo-fig')].map((f) => { const r = f.getBoundingClientRect(); return { mo: Number(getComputedStyle(f).opacity), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) }; }),
            chu: Math.round(col.querySelector('p').getBoundingClientRect().right) };
    });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto('/cau-chuyen.html');
    await page.waitForLoadState('networkidle');
    const toi = async (lech) => { await page.evaluate((lech) => { const q = document.querySelector('.story-quote'); window.scrollTo({ top: q.getBoundingClientRect().top + window.scrollY - window.innerHeight * lech, behavior: 'instant' }); }, lech); };
    // Câu trích còn ở dưới vạch 60% màn hình: ảnh lọ
    await toi(0.85);
    await expect.poll(async () => (await hinh(page)).anh.map((a) => a.mo)).toEqual([1, 0]);
    let h = await hinh(page);
    expect(h).toMatchObject({ doi: true, sau: false });
    expect(h.anh[0].x, 'ảnh ở lề phải, ngoài cột chữ').toBeGreaterThan(h.chu);
    expect({ x: h.anh[1].x, y: h.anh[1].y, w: h.anh[1].w }, 'ảnh viên nang nằm chồng đúng chỗ ảnh lọ').toEqual({ x: h.anh[0].x, y: h.anh[0].y, w: h.anh[0].w });
    // Câu trích lên tới 40% màn hình: đổi sang viên nang
    await toi(0.4);
    await expect.poll(async () => (await hinh(page)).anh.map((a) => a.mo), { timeout: 4000 }).toEqual([0, 1]);
    // Đọc tiếp tới cuối bài: vẫn là viên nang
    await page.evaluate(() => window.scrollTo({ top: document.querySelector('.story-col').getBoundingClientRect().bottom + window.scrollY - window.innerHeight, behavior: 'instant' }));
    await page.waitForTimeout(900);
    expect((await hinh(page)).anh.map((a) => a.mo)).toEqual([0, 1]);
    // Nhảy thẳng từ cuối bài lên trên câu trích (không đi qua câu trích): trở lại ảnh lọ
    await toi(0.85);
    await expect.poll(async () => (await hinh(page)).anh.map((a) => a.mo), { timeout: 4000 }).toEqual([1, 0]);
    // Câu trích: ngoặc kép cong, không còn ngoặc thẳng (trang chủ dùng nguyên văn câu này)
    const trich = (await page.locator('.story-quote p').innerText()).trim();
    expect(trich.startsWith('“') && trich.endsWith('”') && !trich.includes('"')).toBe(true);
    await page.goto('/');
    expect((await page.locator('#voice .voice-quote p').innerText()).trim()).toBe(trich);
    await ctx.close();
    // Không có JS: ảnh viên nang nằm trong cột chữ, cả hai ảnh đều hiện
    const cu = await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
    const p2 = await cu.newPage();
    await p2.goto('/cau-chuyen.html');
    await p2.waitForLoadState('load');
    h = await p2.locator('.story-col').evaluate((col) => ({ doi: col.classList.contains('story-doi'),
        anh: [...col.querySelectorAll('.story-photo-fig')].map((f) => ({ mo: Number(getComputedStyle(f).opacity), x: Math.round(f.getBoundingClientRect().left) })),
        chu: Math.round(col.querySelector('p').getBoundingClientRect().right) })).catch(() => null);
    expect(h.doi).toBe(false);
    expect(h.anh.map((a) => a.mo)).toEqual([1, 1]);
    expect(h.anh[1].x, 'ảnh viên nang trong cột chữ').toBeLessThan(h.chu);
    await cu.close();
    // Điện thoại: hai ảnh nằm trong dòng bài, ảnh viên nang đứng sau câu trích
    const dt = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const p3 = await dt.newPage();
    await p3.goto('/cau-chuyen.html');
    await p3.waitForLoadState('networkidle');
    const m = await p3.evaluate(() => { const y = (s) => document.querySelector(s).getBoundingClientRect().top + window.scrollY; return { lo: y('.story-photo-fig:not(.story-photo-fig--sau)'), trich: y('.story-quote'), vien: y('.story-photo-fig--sau'), mo: [...document.querySelectorAll('.story-photo-fig')].map((f) => getComputedStyle(f).opacity), tran: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    expect(m.lo).toBeLessThan(m.trich);
    expect(m.trich).toBeLessThan(m.vien);
    expect(m.mo).toEqual(['1', '1']);
    expect(m.tran).toBeLessThanOrEqual(0);
    await dt.close();
});
