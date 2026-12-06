// ===================================
// MỤC LỤC TRANG CÂU CHUYỆN — đánh dấu chương đang đọc (aria-current="location").
// Màn hẹp: mục lục là một hàng cuộn ngang, tự cuộn ngang để chương đang đọc luôn thấy được.
// Không gọi mạng, không lưu dữ liệu. JS lỗi / tắt JS thì link mục lục vẫn nhảy tới chương bình thường.
// ===================================

function initStoryToc() {
    const toc = document.getElementById('storyToc');
    if (!toc) return;
    const list = toc.querySelector('.story-toc-list');
    const links = [...toc.querySelectorAll('a.story-toc-link[href^="#"]')];
    const items = links
        .map((link) => ({ link, chapter: document.getElementById(link.getAttribute('href').slice(1)) }))
        .filter((it) => it.chapter);
    if (!items.length) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let current = null;
    let pending = false;

    // Giữ chương đang đọc trong khung hàng cuộn ngang (chỉ cuộn ngang, không kéo trang)
    const keepVisible = (link) => {
        if (!list || list.scrollWidth <= list.clientWidth) return;
        const left = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
        list.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
    };

    const setCurrent = (item) => {
        if (item === current) return;
        current?.link.removeAttribute('aria-current');
        current = item;
        if (!item) return;
        item.link.setAttribute('aria-current', 'location');
        keepVisible(item.link);
    };

    // Chương đang đọc = chương cuối cùng có đầu chương đã đi qua vạch đọc (1/3 màn hình từ trên)
    const update = () => {
        pending = false;
        const line = window.innerHeight / 3;
        let found = null;
        for (const it of items) {
            if (it.chapter.getBoundingClientRect().top <= line) found = it;
        }
        setCurrent(found);
    };

    const schedule = () => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    // Bấm mục lục: đánh dấu ngay chương được chọn (không chờ cuộn xong)
    items.forEach((it) => it.link.addEventListener('click', () => setCurrent(it)));
}

try {
    initStoryToc();
} catch (err) {
    console.warn('Lỗi khởi tạo mục lục:', err);
}
