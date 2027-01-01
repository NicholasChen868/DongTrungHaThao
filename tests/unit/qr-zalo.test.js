// Mã QR Zalo ở mục Liên hệ (public/images/qr-zalo.svg) phải khớp số Zalo trong src/config.js.
// Đổi số mà quên sinh lại mã (node scripts/tao-qr-zalo.mjs) thì test này báo.
import fs from 'node:fs';
import { describe, it, expect } from 'vitest';
import { CONTACT } from '../../src/config.js';
import { QR_FILE, qrUrl, qrSvg } from '../../scripts/tao-qr-zalo.mjs';

describe('mã QR Zalo', () => {
    it('mở đúng link Zalo của số trong config', () => {
        expect(qrUrl()).toBe(`https://zalo.me/${CONTACT.zalo}`);
    });
    it('file public/images/qr-zalo.svg là mã của đúng link đó (chạy node scripts/tao-qr-zalo.mjs nếu lệch)', async () => {
        expect(fs.readFileSync(QR_FILE, 'utf8').replace(/\r\n/g, '\n')).toBe(await qrSvg());
    });
});
