import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Ngày build hiển thị ở footer, dạng dd/MM/yyyy (theo giờ Việt Nam).
const BUILD_DATE = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
}).format(new Date());

// Alias "@/" phải khớp với "paths" trong tsconfig.json
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    define: {
      'import.meta.env.VITE_BUILD_DATE': JSON.stringify(BUILD_DATE),
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      // Dev: trình duyệt gọi cùng origin (/api/...), Vite chuyển tiếp sang backend → không dính CORS.
      proxy: {
        '/api': { target: env.VITE_PROXY_TARGET || 'https://backendfinancialmanagement.onrender.com', changeOrigin: true },
      },
    },
  };
});
