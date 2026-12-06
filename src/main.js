// ===================================
// MAIN.JS — Trang chủ
// Nội dung lấy từ data/*.js, form gửi email qua Web3Forms (src/config.js).
// ===================================
import { observeReveal } from './site.js';
import { renderProduct, renderBenefits, renderProcess } from './modules/render-sections.js';
import { product } from '../data/products.js';
import { processSteps } from '../data/processSteps.js';
import { CONTACT, WEB3FORMS_ACCESS_KEY } from './config.js';

// ===================================
// TOAST — thông báo nhỏ dưới màn hình
// ===================================
let toastTimer = null;

function showToast(message, success = true, { duration = 4000 } = {}) {
  const toast = document.getElementById('toast');
  const icon = toast?.querySelector('.toast-icon');
  const text = document.getElementById('toastMessage');
  if (!toast || !icon || !text) return;

  icon.textContent = success ? '✓' : '!';
  text.textContent = message;
  toast.classList.toggle('toast--error', !success);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
}

// ===================================
// NỘI DUNG
// ===================================
try {
  renderProduct(product);
  renderBenefits(product);
  renderProcess(processSteps);
  observeReveal(document.getElementById('processSteps') || document);
} catch (err) {
  console.warn('Lỗi hiển thị nội dung:', err);
}

// ===================================
// FORM LIÊN HỆ HỢP TÁC
// ===================================
function initPartnershipForm() {
  const form = document.getElementById('partnershipForm');
  if (!form) return;

  const fallbackMsg = `Vui lòng gọi hoặc nhắn Zalo ${CONTACT.phoneDisplay} — chúng tôi phản hồi ngay.`;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const value = (id) => document.getElementById(id)?.value?.trim() || '';
    const name = value('partnerName');
    const phone = value('partnerPhone');
    const email = value('partnerEmail');
    const typeSelect = document.getElementById('partnerType');
    const typeLabel = typeSelect?.selectedOptions?.[0]?.textContent?.trim() || '';
    const location = value('partnerLocation');
    const note = value('partnerNote');

    if (!name || !phone) {
      showToast('Vui lòng nhập họ tên và số điện thoại', false);
      return;
    }

    // Chưa cấu hình nơi nhận email → hướng khách gọi / Zalo, không để mất liên hệ
    if (!WEB3FORMS_ACCESS_KEY) {
      showToast(fallbackMsg, false, { duration: 8000 });
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn?.textContent;
    if (submitBtn) {
      submitBtn.textContent = 'Đang gửi…';
      submitBtn.disabled = true;
    }

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Yêu cầu hợp tác mới: ${name} (${phone})`,
          from_name: 'Website Maldalla Duy Đức',
          'Họ tên': name,
          'Số điện thoại': phone,
          'Email': email || '(không có)',
          'Loại hình': typeLabel,
          'Tỉnh/Thành phố': location || '(không ghi)',
          'Ghi chú': note || '(không có)',
          ...(email ? { replyto: email } : {}),
          botcheck: form.querySelector('[name="botcheck"]')?.checked || false,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) throw new Error(result.message || `HTTP ${res.status}`);

      showToast('Cảm ơn bạn! Chúng tôi sẽ gọi lại trong 24 giờ làm việc.', true, { duration: 6000 });
      form.reset();
    } catch (err) {
      console.warn('Lỗi gửi form hợp tác:', err);
      showToast(`Gửi chưa thành công. ${fallbackMsg}`, false, { duration: 8000 });
    } finally {
      if (submitBtn) {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    }
  });
}

try {
  initPartnershipForm();
} catch (err) {
  console.warn('Lỗi khởi tạo form:', err);
}

// ===================================
// VERCEL ANALYTICS — tải khi trình duyệt rảnh
// ===================================
const whenIdle = window.requestIdleCallback
  ? window.requestIdleCallback.bind(window)
  : (cb) => setTimeout(cb, 2000);
whenIdle(async () => {
  try {
    const { inject } = await import('@vercel/analytics');
    inject();
  } catch (err) {
    console.warn('Không tải được Vercel Analytics:', err);
  }
}, { timeout: 3000 });
