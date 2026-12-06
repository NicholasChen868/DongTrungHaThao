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

export function renderProduct(product) {
    if (!product) return;
    setText('productName', product.name);
    setText('productDesc', product.description);
    setText('productCapsules', `${product.capsuleCount} ${product.capsuleUnit}`);
    setText('productUsage', product.usage);
    setText('productStorage', product.storage);
    setText('productOrigin', product.origin);
    renderCert(product.certification);

    const price = Number(product.price) || 0;
    setText('productPrice', price ? `${price.toLocaleString('vi-VN')}₫` : 'Liên hệ');

    const list = document.getElementById('productIngredients');
    if (list) {
        list.replaceChildren(...(product.ingredients || []).map((item) => el('li', null, item)));
    }
}
