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

// Font Google + Vercel Analytics chỉ chạy trên mạng thật / trên Vercel.
// Trong test trả về rỗng để kết quả không phụ thuộc mạng và không báo 404 giả.
test.beforeEach(async ({ page }) => {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) =>
        route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await page.route(/\/_vercel\/|va\.vercel-scripts\.com/, (route) =>
        route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
});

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

test('màn 1280: không hiện nút nổi (header dính trên cùng đã có nút "Liên hệ hợp tác")', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const path of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(path);
        await expect(page.locator('.fab'), path).toBeHidden();
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight / 2, behavior: 'instant' }));
        await expect(page.locator('.fab'), `${path} giữa trang`).toBeHidden();
    }
    // Điều kiện để bỏ nút nổi: header dính trên cùng ở MỌI trang, nút "Liên hệ hợp tác" luôn thấy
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
    for (const sel of ['#hero a[href="#product"]', '#hero a[href="#partnership"]']) {
        if (await fab.isVisible()) expect(await overlaps(sel), sel).toBe(false);
    }
    await expect(fab).toBeHidden();
    await page.locator('#product').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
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
const HOME_SECTIONS = ['hero', 'process', 'product', 'use', 'dealer', 'partnership'];

test('trang chủ: đúng 6 section theo thứ tự, 1 h1, 4 bước đúng nhãn trong data, giá có sẵn trong HTML, ảnh thật không nhãn, ảnh mẫu có nhãn', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main#main > section').evaluateAll((s) => s.map((x) => x.id));
    expect(ids).toEqual(HOME_SECTIONS);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.locator('#processSteps > li h2').allInnerTexts()).toEqual(processSteps.map((s) => s.title));
    expect(await page.locator('#processSteps .life-num').allTextContents()).toEqual(processSteps.map((s) => s.figure).filter(Boolean));
    await expect(page.locator('#productPrice')).toHaveText('1.450.000₫');
    expect(await page.locator('main').evaluate((m) => m.textContent)).not.toMatch(/&nbsp;|&#\d+;/);
    // Ảnh trên trang chủ chỉ là ảnh thật (that-*.webp) trong sân khấu ảnh: không nhãn, có alt.
    // Hero = hộp mở thật, cảnh 5 = túi + hộp + lọ thật (không lặp ảnh); Đại lý = viên nang thật; cảnh 1–4, 6 là ảnh mẫu AI.
    // Mọi sân khấu là ảnh tách nền: ảnh thật (data-photo="that") không nhãn; ảnh AI (data-photo="mau") đúng một nhãn "Ảnh mẫu".
    // Không còn hình vẽ SVG cũ.
    await expect(page.locator('#actor, .art-defs, main .stage svg')).toHaveCount(0);
    const stages = await page.locator('main .stage').evaluateAll((st) => st.map((f) => ({
        type: f.dataset.photo, badges: [...f.querySelectorAll('.sample-badge')].map((b) => b.textContent),
        imgs: [...f.querySelectorAll('img')].map((i) => i.getAttribute('src')),
    })));
    for (const st of stages) {
        expect(['that', 'mau']).toContain(st.type);
        expect(st.badges).toEqual(st.type === 'that' ? [] : ['Ảnh mẫu']);
    }
    const src = (sel) => page.locator(sel).evaluateAll((im) => im.map((i) => i.getAttribute('src')));
    expect(await src('#hero .stage img')).toEqual(['/images/that-hop-mo-800.webp']);
    expect(await src('#product .stage img')).toEqual(['/images/that-tui-hop-lo-1200.webp']);
    const SHOTS = ['vong-doi-1-nguyen-lieu', 'vong-doi-2-kiem-dinh', 'vong-doi-3-say-thang-hoa', 'vong-doi-4-dong-nang'];
    // Ảnh danh sách bước tĩnh hoãn tải (data-src) vì chế độ cuộn không dùng tới
    expect(await page.locator('#processSteps .life-fig img').evaluateAll((im) => im.map((i) => i.getAttribute('src') || i.dataset.src))).toEqual(SHOTS.map((n) => `/images/${n}-1200.webp`));
    expect(await page.locator('.life-live .life-shot').evaluateAll((im) => im.map((i) => i.getAttribute('src') || i.dataset.src))).toEqual(SHOTS.map((n) => `/images/${n}-1200.webp`));
    expect(await src('#use .stage img')).toEqual(['/images/vong-doi-6-su-dung-1200.webp']);
    expect(await src('#dealer .stage img')).toEqual([]);
    // Đại lý: ảnh thật viên nang làm nền lớn cả mục (không nhãn)
    expect(await src('#dealer .scene-photo-bg[data-photo="that"] img')).toEqual(['/images/that-vien-nang-850.webp']);
    await expect(page.locator('#dealer .sample-badge')).toHaveCount(0);
    // Ảnh có alt (trừ 4 ảnh sân khấu dính đã aria-hidden vì chữ thay thế nằm ở danh sách bước), có width/height; chỉ ảnh hero tải ngay
    for (const im of await page.locator('main img').evaluateAll((a) => a.map((i) => ({ alt: i.alt, hidden: i.getAttribute('aria-hidden'), w: i.getAttribute('width'), h: i.getAttribute('height'), lazy: i.loading, hero: !!i.closest('#hero'), deferred: !!i.dataset.src })))) {
        if (im.hidden !== 'true') expect(im.alt.length).toBeGreaterThan(10);
        expect(Number(im.w) * Number(im.h)).toBeGreaterThan(0);
        if (!im.deferred) expect(im.lazy).toBe(im.hero ? 'auto' : 'lazy');
    }
    // Đúng một link tới trang Câu chuyện trong main
    await expect(page.locator('main a[href="/cau-chuyen.html"]')).toHaveCount(1);
    // Không còn kiểu cũ
    await expect(page.locator('.flow, .light-thread, .process-line, .stage-word, #story, .hero-stats, #benefitsList')).toHaveCount(0);
});

// AC-1: đếm như PM chốt + đếm cả chữ của các cảnh chưa hiện (chữ cảnh ẩn bằng opacity vẫn nằm trong innerText)
const HOME_WORD_BUDGET = 180; // 07/12/2026 anh Kha yêu cầu nội dung đầy đủ hơn (nhãn // mỗi mục + 1 dòng mô tả mỗi bước): nâng 120 → 180, vẫn là trang ít chữ

test('AC-1 trang chủ: chữ trong <main> ≤ 180 từ (tính cả chữ 6 cảnh)', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const result = await page.evaluate(() => {
        document.querySelectorAll('main details').forEach((d) => { d.open = false; });
        const style = document.createElement('style');
        style.textContent = 'main label, main select, main option, main .sample-badge, '
            + 'main [aria-hidden="true"], main .disclaimer-tpbvsk { display: none !important; } '
            + 'main .life-step { opacity: 1 !important; }';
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

test('AC-2 hero: 1 h1, 1 dòng phụ ≤ 12 từ, 2 nút, ảnh hộp mở thật là neo nhìn (sân khấu ≥ 45% bề ngang, trọn màn đầu)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('#hero h1')).toHaveCount(1);
    const subs = page.locator('#hero .hero-copy > p:not(.hero-kicker)');
    await expect(subs).toHaveCount(1);
    expect(countWords(await subs.innerText())).toBeLessThanOrEqual(12);
    // Nhãn trên tiêu đề: một dòng ngắn
    await expect(page.locator('#hero .hero-kicker')).toHaveCount(1);
    expect(countWords(await page.locator('#hero .hero-kicker').innerText())).toBeLessThanOrEqual(6);
    const links = await page.locator('#hero a.btn').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(links).toEqual(['#partnership', '#product']);
    await waitAnimations(page);
    const stage = await page.locator('#hero .stage').boundingBox();
    expect(stage.width / CONTENT_1280).toBeGreaterThanOrEqual(0.45);
    expect(stage.y + stage.height).toBeLessThanOrEqual(800);
    // Ảnh thật hộp mở: có alpha (webp tách nền), tải ưu tiên, có width/height, không nhãn
    const img = page.locator('#hero .stage-photo img');
    await expect(img).toHaveCount(1);
    await expect(img).toHaveAttribute('fetchpriority', 'high');
    await expect(img).toHaveAttribute('width', '1144');
    await expect(img).toHaveAttribute('height', '1657');
    expect(await img.evaluate((i) => i.currentSrc)).toMatch(/that-hop-mo-(480|800|1144)\.webp$/);
    await expect(page.locator('#hero .sample-badge')).toHaveCount(0);
    await expect(page.locator('link[rel="preload"][as="image"][href="/images/that-hop-mo-800.webp"]')).toHaveCount(1);
    const alpha = await img.evaluate(async (i) => {
        await i.decode();
        const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
        const x = c.getContext('2d'); x.drawImage(i, 0, 0);
        return [x.getImageData(1, 1, 1, 1).data[3], x.getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3]];
    });
    expect(alpha[0]).toBe(0);
    expect(alpha[1]).toBe(255);
});

test('AC-2 hero 390: sân khấu trên tiêu đề, tiêu đề + 2 nút thấy ngay màn đầu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await waitAnimations(page);
    const stage = await page.locator('#hero .stage').boundingBox();
    const title = await page.locator('#heroTitle').boundingBox();
    expect(stage.y + stage.height).toBeLessThanOrEqual(title.y + 1);
    for (const sel of ['#heroTitle', '#hero a[href="#partnership"]', '#hero a[href="#product"]']) {
        const box = await page.locator(sel).boundingBox();
        expect(box.y + box.height, sel).toBeLessThanOrEqual(844);
    }
});

test('AC-3 cảnh 5: thông số gập trong "Chi tiết sản phẩm" (đóng sẵn), giá + nút thấy ngay, mở bằng bàn phím', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const details = page.locator('#product details.product-details');
    await expect(details).not.toHaveAttribute('open');
    await expect(details.locator('summary')).toHaveText('Chi tiết sản phẩm');
    for (const sel of ['.leaflet-specs', '#productUsage', '#productCert']) await expect(page.locator(`#product ${sel}`), sel).toBeHidden();
    await expect(page.locator('#productPrice')).toBeVisible();
    const cta = page.locator('#product .product-buy a.btn');
    await expect(cta).toHaveCount(1);
    await expect(cta).toHaveAttribute('href', '#partnership');
    await waitAnimations(page);
    expect((await page.locator('#product .stage').boundingBox()).width / CONTENT_1280).toBeGreaterThanOrEqual(0.45);
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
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

test('mỗi cảnh: chữ lớn ≤ 4 từ (cảnh 5–6 thêm ≤ 1 dòng phụ ≤ 12 từ); Đại lý ≤ 1 tiêu đề; cảnh 6 chỉ cách dùng, 0 claim công dụng', async ({ page }) => {
    await page.goto('/');
    for (const id of ['product', 'use']) {
        const h2 = await page.locator(`#${id} h2`).innerText();
        expect(countWords(h2), id).toBeLessThanOrEqual(4);
        const paragraphs = await page.locator(`#${id} p:visible`).evaluateAll((ps) => ps.filter((p) => !p.matches('.product-price, .page-kicker')).map((p) => p.innerText));
        const kicker = await page.locator(`#${id} .page-kicker`).innerText();
        expect(countWords(kicker), kicker).toBeLessThanOrEqual(6);
        expect(paragraphs.length, id).toBeLessThanOrEqual(1);
        for (const p of paragraphs) expect(countWords(p), p).toBeLessThanOrEqual(12);
    }
    await expect(page.locator('#dealer h2')).toHaveCount(1);
    const use = (await page.locator('#use').innerText()).toLowerCase();
    expect(use).toContain('sáng 1, tối 1');
    for (const banned of ['chữa', 'trị', 'tăng cường', 'hỗ trợ điều trị', 'khỏi bệnh', 'phòng bệnh', 'miễn dịch', 'giảm', 'cải thiện', 'bồi bổ']) {
        expect(use, banned).not.toContain(banned);
    }
});

test('AC-6 khối đại lý trang chủ: tiêu đề + đúng 2 nút, không danh sách, không nói về thu nhập', async ({ page }) => {
    await page.goto('/');
    const links = await page.locator('#dealer a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(links).toEqual(['#partnership', '/tuyen-dai-ly.html']);
    await expect(page.locator('#dealer ul, #dealer ol, #dealer li')).toHaveCount(0);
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

test('vòng đời: cuộn xuống thì cảnh 1→6, cuộn lên thì lùi; mỗi cảnh 1–4 hiện đúng ảnh của nó', async ({ page }) => {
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
        for (const id of ['product', 'use']) {
            const y = await page.locator('#' + id).evaluate((el) => el.getBoundingClientRect().top + window.scrollY + el.offsetHeight / 2 - window.innerHeight / 2);
            await scrollToY(page, y);
            seen.push(await scene());
        }
        expect(seen, `${w}`).toEqual([1, 2, 3, 4, 5, 6]);
        // Cuộn ngược thì lùi
        await scrollToY(page, g.top - g.header + g.run * 0.37);
        expect(await scene()).toBe(2);
        await expect(page.locator('#processSteps > li.is-current h2')).toHaveText(processSteps[1].title);
        expect(await shown(), `${w}: lùi về ảnh 2`).toEqual(['2']);
    }
});

test('thanh tiến trình: một sợi sin đều, đúng 6 nút cách đều, nút cảnh hiện tại sáng', async ({ page }) => {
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
    expect(m.nodes).toHaveLength(6);
    const gaps = m.nodes.slice(1).map((n, i) => n.y - m.nodes[i].y);
    for (const gp of gaps) expect(Math.abs(gp - gaps[0])).toBeLessThanOrEqual(1);
    const cx = m.nodes[0].x;
    for (const n of m.nodes) expect(Math.abs(n.x - cx)).toBeLessThanOrEqual(0.5);
    expect(Math.abs((Math.max(...m.xs) - cx) - (cx - Math.min(...m.xs)))).toBeLessThanOrEqual(0.5);
    expect(m.nodes.findIndex((n) => n.cur)).toBe(2);
    // Chỉ còn đúng một đường này
    await expect(page.locator('main svg path[class*="bar-line"], main .flow, main .light-thread')).toHaveCount(1);
});

test('neo #process → đầu vòng đời, #product → cảnh 5; menu đánh dấu mục đang xem', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const id of ['process', 'product']) {
        await page.goto('about:blank'); // mở mới mỗi lần (đổi neo trên cùng trang thì trình duyệt cuộn mượt)
        await page.goto('/#' + id);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(400);
        const header = await page.locator('#siteHeader').boundingBox();
        const top = (await page.locator('#' + id).boundingBox()).y;
        expect(Math.abs(top - (header.y + header.height)), id).toBeLessThanOrEqual(24);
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
    await expect(page.locator('main#main > section')).toHaveCount(6);
    expect(await page.locator('#processSteps > li h2').allTextContents()).toEqual(processSteps.map((s) => s.title));
    await expect(page.locator('#processSteps .life-fig')).toHaveCount(4);
    await expect(page.locator('#processSteps .life-fig').first()).toBeVisible();
    // Tắt JS: ảnh bước tĩnh có src thật + lazy, hiện đủ 4
    await expect(page.locator('#processSteps .life-fig img:visible')).toHaveCount(4);
    await expect(page.locator('#processSteps .life-fig noscript')).toHaveCount(0);
    await expect(page.locator('#productPrice')).toHaveText('1.450.000₫');
    await expect(page.locator('#product .product-buy a.btn')).toBeVisible();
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
    expect(bg.secs).toEqual({ hero: bg.t.dark, process: bg.t.dark, product: bg.t.dark, use: bg.t.gold, dealer: bg.t.dark, partnership: bg.t.crimson });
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

test('lưới 1280 trang chủ: một trục chữ trái, mọi sân khấu cùng cột 7–12 + cùng tỉ lệ 5:4 (sân khấu vòng đời đứng giữa màn), form cùng cột, đệm dọc bằng nhau', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await waitAnimations(page);
    const m = await page.evaluate(() => {
        const c = document.querySelector('#product .container');
        const cs = getComputedStyle(c);
        const r = c.getBoundingClientRect();
        const left = r.left + parseFloat(cs.paddingLeft);
        const right = r.right - parseFloat(cs.paddingRight);
        const firstText = (s) => s.querySelector('h1, h2, .page-kicker');
        return {
            left, right,
            axis: [...document.querySelectorAll('main#main > section')].map((s) => [s.id, firstText(s).getBoundingClientRect().left]),
            stages: [...document.querySelectorAll('main .stage:not(.life-live)')].filter((s) => s.offsetParent).map((s) => { const b = s.getBoundingClientRect(); return { left: b.left, right: b.right, ratio: b.width / b.height }; }),
            // Sân khấu dính của vòng đời: cột 6–12 (bên phải trục chữ), tỉ lệ 6:5, trong lề container
            live: (() => { const l = document.querySelector('#process .life-live'); const b = l.getBoundingClientRect(); const cont = l.parentElement.getBoundingClientRect(); const copy = document.querySelector('#process .life-copy').getBoundingClientRect(); return { left: b.left, right: b.right, ratio: b.width / b.height, contLeft: cont.left, contRight: cont.right, copyRight: copy.right, w: b.width }; })(),
            form: document.getElementById('partnershipForm').getBoundingClientRect().left,
            pad: [...document.querySelectorAll('main#main > section:not(#process)')].map((s) => `${getComputedStyle(s).paddingTop}/${getComputedStyle(s).paddingBottom}`),
            contact: [document.querySelector('#partnership .split-text').getBoundingClientRect().top, document.getElementById('partnershipForm').getBoundingClientRect().top],
        };
    });
    for (const [id, l] of m.axis) expect(Math.abs(l - m.left), id).toBeLessThanOrEqual(1);
    // 3 sân khấu (hero, Thành phẩm, Sử dụng); mục Đại lý là cảnh ảnh nền lớn (.scene-photo), không phải sân khấu
    expect(m.stages).toHaveLength(3);
    for (const s of m.stages) {
        expect(Math.abs(s.left - m.stages[0].left)).toBeLessThanOrEqual(1);
        expect(Math.abs(s.right - m.right)).toBeLessThanOrEqual(1);
        expect(Math.abs(s.ratio - 1.25)).toBeLessThanOrEqual(0.01);
    }
    expect(Math.abs(m.form - m.stages[0].left)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.live.ratio - 1.2), 'sân khấu vòng đời 6:5').toBeLessThanOrEqual(0.01);
    expect(m.live.left, 'sân khấu vòng đời bên phải khối chữ').toBeGreaterThanOrEqual(m.live.copyRight);
    expect(m.live.right).toBeLessThanOrEqual(m.right + 1);
    expect(m.live.w / 1280, 'sân khấu vòng đời ≥ 48% bề ngang').toBeGreaterThanOrEqual(0.48);
    expect(new Set(m.pad).size, m.pad.join()).toBe(1);
    expect(Math.abs(m.contact[0] - m.contact[1])).toBeLessThanOrEqual(1);
});

test('vòng đời (v8): số luôn đi liền đơn vị trong một khối; khối chữ không chồng vật thể (1280 / 1000 / 390); không có lớp số nền', async ({ page }) => {
    await page.goto('/');
    // Không còn số trang trí nằm sau vật thể ở bất kỳ sân khấu nào
    await expect(page.locator('.stage-giant, .life-num-big, main .stage [aria-hidden="true"]:not(.life-shot)')).toHaveCount(0);
    // Mỗi cảnh: số và đơn vị trong cùng một phần tử .life-num
    for (const t of await page.locator('#processSteps .life-num').allTextContents()) expect(t).toMatch(/^\d+\s?(mg|viên)$/);
    for (const [w, h, minPct] of [[1280, 800, 0.48], [1000, 720, 0.48], [390, 844, 0.75]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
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
        const lefts = await page.locator('main#main > section').evaluateAll((secs) => secs.map((s) => s.querySelector('h1, h2, .page-kicker').getBoundingClientRect().left));
        expect(Math.max(...lefts) - Math.min(...lefts), path).toBeLessThanOrEqual(1);
        const widths = await page.locator('main .btn-row .btn').evaluateAll((b) => b.filter((x) => x.offsetParent).map((x) => Math.round(x.getBoundingClientRect().width)));
        expect(new Set(widths).size, `${path}: ${widths}`).toBe(1);
        await waitAnimations(page);
        const stages = await page.locator('main .stage:not(.life-live)').evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.width, r.width / r.height]; }));
        for (const [l, w, ratio] of stages) {
            expect(Math.abs(l - stages[0][0]), path).toBeLessThanOrEqual(2);
            expect(Math.abs(w - stages[0][1]), path).toBeLessThanOrEqual(2);
            expect(Math.abs(ratio - 1.25), path).toBeLessThanOrEqual(0.01);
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
    const stage = await page.locator('#hero .stage').boundingBox();
    const title = await page.locator('#heroTitle').boundingBox();
    expect(stage.y + stage.height).toBeLessThanOrEqual(title.y + 1);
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
                    bg: ['rgba(0, 0, 0, 0)', probe('background-color', '--bg-primary'), probe('background-color', '--crimson'), probe('background-color', '--gold-primary')],
                    btnBg: ['rgba(0, 0, 0, 0)', probe('background-color', '--gold-primary')],
                    radius: probe('border-radius', '--radius-sm'),
                    fonts: [probe('font-family', '--font-body'), probe('font-family', '--font-quote')],
                };
                const halfPad = `${parseFloat(allowed.pad[0]) / 2}px`;
                allowed.pad.push(halfPad);
                const bad = [];
                const cs = (el) => getComputedStyle(el);
                // h1: Lora 600 trên mọi trang (vòng 4, chất "nhà làm lâu năm"), cỡ --fs-display
                document.querySelectorAll('h1').forEach((el) => { if (cs(el).fontSize !== allowed.h1 || cs(el).fontWeight !== '600' || !/Lora/.test(cs(el).fontFamily)) bad.push(`h1 ${cs(el).fontSize}/${cs(el).fontWeight}/${cs(el).fontFamily}`); });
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
                    if (!el.classList.contains('is-live') && !(el.classList.contains('scene-photo') && s.paddingTop === '0px') && !allowed.pad.includes(s.paddingTop)) bad.push(`section ${el.id || el.className} đệm ${s.paddingTop}`);
                    if (!allowed.bg.includes(s.backgroundColor)) bad.push(`section ${el.id || el.className} nền ${s.backgroundColor}`);
                });
                document.querySelectorAll('body, h1, h2, h3, p, .btn').forEach((el) => { if (!allowed.fonts.includes(cs(el).fontFamily)) bad.push(`font ${el.tagName} ${cs(el).fontFamily}`); });
                return bad;
            });
            expect(r, `${path} @${w}: ${r.join(' | ')}`).toEqual([]);
        }
    }
});

test('nguồn: 0 Three.js / WebGL, dependencies không đổi, màu hình vẽ + lớp sáng chỉ từ token', async () => {
    const read = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
    for (const file of ['src/modules/lifecycle.js', 'src/main.js', 'index.html', 'tuyen-dai-ly.html', 'cau-chuyen.html']) {
        expect(read(file), file).not.toMatch(/three|webgl/i);
    }
    for (const file of ['src/modules/lifecycle.js', 'src/site.js']) expect(read(file), file).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    // Nền dải lụa (canvas) + chùm đèn nón đã gỡ hẳn
    expect(fs.existsSync(new URL('../../src/modules/light.js', import.meta.url))).toBe(false);
    for (const file of ['index.html', 'tuyen-dai-ly.html', 'cau-chuyen.html', 'src/css/home.css', 'src/css/layout.css']) expect(read(file), file).not.toMatch(/hero-light|<canvas|beam-sway|conic-gradient/);
    // Hình vẽ SVG không viết mã màu: màu lấy từ class (token)
    for (const file of ['index.html', 'tuyen-dai-ly.html', 'cau-chuyen.html']) expect(read(file), file).not.toMatch(/(fill|stroke|stop-color)="#/i);
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.dependencies ?? {}).toEqual({});
    expect(Object.keys(pkg.devDependencies).sort()).toEqual(['@playwright/test', '@testing-library/dom',
        '@vercel/analytics', '@vitest/coverage-v8', 'jsdom', 'terser', 'vite', 'vitest']);
});

test('hero (màn chiếu, 07/12/2026): nền tĩnh aria-hidden không bắt chuột, 0 canvas / 0 vòng lặp, khung ngắm 4 góc + bụi vàng (trang trí), dấu niêm "Hơn 15 năm · Một sản phẩm", dòng thông tin, h1 Lora; nút bấm được', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const bg = page.locator('#hero .hero-bg');
    await expect(bg).toHaveAttribute('aria-hidden', 'true');
    expect(await bg.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
    await expect(page.locator('canvas, .hero-light')).toHaveCount(0);
    // Không có hiệu ứng lặp vô hạn nào trên trang
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getComputedTiming?.().iterations === Infinity).length)).toBe(0);
    // Khung ngắm 4 góc + vạch ngắm đáy + bụi vàng: chỉ trang trí (aria-hidden, không bắt chuột); hero cao ≥ một màn trừ header
    await expect(page.locator('#hero .hero-hud')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('#hero .hud-corner')).toHaveCount(4);
    await expect(page.locator('#hero .hud-bar')).toBeVisible();
    await expect(page.locator('#hero .hero-dust')).toHaveAttribute('aria-hidden', 'true');
    expect(await page.locator('#hero .hero-hud').evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
    expect((await page.locator('#hero').boundingBox()).height).toBeGreaterThanOrEqual(800 - 68 - 1);
    // Không còn khung chỉ vàng quanh hộp (thay bằng quầng sáng)
    expect(await page.locator('#hero .hero-stage').evaluate((el) => getComputedStyle(el, '::before').borderTopStyle)).toBe('none');
    await expect(page.locator('#hero .hero-seal')).toHaveText(/Hơn\s+15 năm\s+Một sản phẩm/);
    expect(await page.locator('#hero .hero-seal').evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('double');
    await expect(page.locator('#hero .hero-facts')).toHaveText(/GMP-WHO\s*·\s*60 viên × 500mg/);
    await expect(page.locator('#hero .hero-kicker')).toHaveText('Cordyceps sinensis · Tây Tạng');
    // 07/12/2026 anh Kha bỏ dấu "//": không còn ở chữ, nhãn hay vạch ngắm
    expect(await page.locator('main').innerText()).not.toContain('//');
    expect(await page.locator('#heroTitle').evaluate((h) => getComputedStyle(h).fontFamily)).toMatch(/Lora/);
    // Menu: nút "Liên hệ hợp tác" là nút viền (không tranh nút vàng của hero)
    expect(await page.locator('#navLinks .nav-cta').evaluate((a) => getComputedStyle(a).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    for (const href of ['#product', '#partnership']) {
        const box = await page.locator(`#hero a[href="${href}"]`).boundingBox();
        const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href'), [box.x + box.width / 2, box.y + box.height / 2]);
        expect(hit).toBe(href);
    }
    // Ảnh hộp nằm trọn trong vùng nhìn thấy của hero (không bị cắt)
    const clip = await page.locator('#hero .hero-stage img').evaluate((img) => {
        const r = img.getBoundingClientRect(); const h = img.closest('section').getBoundingClientRect();
        const visH = Math.min(r.height, r.width * img.naturalHeight / img.naturalWidth);
        return { top: r.bottom - visH, heroTop: h.top };
    });
    expect(clip.top).toBeGreaterThanOrEqual(clip.heroTop);
});

for (const path of ['/', '/tuyen-dai-ly.html', '/cau-chuyen.html']) {
    test(`hero ${path}: ở 390 / 600 / 768 / 834 / 959 / 1280 chữ hero không giao phần ảnh nhìn thấy (C-2), không tràn ngang`, async ({ page }) => {
        for (const w of [390, 600, 768, 834, 959, 1280]) {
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
    await expect(hero).toHaveAttribute('data-hide-fab', '');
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
    const items = await page.locator('main .card').evaluateAll((els) => els.map((el) => [...el.children].filter((c) => !c.matches('.note')).map((c) => c.textContent).join(' ')));
    expect(items.length).toBeGreaterThan(0);
    for (const t of items) expect(countWords(t), t).toBeLessThanOrEqual(12);
    for (const t of await page.locator('main .step h3').allInnerTexts()) expect(countWords(t), t).toBeLessThanOrEqual(4);
    const text = (await page.locator('main').innerText()).toLowerCase();
    expect(text).toContain('thu nhập phụ thuộc nỗ lực, không đảm bảo');
    expect(text).toContain('trao đổi trực tiếp khi hợp tác');
    expect(await page.locator('main a[href="/#partnership"]').count()).toBeGreaterThanOrEqual(1);
});

test('trang đại lý: hero cùng khuôn sân khấu (cột 7–12), ảnh thật túi + hộp + lọ không nhãn, ảnh AI có nhãn "Ảnh mẫu"', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/tuyen-dai-ly.html');
    await waitAnimations(page);
    const m = await page.evaluate(() => {
        const c = document.querySelector('main .container');
        const r = c.getBoundingClientRect();
        const st = document.querySelector('main > section .stage').getBoundingClientRect();
        return { left: r.left + parseFloat(getComputedStyle(c).paddingLeft), right: r.right - parseFloat(getComputedStyle(c).paddingRight), sl: st.left, sr: st.right };
    });
    const col = (m.right - m.left - 11 * 32) / 12;
    expect(Math.abs(m.sl - (m.left + 6 * (col + 32)))).toBeLessThanOrEqual(1);
    expect(Math.abs(m.sr - m.right)).toBeLessThanOrEqual(1);
    const srcs = await page.locator('main img').evaluateAll((im) => im.map((i) => i.getAttribute('src')));
    expect(srcs).toEqual(['/images/that-tui-hop-lo-1200.webp', '/images/that-vien-nang-850.webp']);
    await expect(page.locator('main [data-photo="that"] .sample-badge')).toHaveCount(0);
    // Trang đại lý chỉ còn ảnh thật (viên nang thật thay ảnh AI từ 07/12/2026)
    await expect(page.locator('main [data-photo="mau"]')).toHaveCount(0);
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
        await page.locator('#product summary').focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('#product details')).toHaveAttribute('open', '');
        // Hiệu ứng "đặt xuống" ngắn (≤ 400ms)
        const ms = await page.locator('.product-details-body').evaluate((el) => parseFloat(getComputedStyle(el).animationDuration) * 1000);
        expect(ms).toBeLessThanOrEqual(400);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}`).toBeLessThanOrEqual(0);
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
        await page.locator('#product summary').click();
        await expect(page.locator('#product details')).toHaveAttribute('open', '');
        await page.waitForTimeout(450);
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
        expect(m.nameFont).toMatch(/Lora/);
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

test('tờ Chi tiết + thẻ trang Đại lý: mỗi mục đúng 1 icon nhỏ + 1 watermark aria-hidden cùng hình, watermark nằm sau chữ, chữ trên watermark ≥ 4.5:1', async ({ page }) => {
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
    await page.locator('#product summary').click();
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

    await page.goto('/tuyen-dai-ly.html');
    const cards = await check('main .card', ':scope > .card-icon');
    expect(cards.length).toBe(11);
    for (const it of cards) {
        expect(it, JSON.stringify(it)).toMatchObject({ icons: 1, wms: 1, hidden: true, same: true, behind: true, noPointer: true, clipped: true });
        expect(it.worst).toBeGreaterThanOrEqual(4.5);
    }
    console.log(`[tương phản] thẻ Đại lý, chữ trên watermark (xấu nhất): ${Math.min(...cards.map((i) => i.worst)).toFixed(2)}:1`);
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
    const unused = walk('public/images').map((f) => path.relative('public', f)).filter((rel) => !all.includes(`/${rel}`));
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
    // Câu trích Lora nghiêng, viền trái vàng
    const q = await page.locator('main blockquote').evaluate((el) => {
        const p = getComputedStyle(el.querySelector('p'));
        const probe = document.createElement('div');
        probe.style.color = 'var(--gold-primary)';
        document.body.append(probe);
        const gold = getComputedStyle(probe).color;
        probe.remove();
        return { font: p.fontFamily, style: p.fontStyle, border: getComputedStyle(el).borderLeftColor, gold };
    });
    expect(q.font).toMatch(/Lora/);
    expect(q.style).toBe('italic');
    expect(q.border).toBe(q.gold);
});

test('Câu chuyện: ảnh đều là ảnh thật không nhãn, không lặp, ảnh trong bài có chú thích; 0 ảnh AI', async ({ page }) => {
    await page.goto('/cau-chuyen.html');
    const photos = await page.locator('main [data-photo]').evaluateAll((els) => els.map((el) => ({
        kind: el.dataset.photo, badges: el.querySelectorAll('.sample-badge').length, src: el.querySelector('img').getAttribute('src'),
    })));
    expect(photos.map((p) => p.kind)).toEqual(['that', 'that']);
    for (const p of photos) expect(p.badges, p.src).toBe(0);
    expect(new Set(photos.map((p) => p.src)).size).toBe(photos.length);
    await expect(page.locator('.story-hero img')).toHaveAttribute('src', /that-hop-mo-/);
    await expect(page.locator('.story-col img')).toHaveAttribute('src', /that-lo-/);
    await expect(page.locator('.story-col figure figcaption')).toHaveCount(1);
    expect(await page.locator('main img').evaluateAll((im) => im.filter((i) => /vong-doi|vien-nang|that-tui-hop-lo/.test(i.getAttribute('src') || '')).length)).toBe(0);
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
    const blocks = [...document.querySelectorAll('[data-fab-avoid]')].flatMap((r) => [...r.querySelectorAll('p, li, h1, h2, h3, blockquote, figcaption, dt, dd, summary, a.btn, .sample-badge')]);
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
        // Nút / nhãn "Ảnh mẫu": so cả khung; chữ khác: so từng nút chữ (bỏ icon / watermark SVG)
        outer: for (const el of blocks) {
            if (el.matches('a.btn, .sample-badge')) {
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
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/cau-chuyen.html');
        await page.waitForLoadState('networkidle');
        const r = await fabScan(page, null, '.story-article');
        expect(r.bad, r.bad.join('\n')).toEqual([]);
        expect(r.shown, 'nút có hiện ở các khoảng trống giữa chữ').toBeGreaterThan(3);
        // N-8: trang chủ — câu dẫn + nút cảnh 5 và khối Đại lý
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        const a = await fabScan(page, '#product', '#product .split-text');
        expect(a.bad, a.bad.join('\n')).toEqual([]);
        const b = await fabScan(page, '#dealer', '#dealer');
        expect(b.bad, b.bad.join('\n')).toEqual([]);
    });
}

test('nút nổi 390: trang Đại lý (thẻ, các bước) và cảnh Sử dụng trang chủ không bị nút che ở mọi nấc cuộn 60px', async ({ page }) => {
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

test('vòng 3–4: Lora chỉ ở h1, câu trích Câu chuyện, tên sản phẩm, dấu niêm; sprite mỗi trang chỉ có symbol được dùng; không dùng ảnh túi + hộp ở trang Câu chuyện', async ({ page }) => {
    const loraOf = () => page.evaluate(() => [...document.querySelectorAll('main *')]
        .filter((el) => /Lora/.test(getComputedStyle(el).fontFamily) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
        .map((el) => (el.closest('h1') ? 'h1' : el.closest('.story-quote') ? 'trích dẫn' : el.closest('#productName') ? 'tên sản phẩm' : el.closest('.hero-seal') ? 'dấu niêm' : `${el.tagName}.${el.className}`)));
    await page.goto('/cau-chuyen.html');
    expect([...new Set(await loraOf())].sort()).toEqual(['h1', 'trích dẫn']);
    expect(await page.locator('main img').evaluateAll((im) => im.filter((i) => /that-tui-hop-lo/.test(i.getAttribute('src') || '')).length)).toBe(0);
    for (const path of ['/', '/tuyen-dai-ly.html']) {
        await page.goto(path);
        const r = await page.evaluate(() => {
            const used = new Set([...document.querySelectorAll('use')].map((u) => u.getAttribute('href').slice(1)));
            return [...document.querySelectorAll('symbol')].map((s) => s.id).filter((id) => !used.has(id));
        });
        expect(r, `${path}: symbol thừa`).toEqual([]);
    }
    await page.goto('/');
    await page.locator('#product summary').click();
    await page.waitForTimeout(500);
    expect([...new Set(await loraOf())].sort()).toEqual(['dấu niêm', 'h1', 'tên sản phẩm']);
    // Watermark con dấu GMP ≥ 120px (đo sau hiệu ứng "đặt xuống")
    expect((await page.locator('.wm--seal').boundingBox()).height).toBeGreaterThanOrEqual(119.5);
});

// ===================================
// MD-UI-03 vòng 5 — vào thẳng neo ở CPU chậm (N-10), dấu niêm + dòng thông tin ở màn hẹp (N-11)
// ===================================
test('vào thẳng /#product, /#use, /#dealer ở CPU chậm 4×: CLS < 0.1 và dừng đúng mục (lặp 3 lần)', async ({ browser }) => {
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
            const r = await page.evaluate((id) => ({ cls: window.__cls, top: document.querySelector(id).getBoundingClientRect().top }), hash);
            expect(r.cls, `${hash} lần ${i + 1}: CLS ${r.cls.toFixed(3)}`).toBeLessThan(0.1);
            // Mục đích nằm ngay dưới menu (sai số ±40px)
            expect(Math.abs(r.top - 68), `${hash} lần ${i + 1}: mục cách đỉnh ${Math.round(r.top)}px`).toBeLessThanOrEqual(40);
            await ctx.close();
        }
    }
});

test('màn < 600px: chữ trong dấu niêm nằm gọn trong vòng trong; dòng thông tin không có dấu "·" lẻ cuối dòng', async ({ page }) => {
    for (const [w, h] of [[360, 780], [390, 844], [414, 896], [599, 900]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('/');
        await page.waitForLoadState('networkidle');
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
