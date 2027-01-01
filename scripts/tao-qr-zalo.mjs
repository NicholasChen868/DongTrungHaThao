// Sinh mã QR mở Zalo (public/images/qr-zalo.svg) từ số Zalo trong src/config.js.
// Chạy lại khi đổi số Zalo:  node scripts/tao-qr-zalo.mjs   (có unit test canh file khớp với số trong config)
// Màu lấy từ bảng màu bao bì: nét --bg-primary trên nền --text-primary (mã QR cần nét tối trên nền sáng mới quét được).
import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';
import { CONTACT } from '../src/config.js';

export const QR_FILE = path.resolve('public/images/qr-zalo.svg'); // chạy từ thư mục gốc của dự án
export const qrUrl = () => `https://zalo.me/${CONTACT.zalo}`;
export const qrSvg = async () => `${(await QRCode.toString(qrUrl(), { type: 'svg', errorCorrectionLevel: 'M', margin: 2, color: { dark: '#080505', light: '#F5EFE6' } })).trim()}\n`;

if (/tao-qr-zalo\.mjs$/.test(process.argv[1] || '')) {
    fs.writeFileSync(QR_FILE, await qrSvg());
    console.log(`Đã sinh ${QR_FILE} → ${qrUrl()}`);
}
