// SCRATCH, NOT COMMITTED TO THE LINE (the lead's B5162 (6), the shop's default of Mail 178; the which-thing lines by Mail 183): ONE PRINT, no bar. The
// NOT MET line "a wrist at a man's head makes two sums in a step". The whole night (preset night.later, seed 1987),
// the right wrist led to 20 mm over each man's crown as drawn, held there and led back. Every call of the three
// men's headDrawnAt / headDrawnNextAt is counted by the step it falls in, with who asked (the first frame of the
// stack in src/ that is not the sum's or the wrapper's own) and its time. No src line is changed; this file is
// copied into tests/, run and taken out.
import { writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
const n = vi.hoisted(() => ({ calls: [] as { man: string; which: string; who: string; us: number; p: number[]; q: number[] }[], on: true }));
const counted = vi.hoisted(() => (man: string, which: string, f: (...a: never[]) => unknown, c: { calls: { man: string; which: string; who: string; us: number; p: number[]; q: number[] }[]; on: boolean }) => (...a: never[]) => {
  const t = performance.now();
  const r = f(...a) as { p: number[]; q: number[] };
  const us = (performance.now() - t) * 1000;
  if (c.on) {
    const lines = (new Error().stack ?? "").split("\n").slice(1);
    const own = /headdrawn|headsum|drawnhead|twosums|zz\.|scenes\/(sal|vince|donnie)\/index/;
    const first = lines.find((l) => l.includes("/src/") && !own.test(l)) ?? lines.find((l) => l.includes("/tests/")) ?? "?";
    const m = first.match(/\/(src|tests)\/([^:)]+)/);
    c.calls.push({ man, which, who: m ? `${m[1]}/${m[2]}` : first.trim(), us, p: [...r.p], q: [...r.q] });
  }
  return r;
});
vi.mock("../src/scenes/vince/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/vince/built/headdrawn")>();
  return { ...real, headDrawnAt: counted("Vince", "at", real.headDrawnAt as never, n), headDrawnNextAt: counted("Vince", "next", real.headDrawnNextAt as never, n) };
});
vi.mock("../src/scenes/donnie/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/donnie/built/headdrawn")>();
  return { ...real, headDrawnAt: counted("Donnie", "at", real.headDrawnAt as never, n), headDrawnNextAt: counted("Donnie", "next", real.headDrawnNextAt as never, n) };
});
vi.mock("../src/scenes/sal/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/sal/built/headdrawn")>();
  return { ...real, headDrawnAt: counted("Sal", "at", real.headDrawnAt as never, n), headDrawnNextAt: counted("Sal", "next", real.headDrawnNextAt as never, n) };
});
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { HEAD_MARGIN_M } from "../src/shop/hears";
import { isFree } from "../src/scenes/table/things";

type Man = "Sal" | "Vince" | "Donnie";
const rot = (q: readonly number[], v: Vec3): Vec3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const lerp = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const same = (a: number[], b: number[]): boolean => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
const LEAD = 40, HOLD = 120, BACK = 40, REST = 60;

const nightOf = (man: Man) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let k = -1; let to: Vec3 | null = null;
  night.setSource({
    name: "scripted", gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (to && k >= 0) {
        const hand = inputs.hands.right; const rest = [...hand.wrist.p] as Vec3;
        if (k < LEAD) hand.wrist = { p: lerp(rest, to, (k + 1) / LEAD), q: hand.wrist.q };
        else if (k < LEAD + HOLD) hand.wrist = { p: to, q: hand.wrist.q };
        else if (k < LEAD + HOLD + BACK) hand.wrist = { p: lerp(to, rest, (k - LEAD - HOLD + 1) / BACK), q: hand.wrist.q };
        k++;
      }
      return inputs;
    },
  } as unknown as InputSource);
  n.on = false;
  night.engine.step(30);
  const h = world.men[man].headDrawn!;
  const r = rot(h.q, [0, h.halfM[1] + 0.02, 0]);
  to = [h.p[0] + r[0], h.p[1] + r[1], h.p[2] + r[2]];
  // One more step with the count off, so that the reads above are not counted in the first step of the print.
  night.engine.step(1);
  n.on = true; n.calls.length = 0; k = 0;
  const steps: { phase: string; on: boolean; heard: string[]; calls: typeof n.calls; awakeBefore: string[]; awakeAfter: string[]; holds: string }[] = [];
  const awake = (): string[] => world.things.list.filter((t) => !t.asleep && isFree(t)).map((t) => `${t.id}(${t.kind},${t.where})`);
  for (let i = 0; i < LEAD + HOLD + BACK + REST; i++) {
    const awakeBefore = awake(); const was = n.calls.length; const heardBefore = night.set.shop.heardByHands().length;
    n.on = true;
    night.engine.step(1);
    n.on = false;
    const calls = n.calls.slice(was);
    const more = (world.hands as unknown as { more?: { right?: { real?: { p?: Vec3 } } } }).more?.right;
    const real = (more?.real?.p ?? world.hands.right.wrist.p) as Vec3;
    // His head is NOT read here: a read of p or q after the step makes the sum the table would make in the next
    // step (the wrapper keeps it) and the count would miss it. Where the wrist stood is read against the last sum
    // of his that the game itself made in this step, when it made one; halfM is read with no sum (the size is given).
    const last = [...calls].reverse().find((c) => c.man === man && c.which === "at");
    const half = world.men[man].headDrawn!.halfM;
    let on = false;
    if (last) {
      const d = rot([-last.q[0]!, -last.q[1]!, -last.q[2]!, last.q[3]!], [real[0] - last.p[0]!, real[1] - last.p[1]!, real[2] - last.p[2]!]);
      on = Math.hypot(d[0] / (half[0] + HEAD_MARGIN_M), d[1] / (half[1] + HEAD_MARGIN_M), d[2] / (half[2] + HEAD_MARGIN_M)) <= 1;
    }
    steps.push({ phase: i < LEAD ? "led to him" : i < LEAD + HOLD ? "held on his crown" : i < LEAD + HOLD + BACK ? "led back" : "at rest after", on, heard: night.set.shop.heardByHands().slice(heardBefore).map((x) => `${x.by}:${x.what}`), calls, awakeBefore, awakeAfter: awake(), holds: world.things.list.filter((t) => t.heldBy !== null).map((t) => `${t.id}:${String(t.heldBy)}`).join(",") });
  }
  return steps;
};

describe("SCRATCH PRINT, NO BAR: the sums of a man's head as drawn in a step while a wrist is at his head", () => {
  it("each of the three men, the right wrist led to 20 mm over his crown, held and led back", () => {
    const out: Record<string, unknown> = {};
    for (const man of ["Donnie", "Vince", "Sal"] as Man[]) {
      const steps = nightOf(man);
      const phases = ["led to him", "held on his crown", "led back", "at rest after"];
      const rows: string[] = [];
      for (const ph of phases) {
        const ss = steps.filter((s) => s.phase === ph);
        for (const who of ["Donnie", "Vince", "Sal"]) {
          const per = ss.map((s) => s.calls.filter((c) => c.man === who));
          const hist: Record<number, number> = {};
          for (const p of per) hist[p.length] = (hist[p.length] ?? 0) + 1;
          const by: Record<string, number> = {}; const us: Record<string, number> = {};
          for (const p of per) for (const c of p) { const key = `${c.which} by ${c.who}`; by[key] = (by[key] ?? 0) + 1; us[key] = (us[key] ?? 0) + c.us; }
          let two = 0, twoSame = 0, usTwo = 0;
          for (const p of per) if (p.length >= 2) { two++; usTwo += p.reduce((a, c) => a + c.us, 0); if (p.every((c) => same(c.p, p[0]!.p) && same(c.q, p[0]!.q))) twoSame++; }
          rows.push(`${man}'s night, ${ph} (${ss.length} steps, the real wrist on his head grown by HEAD_MARGIN_M on ${ss.filter((s) => s.on).length}): ${who}'s sums a step ${Object.entries(hist).map(([k2, v]) => `${k2} on ${v}`).join(", ")}; ${Object.entries(by).map(([k2, v]) => `${k2} ${v} (${(us[k2]! / v).toFixed(0)} us a sum)`).join("; ") || "no sum"}; steps with two or more ${two}, of them the sums the same to the last bit in p and q ${twoSame}, ${two ? (usTwo / two).toFixed(0) : 0} us a such step`);
        }
      }
      // THE KEEPING's reach (the wrapper's `forHisTick`, not given by the men's lines): a sum the table makes in a
      // step set against the sum the shop made of the same man in the step before (both are of the same tick of his state).
      for (const who of ["Donnie", "Vince", "Sal"]) {
        let pairs = 0, alike = 0, us = 0;
        for (let i = 1; i < steps.length; i++) {
          const t = steps[i]!.calls.find((c) => c.man === who && c.who.includes("table/"));
          const sh = [...steps[i - 1]!.calls].reverse().find((c) => c.man === who && c.who.includes("shop/"));
          if (t && sh) { pairs++; us += t.us; if (same(t.p, sh.p) && same(t.q, sh.q)) alike++; }
        }
        if (pairs) rows.push(`${man}'s night: ${who}: a sum of the table's in a step whose man the shop summed in the step before: ${pairs}; the same to the last bit in p and q as that sum of the shop's: ${alike}; ${(us / pairs).toFixed(0)} us a such sum of the table's`);
      }
      {
        const tab = (st: (typeof steps)[number]) => st.calls.some((c) => c.man === "Donnie" && c.who.includes("table/"));
        const withT = steps.map((st, i) => ({ st, i })).filter((x) => tab(x.st));
        const sets: Record<string, number[]> = {};
        for (const x of withT) { const key = x.st.awakeBefore.join(" + ") || "none awake before the step"; (sets[key] ??= []).push(x.i); }
        rows.push(`${man}'s night: WHICH THING: steps where the table sums Donnie ${withT.length}; by the free things awake before the step: ${Object.entries(sets).map(([k2, v]) => `[${k2}] on ${v.length} (steps ${v[0]} to ${v[v.length - 1]})`).join("; ")}`);
        const noT = steps.map((st, i) => ({ st, i })).filter((x) => !tab(x.st) && x.st.awakeBefore.length > 0);
        rows.push(`${man}'s night: steps with a free thing awake before the step and NO sum by the table ${noT.length}${noT.length ? ` (steps ${noT.map((x) => x.i).slice(0, 12).join(",")})` : ""}; steps with a thing held ${steps.filter((st) => st.holds).length}${steps.find((st) => st.holds) ? ` (${steps.find((st) => st.holds)!.holds})` : ""}`);
        const firstWake = steps.findIndex((st) => st.awakeAfter.length > 0);
        if (firstWake >= 0) { const w = steps[firstWake]!; rows.push(`${man}'s night: the first step after which a free thing is awake: ${firstWake} (${w.phase}): ${w.awakeAfter.join(" + ")}`); }
      }
      const heard = steps.flatMap((s, i) => s.heard.map((h) => `${h}@${i}`));
      rows.push(`${man}'s night: the shop heard by hands: ${heard.join(", ") || "nothing"}`);
      for (const r of rows) console.log(`PRINT ${r}`);
      out[man] = { rows, steps: steps.map((s) => ({ phase: s.phase, on: s.on, heard: s.heard, calls: s.calls.map((c) => ({ man: c.man, which: c.which, who: c.who, us: Math.round(c.us) })) })) };
    }
    writeFileSync(process.env.TWOSUMS_OUT ?? "/tmp/fg/twosums2.json", JSON.stringify(out));
    expect(Object.keys(out).length).toBe(3);
  }, 600_000);
});
