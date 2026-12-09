// SCRATCH, never committed (the lead's B1463 (2)): where a man's head and collar stand in the frame of the free camera
// at every tick of a take with one row said at its start. By the pose's own points (manPose), not by the drawn mesh:
// the head is the ball the page's caption placer keeps clear (centre p.head, radius 1.2 x p.headRadius); the collar is
// read as the neck point p.neck with a ball of 0.5 x p.headRadius. Nothing in src/ is changed.
// node _scratch_frame20.mjs <row> <man> <ticks> '<cam json>'
import { register } from "tsx/esm/api";
import { pathToFileURL } from "node:url";
register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const { startNight } = await import(at("src/capture/worldtake.ts"));
const { manPose } = await import(at("src/scenes/sal/puppet/api.ts"));
const [row, man, ticksS, camS] = process.argv.slice(2);
const ticks = Number(ticksS), cam = JSON.parse(camS), W = 1280, H = 720;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const f = unit(sub(cam.aim, cam.place)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
const t = Math.tan((cam.fov * Math.PI) / 360);
// A ball's box in pixels: [left, right, top, bottom].
const ball = (c, rad) => { const d = sub(c, cam.place), z = dot(d, f), x = dot(d, r) / (z * t * (W / H)), y = dot(d, u) / (z * t), ex = rad / (z * t * (W / H)), ey = rad / (z * t);
  return [(x - ex + 1) * W / 2, (x + ex + 1) * W / 2, (1 - (y + ey)) * H / 2, (1 - (y - ey)) * H / 2]; };
const night = startNight({ preset: "night.later", seed: 1987, mode: "capture", line: row });
const start = night.engine.world.tick;
const least = { head: { px: Infinity }, collar: { px: Infinity } }, span = { head: [Infinity, -Infinity, Infinity, -Infinity], collar: [Infinity, -Infinity, Infinity, -Infinity] };
let action = new Set();
for (let i = 0; i <= ticks; i++) {
  const w = night.engine.world, p = manPose(w, man);
  action.add(w.men[man].action);
  for (const [name, b] of [["head", ball(p.head, p.headRadius * 1.2)], ["collar", ball(p.neck, p.headRadius * 0.5)]]) {
    const m = Math.min(b[0], W - b[1], b[2], H - b[3]);
    if (m < least[name].px) least[name] = { px: +m.toFixed(1), tick: i, side: ["left", "right", "top", "bottom"][[b[0], W - b[1], b[2], H - b[3]].indexOf(m)], box: b.map((v) => +v.toFixed(1)) };
    const s = span[name]; s[0] = Math.min(s[0], b[0]); s[1] = Math.max(s[1], b[1]); s[2] = Math.min(s[2], b[2]); s[3] = Math.max(s[3], b[3]);
  }
  if (i < ticks) night.engine.step(1);
}
console.log(JSON.stringify({ row, man, ticks, startTick: start, cam, frame: [W, H], leastRoomPx: least, spanPx: { head: span.head.map((v) => +v.toFixed(1)), collar: span.collar.map((v) => +v.toFixed(1)) }, actions: [...action], insideAtEveryTick: least.head.px >= 0 && least.collar.px >= 0 }));
