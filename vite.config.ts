import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Giao diện chạy ở cổng 5173, máy chủ lưu tiến độ ở cổng 3001. Vite chuyển /api sang máy chủ.
    proxy: { '/api': 'http://127.0.0.1:3001' },
  },
})
