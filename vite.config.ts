import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          konva: ['konva', 'react-konva'],
          yjs: ['yjs', 'y-indexeddb', 'y-websocket', 'y-webrtc'],
          lucide: ['lucide-react'],
        },
      },
    },
  },
});
