// THE LOOK'S TURN OF THE SHOULDERS WHILE A SIP BEGINS (the lead's B2093 (3), Dec 6, 2026): "over the three nights
// the look's turn of the shoulders steps no more than 3.0 degrees in one drawn step while a sip begins."
//
// What it reads: whole nights of seeds 2, 1987 and 3 (the three kept nights of tests/men.headturn), Vince and
// Donnie drawn by their own `drawAt` on every drawn step (4 ticks), rough files, silent lengths, each man's lines
// read from the disk. On every drawn step the shoulders' yaw of the face that was put on his head (`face.shoulders.
// yaw`, the look's turn of the shoulders as the drawer laid it, after the sip's taking-off) is read and set
// against the drawn step before.
//
// "While a sip begins" is, here: every drawn step whose pose is one of the man's sips (`man.sips`) on a step of
// its clip from its first (0) to its grab (`SipRow.grab`, src/scenes/men/sip.ts: the step the hand takes the
// glass), each against the drawn step before it, so the step from the pose before the sip into the sip's first
// is read too. The steps after the grab, the glass up and the way home are not read by this row.
//
// Each step over the bar is printed with the share of the look's turn the sip had taken off on the step before and
// on this one (`sipOff`) and the yaw as it stood before that taking-off, so the taking-off's own steps can be told
// from a step of what the faces' reader gave.
//
// The bar: 3.0 degrees a drawn step (the lead's number, said here and not tuned toward). The same number
// tests/men.lookbound holds on a sip drawn from rest OUTSIDE the sip's taking-off of the look's turn; this row
// reads the nights and leaves no step of the beginning out, the taking-off's steps with it.
//
// Why it was written: on the holds' branch agent/men-glass-holds-lookheld (de9d1b53) Vince's shoulders go from
// -7.18 to -0.55 degrees in one drawn step at tick 12,648 of seed 1987 (his sip from tick 12,636, its step 3):
// 6.63 degrees, MEASURED by the holds' builder's probe and named in his reports 1110 to 1112. No row read it.
// Sal is not read here (his scene is his builder's; B2093 (3) names the look's turn of the two held men's sips).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

const SEEDS = [2, 1987, 3] as const;
type Man = "Vince" | "Donnie";
const MEN: readonly Man[] = ["Vince", "Donnie"];
/** The bar, degrees of the shoulders' yaw in one drawn step (the lead's B2093 (3)). */
const MOST_DEGREES = 3.0;
const RAD = Math.PI / 180;

const k = config.clock.tickHz / config.clock.puppetStepHz;
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

interface Pose { name: string; step: number }
interface Shown { drawn: Pose; face: { shoulders: { yaw: number } } | null; sipOff: number }
interface Drawer { drawAt(world: World, tick: number): Shown; sips: ReadonlyMap<string, { grab: number }> }
const men = async (): Promise<Record<Man, Drawer>> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  return { Vince: vince as unknown as Drawer, Donnie: donnie as unknown as Drawer };
};

interface Read { sips: number; steps: number; over: string[]; most: number; at: string }
const night = (seed: number, drawn: Record<Man, Drawer>): Record<Man, Read> => {
  const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const was = {} as Record<Man, { yaw: number; off: number } | null>;
  const read = {} as Record<Man, Read>;
  for (const m of MEN) { was[m] = null; read[m] = { sips: 0, steps: 0, over: [], most: 0, at: "none" }; }
  for (;;) {
    const w = played.engine.world as World;
    if (w.game.over || w.tick >= 200000) break;
    played.engine.step(1);
    if (w.tick % k !== 0) continue;
    for (const m of MEN) {
      const man = drawn[m];
      const shown = man.drawAt(w, w.tick);
      if (!shown.face) throw new Error(`${m}: no face was put on his head at tick ${w.tick}`);
      const yaw = shown.face.shoulders.yaw / RAD;
      const before = was[m];
      was[m] = { yaw, off: shown.sipOff };
      const row = man.sips.get(shown.drawn.name);
      if (!row || shown.drawn.step > row.grab || before === null) continue;
      const r = read[m];
      if (shown.drawn.step === 0) r.sips++;
      r.steps++;
      const step = Math.abs(yaw - before.yaw);
      // What the look's turn was before the sip's taking-off (src/scenes/men/sip.ts, `lookEased`: the yaw is the
      // reader's times 1 less the share taken off), printed so a step can be told from the taking-off's own.
      const whole = (y: number, off: number): string => (off < 0.999 ? (y / (1 - off)).toFixed(2) : "all taken off");
      const where = `seed ${seed} ${m} tick ${w.tick} (${shown.drawn.name} step ${shown.drawn.step} of its grab ${row.grab}): ${before.yaw.toFixed(2)} to ${yaw.toFixed(2)} degrees, a step of ${step.toFixed(2)}; taken off ${before.off.toFixed(3)} to ${shown.sipOff.toFixed(3)}; before the taking-off ${whole(before.yaw, before.off)} to ${whole(yaw, shown.sipOff)}`;
      if (step > r.most) { r.most = step; r.at = where; }
      if (step > MOST_DEGREES) r.over.push(where);
    }
  }
  return read;
};

describe("the look's turn of the shoulders while a sip begins, over whole nights of seeds 2, 1987 and 3 (B2093 (3))", () => {
  it("a drawn step is 4 ticks, and each of the two men has a sip with a grab to read", async () => {
    expect(k).toBe(4);
    const drawn = await men();
    for (const m of MEN) {
      const grabs = [...drawn[m].sips].map(([name, row]) => `${name} grab ${row.grab}`);
      console.log(`MEASURED ${m}: ${grabs.join("; ")}`);
      expect(grabs.length).toBeGreaterThan(0);
    }
  });

  it("Vince's and Donnie's shoulders' yaw steps no more than 3.0 degrees in one drawn step from a sip's first step to its grab", async () => {
    const drawn = await men();
    const over: string[] = [];
    for (const seed of SEEDS) {
      const read = night(seed, drawn);
      for (const m of MEN) {
        const r = read[m];
        console.log(`MEASURED seed ${seed} ${m}: ${r.sips} sips begun, ${r.steps} drawn steps read, ${r.over.length} over ${MOST_DEGREES.toFixed(1)} degrees; largest: ${r.at}`);
        expect(r.sips).toBeGreaterThan(0);
        for (const o of r.over) console.log(`OVER ${o}`);
        over.push(...r.over);
      }
    }
    expect(over).toEqual([]);
  }, 900_000);
});
