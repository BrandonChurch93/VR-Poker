import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import record from "../src/scenes/sal/built/record.seated.film.json";
import glass from "../src/scenes/sal/built/glass.json";

describe("keys", () => {
  it("every key within 1 step", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    for (const name of man.clips.keys()) man.pose(name, 0);
    const warps = ((globalThis as any).__spreadWarps ?? new Map()) as Map<string, { w: Float32Array; cap: number }>;
    const perfs = (record as any).actions.performances as any[];
    const kinds = new Map<string, { n: number; over: number; most: number; at: string; moved: number }>();
    const note = (kind: string, name: string, step: number, w: Float32Array): void => {
      const k = kinds.get(kind) ?? { n: 0, over: 0, most: 0, at: "", moved: 0 };
      const d = Math.abs(w[Math.min(step, w.length - 1)]! - step);
      k.n++;
      if (d > 1e-6) k.moved++;
      if (d > 1 + 1e-6) k.over++;
      if (d > k.most) { k.most = d; k.at = `${name} step ${step} shown at ${w[step]!.toFixed(2)}`; }
      kinds.set(kind, k);
    };
    let files = 0, capOver = 0, capMost = 0, capAt = "", movedSteps = 0, allSteps = 0, mostShift = 0, mostShiftAt = "";
    for (const p of perfs) {
      const got = warps!.get(p.name);
      if (!got) continue;
      files++;
      const w = got.w;
      if (got.cap > 0.0601) { capOver++; if (got.cap > capMost) { capMost = got.cap; capAt = p.name; } }
      for (let j = 0; j < w.length; j++) { allSteps++; const d = Math.abs(w[j]! - j); if (d > 1e-6) movedSteps++; if (d > mostShift) { mostShift = d; mostShiftAt = `${p.name} step ${j}`; } }
      for (const c of p.cardLeaves ?? []) note("a card leaves his hand (cardLeaves)", p.name, c.step, w);
      for (const c of p.handsMeetThePile ?? []) note("his hands meet the pile (handsMeetThePile)", p.name, c.step, w);
      for (const c of p.cardsDown ?? []) note("his cards go down (cardsDown)", p.name, c.step, w);
      for (const c of p.cardsUp ?? []) note("his cards come up (cardsUp)", p.name, c.step, w);
      if (p.cigar) for (const key of ["close", "away", "back", "leaves"]) if (p.cigar[key]?.step !== undefined) note(`the cigar (${key})`, p.name, p.cigar[key].step, w);
      const g = (glass as any).performances[p.name];
      if (g) { note("the glass meets his hand (grab)", p.name, g.grab, w); note("the glass leaves his hand (back)", p.name, g.back, w); }
      (p.held as number[]).forEach((st, i) => {
        const hn = String(p.heldNames[i]);
        note(/chip|bet|stack|pot|roll|bill|money|ante/.test(hn) ? "a held pose with chips or money in its name" : /card|deck|deal|fan|pile/.test(hn) ? "a held pose with cards in its name" : /glass/.test(hn) ? "a held pose with the glass in its name" : "another held pose", p.name, st, w);
      });
    }
    console.log(`KEYS SPREAD ${process.env.SPREAD}: ${files} files with a warp of ${warps!.size}; steps shown away from their own place ${movedSteps} of ${allSteps}, the farthest ${mostShift.toFixed(2)} steps (${mostShiftAt}); files whose cap is over 60 mm ${capOver}, the largest ${(capMost * 1000).toFixed(1)} mm (${capAt})`);
    for (const [kind, k] of kinds) console.log(`KEYS SPREAD ${process.env.SPREAD} ${kind}: ${k.n} keys, moved at all ${k.moved}, more than 1 step from their place ${k.over}, the farthest ${k.most.toFixed(2)} steps (${k.at})`);
    // The files through the drawer's own pose(): wrist moves over 60 mm between neighbouring steps.
    const hr = man.root.getObjectByName("hand_R")!, hl = man.root.getObjectByName("hand_L")!;
    const THREE = await import("three");
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
    let moves = 0, filesOver = 0, most = 0, mostAt = "", gMoves = 0, gFiles = 0, gMost = 0, gMostAt = "", over605 = 0;
    for (const [name, clip] of man.clips) {
      let any = false;
      for (let j = 0; j < clip.steps; j++) {
        man.pose(name, j); man.root.updateMatrixWorld(true); hr.getWorldPosition(c); hl.getWorldPosition(d);
        if (j > 0) for (const [h, mm] of [["R", c.distanceTo(a) * 1000], ["L", d.distanceTo(b) * 1000]] as const) {
          if (mm > 60) { moves++; any = true; if (mm > 60.5) over605++; if (mm > most) { most = mm; mostAt = `${name} ${h} step ${j}`; } if (name.startsWith("sal.action.")) { gMoves++; if (mm > gMost) { gMost = mm; gMostAt = `${name} ${h} step ${j}`; } } }
        }
        a.copy(c); b.copy(d);
      }
      if (any) { filesOver++; if (name.startsWith("sal.action.")) gFiles++; }
    }
    console.log(`FILES SPREAD ${process.env.SPREAD} PIN ${process.env.SPREAD_PIN ?? 0}: ${man.clips.size} files, ${filesOver} with a wrist move over 60 mm between neighbouring steps, ${moves} moves (${over605} over 60.5), largest ${most.toFixed(1)} mm (${mostAt}); sal.action.* files ${gFiles}, ${gMoves} moves, largest ${gMost.toFixed(1)} mm (${gMostAt})`);
    man.dispose();
  }, 600_000);
});
