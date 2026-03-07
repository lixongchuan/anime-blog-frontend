import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'), // 配置 @ 指向 src 目录
    },
  },
  server: {
    port: 5173,
    proxy: {
      // 将所有 /api 的请求代理到你的 Node.js 后端
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      // 将所有 /covers 的请求代理到后端的静态图片目录
      '/covers': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  }
});