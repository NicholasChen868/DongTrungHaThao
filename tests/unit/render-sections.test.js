// Kiểm tra phần dựng nội dung trang chủ từ data/*.js
import { describe, it, expect, beforeEach } from 'vitest';
import { cleanText, renderProduct, renderBenefits, renderProcess } from '../../src/modules/render-sections.js';
import { product } from '../../data/products.js';
import { processSteps } from '../../data/processSteps.js';

describe('cleanText', () => {
    it('đổi ký tự HTML viết sẵn trong data thành ký tự thật', () => {
        expect(cleanText('nhất&nbsp;thời')).toBe('nhất thời');
        expect(cleanText('GMP&#8209;WHO')).toBe('GMP‑WHO');
    });

    it('không lỗi với giá trị rỗng', () => {
        expect(cleanText(undefined)).toBe('');
        expect(cleanText(null)).toBe('');
    });
});

describe('render trang chủ', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <h3 id="productName"></h3><p id="productDesc"></p><dd id="productCapsules"></dd>
            <ul id="productIngredients"></ul><dd id="productUsage"></dd><dd id="productStorage"></dd>
            <dd id="productOrigin"></dd><p id="productCert"></p><span id="productPrice"></span>
            <ul id="benefitsList"></ul><ol id="processSteps"></ol>`;
    });

    it('hiện giá, quy cách, thành phần từ data/products.js', () => {
        renderProduct(product);
        expect(document.getElementById('productPrice').textContent).toBe('1.450.000₫');
        expect(document.getElementById('productCapsules').textContent).toBe('60 viên/hộp');
        expect(document.querySelectorAll('#productIngredients li')).toHaveLength(product.ingredients.length);
        expect(document.getElementById('productCert').textContent).toContain('GMP-WHO');
    });

    it('lợi ích chỉ hiện tiêu đề, không lộ "&nbsp;"', () => {
        renderBenefits(product);
        const items = document.querySelectorAll('#benefitsList li');
        expect(items).toHaveLength(product.benefits.length);
        expect(document.getElementById('benefitsList').textContent).not.toContain('&nbsp;');
    });

    it('quy trình có đủ bước, đánh số theo thứ tự, chi tiết nằm trong <details>', () => {
        renderProcess(processSteps);
        const steps = document.querySelectorAll('#processSteps > li');
        expect(steps).toHaveLength(processSteps.length);
        steps.forEach((li, i) => {
            expect(li.querySelector('.process-step-num').textContent).toBe(String(i + 1));
            expect(li.querySelector('details p').textContent).not.toMatch(/&nbsp;|&#\d+;/);
        });
        expect(steps[0].querySelector('.process-step-summary').textContent.length).toBeGreaterThan(10);
    });

    it('không có inline style trong nội dung render', () => {
        renderProduct(product);
        renderBenefits(product);
        renderProcess(processSteps);
        expect(document.body.innerHTML).not.toContain('style=');
    });
});
