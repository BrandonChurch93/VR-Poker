// The one tick on which the right sleeve's drawn turn passes 15 degrees (seed 9, step 7429, tick 9294; ruling B935, 4):
// what the hand, the solved sleeve and the drawn sleeve each do on the ticks round it.
// R=$PWD/ npx tsx pipeline/look/bench/hands_tools/tick17.mts   (SEED and AT may be given)
const R = process.env.R ?? process.cwd() + "/";
const { startNight } = await import(R + "src/capture/worldtake.ts");
const { readTheList } = await import(R + "src/sound/testing/listread.ts");
const { sleeveAimDrawn, sleeveAim, sleeveBrought, elbowFor, shoulderOf } = await import(R + "src/hands/sleeve.ts");
const { rot, dot, dist } = await import(R + "src/hands/math.ts");
const deg = (r: number) => (r * 180) / Math.PI;
const ang = (a: number[], b: number[]) => deg(Math.acos(Math.max(-1, Math.min(1, dot(a, b)))));
const read = await readTheList(); console.log("list read:", read.said.split("\n")[0].slice(0, 120));
const seed = +(process.env.SEED ?? 9), at = +(process.env.AT ?? 7429);
const night = startNight({ preset: "hand.whole", seed }); const w = night.engine.world;
let was: any = null;
for (let t = 1; t <= at + 6; t++) { night.engine.step(1);
  const wr = w.hands.right.wrist; const wrist = { p: [...wr.p], q: [...wr.q] };
  const before = night.wristsBefore().map((r: any) => r.right);
  const d = rot(wrist.q, rot(sleeveAimDrawn("right", wrist, before).q, [0, 0, 1]));
  const s = rot(wrist.q, rot(sleeveAim("right", wrist).q, [0, 0, 1]));
  const hand = rot(wrist.q, [0, 0, 1]); const el = elbowFor("right", wrist);
  const now = { d, s, hand, p: wrist.p, q: wrist.q };
  if (t === at - 12) { const h: any = w.hands.right; console.log("keys", Object.keys(h).join(","), "| hands keys", Object.keys(w.hands).join(",")); }
  if (t >= at - 10 && was) { const h: any = w.hands.right; const small: any = {}; for (const k of Object.keys(h)) { const v = h[k]; if (typeof v !== "object" || v === null) small[k] = typeof v === "number" ? +v.toFixed(3) : v; }
    console.log(`step ${t} tick ${w.tick}: wrist ${wrist.p.map((v: number) => v.toFixed(3)).join(" ")} moved ${(dist(wrist.p, was.p) * 1000).toFixed(1)} mm, hand's axis turned ${ang(hand, was.hand).toFixed(1)}, solved sleeve turned ${ang(s, was.s).toFixed(1)}, drawn sleeve turned ${ang(d, was.d).toFixed(1)}; bend solved ${ang(hand, s).toFixed(1)} drawn ${ang(hand, d).toFixed(1)}; brought ${sleeveBrought("right", wrist, before).toFixed(3)}; sh ${dist(wrist.p, shoulderOf("right")).toFixed(3)} swivel ${el.swivel === null ? "null" : deg(el.swivel).toFixed(1)} lifted ${el.lifted.toFixed(3)}; ${JSON.stringify(small).slice(0, 200)} holds ${JSON.stringify(h.holds ?? h.held ?? "").slice(0, 60)}`); }
  was = now; }
