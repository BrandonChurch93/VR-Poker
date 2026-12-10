/**
 * THE FIRST LET GO OF A PIECE OF THE POT IN A FRESH PROCESS (the lead's B5578 (1), Dec 9, 2026): "one let go at
 * the night's start, before the first drawn frame of the seat, so that the first let go a player makes reads
 * under 2.0 ms. Rows: (a) the first let go of a fresh process under 2.0 ms in each of at least five fresh
 * processes, printed each; seen red first on the tree as it is (your 3.1848 ms in 1 of 3); (b) the warm
 * call's own ms printed, and where it falls; (c) the nights you hold the same by sha256 before and after."
 * The bars as words, written before this file: stills/table_builder_twenty, b5578.warmletgo.bars.words.txt
 * (W1 to W4).
 *
 * What was read before (MEASURED on 15e565a9, Node, each a fresh process; Headset: UNKNOWN): the first let go
 * of a pot's piece 3.1848, 1.4999, 1.5391 ms; the second to fifth of the same process 0.17 to 0.40 ms.
 *
 * W1, read here: five processes of their own, one after another (tests/table.potletwarm.child.ts, `night 2`),
 * a row each. In each a night is started, the right hand takes the pot's piece nearest the seat on the first
 * tick the pot holds 6 pieces at rest, carries it 40 ticks and lets it go; that call's cost is printed and is
 * under 2.0 ms. These rows hang on the machine: they read a clock.
 * W2, printed here with no bar: the warm let go's own cost, read as its first call in a process of its own
 * after the warm calls' passes (the child's `warm`), and the night's start beside each read of W1. Where it
 * falls is said by warm.ts: in the table's set-up (system.init, warmFreePlace), once in a process, on a table
 * of its own that is dropped, before the first tick.
 * W3 and W4 are read by tools and the group, not here. No browser, nothing rendered, no man built.
 */
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const LET_GO_MOST_MS = 2.0;
const FRESH = [1, 2, 3, 4, 5] as const;
const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tsx = resolve(repo, "node_modules/tsx/dist/cli.mjs");
const child = resolve(repo, "tests/table.potletwarm.child.ts");
type Night = { seed: number; setUpMs: number; piece: string | null; tookTick: number; takeMs: number; letTick: number; letMs: number; heldAfter: string | null; onAWay: boolean };
type Warm = { passesMs: number; calls: number; firstMs: number; secondMs: number; went: boolean[] } | null;
const read = (...args: string[]): { night?: Night; warm?: Warm } => {
  const r = spawnSync(process.execPath, [tsx, child, ...args], { cwd: repo, encoding: "utf8" });
  const line = r.stdout.split("\n").find((l) => l.startsWith("{"));
  expect(line, `the child printed no line: ${r.stderr.slice(0, 400)}`).toBeDefined();
  return JSON.parse(line!) as { night?: Night; warm?: Warm };
};

describe("the first let go of a piece of the pot in a fresh process (B5578 (1))", () => {
  it.each(FRESH)("(W1) fresh process %i of 5: night.first, seed 2: the first let go the process makes, of the pot's piece nearest the seat, costs under 2.0 ms", (nth) => {
    const n = read("night", "2").night!;
    console.log(`POTLETWARM fresh process ${nth} of ${FRESH.length}, MEASURED in Node (Headset: UNKNOWN): the night's start ${n.setUpMs.toFixed(1)} ms; ${String(n.piece)} taken on tick ${n.tookTick} (${n.takeMs.toFixed(4)} ms), let go on tick ${n.letTick}: ${n.letMs.toFixed(4)} ms against ${LET_GO_MOST_MS.toFixed(1)} ms; after it held by ${String(n.heldAfter)}, on a way ${n.onAWay}`);
    expect(n.piece, "a piece of the pot was taken").not.toBeNull();
    expect(n.letTick, "it was let go").toBeGreaterThan(n.tookTick);
    expect(n.heldAfter, "no hand holds it after the let go").toBeNull();
    expect(n.onAWay, "it is on its way back").toBe(true);
    expect(n.letMs, `(W1) the first let go of the process, ${n.letMs.toFixed(4)} ms`).toBeLessThan(LET_GO_MOST_MS);
  });

  it("(W2) printed, no bar: the warm let go's own cost, its first call in a process of its own after the warm calls' passes", () => {
    const w = read("warm").warm;
    if (!w) return void console.log("POTLETWARM the warm let go: this tree makes none (warm.ts gives no warmLetGoAgain)");
    console.log(`POTLETWARM the warm let go, MEASURED in Node (Headset: UNKNOWN), a process of its own with no night: the warm calls' three passes on a table of their own (${w.calls} calls, the table's making counted in) ${w.passesMs.toFixed(2)} ms; then the warm let go on a table of its own: the first ${w.firstMs.toFixed(4)} ms, the second ${w.secondMs.toFixed(4)} ms; a piece went back: ${w.went.join(", ")}`);
    expect(w.went, "the warm let go sent a piece of the pot back, both times").toEqual([true, true]);
  });
});
