// Vite migration scaffold only. The live app still uses scripts/build_static.js.
export default {
  root: ".",
  build: {
    outDir: "dist-vite",
    emptyOutDir: true
  },
  server: {
    host: "127.0.0.1",
    port: 5173
  }
};
