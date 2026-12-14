import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"
export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: { alias: { framer: path.resolve(__dirname, "src/framer-shim/index.js") } },
  build: { outDir: "dist", assetsDir: "home-assets" },
})
