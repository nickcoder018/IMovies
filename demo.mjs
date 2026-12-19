import { build } from "vite";
await build({
  root: "client",
  define: { "import.meta.env.VITE_DEMO": '"yes"' },
  build: {
    outDir: "../preview",
    emptyOutDir: true,
    assetsDir: "assets",
    target: "es2022",
  },
  base: "./",
});
