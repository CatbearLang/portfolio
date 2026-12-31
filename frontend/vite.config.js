import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The site lives under /portfolio/ on GitHub Pages. The one-file preview (VITE_ROUTER=hash) uses relative paths.
export default defineConfig(({ mode }) => {
  const hash = { ...loadEnv(mode, '.'), ...process.env }.VITE_ROUTER === 'hash'
  return { plugins: [react()], base: hash ? './' : '/portfolio/', build: { cssTarget: ['chrome100', 'safari15'], ...(hash && { rollupOptions: { output: { inlineDynamicImports: true } } }) } }
})
