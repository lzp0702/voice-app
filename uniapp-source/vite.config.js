import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// uni-app Vue3 工程的标准 Vite 配置，H5 预览走默认端口 5173
export default defineConfig({
  plugins: [uni()]
})
