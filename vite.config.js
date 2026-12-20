import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `base: './'` makes every asset path relative, so the built app works on
// GitHub Pages no matter what the repository is called
// (e.g. https://username.github.io/forge/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
