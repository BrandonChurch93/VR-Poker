const R = "/tmp/wp/cam/tree/";
const { startNight } = await import(`${R}src/capture/worldtake`);
const { config } = await import(`${R}src/core/config`);
const { scriptedHands } = await import(`${R}src/hands/sources/scripted`);
const { tablePort } = await import(`${R}src/hands/table-port`);
const { rot, sub, add, dist, qMul, qConj, norm, cross, dot, scale } = await import(`${R}src/hands/math`);
const { elbowFor, shoulderOf } = await import(`${R}src/hands/sleeve`);
const { TABLE } = await import(`${R}src/scenes/table/layout`);
const seed = Number(process.argv[2] ?? 1987); const HAND = (process.argv[3] ?? "right") as "left" | "right";
const run = startNight({ preset: "night.later", seed });
const world = run.engine.world;
const hands = scriptedHands(config, tablePort, run.engine.ctx.random, []);
let n = 0;
run.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: any) { const i = (hands as any).at(tick, w); if (n === 30) i.presses.push("shop.buy:camera"); n++; return i; } } as any);
const before = new Set(world.things.list.map((t: any) => t.id));
let thing: string | null = null;
for (let i = 0; i < 2400 && thing === null; i++) { run.engine.step(1); const made = world.things.list.find((t: any) => !before.has(t.id) && t.id.startsWith("bought")); if (made && made.asleep) thing = made.id; }
run.engine.step(120);
const cam = () => world.things.list.find((t: any) => t.id === thing)!;
const stood = { p: [...cam().p], q: [...cam().q] };
const f = (v: number[], d = 3) => v.map((x) => x.toFixed(d)).join(",");
console.log("seed", seed, "feltY", TABLE.feltY, "eyes", config.seat.eyeHeightM, "stood", f(stood.p), "q", f(stood.q), "lens", f(rot(stood.q, [0, 0, 1])), "head Donnie", f(world.men?.Donnie?.headDrawn?.p ?? [0, 0, 0]));
hands.add([{ do: "take", hand: HAND, thing }, { do: "show", hand: HAND, seconds: 2 }]);
for (let i = 0; i < 1500; i++) { run.engine.step(1); if (hands.idle()) break; }
const h = world.hands[HAND]; const c = cam();
const relQ = qMul(qConj(h.wrist.q), c.q); const relP = rot(qConj(h.wrist.q), sub(c.p, h.wrist.p));
console.log("held", h.holds, "blend", h.gripBlend, "wrist", f(h.wrist.p), "q", f(h.wrist.q), "cam in hand p", f(relP), "q", f(relQ), "cam up in hand", f(rot(relQ, [0, 1, 0])), "lens in hand", f(rot(relQ, [0, 0, 1])));
const all = tablePort.all(world).filter((s: any) => s.p[2] > 0.05 && s.id !== thing);
for (const s of all) { const round = s.flatHalf ? Math.hypot(s.flatHalf[0], s.flatHalf[1]) : s.flat ? Math.hypot(s.radius, s.halfLength ?? s.radius) : s.radius; console.log("  thing", s.id, s.kind, s.where, f(s.p), "round", round.toFixed(3)); }

const qFromBasis = (x: number[], y: number[], z: number[]) => { // columns
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; const tr = m[0] + m[4] + m[8]; let q: number[];
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; }
  else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
  else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
  else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; }
  return q; };

{ let n = 0, n2 = 0, best = -1, bestAt = "", bestN = "";
  for (let z = 0.0; z <= 0.6; z += 0.01) for (let x = -0.5; x <= 0.5; x += 0.01) {
    if (!(z > Math.abs(x))) continue;
    const r = Math.hypot(x, z); if (r > 0.517) continue;
    let clear = Infinity, nearest = "";
    for (const s of all) { const round = s.flatHalf ? Math.hypot(s.flatHalf[0], s.flatHalf[1]) : s.flat ? Math.hypot(s.radius, s.halfLength ?? s.radius) : s.radius; const d = Math.hypot(s.p[0] - x, s.p[2] - z) - round - 0.0693; if (d < clear) { clear = d; nearest = s.id; } }
    const dc = Math.hypot(stood.p[0] - x, stood.p[2] - z) - 0.06 - 0.0693; if (dc < clear) { clear = dc; nearest = "the camera where it stood"; }
    if (clear > 0) { n++; if (0.517 - r >= 0.0693) n2++; const m = Math.min(clear, 0.517 - r - 0.0693); if (m > best) { best = m; bestAt = f([x, z]); bestN = nearest; } }
  }
  console.log(`seed ${seed}: 1 cm cells on the player's side of the felt whose middle is clear of every outline by the print's 69 mm: ${n}; of them whole on the felt by 69 mm: ${n2}; the roomiest: ${bestAt}, ${(best * 1000).toFixed(0)} mm to spare (nearest ${bestN})`);
}
