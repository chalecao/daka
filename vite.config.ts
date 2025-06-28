import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vitejs.dev/config/
export default defineConfig({
  base: './', // 设置为相对路径
  plugins: [react(), basicSsl({
    /** name of certification */
    name: 'test',
    /** custom trust domains */
    domains: ['192.168.1.3:5173'],
    /** custom certification directory */
    certDir: 'devServer/cert',
  }),],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  esbuild: {
    drop: ['console', 'debugger'],
  },
});
