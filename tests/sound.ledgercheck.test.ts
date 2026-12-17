// The ledger's own check on the tree as it stands: `node pipeline/sound/sound.mjs check` reads the ledger and the kept
// files and makes no call. A folder among the kept files (audio/voice/source/untrimmed, the untrimmed cuts kept by
// lib/headtrim.mjs) is not a kept file and asks for no ledger row of its own.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("the ledger's check on the tree", () => {
  it("adds up: every kept file has a closed row, and a folder of kept cuts is not read as a file", () => {
    const run = spawnSync("node", ["pipeline/sound/sound.mjs", "check"], { cwd: root, encoding: "utf8" });
    const faults = run.stdout.split("\n").filter((l) => l.includes("FAULT:"));
    expect(faults, faults.join("\n")).toEqual([]);
    expect(run.stdout).toContain("The ledger adds up.");
    expect(run.stdout).toContain("842 rows, 25407 of 25000 credits");
    expect(run.stdout).toContain("407 over.");
    expect(run.status).toBe(0);
  });
});
