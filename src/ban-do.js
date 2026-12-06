// ===================================
// BẢN ĐỒ SỨC KHỎE NGŨ HÀNH — ban-do-suc-khoe.html
// Kết quả chia sẻ nằm ngay trong link (?ten=...&nam=...), không cần database.
// Công thức ngũ hành ở src/utils/ngu-hanh.js (không đổi).
// ===================================
import './site.js';
import { analyzeNguHanh, getHealthMap } from './utils/ngu-hanh.js';
import { escapeHTML } from './utils/sanitize.js';

const form = document.getElementById('mapForm');
const inputSection = document.getElementById('inputSection');
const resultSection = document.getElementById('resultSection');
const errorEl = document.getElementById('mapError');
const loadingEl = document.getElementById('loadingOverlay');

const ICONS = {
    target: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    warning: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    leaf: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    bolt: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>',
    heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
};

function isValidYear(year) {
    return Number.isInteger(year) && year >= 1920 && year <= new Date().getFullYear();
}

function renderResult(name, year) {
    const healthMap = getHealthMap(year);
    if (!healthMap) return null;
    const data = analyzeNguHanh(year);
    const e = escapeHTML;

    const cards = [
        { icon: ICONS.target, title: 'Cơ quan trọng yếu', value: data.organTarget, detail: data.healthAdvice },
        { icon: ICONS.warning, title: 'Điểm yếu dễ mắc', value: data.weakness, detail: `Mùa suy yếu: ${data.season}` },
        { icon: ICONS.leaf, title: 'Dinh dưỡng bổ trợ', value: data.dietTip, detail: data.recommendation },
        { icon: ICONS.bolt, title: 'Năng lượng cốt lõi', value: data.strength, detail: `Tương hợp: ${data.compatibleElements.join(' & ')}` },
    ].map((c) => `
        <div class="info-card">
            <div class="ic-header"><span class="ic-icon">${c.icon}</span><h3 class="ic-title">${e(c.title)}</h3></div>
            <p class="ic-value">${e(c.value)}</p>
            <p class="ic-detail">${e(c.detail)}</p>
        </div>`).join('');

    resultSection.innerHTML = `
        <div class="element-hero">
            <p class="element-icon-big" aria-hidden="true">${e(healthMap.icon)}</p>
            <h2 class="element-name">Mệnh ${e(data.element)}</h2>
            <p class="element-info">Ngũ Hành bản mệnh, tuổi ${e(data.conGiap)} (${e(data.canChi)})</p>
        </div>

        <div class="cards-grid">
            ${cards}
            <div class="info-card emotional-card">
                <div class="ic-header"><span class="ic-icon">${ICONS.heart}</span><h3 class="ic-title">Thông điệp dành riêng cho ${e(name)}</h3></div>
                <p class="emotional-text">“${e(data.emotionalKey)}”</p>
            </div>
        </div>

        <div id="shareSection"></div>

        <div class="cta-bottom">
            <h3>Bổ chân khí, dưỡng trí và thể</h3>
            <p class="cta-bottom-text">
                Trong Đông Y, Đông Trùng Hạ Thảo có tính bình, vị ngọt, đi vào kinh Phổi và Thận — hỗ trợ điều hòa sinh lực cho mệnh <strong>${e(data.element)}</strong> của bạn. Đầu óc sáng hơn, cơ thể bền hơn — bắt đầu từ cân bằng bên trong.
            </p>
            <a href="/#partnership" class="btn btn-primary">Tìm hiểu thêm về Maldalla</a>
            <p class="cta-bottom-note">
                Bản đồ sức khỏe dựa trên kiến thức Đông Y truyền thống, không phải chẩn đoán y tế. Sản phẩm là thực phẩm bảo vệ sức khỏe (phân loại theo quy định Việt Nam), không phải thuốc, không thay thế thuốc chữa bệnh. Tham khảo bác sĩ trước khi sử dụng.
            </p>
        </div>`;

    resultSection.hidden = false;
    return data.element;
}

function showShare(name, year) {
    const shareSection = document.getElementById('shareSection');
    if (!shareSection) return;

    const shareUrl = `${window.location.origin}/ban-do-suc-khoe.html?ten=${encodeURIComponent(name)}&nam=${year}`;
    shareSection.innerHTML = `
        <div class="share-section">
            <label for="shareLinkInput">Gửi kết quả Ngũ Hành của bạn cho bạn bè và người thân:</label>
            <div class="share-link-row">
                <input type="text" class="share-link-input" id="shareLinkInput" value="${escapeHTML(shareUrl)}" readonly />
                <button type="button" class="btn btn-secondary" id="shareCopyBtn">Sao chép link</button>
            </div>
        </div>`;

    const btn = document.getElementById('shareCopyBtn');
    btn.addEventListener('click', async () => {
        const input = document.getElementById('shareLinkInput');
        try {
            await navigator.clipboard.writeText(input.value);
        } catch {
            input.select();
            document.execCommand('copy');
        }
        btn.textContent = 'Đã sao chép';
        setTimeout(() => { btn.textContent = 'Sao chép link'; }, 2000);
    });
}

function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = !message;
}

form?.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
        const name = document.getElementById('birthName').value.trim().slice(0, 60) || 'Bạn';
        const year = parseInt(document.getElementById('birthYear').value, 10);

        if (!isValidYear(year)) {
            showError(`Vui lòng nhập năm sinh từ 1920 đến ${new Date().getFullYear()} (VD: 1985).`);
            document.getElementById('birthYear').focus();
            return;
        }
        showError('');
        loadingEl.hidden = false;

        setTimeout(() => {
            loadingEl.hidden = true;
            inputSection.hidden = true;
            if (renderResult(name, year)) showShare(name, year);
            resultSection.focus({ preventScroll: true });
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 1200);
    } catch (err) {
        console.warn('Lỗi xem bản đồ sức khỏe:', err);
        showError('Có lỗi khi xem bản đồ. Vui lòng thử lại.');
    }
});

// --- Mở kết quả được chia sẻ từ link (?ten=&nam=) ---
try {
    const params = new URLSearchParams(window.location.search);
    const sharedName = (params.get('ten') || '').trim().slice(0, 60) || 'Bạn';
    const sharedYear = parseInt(params.get('nam'), 10);

    if (isValidYear(sharedYear)) {
        inputSection.hidden = true;
        renderResult(sharedName, sharedYear);

        const banner = document.createElement('p');
        banner.className = 'shared-banner';
        banner.textContent = `Kết quả Ngũ Hành của ${sharedName}. `;
        const tryLink = document.createElement('a');
        tryLink.href = '/ban-do-suc-khoe.html';
        tryLink.textContent = 'Xem mệnh của bạn';
        banner.appendChild(tryLink);
        resultSection.insertBefore(banner, resultSection.firstChild);
    }
} catch (err) {
    console.warn('Lỗi mở kết quả chia sẻ:', err);
}
