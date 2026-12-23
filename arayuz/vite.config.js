import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Site bir internet linkinden (https://….trycloudflare.com) açıldığında tarayıcı sunucuya
// aynı adresin /api yolundan gider; Vite bu istekleri aynı bilgisayardaki sunucuya (8000) iletir.
const sunucuyaIlet = {
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
    rewrite: (yol) => yol.replace(/^\/api/, ''),
  },
};
const linkAdresleri = ['.trycloudflare.com'];

// Seyithan'ın sunucusu CORS'ta 5173'e izin veriyor; port değişmesin.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy: sunucuyaIlet, allowedHosts: linkAdresleri },
  // `npm run canli`: derlenmiş, hızlı sürüm 4173'te açılır; link bu porta verilir.
  preview: { port: 4173, strictPort: true, proxy: sunucuyaIlet, allowedHosts: linkAdresleri },
  test: {
    environment: 'jsdom',
    setupFiles: './src/testKurulumu.js',
  },
});
