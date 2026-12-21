// The ledger's own check on the tree as it stands: `node pipeline/sound/sound.mjs check` reads the ledger and the kept
// files and makes no call. A folder among the kept files (audio/voice/source/untrimmed, the untrimmed cuts kept by
// lib/headtrim.mjs) is not a kept file and asks for no ledger row of its own.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain .mjs module, no types
import { readLedger } from "../pipeline/sound/lib/ledger.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("the ledger's check on the tree", () => {
  it("adds up: every kept file has a closed row, and a folder of kept cuts is not read as a file", () => {
    const run = spawnSync("node", ["pipeline/sound/sound.mjs", "check"], { cwd: root, encoding: "utf8" });
    const faults = run.stdout.split("\n").filter((l) => l.includes("FAULT:"));
    expect(faults, faults.join("\n")).toEqual([]);
    expect(run.stdout).toContain("The ledger adds up.");
    const rows: Record<string, string>[] = readLedger(join(root, "audio/LEDGER.csv"));
    const charged = rows.reduce((n, r) => n + Number(r.credits_charged), 0);
    expect(charged).toBeLessThanOrEqual(26400);
    expect(run.stdout).toContain(`Ledger: ${rows.length} rows, ${charged} of 26400 credits,`);
    expect(run.stdout).toContain(`ElevenLabs credits spent: ${charged} of 26400 explicitly authorized; 0 over.`);
    expect(run.status).toBe(0);
  });
});
