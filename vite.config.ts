import {defineConfig} from "vite";import react from "@vitejs/plugin-react";
export default defineConfig({base:"./",plugins:[react()],build:{chunkSizeWarningLimit:1000,rollupOptions:{output:{entryFileNames:"app.js",chunkFileNames:"[name].js",assetFileNames:"[name][extname]"}}}})
