// B2086 (4): scripts/add-sal-collar-yield.mts bakes the collar's yield into Sal's two body files and says of itself
// that it can be run again ("strips any existing collarYield morph target before baking a fresh one"). It took the
// old shape's name off the meshes and left the old shape's accessors, views and bytes in the file, so every further
// run made the film file 95,984 to 95,988 bytes longer and the rough file 54,304 bytes longer, read by nothing
// (MEASURED on 08a9b498 by this row before the mend: film 6,702,452 B as copied, 6,798,436 B after run 1 and
// 6,894,424 B after run 2; rough 4,391,100 B, 4,445,404 B and 4,499,708 B).
// The row: the script is run twice, as it is run by hand (tsx, FACES_BODY_DIR and FACES_HEAD_DIR), on copies of the
// two body files in a folder of the machine's temp place; after the second run each file has the bytes it had after
// the first (the same length and the same sha256). The tree's own files are not written.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { builtOnDisk, builtPaths } from "../src/scenes/sal/built/testing";

const TIERS = ["film", "rough"] as const;
const sha = (b: Buffer): string => createHash("sha256").update(b).digest("hex");

describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))("B2086 (4): the collar's yield script run a second time", () => {
  it("two runs of scripts/add-sal-collar-yield.mts leave each body file with the same bytes", () => {
    const dir = mkdtempSync(join(tmpdir(), "sal-collar-yield-"));
    try {
      for (const tier of TIERS) copyFileSync(builtPaths(tier).body, join(dir, `sal-body.${tier}.glb`));
      const env = { ...process.env, FACES_BODY_DIR: dir, FACES_HEAD_DIR: dirname(builtPaths("film").head) };
      const run = (): Record<string, { bytes: number; sha: string }> => {
        execFileSync(resolve(process.cwd(), "node_modules/.bin/tsx"), ["scripts/add-sal-collar-yield.mts"], { cwd: process.cwd(), env, stdio: "pipe" });
        const out: Record<string, { bytes: number; sha: string }> = {};
        for (const tier of TIERS) {
          const b = readFileSync(join(dir, `sal-body.${tier}.glb`));
          out[tier] = { bytes: b.length, sha: sha(b) };
        }
        return out;
      };
      const before: Record<string, number> = {};
      for (const tier of TIERS) before[tier] = readFileSync(join(dir, `sal-body.${tier}.glb`)).length;
      const first = run();
      const second = run();
      console.log(
        `MEASURED B2086(4): ${TIERS.map((t) => `${t} ${before[t]} B as copied, ${first[t]!.bytes} B after run 1, ${second[t]!.bytes} B after run 2 (${second[t]!.bytes - first[t]!.bytes} B more), sha ${first[t]!.sha.slice(0, 12)} and ${second[t]!.sha.slice(0, 12)}`).join("; ")}`,
      );
      for (const tier of TIERS) {
        expect(second[tier]!.bytes, `${tier}: bytes after the second run against the first (${first[tier]!.bytes})`).toBe(first[tier]!.bytes);
        expect(second[tier]!.sha, `${tier}: sha256 after the second run against the first`).toBe(first[tier]!.sha);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 90_000);
});
