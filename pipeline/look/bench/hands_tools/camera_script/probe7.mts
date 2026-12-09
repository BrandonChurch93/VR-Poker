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


console.log("shape", JSON.stringify(tablePort.shape(world, thing)));
console.log(HAND, "as taken: camera's x in hand", f(rot(relQ, [1, 0, 0])), "up", f(rot(relQ, [0, 1, 0])), "lens", f(rot(relQ, [0, 0, 1])), "hand's own axes in the room: x", f(rot(h.wrist.q, [1, 0, 0])), "y", f(rot(h.wrist.q, [0, 1, 0])), "z", f(rot(h.wrist.q, [0, 0, 1])));
const sh = shoulderOf(HAND);
const head = world.men?.Donnie?.headDrawn?.p;
const relQ0 = relQ; const up = rot(relQ0, [0, 1, 0]);
// the right hand's lens after a quarter (+90 about the camera's own up), from the print of the right hand: given by argv
const T = process.argv[4] ? process.argv[4].split(",").map(Number) : null;
const ways: [string, number][] = [["fixed +90", 90], ["fixed -90", -90], ["fixed 180", 180], ["none", 0]];
if (T) { // least turn about the camera's own up that lays the lens' part across the up on T's part across the up
  const flat = (v: number[]) => norm(sub(v, scale(up, dot(v, up)))); const a = flat(rot(relQ0, [0, 0, 1])), b = flat(T);
  const ang = Math.atan2(dot(cross(a, b), up), dot(a, b)) * 180 / Math.PI; ways.push(["to the named way in the hand " + f(T), ang]);
}
for (const [name, turnDeg] of ways) {
  const th = turnDeg * Math.PI / 180; const relQ = qMul(relQ0, [0, Math.sin(th / 2), 0, Math.cos(th / 2)]);
  let okN = 0, okReach = 0, okBend = 0, okBoth = 0, least = Infinity, most = -Infinity, leastReach = Infinity, bestRow = "";
  for (let y = 0.21; y <= 0.4; y += 0.06) for (let z = 0.2; z <= 0.6; z += 0.01) for (let x = -0.4; x <= 0.4; x += 0.01) {
    const at = [x, TABLE.feltY + y, z];
    const zc = norm(sub(head, at)); const xc = norm(cross([0, 1, 0], zc)); const yc = cross(zc, xc);
    const cq = qFromBasis(xc, yc, zc);
    const wq = qMul(cq, qConj(relQ)); const wp = sub(at, rot(wq, relP));
    const e = elbowFor(HAND, { p: wp, q: wq });
    const bent = Math.acos(Math.max(-1, Math.min(1, dot(rot(wq, [0, 0, 1]), norm(sub(e.elbow, wp)))))) * 180 / Math.PI;
    const reach = dist(wp, sh);
    let off = [zc[0], 0, zc[2]]; const l = Math.hypot(off[0], off[2]); off = [off[0] / l, 0, off[2] / l]; if (off[2] < 0) off = [-off[0], 0, -off[2]];
    const P = [at[0] + off[0] * 0.1255, at[1], at[2] + off[2] * 0.1255];
    let clear = Infinity;
    for (const s of all) { const round = s.flatHalf ? Math.hypot(s.flatHalf[0], s.flatHalf[1]) : s.flat ? Math.hypot(s.radius, s.halfLength ?? s.radius) : s.radius; const d = Math.hypot(s.p[0] - P[0], s.p[2] - P[2]) - round - 0.0693; if (d < clear) clear = d; }
    const felt = 0.517 - Math.hypot(P[0], P[2]) - 0.0693;
    const ok = clear > 0 && felt > 0 && P[2] > Math.abs(P[0]);
    if (ok) { okN++; if (reach <= 0.54) okReach++; if (bent <= 75) okBend++; if (reach <= 0.54 && bent <= 75) { okBoth++; if (bent < least) { least = bent; bestRow = `camera ${f(at)} wrist ${f(wp)} reach ${reach.toFixed(3)}`; } if (bent > most) most = bent; if (reach < leastReach) leastReach = reach; } }
  }
  console.log(HAND, "seed", seed, "|", name, `(${turnDeg.toFixed(1)} deg)`, "| lens in hand", f(rot(relQ, [0, 0, 1])), "| places with a clear print", okN, "| reach <= 0.54:", okReach, "| bend <= 75:", okBend, "| both:", okBoth, "| bend of those", okBoth ? `${least.toFixed(1)} to ${most.toFixed(1)}` : "none", "| least reach", okBoth ? leastReach.toFixed(3) : "none", "|", bestRow);
}
