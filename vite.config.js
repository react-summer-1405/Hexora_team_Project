import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";

 
export default defineConfig(({ mode }) => {
  const { VITE_BASE_URL: api = "https://fe-api.hexorix.net" } = loadEnv(mode, process.cwd(), "VITE_");

  const proxy = api ? {
    "/comparison-api": {
      target: api,
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/comparison-api/, ""),
    },
  } : undefined;

  return {
    plugins: [react(), tailwindcss(), svgr()],
    define: { "import.meta.env.VITE_BASE_URL": JSON.stringify(api) },
    server: { proxy },
  };
});
 
 
 
 
 

 
 

 
 
 
 
 
 
 
 
 
 
 
 
 
