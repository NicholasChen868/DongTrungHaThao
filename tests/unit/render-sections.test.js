// Kiểm tra phần đồng bộ nội dung trang chủ từ data/*.js
import { describe, it, expect, beforeEach } from 'vitest';
import * as renderSections from '../../src/modules/render-sections.js';
import { cleanText, renderProduct } from '../../src/modules/render-sections.js';
import { shotAt, washAt, nuiAt } from '../../src/modules/lifecycle.js';
import { product } from '../../data/products.js';
import { processSteps } from '../../data/processSteps.js';

describe('cleanText', () => {
    it('đổi ký tự HTML viết sẵn trong data thành ký tự thật', () => {
        expect(cleanText('nhất&nbsp;thời')).toBe('nhất\u00a0thời');
        expect(cleanText('GMP&#8209;WHO')).toBe('GMP‑WHO');
    });

    it('không lỗi với giá trị rỗng', () => {
        expect(cleanText(undefined)).toBe('');
        expect(cleanText(null)).toBe('');
    });
});

describe('thông số sản phẩm', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <h3 id="productName"></h3><p id="productDesc"></p><dd id="productCapsules"></dd>
            <ul id="productIngredients"></ul><dd id="productUsage"></dd><dd id="productStorage"></dd>
            <dd id="productOrigin"></dd><p id="productCert"></p><span id="productPrice"></span>`;
    });

    it('hiện giá, quy cách, thành phần từ data/products.js', () => {
        renderProduct(product);
        expect(document.getElementById('productPrice').textContent).toBe('1.450.000₫');
        expect(document.getElementById('productCapsules').textContent).toBe('60 viên/hộp');
        expect(document.querySelectorAll('#productIngredients li')).toHaveLength(product.ingredients.length);
    });

    it('chứng nhận thành huy hiệu gọn: tên + một dòng giải thích, không đổi chữ', () => {
        renderProduct(product);
        const cert = document.getElementById('productCert');
        expect(cert.querySelector('.cert-name').textContent).toBe('Đạt chuẩn GMP-WHO');
        expect(cert.querySelector('.cert-desc').textContent.length).toBeGreaterThan(20);
        expect(cert.textContent.replace(/\s+/g, '')).toBe(product.certification.replace(/[()\s]/g, ''));
    });

    it('không còn dựng lưới lợi ích / quy trình bằng JS (các bước nằm sẵn trong HTML)', () => {
        expect(renderSections.renderBenefits).toBeUndefined();
        expect(renderSections.renderProcess).toBeUndefined();
        expect(product.benefits).toBeUndefined();
    });

    it('không có inline style trong nội dung render', () => {
        renderProduct(product);
        expect(document.body.innerHTML).not.toContain('style=');
    });
});

describe('vòng đời viên nang', () => {
    it('data có đúng 4 bước chế biến Đông Trùng Hạ Thảo Tây Tạng, chỉ bước đóng nang có số (500mg), nhãn ≤ 4 từ', () => {
        expect(processSteps.map((s) => s.title)).toEqual(['Chọn nguyên liệu', 'Sơ chế, kiểm định', 'Sấy thăng hoa', 'Đóng viên nang']);
        expect(processSteps.map((s) => s.figure)).toEqual(['', '', '', '500mg']);
        for (const s of processSteps) expect(s.title.split(/\s+/).length).toBeLessThanOrEqual(4);
    });

    it('mỗi cảnh đúng một ảnh hiện; ranh giới cảnh hòa ảnh cũ → ảnh mới; cuộn ngược thì lùi', () => {
        const vis = (i, t) => { const v = shotAt(i, t); return v.in * (1 - v.out); };
        for (const [t, cur] of [[0, 1], [0.5, 1], [1.5, 2], [2.5, 3], [3.5, 4], [4, 4]]) {
            for (let i = 1; i <= 4; i += 1) expect(vis(i, t), `t=${t} ảnh ${i}`).toBe(i === cur ? 1 : 0);
        }
        // Ở ranh giới: ảnh cũ đang rời, ảnh mới đang vào, cùng lúc
        expect(shotAt(1, 1).out).toBeCloseTo(0.5, 2);
        expect(shotAt(2, 1).in).toBeCloseTo(0.5, 2);
        // Hàm thuần theo t → cuộn ngược cho đúng trạng thái cũ
        expect(shotAt(3, 2.5)).toEqual(shotAt(3, 2.5));
    });

    it('nền đỏ thẫm chỉ ở cảnh chẵn (2, 4)', () => {
        expect(washAt(0.5)).toBe(0);
        expect(washAt(1.5)).toBe(1);
        expect(washAt(2.5)).toBe(0);
        expect(washAt(3.5)).toBe(1);
    });

    // 02/01/2027: bước 1 ("nguồn gốc Tây Tạng") có dãy núi xa phía sau
    it('dãy núi xa chỉ ở cảnh 1: còn nguyên khi đang xem cảnh 1, tan hết khi nền đỏ thẫm của cảnh 2 phủ kín, các cảnh sau không có', () => {
        expect(nuiAt(0)).toBe(1);
        expect(nuiAt(0.5)).toBe(1);
        expect(nuiAt(0.9)).toBe(1);
        for (const t of [1.06, 1.5, 2.5, 3.5, 4]) expect(nuiAt(t), `t = ${t}`).toBe(0);
        expect(nuiAt(1.08)).toBeLessThanOrEqual(1 - washAt(1.08)); // không lộ qua nền đỏ thẫm
    });
});

describe('pricePerDay (màn kết của cảnh Mở hộp)', () => {
    it('giá một hộp ÷ số ngày dùng hết hộp (ngày 2 viên), làm tròn nghìn đồng', () => {
        expect(renderSections.pricePerDay(product)).toBe(48000); // 1.450.000₫ ÷ 30 ngày ≈ 48.333₫
        expect(renderSections.pricePerDay({ price: 1200000, capsuleCount: 60 })).toBe(40000);
    });
    it('thiếu giá hoặc số viên thì trả 0 (không hiện dòng giá theo ngày)', () => {
        expect(renderSections.pricePerDay({ price: 0, capsuleCount: 60 })).toBe(0);
        expect(renderSections.pricePerDay({ price: 1450000 })).toBe(0);
        expect(renderSections.pricePerDay(null)).toBe(0);
    });
});
