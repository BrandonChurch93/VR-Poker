// Of the points of the upper-arm piece's wall that lie in the picture from the made-up player's head (turned as the night turns it,
// 16:9), how many are seen straight in through the open far end and how many through the wall (ruling B1012, the third way):
//   R= SEEDS=1987,2,5,9 npx tsx pipeline/look/bench/hands_tools/inside_seen.mts   (from the repo's root)
const R = process.cwd() + "/";
const { armEnd, armAim, SLEEVE } = await import(R + "src/hands/sleeve.ts");
const { startNight } = await import(R + "src/capture/worldtake.ts");
const { readTheList } = await import(R + "src/sound/testing/listread.ts");
const { dot, sub, norm, rot } = await import(R + "src/hands/math.ts");
const { gameViews } = await import(R + "src/capture/views.ts");
const { eyesFovDegrees } = await import(R + "src/capture/views.ts").then((m: any) => m.eyesFovDegrees ? m : import(R + "src/capture/gamescene.ts"));
const { config } = await import(R + "src/core/config.ts");
const read = await readTheList(); console.log("list read:", read.said.split("\n")[0].slice(0, 110));
// Is the place `at` seen from `eye` straight in through the sleeve's open end (the line crosses the end's flat inside its rim)?
// `wide` and `deep` are the rim's two half-axes, each divided by its own length squared. (The third trial's rule, 7aa4e192, reverted.)
const sleeveSeenThroughEnd = (eye: number[], at: number[], end: { middle: number[]; wide: number[]; deep: number[] }): boolean => {
  const n = [end.wide[1] * end.deep[2] - end.wide[2] * end.deep[1], end.wide[2] * end.deep[0] - end.wide[0] * end.deep[2], end.wide[0] * end.deep[1] - end.wide[1] * end.deep[0]];
  const ray = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]];
  const den = dot(ray, n); if (!(Math.abs(den) > 1e-12)) return false;
  const t = dot([end.middle[0] - eye[0], end.middle[1] - eye[1], end.middle[2] - eye[2]], n) / den; if (!(t > 0 && t < 1)) return false;
  const x = [eye[0] + t * ray[0] - end.middle[0], eye[1] + t * ray[1] - end.middle[1], eye[2] + t * ray[2] - end.middle[2]];
  const a = dot(x, end.wide), b = dot(x, end.deep); return a * a + b * b < 1; };
const V = gameViews["room.v1"]; const fwd = norm(sub(V.aim, V.from)); const eyes = V.from;
const cr = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rgt = norm(cr(fwd, [0, 1, 0])); const upv = cr(rgt, fwd); const t = Math.tan(((V.fovDeg ?? 70) / 2) * Math.PI / 180);
const shows = (head: any, p: number[], aspect: number): boolean => {
  const turned = head.q[0] !== 0 || head.q[1] !== 0 || head.q[2] !== 0;
  const ahead3 = turned ? rot(head.q, [0, 0, -1]) : fwd; const right = turned ? rot(head.q, [1, 0, 0]) : rgt; const up = turned ? rot(head.q, [0, 1, 0]) : upv;
  const d = sub(p, head.p); const ahead = dot(d, ahead3); if (ahead <= 0.01) return false;
  const tt = Math.tan((eyesFovDegrees(config, aspect) * Math.PI) / 360);
  return Math.abs(dot(d, right)) <= ahead * tt * aspect && Math.abs(dot(d, up)) <= ahead * tt; };
const inView0 = (p: number[]) => { const r = sub(p, eyes); const z = dot(r, fwd); if (z < 0.02) return false; return Math.abs(dot(r, rgt)) <= z * t * 16 / 9 && Math.abs(dot(r, upv)) <= z * t; };
const want = (process.env.TICKS ?? "").split(",").filter(Boolean).map(Number);
for (const seed of (process.env.SEEDS ?? "1987,2,5,9").split(",").map(Number)) {
  const night = startNight({ preset: "hand.whole", seed }); const w = night.engine.world;
  const tot: any = { left: { ticks: 0, pts: 0, thru: 0, most: 0, at: 0 }, right: { ticks: 0, pts: 0, thru: 0, most: 0, at: 0 } };
  for (let k = 1; k <= 9300; k++) { night.engine.step(1);
    for (const side of ["left", "right"] as const) { const wrist = w.hands[side].wrist; const aim = armAim(side, wrist); const e = armEnd(side, wrist, undefined, 4);
      const d0 = sub(e.rim[0], e.middle), d1 = sub(e.rim[1], e.middle); const l0 = dot(d0, d0), l1 = dot(d1, d1);
      const end = { middle: e.middle, wide: d0.map((x: number) => x / l0), deep: d1.map((x: number) => x / l1) };
      let pts = 0, thru = 0;
      for (let zi = 0; zi < 26; zi++) for (let ai = 0; ai < 24; ai++) { const z = SLEEVE.forearmM + (zi + 0.5) * 0.01, a = (ai / 24) * 2 * Math.PI;
        const inHand = rot(aim.upper.q, [Math.cos(a) * SLEEVE.endHalfWideM, Math.sin(a) * SLEEVE.endHalfDeepM, z]);
        const inRoom = rot(wrist.q, [inHand[0] + aim.upper.p[0], inHand[1] + aim.upper.p[1], inHand[2] + aim.upper.p[2]]);
        const p = [inRoom[0] + wrist.p[0], inRoom[1] + wrist.p[1], inRoom[2] + wrist.p[2]];
        if (!shows(w.hands.head, p, 16 / 9)) continue; pts++; if (sleeveSeenThroughEnd(w.hands.head.p, p, end)) thru++; }
      const o = tot[side]; if (pts) o.ticks++; o.pts += pts; o.thru += thru; if (thru > o.most) { o.most = thru; o.at = k; }
      if (want.includes(k)) console.log(`  seed ${seed} tick ${k} ${side}: ${pts} wall points in the picture, ${thru} through the end; eye from the cap's plane ${(dot(sub(eyes, e.middle), norm(cr(d0, d1)))*1000).toFixed(0)} mm, from its middle ${(Math.hypot(...sub(eyes, e.middle))*1000).toFixed(0)} mm`);
    } }
  console.log(`seed ${seed}:`, JSON.stringify(tot));
}
