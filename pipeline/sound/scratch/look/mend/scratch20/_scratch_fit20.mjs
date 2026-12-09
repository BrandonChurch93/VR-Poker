// SCRATCH, never committed (B1463 (2)): the narrowest free camera from the seat that holds a man's head and collar
// inside a 1280x720 frame at every tick of a take with one row said at its start. By the pose's points, as
// _scratch_frame20.mjs: head = ball at p.head of 1.2 x p.headRadius; collar = ball at p.neck of 0.5 x p.headRadius.
// node _scratch_fit20.mjs <row> <man> <ticks> [margin px, default 24]
import { register } from "tsx/esm/api";
import { pathToFileURL } from "node:url";
register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const { startNight } = await import(at("src/capture/worldtake.ts"));
const { manPose } = await import(at("src/scenes/sal/puppet/api.ts"));
const [row, man, ticksS, marginS] = process.argv.slice(2);
const ticks = Number(ticksS), margin = Number(marginS ?? 24), W = 1280, H = 720, place = [0, 1.25, 0.898];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const night = startNight({ preset: "night.later", seed: 1987, mode: "capture", line: row });
const balls = [], actions = [];
for (let i = 0; i <= ticks; i++) {
  const w = night.engine.world, p = manPose(w, man);
  balls.push([[...p.head], p.headRadius * 1.2], [[...p.neck], p.headRadius * 0.5]);
  const a = w.men[man].action; if (actions[actions.length - 1]?.[0] !== a) actions.push([a, i]);
  if (i < ticks) night.engine.step(1);
}
// The span in tangent units about an aim: [left, right, bottom, top].
const spanOf = (aim) => { const f = unit(sub(aim, place)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f); let s = [Infinity, -Infinity, Infinity, -Infinity];
  for (const [c, rad] of balls) { const d = sub(c, place), z = dot(d, f), x = dot(d, r) / z, y = dot(d, u) / z, e = rad / z; s = [Math.min(s[0], x - e), Math.max(s[1], x + e), Math.min(s[2], y - e), Math.max(s[3], y + e)]; }
  return { s, f, r, u }; };
let aim = balls[0][0];
for (let k = 0; k < 30; k++) { const { s, f, r, u } = spanOf(aim), mx = (s[0] + s[1]) / 2, my = (s[2] + s[3]) / 2, d = Math.hypot(...sub(aim, place));
  aim = [0, 1, 2].map((i) => place[i] + d * (f[i] + mx * r[i] + my * u[i])); }
const { s } = spanOf(aim);
const halfV = Math.max((s[3] - s[2]) / 2 / (1 - 2 * margin / H), (s[1] - s[0]) / 2 / (W / H) / (1 - 2 * margin / W));
const fov = 2 * Math.atan(halfV) * 180 / Math.PI;
console.log(JSON.stringify({ row, man, ticks, marginPx: margin, cam: { place, aim: aim.map((v) => +v.toFixed(3)), fov: +(Math.ceil(fov * 10) / 10).toFixed(1) }, spanTan: s.map((v) => +v.toFixed(4)), actions }));
