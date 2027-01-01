// Màn đầu "chân dung giữa núi tuyết": phép đặt chỗ là hàm thuần nên kiểm được không cần trình duyệt.
import { describe, it, expect } from 'vitest';
import { CANH, tuTheCanh, canhAt } from '../../src/modules/canh.js';

// [tên, rộng sân khấu, cao sân khấu, khung nhìn {x, y, w, h}, xếp dọc?]
const NGANG = [
    ['máy tính 1440 × 900', 1440, 832],
    ['máy tính 1920 × 1080', 1920, 1012],
    ['laptop 1280 × 720', 1280, 652],
    ['laptop 1201 × 915', 1201, 847],
    ['cửa sổ 960 × 600', 960, 532],
].map(([ten, W, H]) => [ten, W, H, { x: 0.38 * W, y: 0, w: 0.62 * W, h: H }, false]);
const DOC = [
    ['điện thoại 390 × 844', 390, 788, 460],
    ['điện thoại nhỏ 360 × 640', 360, 584, 300],
    ['máy tính bảng 768 × 1024', 768, 956, 620],
    ['cửa sổ cao 1089 × 1009', 1089, 941, 600],
].map(([ten, W, H, hV]) => [ten, W, H, { x: 0, y: 0, w: W, h: hV }, true]);

describe('Cảnh núi tuyết: đặt bộ quà lên phiến đá', () => {
    for (const [ten, W, H, view, doc] of [...NGANG, ...DOC]) {
        it(`${ten}: bộ quà nằm trọn khung nhìn, chân đứng đúng trên phiến đá, ảnh nền phủ kín`, () => {
            const t = tuTheCanh(W, H, view, doc);
            const cao = t.w / CANH.sp;
            // bộ quà trọn trong khung nhìn
            expect(t.fx - t.w / 2).toBeGreaterThanOrEqual(view.x);
            expect(t.fx + t.w / 2).toBeLessThanOrEqual(view.x + view.w);
            expect(t.fy - cao * CANH.chan).toBeGreaterThanOrEqual(view.y);
            expect(t.fy + cao * (1 - CANH.chan)).toBeLessThanOrEqual(view.y + view.h);
            // chân bộ quà trùng chỗ đứng trên phiến đá của ảnh nền
            expect(t.x + CANH.fx * t.kw).toBeCloseTo(t.fx, 6);
            expect(t.y + CANH.day * t.kh).toBeCloseTo(t.fy, 6);
            expect(t.kw / t.kh).toBeCloseTo(CANH.tiLe, 6);
            // ảnh nền phủ kín hai bên và phía trên (phía dưới tan vào nền tối)
            expect(t.x).toBeLessThanOrEqual(0.5);
            expect(t.x + t.kw).toBeGreaterThanOrEqual(W - 0.5);
            expect(t.y).toBeLessThanOrEqual(0.5);
            // bộ quà không quá to so với phiến đá (còn thấy núi) và không quá bé
            expect(t.w / t.kw).toBeLessThanOrEqual(CANH.q + 1e-9);
            expect(t.w).toBeGreaterThanOrEqual(0.24 * W);
        });
    }

    for (const [ten, W, H, view] of NGANG) {
        it(`${ten} (bố cục ngang): ảnh nền phủ kín cả đáy, bộ quà cách mép trái ít nhất 47% bề ngang (chỗ của tiêu đề)`, () => {
            const t = tuTheCanh(W, H, view, false);
            expect(t.y + t.kh).toBeGreaterThanOrEqual(H - 0.5);
            expect(t.fx - t.w / 2).toBeGreaterThanOrEqual(0.47 * W - 0.5);
        });
    }

    for (const [ten, W, H, view] of DOC) {
        it(`${ten} (xếp dọc): bộ quà đứng sát đáy khung nhìn, phía trên còn ít nhất 30% khung cho núi và trời`, () => {
            const t = tuTheCanh(W, H, view, true);
            expect(view.h - t.fy).toBeLessThanOrEqual(Math.max(10, 0.06 * (t.w / CANH.sp)) + 1);
            expect(t.fy - (t.w / CANH.sp) * CANH.chan).toBeGreaterThanOrEqual(0.3 * view.h);
        });
    }

    it('bố cục ngang: khối chữ màn đầu rộng thì bộ quà dịch sang phải rồi mới thu lại, không chạm chữ, không sát mép phải', () => {
        const view = { x: 0.38 * 1024, y: 0, w: 0.62 * 1024, h: 700 };
        const rong = tuTheCanh(1024, 700, view, false);
        const hep = tuTheCanh(1024, 700, view, false, 540);
        expect(hep.fx - hep.w / 2).toBeGreaterThanOrEqual(540 - 0.5);
        expect(hep.fx + hep.w / 2).toBeLessThanOrEqual(1024 * 0.97 + 0.5);
        expect(hep.w).toBeLessThanOrEqual(rong.w);
        expect(hep.fx).toBeGreaterThanOrEqual(rong.fx); // dịch sang phải trước khi thu nhỏ
        expect(hep.x).toBeLessThanOrEqual(0.5); // ảnh nền vẫn phủ kín mép trái
    });

    it('cuộn tới đâu cảnh tan tới đó: nguyên ở màn đầu, tan hết trước khi màn trập mở (p = 0,162)', () => {
        expect(canhAt(0)).toBe(1);
        expect(canhAt(0.035)).toBe(1);
        expect(canhAt(0.15)).toBe(0);
        expect(canhAt(1)).toBe(0);
        let truoc = 1;
        for (let p = 0; p <= 0.2; p += 0.005) {
            const v = canhAt(p);
            expect(v).toBeLessThanOrEqual(truoc);
            truoc = v;
        }
    });
});
