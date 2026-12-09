// SCRATCH: a new aim from a box SEEN in a 640x360 probe at fov 30. node _scratch_aim20.mjs '<aim>' x0 x1 y0 y1
const place = [0, 1.25, 0.898], aim = JSON.parse(process.argv[2]), [x0, x1, y0, y1] = process.argv.slice(3).map(Number), t = Math.tan(15 * Math.PI / 180);
const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => a.map((v) => v / Math.hypot(...a));
const d = Math.hypot(...sub(aim, place)), f = unit(sub(aim, place)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
const mx = ((x0 + x1) / 2 - 320) / 180 * t, my = -((y0 + y1) / 2 - 180) / 180 * t, hh = (y1 - y0) / 2 / 180 * t, hw = (x1 - x0) / 2 / 180 * t;
const na = place.map((p, i) => +(p + d * (f[i] + mx * r[i] + my * u[i])).toFixed(3));
const fov3 = 2 * Math.atan(Math.tan(35 * Math.PI / 180) / 3) * 180 / Math.PI, th = Math.tan(fov3 * Math.PI / 360);
console.log(JSON.stringify({ aim: na, boxHalfTan: [+hw.toFixed(4), +hh.toFixed(4)], fov3x: +fov3.toFixed(2), frameHalfTan: [+(th * 16 / 9).toFixed(4), +th.toFixed(4)], roomPx720: { topBottom: +((1 - hh / th) * 360).toFixed(0), sides: +((1 - hw / (th * 16 / 9)) * 640).toFixed(0) }, boxShareOfHeight: +(hh / th).toFixed(3) }));
