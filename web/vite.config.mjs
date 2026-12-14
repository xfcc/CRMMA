import {fileURLToPath} from 'node:url'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {defineConfig} from 'vite'

const path = name => fileURLToPath(new URL(name, import.meta.url))
export default defineConfig({
  root:path('.'),
  plugins:[react(),tailwind()],
  resolve:{alias:{'@':path('./src'),'@shared':path('../shared')}},
  server:{host:'127.0.0.1',fs:{allow:[path('../')]}},
})
