// ===================================
// RENDER SECTIONS — thông số sản phẩm (trang chủ)
// HTML đã có sẵn nội dung (để đọc được khi tắt JS); hàm này đồng bộ lại từ data/products.js.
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

// Chứng nhận → huy hiệu gọn: tên (trước ngoặc) + một dòng giải thích (trong ngoặc). Không đổi chữ.
function renderCert(text) {
    const box = document.getElementById('productCert');
    if (!box || !text) return;
    const m = cleanText(text).match(/^(.*?)\s*\((.*)\)\s*$/);
    if (!m) { box.textContent = cleanText(text); return; }
    box.replaceChildren(el('strong', 'cert-name', m[1]), el('span', 'cert-desc', m[2]));
}

// Số + đơn vị trong cùng một phần tử: số to, đơn vị nhỏ ngay cạnh (DESIGN.md). Chữ đọc liền: "60 viên/hộp".
function renderFigure(id, num, unit, pre) {
    const box = document.getElementById(id);
    if (!box || num == null) return;
    const parts = [];
    if (pre) parts.push(el('span', 'spec-figure-pre', pre), document.createTextNode(' '));
    parts.push(el('span', 'spec-figure-num', num));
    if (unit) parts.push(...(unit.startsWith('°') ? [] : [document.createTextNode(' ')]), el('span', 'spec-figure-unit', unit));
    box.replaceChildren(...parts);
}

const norm = (t) => cleanText(t).replace(/\s+/g, ' ').trim();

// Giá tính theo ngày (màn kết của cảnh Mở hộp): giá một hộp ÷ số ngày dùng hết hộp (ngày 2 viên), làm tròn nghìn đồng.
// Thiếu giá hoặc số viên → 0 (không hiện dòng này).
export function pricePerDay(product, perDayCapsules = 2) {
    const price = Number(product?.price) || 0;
    const days = (Number(product?.capsuleCount) || 0) / perDayCapsules;
    return price > 0 && days > 0 ? Math.round(price / days / 1000) * 1000 : 0;
}

export function renderProduct(product) {
    if (!product) return;
    // Tên sản phẩm trong HTML có "Duy Đức" tô màu thương hiệu: chỉ ghi đè khi chữ khác data
    const nameEl = document.getElementById('productName');
    if (nameEl && product.name && norm(nameEl.textContent) !== norm(product.name)) nameEl.textContent = cleanText(product.name);
    setText('productDesc', product.description);
    renderFigure('productCapsules', product.capsuleCount, product.capsuleUnit);
    setText('productUsage', product.usage);
    renderFigure('productStorageLimit', product.storageLimit && product.storageLimit.replace(/°C$/, ''), '°C', 'dưới');
    setText('productStorage', product.storage);
    setText('productOrigin', product.origin);
    renderCert(product.certification);

    const price = Number(product.price) || 0;
    setText('productPrice', price ? `${price.toLocaleString('vi-VN')}₫` : 'Liên hệ');
    const perDay = pricePerDay(product);
    if (perDay) setText('productPerDay', `Khoảng ${perDay.toLocaleString('vi-VN')}đ mỗi ngày`);

    const list = document.getElementById('productIngredients');
    if (list) {
        list.replaceChildren(...(product.ingredients || []).map((item) => el('li', null, item)));
    }
}
