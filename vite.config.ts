import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler'
      }
    }
  },
  server: {
    proxy: {
      // 代理配置：将 /api-3dtiles 开头的请求转发到远程服务器
      '/api-3dtiles': {
        target: 'https://hyzhmodel.scshyzh.cn:50068',
        changeOrigin: true,
        secure: false, // 允许无效 SSL 证书 (如果是自签名证书)
        rewrite: (path) => path.replace(/^\/api-3dtiles/, '')
      }
    }
  }
})