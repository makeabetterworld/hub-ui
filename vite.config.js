import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // 生成 source maps
    sourcemap: true,
    // SEO优化配置
    rollupOptions: {
      output: {
        // 优化文件名以提升SEO
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]'
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true,
    proxy: {
      '/front': {
        target: 'http://localhost:8787',
        changeOrigin: true
      }
    }
  },
  // SEO优化配置
  define: {
    __SEO_CONFIG__: JSON.stringify({
      siteName: '无极资源',
      siteUrl: 'https://www.502502001.xyz',
      sitemapUrl: 'https://api.502502001.xyz/sitemap/sitemap.xml'
    })
  }
}) 