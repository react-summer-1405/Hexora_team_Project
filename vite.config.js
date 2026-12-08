import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";

export default defineConfig(({ mode }) => {
  const { VITE_BASE_URL = "https://fe-api.hexorix.net" } = loadEnv(mode, process.cwd(), "VITE_");

  return {
    plugins: [react(), tailwindcss(), svgr()],
    define: { "import.meta.env.VITE_BASE_URL": JSON.stringify(VITE_BASE_URL) },
    server: {
      proxy: {
        "/comparison-api": {
          target: VITE_BASE_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/comparison-api/, ""),
        },
      },
    },
  };
});
