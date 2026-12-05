const R = process.env.R ?? process.cwd() + "/";
const { config } = await import(R + "src/core/config.ts");
const { createRandom } = await import(R + "src/core/random.ts");
const { handsBench } = await import(R + "src/hands/bench.ts");
const { scriptedHands } = await import(R + "src/hands/sources/scripted.ts");
const { HAND, handPoints } = await import(R + "src/hands/skeleton.ts");
const { moreOf } = await import(R + "src/hands/system.ts");
const P = await import(R + "src/hands/poses.ts");
const { dist } = await import(R + "src/hands/math.ts");
if (process.env.OFF) P.WATCH_READ.off = JSON.parse(process.env.OFF);
if (process.env.PRESS) Object.assign(P.PRESS, JSON.parse(process.env.PRESS));
if (process.env.TILT) P.WATCH_READ.tiltDeg = +process.env.TILT;
const names = ["wrist", "tip0", "tip1", "tip2", "tip3", "tip4", "kn0", "kn1", "kn2", "kn3", "kn4", "kn5", "kn6"];
const balls = (world: any, side: string) => { const h = world.hands[side]; const pts = handPoints(side, h.wrist, h.pinch, h.curl, moreOf(world)[side]?.around ?? 0);
  return [{ c: pts.wrist, r: HAND.wristRadius }, ...pts.tips.map((c: any) => ({ c, r: HAND.tipRadius })), ...pts.knuckles.map((c: any) => ({ c, r: HAND.knuckleRadius }))]; };
const bench = handsBench({ seed: 5 }); bench.table.setMoney(bench.world, 8);
const script = [{ do: "watch", up: true }, { do: "press", item: "watch", seconds: 0.2 }, { do: "press", item: "seat", seconds: 0.5 }, { do: "press", item: "seat", seconds: 1.2 }, { do: "press", item: "leave", seconds: 1.2 }, { do: "rest", hand: "right" }, { do: "watch", up: false }];
const scripted = scriptedHands(config, bench.table.port, createRandom(5), script, {});
bench.engine.setSource(scripted);
let worst = { g: 9 } as any; let neg = 0; const eyes = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3]; let headMin = 9; const runs: string[] = []; let inRun = false;
for (let t = 0; t < 1500; t++) { const w = bench.tick(); const L = balls(w, "left"), Rr = balls(w, "right");
  let g = 9, ia = 0, ib = 0; L.forEach((a: any, i: number) => Rr.forEach((b: any, j: number) => { const d = dist(a.c, b.c) - a.r - b.r; if (d < g) { g = d; ia = i; ib = j; } }));
  for (const b of [...L, ...Rr]) headMin = Math.min(headMin, dist(b.c, eyes) - b.r);
  if (g < 0) { neg++; if (!inRun) { runs.push(`from tick ${t}`); inRun = true; } } else if (inRun) { runs[runs.length - 1] += ` to ${t - 1}`; inRun = false; }
  if (g < worst.g) worst = { g, t, left: names[ia], right: names[ib], presses: w.hands.presses, rw: w.hands.right.wrist.p.map((v: number) => +v.toFixed(3)), lw: w.hands.left.wrist.p.map((v: number) => +v.toFixed(3)) };
  if (scripted.idle() && t > 50) break; }
console.log(JSON.stringify(P.WATCH_READ), JSON.stringify(P.PRESS), "ticks with the hands inside each other", neg, runs.join("; "), "worst", JSON.stringify(worst), "nearest ball to the eyes", headMin.toFixed(3));
