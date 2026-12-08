// EVERY TICK IN WHICH A SCRIPTED SOURCE'S WRIST STEPS OVER A BAR (the lead's B3634 (2)): numbers, no row.
//   npx tsx pipeline/look/bench/hands_tools/script_steps.ts --seed <n> --out <file.json> [--ticks 9300] [--preset hand.whole] [--over 0.06]
// For each tick of a night played by the made-up player's hands: how far the source's wrist (the hands' own record
// of where the source had it, moreOf(world).<side>.real) went in that one tick. Over the bar: the seed, the tick, the
// hand, the step, the script's line in play at that tick (player-script.ts, handsDoing), how far the drawn wrist
// went, and whether the hand is inside the seat's frame: the wrist or the grip's point, seen from the head as the
// world has it (hands.head), through the seat's lens (config.formats.seatFovDegrees upright, 16 by 9), on the tick
// before the step or on the tick of it.
import { writeFileSync } from "node:fs";
const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const { config } = await import(`${R}src/core/config`);
const { moreOf } = await import(`${R}src/hands/system`);
const { handsDoing } = await import(`${R}src/hands/player-script`);
const { rot } = await import(`${R}src/hands/math`);
const seed = Number(arg("seed", String(config.seed)));
const last = Number(arg("ticks", "9300"));
const over = Number(arg("over", "0.06"));
const night = startNight({ preset: arg("preset", "hand.whole"), seed });
const w = night.engine.world;
type V = [number, number, number];
const TANV = Math.tan(((config.formats.seatFovDegrees / 2) * Math.PI) / 180), TANH = TANV * (16 / 9);
const conj = (q: number[]) => [-q[0]!, -q[1]!, -q[2]!, q[3]!];
const seen = (p: V): { in: boolean; x: number; y: number } => {
  const h = w.hands.head;
  const l = rot(conj(h.q), [p[0] - h.p[0], p[1] - h.p[1], p[2] - h.p[2]]) as V;
  const z = -l[2];
  if (!(z > 0.01)) return { in: false, x: NaN, y: NaN };
  const x = l[0] / z / TANH, y = l[1] / z / TANV;
  return { in: Math.abs(x) <= 1 && Math.abs(y) <= 1, x, y };
};
const inFrame = (side: "left" | "right") => {
  const wr = w.hands[side].wrist;
  const g = rot(wr.q, [0, -0.02, -0.08]) as V;
  const a = seen(wr.p as V), b = seen([wr.p[0] + g[0], wr.p[1] + g[1], wr.p[2] + g[2]]);
  return { in: a.in || b.in, x: a.x, y: a.y };
};
const rows: object[] = [];
let most = { left: 0, right: 0 };
const d = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
for (let t = 1; t <= last; t++) {
  const before = { left: [...moreOf(w).left.real.p] as V, right: [...moreOf(w).right.real.p] as V };
  const drawnBefore = { left: [...w.hands.left.wrist.p] as V, right: [...w.hands.right.wrist.p] as V };
  const frameBefore = { left: inFrame("left"), right: inFrame("right") };
  const trackedBefore = { left: w.hands.left.tracked, right: w.hands.right.tracked };
  const lineBefore = handsDoing(night.engine.ctx.random);
  night.engine.step(1);
  const line = handsDoing(night.engine.ctx.random);
  for (const side of ["left", "right"] as const) {
    const step = d(moreOf(w)[side].real.p as V, before[side]);
    if (trackedBefore[side] && w.hands[side].tracked) most[side] = Math.max(most[side], step);
    if (!(step > over)) continue;
    const now = inFrame(side);
    rows.push({ seed, tick: w.tick, night: t, hand: side, mm: +(step * 1000).toFixed(1), drawnMm: +(d(w.hands[side].wrist.p as V, drawnBefore[side]) * 1000).toFixed(1),
      line: line ? `${line.do} (${line.hand})` : lineBefore ? `between lines, after ${lineBefore.do} (${lineBefore.hand})` : "no line in play",
      tracked: `${trackedBefore[side]} to ${w.hands[side].tracked}`, autoplay: w.hands.autoplay, holds: w.hands[side].holds,
      inFrame: frameBefore[side].in || now.in, before: frameBefore[side].in ? `in (${frameBefore[side].x.toFixed(2)}, ${frameBefore[side].y.toFixed(2)})` : "out", after: now.in ? `in (${now.x.toFixed(2)}, ${now.y.toFixed(2)})` : "out" });
  }
}
writeFileSync(arg("out", "/tmp/script_steps.json"), JSON.stringify({ seed, ticks: last, overMm: over * 1000, mostMm: { left: +(most.left * 1000).toFixed(1), right: +(most.right * 1000).toFixed(1) }, rows }, null, 1));
console.log(`seed ${seed}: ${rows.length} steps over ${over * 1000} mm in ${last} ticks; the most while tracked: left ${(most.left * 1000).toFixed(1)}, right ${(most.right * 1000).toFixed(1)} mm`);
