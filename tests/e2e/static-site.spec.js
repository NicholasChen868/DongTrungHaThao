// @ts-check
// Kiểm tra website tĩnh sau đợt làm mới giao diện (MD-UI-01):
// mọi trang mở được, console sạch, không gọi database, liên hệ (gọi / Zalo / form)
// luôn có đường ra, nav/footer giống nhau trên mọi trang.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { CONTACT, WEB3FORMS_ACCESS_KEY } from '../../src/config.js';

const PAGES = [
    '/',
    '/cau-chuyen.html',
    '/tuyen-dai-ly.html',
    '/ban-do-suc-khoe.html',
    '/chinh-sach-bao-mat.html',
    '/chinh-sach-doi-tra.html',
    '/dieu-khoan-su-dung.html',
    '/404.html',
];

// Domain database / hệ thống cũ — website tĩnh không được gọi tới
const BACKEND = /supabase|firebase|firestore|\/rest\/v1\/|\/auth\/v1\//i;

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
    // Nút "Xem bản đồ" phải chạy được dưới CSP (trước đây dùng onclick inline nên bị chặn)
    await page.goto('/ban-do-suc-khoe.html');
    await page.fill('#birthYear', '1990');
    await page.locator('#mapForm button[type="submit"]').click();
    await expect(page.locator('#resultSection')).toBeVisible({ timeout: 5000 });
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
    await page.locator('#process').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(fab).toBeVisible();

    await page.goto('/tuyen-dai-ly.html');
    await page.waitForLoadState('networkidle');
    await expect(fab).toBeHidden();
    await page.locator('.dealer-forms').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(fab).toBeVisible();
});

test('trang chủ: đúng 6 mục theo thứ tự, 1 h1, hero ngắn gọn, số liệu có sẵn', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main#main > section').evaluateAll((s) => s.map((x) => x.id));
    expect(ids).toEqual(['hero', 'product', 'process', 'story', 'dealer', 'partnership']);
    await expect(page.locator('h1')).toHaveCount(1);

    // Chữ phụ trong hero (không tính tiêu đề) ≤ 40 từ
    const heroText = await page.locator('#hero .hero-promise').innerText();
    expect(heroText.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(40);

    // Ảnh sản phẩm thật là neo nhìn chính, không gắn nhãn ảnh mẫu
    await expect(page.locator('#hero img[src*="product-cordyceps"]')).toBeVisible();
    await expect(page.locator('#hero .sample-badge')).toHaveCount(0);

    // Số liệu nằm sẵn trong HTML, không đếm từ 0
    await expect(page.locator('.hero-stat-num')).toHaveText(['15+', '10.000+', '500+']);

    // Nội dung sản phẩm / quy trình render từ data/*.js, không lộ ký tự HTML thô
    await expect(page.locator('#productPrice')).toHaveText('1.450.000₫');
    await expect(page.locator('#processSteps > li')).toHaveCount(4);
    await expect(page.locator('#benefitsList > li')).toHaveCount(6);
    expect(await page.locator('main').innerText()).not.toMatch(/&nbsp;|&#\d+;/);

    // Ảnh AI phải có nhãn "Ảnh mẫu"
    for (const src of ['golden-powder', 'process-cultivation-room']) {
        const fig = page.locator(`figure:has(img[src*="${src}"])`);
        await expect(fig.locator('.sample-badge')).toHaveText('Ảnh mẫu');
    }
});

test('trang chủ ở khổ 390px: thấy ảnh, tiêu đề và nút hợp tác ngay màn đầu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    for (const sel of ['#hero img', '#heroTitle', '#hero a[href="#partnership"]']) {
        const box = await page.locator(sel).boundingBox();
        expect(box, sel).not.toBeNull();
        expect(box.y + box.height, sel).toBeLessThanOrEqual(844);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
});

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
    // Không hiện tỉ lệ hoa hồng cho tới khi Bố chốt (chỉ cho phép "100% nguyên chất")
    expect(text.replace(/100% con nhộng/g, '')).not.toMatch(/\d+\s*%/);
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

test('bản đồ sức khỏe: nhập năm sinh ra kết quả và link chia sẻ ?ten=&nam=', async ({ page }) => {
    await page.goto('/ban-do-suc-khoe.html');
    await page.fill('#birthName', 'Hà');
    await page.fill('#birthYear', '1985');
    await page.locator('#mapForm button[type="submit"]').click();
    await expect(page.locator('#resultSection')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#shareLinkInput')).toHaveValue(/ban-do-suc-khoe\.html\?ten=H%C3%A0&nam=1985$/);
    await expect(page.locator('#inputSection')).toBeHidden();
});

test('bản đồ sức khỏe: năm sinh sai thì báo lỗi ngay trên trang', async ({ page }) => {
    await page.goto('/ban-do-suc-khoe.html');
    await page.fill('#birthYear', '1800');
    await page.locator('#mapForm button[type="submit"]').click();
    await expect(page.locator('#mapError')).toBeVisible();
    await expect(page.locator('#resultSection')).toBeHidden();
});

test('bản đồ sức khỏe mở lại được kết quả từ link chia sẻ', async ({ page }) => {
    await page.goto('/ban-do-suc-khoe.html?ten=Ba&nam=1960');
    await expect(page.locator('#resultSection')).toBeVisible();
    await expect(page.locator('.shared-banner')).toContainText('Ba');
    await expect(page.locator('#inputSection')).toBeHidden();
});
