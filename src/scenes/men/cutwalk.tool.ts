// THE CUT WALK: a cut made after each step of Vince's sip on its way to the glass, by every action of his in turn
// (the lead's rulings B1444 (4) and B1456 (4), Dec 6, 2026: "with a cut made at each step of sip.1 in turn (0 to
// 12, by a walk of the engine), no wrist moves over 60 mm in a tick"; "put the walk into the tree as a tool that
// prints its 338 pairs").
//
//   npx tsx src/scenes/men/cutwalk.tool.ts [--tier film|rough] [--dir <folder holding vince-body.<tier>.glb>]
//                                          [--sip 1] [--last 12] [--over]
//
// What it reads: the sip is begun; after each of its steps 0 to `--last` in turn every other action of his that
// the file holds a clip of, and his rest, is begun in its place (26 cutters; with 13 cut steps, 338 pairs of a
// cut's step and a cutter). The engine's own going-over is walked: `performanceAt` of
// src/scenes/vince/built/played.ts with the sip as the action before, shown by `showNow`. No look, no breath, no
// night, no reach's pacing. The right wrist (the bone hand_R) is read in the room from one puppet step to the next
// until the going-over is done and the sip's own way home has ended. A step of the cutter's that the clip ALONE has
// over 60 mm is the clip's (tests/men.wriststeps.test.ts counts those) and is not counted here. A pair is over
// when its longest wrist step is over 60 mm. `--over` prints the pairs over 60 mm only.
//
// What it is not: a night. The nights' count of a wrist's ticks over 60 mm at a cut is `--wrists` of
// src/scenes/men/glassnight.tool.ts; a night cuts where its hands happen to, this walk cuts at every step.
// With `--dir` another commit's body files are read by THIS tree's engine and this tree's clips' step counts.
//
// The going-over itself (4 steps, a fifth of the gap that is left laid on each: src/scenes/men/drawn.ts) is the
// men's builder's; this tool reads it and changes nothing.
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { config } from "../../core/config";
import { parseGlb, repoPath } from "../sal/built/testing";
import { joinVince, seatVince } from "../vince/built/man";
import { CLIP_NAMES, PART_OF, performanceAt, playedFor } from "../vince/built/played";

/** The bar's own number: millimetres of a wrist in one puppet step. */
export const CUT_BAR_MM = 60;

export interface CutPair {
  /** The sip's step the cut is made after. */
  cut: number;
  /** The cutter's clip, without "vince.action." ("his rest" for the rest). */
  cutter: string;
  /** The right wrist's longest step over the going-over, in mm. */
  mm: number;
  /** Where that step is: puppet steps after the cut, what is drawn there, the mix's share, and the cutter's own step alone. */
  at: string;
}

export const cutWalk = async (tier: "rough" | "film", o: { dir?: string; sip?: number; last?: number } = {}): Promise<{ pairs: CutPair[]; cutters: number; file: string }> => {
  const file = o.dir ? join(o.dir, `vince-body.${tier}.glb`) : repoPath("public", "assets", "men", `vince-body.${tier}.glb`);
  const b = await parseGlb(file);
  const man = joinVince({ config, body: b.scene, animations: b.animations, tier } as never);
  seatVince(man, config);
  const hand = man.root.getObjectByName("hand_R");
  if (!hand) throw new Error("no bone hand_R");
  const K = 4, T0 = 1000, SIP = `vince.action.sip.${o.sip ?? 1}`, last = o.last ?? 12;
  let sipVariant = -1;
  for (let v = 0; v < 6 && sipVariant < 0; v++) if (playedFor("sip", v, CLIP_NAMES).name === SIP) sipVariant = v;
  if (sipVariant < 0) throw new Error(`no variant of the action "sip" plays ${SIP}`);
  const cutters: { action: string; variant: number; name: string }[] = [{ action: "idle", variant: 0, name: "his rest" }];
  const seen = new Set<string>();
  for (const action of Object.keys(PART_OF)) {
    if (action === "idle" || action === "sip") continue;
    for (let v = 0; v < 4; v++) {
      const p = playedFor(action, v, CLIP_NAMES);
      if (!p.name || seen.has(p.name)) continue;
      seen.add(p.name);
      cutters.push({ action, variant: v, name: p.name });
    }
  }
  const at = new THREE.Vector3(), was = new THREE.Vector3(), o1 = new THREE.Vector3(), o2 = new THREE.Vector3();
  const place = (d: unknown): THREE.Vector3 => {
    man.showNow(d as never);
    man.root.updateMatrixWorld(true);
    return hand.getWorldPosition(at);
  };
  const none = { lineId: null, lastLineId: null, lineSince: 0, lineAtStart: null };
  const sipStart = { action: "sip", variant: sipVariant, since: T0, line: null, lineSince: 0 };
  const pairs: CutPair[] = [];
  for (let c = 0; c <= last; c++) {
    for (const cut of cutters) {
      was.copy(place(performanceAt({ ...none, action: "sip", variant: sipVariant, actionSince: T0 } as never, T0 + c * K, K, CLIP_NAMES)));
      const since = T0 + (c + 1) * K;
      const s1 = { ...none, action: cut.action, variant: cut.variant, actionSince: since, before: sipStart, befores: [sipStart] };
      let far = 0, farAt = "none";
      for (let j = 0; j < 12; j++) {
        const d = performanceAt(s1 as never, since + j * K, K, CLIP_NAMES) as { name: string; step: number; mix?: number };
        const p = place(d);
        const mm = p.distanceTo(was) * 1000;
        was.copy(p);
        if (d.mix === undefined && d.name !== SIP) break;
        let own = 0;
        if (d.name === cut.name && d.step > 0) {
          man.pose(d.name, d.step - 1);
          man.root.updateMatrixWorld(true);
          hand.getWorldPosition(o1);
          man.pose(d.name, d.step);
          man.root.updateMatrixWorld(true);
          hand.getWorldPosition(o2);
          own = o1.distanceTo(o2) * 1000;
          place(d);
        }
        if (own > CUT_BAR_MM) continue;
        if (mm > far) {
          far = mm;
          farAt = `${j} steps in, ${d.name.replace("vince.action.", "")} step ${d.step}${d.mix !== undefined ? `, mix ${d.mix.toFixed(2)}` : ""}, the clip's own step ${own.toFixed(1)} mm`;
        }
      }
      pairs.push({ cut: c, cutter: cut.name.replace("vince.action.", ""), mm: far, at: farAt });
    }
  }
  return { pairs, cutters: cutters.length, file };
};

const main = async (): Promise<void> => {
  const arg = (name: string): string | undefined => {
    const i = process.argv.indexOf(name);
    return i >= 0 ? process.argv[i + 1] : undefined;
  };
  const tiers = arg("--tier") ? [arg("--tier") as "rough" | "film"] : (["rough", "film"] as const);
  const onlyOver = process.argv.includes("--over");
  for (const tier of tiers) {
    const r = await cutWalk(tier, { dir: arg("--dir"), sip: arg("--sip") ? Number(arg("--sip")) : undefined, last: arg("--last") ? Number(arg("--last")) : undefined });
    const over = r.pairs.filter((p) => p.mm > CUT_BAR_MM);
    const longest = r.pairs.reduce((a, p) => (p.mm > a.mm ? p : a));
    console.log(`THE CUT WALK (${tier}; ${r.file}; sip.${arg("--sip") ?? 1}; ${r.cutters} cutters; ${r.pairs.length} pairs): pairs with a right wrist step over ${CUT_BAR_MM} mm: ${over.length}; the longest ${longest.mm.toFixed(1)} mm (after the sip's step ${longest.cut} by ${longest.cutter}: ${longest.at})`);
    const steps = [...new Set(r.pairs.map((p) => p.cut))];
    console.log(`  by the cut's step (pairs over ${CUT_BAR_MM} mm): ${steps.map((c) => `${c}: ${over.filter((p) => p.cut === c).length}`).join(", ")}`);
    for (const p of onlyOver ? over : r.pairs) console.log(`  after step ${String(p.cut).padStart(2)} by ${p.cutter}: ${p.mm.toFixed(1)} mm${p.mm > CUT_BAR_MM ? " OVER" : ""} (${p.at})`);
  }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
