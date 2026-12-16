import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
const server = { host: '127.0.0.1', port: 4315, strictPort: true }
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { dedupe: ['react', 'react-dom', 'lucide-react'] },
  server: {
    ...server,
    fs: {
      strict: true,
      deny: ['.env', '.env.*', '**/.git/**', '**/.local/**', '**/*.{priv,pem,key,db,sqlite*}'],
    },
  },
  preview: server,
  build: { target: 'es2022', outDir: 'site-dist' },
})
