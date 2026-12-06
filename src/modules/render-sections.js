// ===================================
// RENDER SECTIONS — Sản phẩm, lợi ích, quy trình (trang chủ)
// Nội dung lấy từ data/*.js. Dựng bằng DOM + textContent nên không cần escape HTML.
// ===================================

// Dữ liệu cũ có viết sẵn ký tự HTML (&nbsp;, &#8209;) → đổi sang ký tự thật
export function cleanText(value) {
    return String(value ?? '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&#8209;/g, '‑')
        .replace(/&amp;/g, '&');
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value != null) el.textContent = cleanText(value);
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = cleanText(text);
    return node;
}

export function renderProduct(product) {
    if (!product) return;
    setText('productName', product.name);
    setText('productDesc', product.description);
    setText('productCapsules', `${product.capsuleCount} ${product.capsuleUnit}`);
    setText('productUsage', product.usage);
    setText('productStorage', product.storage);
    setText('productOrigin', product.origin);
    setText('productCert', product.certification);

    const price = Number(product.price) || 0;
    setText('productPrice', price ? `${price.toLocaleString('vi-VN')}₫` : 'Liên hệ');

    const list = document.getElementById('productIngredients');
    if (list) {
        list.replaceChildren(...(product.ingredients || []).map((item) => el('li', null, item)));
    }
}

export function renderBenefits(product) {
    const list = document.getElementById('benefitsList');
    if (!list || !product?.benefits) return;
    list.replaceChildren(...product.benefits.map((b) => el('li', null, b.title)));
}

export function renderProcess(steps) {
    const list = document.getElementById('processSteps');
    if (!list || !steps) return;

    list.replaceChildren(...steps.map((step, i) => {
        const item = el('li', 'process-step reveal');
        const num = el('span', 'process-step-num', String(i + 1));
        num.setAttribute('aria-hidden', 'true');

        const title = el('h3', null, step.title);
        const duration = el('p', 'process-step-duration', step.duration);
        const summary = el('p', 'process-step-summary', step.summary || '');

        const details = document.createElement('details');
        details.append(el('summary', null, 'Xem chi tiết'), el('p', null, step.description));

        item.append(num, title, duration);
        if (step.summary) item.append(summary);
        item.append(details);
        return item;
    }));
}
