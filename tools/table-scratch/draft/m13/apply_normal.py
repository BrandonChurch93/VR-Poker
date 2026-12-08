p='/tmp/wt/src/scenes/table/things.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a, s.count(a))
    s=s.replace(a,b)
rep('''/** Where `headMeets` puts the thing, seen from above, and which way is out: x, z, nx, nz. */
const HEAD_OUT: [number, number, number, number] = [0, 0, 0, 1];''','''/**
 * Where `headMeets` puts the thing, seen from above, and which way is out: x, z, nx, nz; and how far the
 * head's own normal there goes up for one of that way out (so the normal is (nx, up, nz), not yet of length 1).
 */
const HEAD_OUT: [number, number, number, number, number] = [0, 0, 0, 1, 0];
/** A thing whose underside is this little under the top of a man's post is still on it, not in it. */
const POST_TOP_SLACK = 1e-6;
/** How often the height at which a falling thing meets a head is halved: a piece of 20 mm to 0.3 mm. */
const HEAD_HALVINGS = 6;''')
rep('''  HEAD_OUT[3] = hd.s * n1 + hd.c * n2;
  return true;''','''  HEAD_OUT[3] = hd.s * n1 + hd.c * n2;
  // The skin goes out along (n1, n2) by k.n * y + f(y) * h, h the cut's reach that way: its slope is the normal's rise.
  HEAD_OUT[4] = (Math.sqrt(a2 * n1 * n1 + b2 * n2 * n2) * y) / (hd.up * hd.up * Math.max(f, 1e-6)) - (hd.k1 * n1 + hd.k2 * n2);
  return true;''')
rep('''    const post = !hd || under < hd.y - hd.up;
    if (hd) {''','''    const post = !hd || under < hd.y - hd.up - POST_TOP_SLACK;
    if (hd) {''')
rep('''    const inPost = (!hd || under < hd.y - hd.up) && hyp2''','''    const inPost = (!hd || under < hd.y - hd.up - POST_TOP_SLACK) && hyp2''')
rep('''  let y = t.p[1] + (onMan >= 0 && dy < 0 ? 0 : dy);
''','''  let y = t.p[1] + (onMan >= 0 && dy < 0 ? 0 : dy);
  // IT COMES DOWN ONTO A HEAD (the lead's B2970 (2)): a thing clear of him at the piece's start whose fall
  // would take it into his head, or into his shoulders beside it (the post's top), stops at the height where
  // it meets him, the height halved down to 0.3 mm. Its speed is turned about the head's own normal there,
  // it is said hit on him, and it goes off him by that normal (at SIM.offManSpeed at the least, seen from
  // above). It is never moved up or sideways by this.
  let cameOn = -1;
  let cameSpeed = 0;
  if (onMan < 0 && dy < 0) {
    for (let i = 0; i < heads.length && i < MEN_SOLIDS.length; i++) {
      const hd = heads[i];
      if (!hd.on) continue;
      const m = MEN_SOLIDS[i];
      const postTop = hd.y - hd.up;
      let stop = -Infinity;
      let nx = 0;
      let ny = 1;
      let nz = 0;
      const ex = x - m.x;
      const ez = z - m.z;
      const d = hyp2(ex, ez);
      if (under >= postTop - POST_TOP_SLACK && y - half < postTop && d < m.r + r - 1e-9) {
        stop = postTop;
        if (d > 1e-9) { nx = ex / d; nz = ez / d; } else nz = 1;
        // (Straight up; nx, nz say only which way off him.)
        ny = Infinity;
      }
      if (headMeets(hd, x, z, y - half, y + half, r, 0)) {
        let lo = y - half;
        let hi = under;
        let ox = HEAD_OUT[2];
        let oy = HEAD_OUT[4];
        let oz = HEAD_OUT[3];
        for (let n = 0; n < HEAD_HALVINGS; n++) {
          const mid = (lo + hi) / 2;
          if (headMeets(hd, x, z, mid, mid + 2 * half, r, 0)) {
            lo = mid;
            ox = HEAD_OUT[2];
            oy = HEAD_OUT[4];
            oz = HEAD_OUT[3];
          } else hi = mid;
        }
        if (hi > stop) { stop = hi; nx = ox; ny = oy; nz = oz; }
      }
      if (stop === -Infinity) continue;
      y = stop + half;
      // The normal, of length 1.
      const flat = ny === Infinity ? 0 : 1 / Math.sqrt(1 + ny * ny);
      const rise = ny === Infinity ? 1 : ny * flat;
      const vn = (t.v[0] * nx + t.v[2] * nz) * flat + t.v[1] * rise;
      if (vn < 0) {
        if (-vn > SIM.bounceMin && cameSpeed === 0) cameSpeed = hyp3(t.v[0], t.v[1], t.v[2]);
        const turn = (1 + (-vn > SIM.bounceMin ? kind.bounce : 0)) * vn;
        t.v[0] -= turn * nx * flat;
        t.v[1] -= turn * rise;
        t.v[2] -= turn * nz * flat;
      }
      const out = t.v[0] * nx + t.v[2] * nz;
      if (out < SIM.offManSpeed) {
        t.v[0] += (SIM.offManSpeed - out) * nx;
        t.v[2] += (SIM.offManSpeed - out) * nz;
      }
      cameOn = i;
      touched = m.name;
    }
  }
''')
rep('''  if (onMan >= 0) {
    if (fellOn > SIM.bounceMin)''','''  if (cameOn >= 0) {
    if (cameSpeed > 0) sayImpact(things, t, "hit", q3(t.p), cameSpeed, MEN_SOLIDS[cameOn].name, tick);
  } else if (onMan >= 0) {
    if (fellOn > SIM.bounceMin)''')
open(p,'w').write(s)
