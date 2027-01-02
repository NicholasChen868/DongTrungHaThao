// Không dùng chế độ hòa trộn trong CSS (02/01/2027): trên điện thoại của anh Kha trình duyệt bỏ qua mix-blend-mode, lớp nhuộm
// nắng màu kem đặc ở màn đầu đè kín bộ quà thành một khối trắng xóa. Mọi lớp phủ phải là màu mỏng trong suốt bình thường.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const thuMuc = path.resolve(__dirname, '../../src/css');

describe('CSS không dựa vào chế độ hòa trộn', () => {
    for (const ten of fs.readdirSync(thuMuc).filter((f) => f.endsWith('.css'))) {
        it(ten, () => {
            const css = fs.readFileSync(path.join(thuMuc, ten), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
            expect(css.match(/(mix|background)-blend-mode[^;]*/g)).toBeNull();
        });
    }
});
