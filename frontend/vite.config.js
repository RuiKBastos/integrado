import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" permite publicar em qualquer subpasta (ex.: GitHub Pages)
// Os componentes usam JSX dentro de arquivos .js, então o Vite precisa ser avisado.
export default defineConfig({
  plugins: [react({ include: /\.(js|jsx)$/ })],
  esbuild: { loader: "jsx", include: /src\/.*\.js$/, exclude: [] },
  optimizeDeps: { esbuildOptions: { loader: { ".js": "jsx" } } },
  base: "./",
});
