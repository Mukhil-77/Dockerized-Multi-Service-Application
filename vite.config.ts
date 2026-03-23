import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    host: true,        // IMPORTANT → exposes to Nginx
    port: 5173,
    strictPort: true   // prevents auto port change
  }
});