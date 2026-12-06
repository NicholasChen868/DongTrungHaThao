import { defineConfig } from '@playwright/test';

// Cổng riêng cho test (không dùng 4173 / 5173 của server khác đang chạy trên máy).
// Luôn tự bật preview từ bản build mới (npm run build trước), không dùng lại server có sẵn; không chạy lại khi đỏ.
const PORT = 4319;

export default defineConfig({
    testDir: './tests/e2e',
    timeout: 30000,
    retries: 0,
    use: {
        baseURL: `http://localhost:${PORT}`,
        headless: true,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
    },
    webServer: {
        command: `npx vite preview --port ${PORT} --strictPort`,
        port: PORT,
        reuseExistingServer: false,
        timeout: 15000,
    },
    projects: [
        {
            name: 'chromium',
            use: { browserName: 'chromium' },
        },
    ],
});
