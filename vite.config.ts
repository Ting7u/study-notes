import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base: "./" 让打包结果可以放在任意子路径下（比如 GitHub Pages）
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
