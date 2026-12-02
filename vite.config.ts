import { defineConfig, type Plugin } from "vite";
// @ts-expect-error plain JavaScript helper shared with the tools
import { pageFacts } from "./tools/lib/facts.mjs";

// Tells the page which of the files the config names exist, with the commit and the config's hash,
// so startup validation can fail on a missing approved picture without the page shipping the pictures.
const facts = (): Plugin => {
  const id = "virtual:vr-poker-facts";
  return {
    name: "vr-poker-facts",
    resolveId: (source) => (source === id ? "\0" + id : null),
    load: (loaded) => (loaded === "\0" + id ? `export default ${JSON.stringify(pageFacts())};` : null),
  };
};

export default defineConfig({
  root: ".",
  base: "./",
  publicDir: "public",
  plugins: [facts()],
  build: { outDir: "dist", emptyOutDir: true, target: "es2022", sourcemap: false, chunkSizeWarningLimit: 4000 },
  server: { host: "127.0.0.1" },
  // The tests of the build live in tests/ and beside the pipelines; a scratch file under out/ never counts.
  test: { include: ["tests/**/*.test.ts", "pipeline/**/*.test.mjs"] },
} as Parameters<typeof defineConfig>[0] & { test: { include: string[] } });
