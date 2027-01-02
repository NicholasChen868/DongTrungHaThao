// ===================================
// MAIN.JS — Trang chủ
// Nội dung lấy từ data/*.js, form gửi email qua Web3Forms (src/config.js).
// ===================================
import './site.js';
import { renderProduct } from './modules/render-sections.js';
import { initLifecycle } from './modules/lifecycle.js';
import { initUnbox } from './modules/unbox.js';
import { initPagedSwipe, initStepScroll } from './modules/paged.js';
import { product } from '../data/products.js';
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
} catch (err) {
  console.warn('Lỗi hiển thị nội dung:', err);
}

// ===================================
// MỞ HỘP — cảnh mở đầu. Lỗi thì bỏ lớp .motion để trang về bản tĩnh (năm khối chữ + ảnh xếp dọc), không mất nội dung
// ===================================
try {
  initUnbox();
} catch (err) {
  document.documentElement.classList.remove('motion', 'paged', 'stepped');
  console.warn('Lỗi cảnh Mở hộp:', err);
}

// ===================================
// CHẾ ĐỘ TỪNG MÀN (màn cảm ứng): tờ Chi tiết sản phẩm mở từ link "Chi tiết" ở màn chào giá; đóng tờ thì về lại màn đó
// ===================================
try {
  const sheet = document.getElementById('product');
  const details = sheet?.querySelector('.product-details');
  const more = document.querySelector('.offer-more');
  const paged = () => /(^|\s)(paged|stepped)(\s|$)/.test(document.documentElement.className);
  if (sheet && details && more) {
    more.addEventListener('click', (e) => {
      if (!paged()) return;
      e.preventDefault();
      details.open = true;
      const header = document.getElementById('siteHeader')?.offsetHeight || 0;
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      requestAnimationFrame(() => {
        window.scrollTo({ top: sheet.getBoundingClientRect().top + window.scrollY - header, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    details.addEventListener('toggle', () => {
      if (details.dataset.keepScroll) { // in xong, tờ tự đóng lại: không kéo trang đi đâu
        delete details.dataset.keepScroll;
        return;
      }
      if (!details.open && paged()) sheet.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }
} catch (err) {
  console.warn('Lỗi link Chi tiết sản phẩm:', err);
}

// ===================================
// IN TỜ GIỚI THIỆU A4 — in trang chủ là ra tờ Chi tiết sản phẩm (css/print.css). Trong lúc in: mở tờ, dùng giao diện Sáng
// (chữ tối trên giấy trắng), điền giá; in xong trả lại đúng như trước.
// ===================================
try {
  const details = document.querySelector('#product .product-details');
  const root = document.documentElement;
  let before = null;
  const prepare = () => {
    if (!details || before) return;
    before = { open: details.open, theme: root.getAttribute('data-theme') };
    details.open = true;
    root.setAttribute('data-theme', 'light');
    const price = document.getElementById('printPrice');
    if (price) price.textContent = document.getElementById('productPrice')?.textContent || '';
    details.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
  };
  const restore = () => {
    if (!before) return;
    if (!before.open) details.dataset.keepScroll = '1';
    details.open = before.open;
    if (before.theme) root.setAttribute('data-theme', before.theme);
    else root.removeAttribute('data-theme');
    before = null;
  };
  // Ảnh trong tờ (ảnh lọ, mã QR) vốn hoãn tải: vài giây sau khi trang tải xong thì tải sẵn, để bấm Ctrl + P lúc nào ảnh cũng đã có
  // (trước đây in ngay thì hai ô ảnh trống)
  const warm = () => setTimeout(() => details?.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; }), 4000);
  if (document.readyState === 'complete') warm();
  else window.addEventListener('load', warm, { once: true });
  window.addEventListener('beforeprint', prepare);
  window.addEventListener('afterprint', restore);
  document.getElementById('printSheet')?.addEventListener('click', async () => {
    try {
      prepare(); // mở sẵn để ảnh kịp tải xong rồi mới gọi hộp thoại in
      await Promise.all([...details.querySelectorAll('img')].map((img) => img.decode().catch(() => {})));
    } catch (err) {
      console.warn('Lỗi chuẩn bị in:', err);
    }
    window.print();
  });
} catch (err) {
  console.warn('Lỗi in tờ giới thiệu:', err);
}

// ===================================
// VÒNG ĐỜI VIÊN NANG (lỗi thì bỏ qua — trang vẫn đọc được dạng danh sách tĩnh)
// ===================================
try {
  initLifecycle();
} catch (err) {
  console.warn('Lỗi vòng đời viên nang:', err);
}

// Màn cảm ứng: vuốt mạnh tới đâu cũng chỉ đi một màn (lỗi thì bỏ qua — các điểm dừng CSS vẫn chạy)
try {
  initPagedSwipe();
} catch (err) {
  console.warn('Lỗi chế độ từng màn:', err);
}

// Máy tính: mỗi lần lăn chuột một cảnh (lỗi thì bỏ lớp .stepped — trang cuộn liên tục như trước, thanh Chi tiết hiện lại)
try {
  initStepScroll();
} catch (err) {
  document.documentElement.classList.remove('stepped');
  console.warn('Lỗi chế độ từng cảnh:', err);
}

// ===================================
// SCROLL-SPY — menu đánh dấu mục đang xem (aria-current="true"); markup nav không đổi.
// Mục "Trang chủ" đi cặp với hero; bấm "Trang chủ" ở trang chủ → cuộn mượt lên đầu (không tải lại trang).
// ===================================
function initScrollSpy() {
  const home = document.querySelector('#navLinks a[data-nav-home]');
  home?.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0 });
  });
  if (!('IntersectionObserver' in window)) return;
  const links = [...document.querySelectorAll('#navLinks a[href^="/#"]')];
  const pairs = [[home, document.getElementById('hero')],
    ...links.map((a) => [a, document.getElementById(a.getAttribute('href').slice(2))])].filter(([a, s]) => a && s);
  if (!pairs.length) return;
  const visible = new Set();
  const hero = document.getElementById('hero');
  const productPair = pairs.find(([a]) => a.getAttribute('href') === '/#product');
  const apply = () => {
    // Mục đang xem = mục có trong vùng giữa màn hình, ưu tiên mục nằm dưới cùng.
    // Riêng màn chào giá (giá + nút) của cảnh Mở hộp: nó nằm trong cảnh mở đầu nhưng là phần "Sản phẩm" của trang.
    let current = pairs.filter(([, s]) => visible.has(s)).pop();
    if (productPair && hero?.dataset.beat === '4' && visible.has(hero)) current = productPair;
    pairs.forEach(([a]) => {
      if (current && a === current[0]) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    apply();
  }, { rootMargin: '-40% 0px -55% 0px' });
  pairs.forEach(([, s]) => observer.observe(s));
  hero?.addEventListener('unbox-beat', apply);
}

try {
  initScrollSpy();
} catch (err) {
  console.warn('Lỗi đánh dấu menu:', err);
}

// ===================================
// FORM LIÊN HỆ HỢP TÁC
// ===================================
function initPartnershipForm() {
  const form = document.getElementById('partnershipForm');
  if (!form) return;

  const fallbackMsg = `Vui lòng gọi hoặc nhắn Zalo ${CONTACT.phoneDisplay} (Thứ 2 đến Thứ 7, 8:00–17:30).`;

  // Khách bấm một hình thức ở trang Đại lý (link /?hinh-thuc=dealer#partnership): ô "hình thức hợp tác" chọn sẵn đúng mục đó.
  // Giá trị lạ thì bỏ qua, giữ mục đầu.
  try {
    const chon = new URLSearchParams(window.location.search).get('hinh-thuc');
    const typeSelect = document.getElementById('partnerType');
    if (chon && typeSelect && [...typeSelect.options].some((o) => o.value === chon)) {
      typeSelect.value = chon;
      // Viền vàng cho khách thấy lựa chọn ở trang Đại lý được giữ lại (CSS: select[data-chon-san]); khách tự đổi thì bỏ
      typeSelect.dataset.chonSan = '';
      typeSelect.addEventListener('change', () => { delete typeSelect.dataset.chonSan; }, { once: true });
    }
  } catch (err) {
    console.warn('Lỗi chọn sẵn hình thức hợp tác:', err);
  }

  // Lỗi hiện ngay dưới ô (gắn bằng aria-describedby), tự xóa khi khách sửa
  const setError = (id, show) => {
    const input = document.getElementById(id);
    const msg = document.getElementById(`${id}Error`);
    if (!input || !msg) return;
    msg.hidden = !show;
    if (show) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  };
  for (const id of ['partnerName', 'partnerPhone', 'partnerEmail', 'partnerConsent']) {
    const input = document.getElementById(id);
    input?.addEventListener(input.type === 'checkbox' ? 'change' : 'input', () => setError(id, false));
  }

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
    const consent = document.getElementById('partnerConsent')?.checked;
    const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const errors = {
      partnerName: !name,
      partnerPhone: !phone,
      partnerEmail: !emailOk,
      partnerConsent: !consent,
    };
    Object.entries(errors).forEach(([id, bad]) => setError(id, bad));
    const firstBad = Object.keys(errors).find((id) => errors[id]);
    if (firstBad) {
      document.getElementById(firstBad)?.focus();
      showToast(!name || !phone ? 'Vui lòng nhập họ tên và số điện thoại' : 'Vui lòng kiểm tra lại các ô được đánh dấu', false);
      return;
    }

    // Chưa cấu hình nơi nhận email → hướng khách gọi / Zalo, không để mất liên hệ
    if (!WEB3FORMS_ACCESS_KEY) {
      showToast(fallbackMsg, false, { duration: 8000 });
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    let sent = false;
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
          from_name: 'Website Maldala Duy Đức',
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
      sent = true;
    } catch (err) {
      console.warn('Lỗi gửi form hợp tác:', err);
      showToast(`Gửi chưa thành công. ${fallbackMsg}`, false, { duration: 8000 });
    } finally {
      if (submitBtn) {
        if (sent) {
          // Trạng thái "đã gửi" vài giây rồi trở lại bình thường
          submitBtn.textContent = 'Đã gửi ✓';
          submitBtn.classList.add('is-sent');
          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.classList.remove('is-sent');
            submitBtn.disabled = false;
          }, 4000);
        } else {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        }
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
