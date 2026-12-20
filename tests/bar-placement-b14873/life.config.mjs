// Opt-in diagnostic only. Run the unmodified historical test from out/work/
// (same relative imports) without adding it to the game's stock suite.
import base from "../../vite.config.ts";
import { execFileSync } from "node:child_process";

const file = "out/work/night.test.ts";
if (execFileSync("git", ["hash-object", file], { encoding: "utf8" }).trim() !== "106e717100f67a1e00ea6708802fba5981e61cf7")
  throw new Error("Expected the unchanged B14827 LIFE test");
export default {
  ...base,
  test: { include: [file], setupFiles: ["tests/bar-placement-b14873/observe.ts"] },
};
