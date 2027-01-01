// Cảnh "Mở hộp" (bản thử): phép tính máy quay là hàm thuần nên kiểm được không cần trình duyệt.
import { describe, it, expect } from 'vitest';
import { SHOTS, REST, keyframes, timeline, cameraAt, BEATS, beatAt } from '../../src/modules/unbox.js';

describe('Mở hộp: tư thế máy quay', () => {
    for (const [name, wV, hV, cx, rest] of [['máy tính', 893, 832, 0.56, REST.desktop], ['laptop nhỏ', 635, 700, 0.56, REST.laptop], ['điện thoại', 390, 479, 0.5, REST.mobile], ['điện thoại thấp', 360, 275, 0.5, REST.mobile]]) {
        it(`${name}: bộ quà nằm trọn khung ở màn đầu; cái lọ nằm trọn khung khi cận cảnh`, () => {
            const [K0, K1, K2, K3] = keyframes(wV, hV, cx, rest);
            const T = SHOTS.tui; const H = SHOTS.hop;
            // màn đầu: ảnh túi + hộp + lọ nằm trong khung
            const s0 = K0.U / T.u; const x0 = K0.x - T.ax * s0; const y0 = K0.y - T.ay * s0;
            expect(x0).toBeGreaterThanOrEqual(0); expect(y0).toBeGreaterThanOrEqual(0);
            expect(x0 + T.w * s0).toBeLessThanOrEqual(wV + 0.5); expect(y0 + T.h * s0).toBeLessThanOrEqual(hV + 0.5);
            // cận cảnh trên ảnh túi (K1) và ảnh hộp mở (K3): lọ không tràn hai bên, đỉnh nắp không chui lên trên khung
            for (const [K, S] of [[K1, T], [K3, H]]) {
                const s = K.U / S.u;
                expect(K.x - S.half * s).toBeGreaterThanOrEqual(0); expect(K.x + S.half * s).toBeLessThanOrEqual(wV);
                expect(K.y - (S.ay - S.top) * s).toBeGreaterThanOrEqual(0);
            }
            // lùi ra: trọn chiếc hộp mở nằm trong khung
            const s2 = K2.U / H.u;
            expect(K2.x - H.ax * s2).toBeGreaterThanOrEqual(0); expect(K2.y - H.ay * s2 + H.h * s2).toBeLessThanOrEqual(hV + 0.5);
            // nhịp của cú máy: tiến vào (K1 > K0), lùi ra thấy hộp (K2 < K1), tiến lại gần lọ (K3 > K2)
            expect(K1.U).toBeGreaterThan(K0.U); expect(K2.U).toBeLessThan(K1.U); expect(K3.U).toBeGreaterThan(K2.U);
        });
    }

    it('máy quay đi liền mạch: tiến độ tăng đều thì tư thế đổi từ từ, hai đầu đứng yên', () => {
        const tl = timeline(893, 832, 0.56, REST.desktop);
        expect(tl[0].p).toBe(0); expect(tl.at(-1).p).toBe(1);
        for (let i = 1; i < tl.length; i += 1) expect(tl[i].p).toBeGreaterThan(tl[i - 1].p);
        expect(cameraAt(tl, 0)).toEqual({ U: tl[0].U, x: tl[0].x, y: tl[0].y });
        let prev = cameraAt(tl, 0);
        for (let p = 0.005; p <= 1.0001; p += 0.005) {
            const c = cameraAt(tl, Math.min(1, p));
            expect(Math.abs(Math.log(c.U / prev.U)), `bước phóng ở p=${p.toFixed(3)}`).toBeLessThan(0.12);
            expect(Math.hypot(c.x - prev.x, c.y - prev.y), `bước dời ở p=${p.toFixed(3)}`).toBeLessThan(30);
            prev = c;
        }
        const end = cameraAt(tl, 1);
        expect(end.U).toBeCloseTo(tl.at(-1).U, 6);
    });
});

describe('Mở hộp: màn chữ', () => {
    it('năm màn theo thứ tự, không chồng nhau; đầu trang là màn 0, cuối là màn Thành phẩm (giá + Gọi / Zalo)', () => {
        expect(BEATS).toHaveLength(5);
        for (let i = 1; i < BEATS.length; i += 1) expect(BEATS[i][0]).toBeGreaterThan(BEATS[i - 1][1]);
        expect(beatAt(0)).toBe(0);
        expect(beatAt(0.3)).toBe(1);
        expect(beatAt(0.55)).toBe(2);
        expect(beatAt(0.8)).toBe(3);
        expect(beatAt(1)).toBe(4);
        expect(beatAt(0.115)).toBe(-1); // giữa hai màn: chữ cũ tan trước khi chữ mới hiện
    });
});

// Chế độ "mỗi lần vuốt một màn" (màn cảm ứng): vị trí cuộn → tiến độ cú máy
import { pagedP, pageAt, PAGED_STOPS, swipeRange, stepTarget, stepPlan } from '../../src/modules/paged.js';

describe('chế độ từng màn (paged.js)', () => {
    it('năm điểm dừng cách đều rơi đúng tư thế nghỉ của năm màn, và chữ của màn đó đang hiện', () => {
        [0, 0.25, 0.5, 0.75, 1].forEach((s, k) => {
            expect(pagedP(s)).toBeCloseTo(PAGED_STOPS[k], 3);
            expect(beatAt(pagedP(s))).toBe(k);
            expect(pageAt(pagedP(s))).toBe(k);
        });
    });
    it('quanh mỗi điểm dừng máy quay gần như đứng yên (lệch ±3% quãng cuộn vẫn là màn đó)', () => {
        [0.25, 0.5, 0.75].forEach((s, i) => {
            for (const d of [-0.03, 0.03]) {
                expect(Math.abs(pagedP(s + d) - pagedP(s))).toBeLessThan(0.02);
                expect(beatAt(pagedP(s + d))).toBe(i + 1);
            }
        });
    });
    it('đi một chiều, không nhảy cóc: s tăng thì p tăng, từ 0 tới 1', () => {
        let prev = -1;
        for (let s = 0; s <= 1.0001; s += 0.005) {
            const p = pagedP(s);
            expect(p).toBeGreaterThanOrEqual(prev);
            expect(p - Math.max(prev, 0)).toBeLessThan(0.02); // bước 0,5% quãng cuộn không làm máy quay nhảy quá 2%
            prev = p;
        }
        expect(pagedP(-1)).toBe(0);
        expect(pagedP(2)).toBe(1);
    });
    it('một cú vuốt chỉ được tới màn liền trước / liền sau, kể cả khi trang đang trượt dở hay đứng giữa một mục dài', () => {
        const tops = [0, 540, 1080, 1620, 4000];
        expect(swipeRange(tops, 0, 270)).toEqual([-1, 1]); // màn đầu: không có màn trước
        expect(swipeRange(tops, 1080, 270)).toEqual([1, 3]);
        expect(swipeRange(tops, 900, 270)).toEqual([1, 3]); // đang trượt tới màn 3: tính như đã ở màn đó
        expect(swipeRange(tops, 2600, 270)).toEqual([3, 4]); // giữa một mục dài: hai điểm dừng hai bên
        expect(swipeRange(tops, 4000, 270)).toEqual([3, 5]);
        expect(swipeRange(tops, 6000, 270)).toEqual([4, 5]); // dưới màn cuối
    });
});

// Máy tính: mỗi lần lăn một cảnh (paged.js, initStepScroll)
describe('chế độ từng cảnh trên máy tính (paged.js)', () => {
    const stops = [0, 1700, 2500, 3400, 4200, 4900, 5800, 6400, 7000, 7900, 8600];
    it('lăn xuống tới cảnh kế, lăn lên về cảnh trước; lệch vài px vẫn tính là đang ở cảnh đó', () => {
        expect(stepTarget(stops, 0, 1)).toBe(1700);
        expect(stepTarget(stops, 1700, -1)).toBe(0);
        expect(stepTarget(stops, 1716, 1)).toBe(2500); // menu dừng lệch 16px: không tốn một lần lăn để "về đúng chỗ"
        expect(stepTarget(stops, 2000, 1)).toBe(2500); // đang lưng chừng (kéo thanh cuộn): tới cảnh kế theo hướng lăn
        expect(stepTarget(stops, 2000, -1)).toBe(1700);
        expect(stepTarget(stops, 0, -1)).toBe(null); // đầu trang
        expect(stepTarget(stops, 8600, 1)).toBe(null); // hết chuỗi cảnh
    });
    it('đoạn nội dung dài hơn một màn thì cuộn thường bên trong; còn chưa tới một màn thì trượt tới đầu / cuối đoạn', () => {
        const view = 730;
        const free = [[4200, 4900], [7900, 8600], [8600, Infinity]];
        expect(stepPlan(stops, free, 4200, 1, view)).toBe(4900); // tờ Chi tiết đóng: đoạn ngắn, đi thẳng sang vòng đời
        expect(stepPlan(stops, free, 8600, 1, view)).toBe(null); // dưới mục Đại lý: cuộn thường
        expect(stepPlan(stops, free, 9000, -1, view)).toBe(8600); // cách đầu mục Đại lý chưa tới một màn: về đầu mục
        expect(stepPlan(stops, free, 12000, -1, view)).toBe(null);
        const open = [0, 1700, 2500, 3400, 4200, 6200, 7100];
        const sheet = [[4200, 6200]];
        expect(stepPlan(open, sheet, 4200, 1, view)).toBe(null); // tờ đang mở, cao hơn một màn: đọc bằng cuộn thường
        expect(stepPlan(open, sheet, 5600, 1, view)).toBe(6200); // gần hết tờ: sang vòng đời
        expect(stepPlan(open, sheet, 5600, -1, view)).toBe(null);
        expect(stepPlan(open, sheet, 4600, -1, view)).toBe(4200); // gần đầu tờ: về màn chào giá
    });
});
