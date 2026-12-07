// WHEN THE HOUSE CARD OPENS AND WHERE HIS MONEY GOES. Plays a preset by the made-up player's hands and prints, for one
// seed, the tick the house card opens or closes (with both wrists and what each hand holds) and every change of where
// one of his stacks or rolls is (table, hand, air) with its place. Made to find a line that starts where it did not
// before: a finger that touches the closed card's face is read as a pick (src/shop/touch.ts), and Sal then says G1.01.
//
//   npx tsx pipeline/look/bench/hands_tools/card_pick.ts --seed <n> [--from 5900] [--to 6300] [--preset hand.whole]
const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const seed = Number(arg("seed", "5"));
const from = Number(arg("from", "5900"));
const to = Number(arg("to", "6300"));
const night = startNight({ preset: arg("preset", "hand.whole"), seed });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const w: any = night.engine.world;
let open = false;
const was = new Map<string, string>();
const f = (v: number[]) => v.map((x) => x.toFixed(3)).join(", ");
for (let t = 1; t <= to; t++) {
  night.engine.step(1);
  if (t < from) continue;
  const o = !!w.shop?.cardOpen || !!w.shop?.menu?.open;
  const L = w.hands.left;
  const Rt = w.hands.right;
  if (o !== open) {
    open = o;
    console.log(`tick ${t}: the house card ${o ? "opens" : "closes"}; left wrist (${f(L.wrist?.p ?? [])}) holds ${L.holds}; right wrist (${f(Rt.wrist?.p ?? [])}) holds ${Rt.holds}`);
  }
  for (const th of w.things.list) {
    if ((th.kind !== "stack" && th.kind !== "roll") || !/You/.test(String(th.id))) continue;
    const k = `${th.where}${th.heldBy ? ` (${th.heldBy})` : ""}`;
    if (was.get(th.id) === k) continue;
    was.set(th.id, k);
    console.log(`tick ${t}: ${th.id} ${k} at (${f(th.p)})`);
  }
}
