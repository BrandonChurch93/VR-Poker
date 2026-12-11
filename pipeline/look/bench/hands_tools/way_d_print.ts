// THE WAY TO THE KEYS AND TO THE ROLL, AND THE GRASP'S HEIGHT OVER THE FELT (the lead's B6267 (1)(d)). A PRINT.
// Plays a preset by the made-up player's hands and prints, for every take of the keys or of the roll: the hand,
// the asked wrist's way d from its last still tick to the grasp, the reach's ticks, the height the hands' system
// reads for a knock (src/hands/system.ts: the lowest of the four fingertips and the knuckles of the asked hand,
// less the tip's round, over the felt) on the reach's last ticks, and the knocks the hands set down by then.
// No line of src is changed and nothing is judged here.
//
//   npx tsx pipeline/look/bench/hands_tools/way_d_print.ts --seed <n> [--ticks 9300] [--preset hand.whole]
const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const { config } = await import(`${R}src/core/config`);
const { handPoints, HAND } = await import(`${R}src/hands/skeleton`);
type V = [number, number, number];
const seed = Number(arg("seed", String(config.seed)));
const last = Number(arg("ticks", "9300"));
const night = startNight({ preset: arg("preset", "hand.whole"), seed });
const w = night.engine.world;
const feltY: number = config.seat.tableHeightM;
const dist = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (x: number) => (x * 1000).toFixed(1);
const SIDES = ["left", "right"] as const;
const P: Record<string, V[]> = { left: [], right: [] };
const H: Record<string, number[]> = { left: [], right: [] };
const held: Record<string, string | null> = { left: null, right: null };
const knocks: { tick: number; side: string; speed: number }[] = [];
const heightOf = (side: "left" | "right"): number => {
  const h = w.hands[side], m = w.hands.more[side];
  const pts = handPoints(side, m.real, h.pinch, h.curl, m.around ?? 0);
  let lowest = Infinity;
  for (const p of [...pts.tips.slice(1), ...pts.knuckles]) if (p[1] < lowest) lowest = p[1];
  return lowest - HAND.tipRadius - feltY;
};
let takes = 0;
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  for (const k of w.hands.more.knocks ?? []) knocks.push({ tick: t, side: k.side, speed: k.speed });
  for (const side of SIDES) {
    const real = w.hands.more[side].real.p as V;
    P[side]![t] = [real[0], real[1], real[2]];
    H[side]![t] = heightOf(side);
    const now: string | null = w.hands[side].holds;
    if (now !== held[side] && now !== null) {
      const thing = w.things.list.find((x: { id: string }) => x.id === now);
      if (thing && (thing.kind === "keys" || thing.kind === "roll")) {
        takes++;
        const p = P[side]!;
        let E = t;
        while (E > 2 && dist(p[E - 1]!, p[t]!) < 1e-6) E--;
        let S = E - 1;
        while (S > 2 && dist(p[S]!, p[S - 1]!) > 1e-7) S--;
        let way = 0, least = Infinity;
        for (let i = S + 1; i <= E; i++) { way += dist(p[i]!, p[i - 1]!); least = Math.min(least, H[side]![i]!); }
        const lastTicks = [E - 3, E - 2, E - 1, E].map((i) => mm(H[side]![i]!)).join(", ");
        const near = knocks.filter((k) => k.side === side && k.tick >= S && k.tick <= t).map((k) => `tick ${k.tick} at ${k.speed.toFixed(2)} m/s`);
        console.log(`[way-d] seed ${seed} | ${thing.kind} ${thing.id} | ${side} hand | held from tick ${t} | still at tick ${S}, wrist (${p[S]!.map((x) => x.toFixed(3)).join(", ")}), ${mm(p[S]![1] - feltY)} mm over the felt | at the grasp on tick ${E}, wrist (${p[E]!.map((x) => x.toFixed(3)).join(", ")}) | d ${mm(dist(p[S]!, p[E]!))} mm, the way gone ${mm(way)} mm, in ${E - S} ticks | the thing at (${(thing.p as V).map((x) => x.toFixed(3)).join(", ")}) | the knock's height on the reach's last four ticks ${lastTicks} mm, its least on the reach ${mm(least)} mm, at the grasp ${mm(H[side]![E]!)} mm, on the tick it is held ${mm(H[side]![t]!)} mm | knocks of this hand from the still tick to the hold: ${near.length ? near.join("; ") : "none"}`);
      }
    }
    held[side] = now;
  }
}
console.log(`[way-d] seed ${seed}: ${takes} takes of the keys or the roll over ${last} ticks; knocks set down by the hands in the night: ${knocks.length}; the felt at ${feltY} m`);
