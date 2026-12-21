import { execFileSync } from "node:child_process";

// Load the unmodified engine in its original directory, so both versions
// use exactly the same production imports. No copied or rewritten module.
export default {
  plugins: [{
    name: "b15936-original",
    enforce: "pre" as const,
    load(id: string) {
      if (!id.endsWith("/src/shop/engine.ts?x15936")) return null;
      return execFileSync("git", ["show", "b95e17eb6c27c5aad5ef266e36aea3328a3a64bd:src/shop/engine.ts"], { encoding: "utf8" });
    },
  }],
  test: { name: "unit", include: ["tests/B15936/tonic.test.ts"], testTimeout: 90_000, maxWorkers: 1, retry: 0 },
};
