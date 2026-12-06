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

// Tests that launch headless Chromium (via tools/lib/browser.mjs or tools/lib/page.mjs).
// Software WebGL (SwiftShader) saturates every CPU core when multiple browsers run side by side
// or beside unit tests; running them in a dedicated sequential group after unit tests removes
// that contention without changing any test, assertion, or timeout inside tests/.
const BROWSER_TESTS = [
  "tests/engine.headset.test.ts",
  "tests/engine.headsetgrade.test.ts",
  "tests/faces.downward-head-cap.test.ts",
  "tests/faces.vince-laugh-brow.test.ts",
  "tests/join.drawlines.test.ts",
  "tests/join.glass.test.ts",
  "tests/join.heads.test.ts",
  "tests/livesound.browser.test.ts",
  "tests/page.contextlost.test.ts",
  "tests/page.seatpress.test.ts",
  "tests/page.settier.test.ts",
  "tests/page.soundlist.test.ts",
  "tests/page.test.ts",
  "tests/room.shaders.test.ts",
  "tests/table.far.browser.test.ts",
  "tests/tools.bed.test.ts",
  "tests/tools.browser.test.ts",
  "tests/tools.emulator.test.ts",
  "tests/tools.page.test.ts",
  "tests/ui.words.pass5.browser.test.ts",
  "tests/ui.words3d.test.ts",
];

type VitestProject = {
  extends: true;
  test: {
    name: string;
    include: string[];
    exclude?: string[];
    fileParallelism?: boolean;
    maxWorkers?: number;
    testTimeout?: number;
    sequence?: { groupOrder: number };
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
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["tests/**/*.test.ts", "pipeline/**/*.test.mjs"],
          exclude: ["**/node_modules/**", ...BROWSER_TESTS],
          testTimeout: 30_000,
          sequence: { groupOrder: 0 },
        },
      },
      {
        extends: true,
        test: {
          name: "browser",
          include: BROWSER_TESTS,
          fileParallelism: false,
          maxWorkers: 1,
          testTimeout: 30_000,
          sequence: { groupOrder: 1 },
        },
      },
    ],
  },
} as Parameters<typeof defineConfig>[0] & { test: { projects: VitestProject[] } });
