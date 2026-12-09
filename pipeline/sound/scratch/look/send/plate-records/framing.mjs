// Where a plate and a man's head fall in a frame for a camera at the seat; one framing a row. Plain geometry (three's lookAt camera).
const W = 1280, H = 720, seat = [0, 1.25, 0.898];
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, s) => a.map((v) => v * s);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => mul(a, 1 / Math.hypot(...a));
const rot = (q, v) => { const u = [q[0], q[1], q[2]], t = mul(cross(u, v), 2); return add(add(v, mul(t, q[3])), cross(u, t)); };
const px = (place, aim, fov) => { const f = norm(sub(aim, place)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), k = (H / 2) / Math.tan((fov * Math.PI) / 360); return (p) => { const d = sub(p, place), z = dot(d, f); return [W / 2 + (k * dot(d, r)) / z, H / 2 - (k * dot(d, u)) / z, z]; }; };
const corners = (pl) => { const r = rot(pl.q, [1, 0, 0]), u = rot(pl.q, [0, 1, 0]); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(add(pl.p, mul(r, (a * pl.widthM) / 2)), mul(u, (b * pl.heightM) / 2))); };
const boxOf = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))].map((v) => +v.toFixed(1));
const rows = {
  Sal: { mouth: [0.039, 1.192, -0.859], plate: { p: [0.032764519934162115, 1.5694391124369227, -0.1969222435597089], q: [-0.0880416465705141, 0, 0, 0.9961167945924578], widthM: 0.8331443257860088, heightM: 0.21580543456731457 } },
  Vince: { mouth: [-0.839, 1.292, -0.016], plate: { p: [-0.018001906362903834, 1.4920982200667532, 0.05151816934884479], q: [-0.0880416465705141, 0, 0, 0.9961167945924578], widthM: 0.6477262880985283, heightM: 0.1677774771518751 } },
};
// The mirror of Vince's plate for Donnie, whose row has no words: where a plate would hang is UNKNOWN; this only frames him the same way.
rows.Donnie = { mouth: [0.871, 1.261, 0.012], plate: { ...rows.Vince.plate, p: [0.018, 1.492, 0.0515] }, guessed: true };
const head = (m) => [[-0.13, -0.16], [0.13, -0.16], [0.13, 0.2], [-0.13, 0.2]].map(([a, b]) => { const toSeat = norm([seat[0] - m[0], 0, seat[2] - m[2]]), side = cross([0, 1, 0], toSeat); return add(add(m, mul(side, a)), [0, b, 0]); });
for (const [man, row] of Object.entries(rows)) {
  const at = px(seat, row.mouth, 26.3);
  console.log(man + " at Test Talk 21's framing: plate " + JSON.stringify(boxOf(corners(row.plate).map(at))));
  // the least angle at which plate and head lie inside with 4% of the frame clear on every side
  let best = null;
  const pts = [...corners(row.plate), ...head(row.mouth)];
  const mid = mul(pts.reduce(add), 1 / pts.length);
  for (let fov = 20; fov <= 70 && !best; fov += 0.1) {
    for (let dx = -0.6; dx <= 0.6 && !best; dx += 0.02) for (let dy = -0.4; dy <= 0.4 && !best; dy += 0.02) for (let dz = -0.4; dz <= 0.4; dz += 0.1) {
      const aim = add(mid, [dx, dy, dz]); const b = boxOf(pts.map(px(seat, aim, fov)));
      if (b[0] >= 0.04 * W && b[1] >= 0.04 * H && b[2] <= 0.96 * W && b[3] <= 0.96 * H) { best = { fov: +fov.toFixed(1), aim: aim.map((v) => +v.toFixed(3)), plate: boxOf(corners(row.plate).map(px(seat, aim, fov))), head: boxOf(head(row.mouth).map(px(seat, aim, fov))) }; break; }
    }
  }
  const k = (f) => (H / 2) / Math.tan((f * Math.PI) / 360);
  console.log(man + (row.guessed ? " (plate guessed)" : "") + " framing: " + JSON.stringify(best) + "; mouth's size against Test Talk 21 on the axis: " + (k(best.fov) / k(26.3)).toFixed(2));
}
