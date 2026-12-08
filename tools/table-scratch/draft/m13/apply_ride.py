p='/tmp/wt/src/scenes/table/things.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a, s.count(a))
    s=s.replace(a,b)
rep('''  railSlipSpeed: 0.3,
''','''  railSlipSpeed: 0.3,
  /**
   * A thing that has come down on a man's head or shoulders goes off him sideways at this speed, m/s (20 mm
   * a tick at 60 Hz), and does not fall while it is on him (movePiece, "it came down on him").
   */
  offManSpeed: 1.2,
''')
END='''  // The table: its side from outside, and the rail's inner face from the felt.'''
i0=s.index('''  // The men: upright solids, floor to ceiling; a man whose head is said for the tick (HeadSolid) is the post
''')
i1=s.index(END)
new='''  // The men: upright solids, floor to ceiling; a man whose head is said for the tick (HeadSolid) is the post
  // to a thing whose underside is under his head's, and his head to a thing that reaches into its heights.
  //
  // IT CAME DOWN ON HIM: over his head's underside such a man is his head alone, so a thing can come down on
  // his crown, or beside his head on his shoulders (the post's top), and stand in his solid at the start of
  // a piece (so can one his head has moved into). It is not put out of him in one piece: its fall stops, it
  // is said hit on him with the speed it had, and it goes off him sideways at SIM.offManSpeed.
  let onMan = -1;
  let fellOn = 0;
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    const post = !hd || under < hd.y - hd.up;
    if (hd) {
      let on = false;
      let ox = 0;
      let oz = 1;
      if (post) {
        const sx = px - m.x;
        const sz = pz - m.z;
        const sd = hyp2(sx, sz);
        if (sd < m.r + r - 1e-9) {
          on = true;
          if (sd > 1e-9) {
            ox = sx / sd;
            oz = sz / sd;
          }
        }
      }
      if (!on && headMeets(hd, px, pz, under, under + 2 * half, r, HEAD_SLACK)) {
        on = true;
        ox = HEAD_OUT[2];
        oz = HEAD_OUT[3];
      }
      if (on) {
        // Of this piece's own way, what goes into him is left out; from here it goes out of him.
        const into = (x - px) * ox + (z - pz) * oz;
        if (into < 0) {
          x -= into * ox;
          z -= into * oz;
        }
        const out = t.v[0] * ox + t.v[2] * oz;
        if (out < SIM.offManSpeed) {
          t.v[0] += (SIM.offManSpeed - out) * ox;
          t.v[2] += (SIM.offManSpeed - out) * oz;
        }
        if (t.v[1] < 0) {
          fellOn = -t.v[1];
          t.v[1] = 0;
        }
        onMan = i;
        touched = m.name;
        touchedMan = m.name;
        continue;
      }
    }
    if (post) {
      const ex = x - m.x;
      const ez = z - m.z;
      const d = hyp2(ex, ez);
      if (d < m.r + r) {
        const nx = d > 1e-9 ? ex / d : 0;
        const nz = d > 1e-9 ? ez / d : 1;
        x = m.x + nx * (m.r + r);
        z = m.z + nz * (m.r + r);
        bounceOff(t, nx, nz, SIM.wallBounce);
        touched = m.name;
        touchedMan = m.name;
      }
    }
    if (hd) {
      for (let n = 0; n < HEAD_TRIES && headMeets(hd, x, z, under, under + 2 * half, r, 0); n++) {
        x = HEAD_OUT[0];
        z = HEAD_OUT[1];
        bounceOff(t, HEAD_OUT[2], HEAD_OUT[3], SIM.wallBounce);
        touched = m.name;
        touchedMan = m.name;
      }
    }
  }

'''
s=s[:i0]+new+s[i1:]
rep('''    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    const inPost = (!hd || under < hd.y - hd.up) && hyp2(x - m.x, z - m.z) < m.r + r - 1e-9;
''','''    // (Not the man it came down on: it is on its way off him.)
    if (i === onMan) continue;
    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    const inPost = (!hd || under < hd.y - hd.up) && hyp2(x - m.x, z - m.z) < m.r + r - 1e-9;
''')
rep('''  let y = t.p[1] + dy;
  if (y - half <= top) {''','''  // On a man it does not fall (it may still go up).
  let y = t.p[1] + (onMan >= 0 && dy < 0 ? 0 : dy);
  if (y - half <= top) {''')
rep('''  if (touched && speed > SIM.bounceMin) sayImpact(things, t, "hit", q3(t.p), speed, touchedMan ?? touched, tick);''','''  const met = fellOn > 0 ? hyp2(speed, fellOn) : speed;
  if (touched && met > SIM.bounceMin) sayImpact(things, t, "hit", q3(t.p), met, touchedMan ?? touched, tick);''')
open(p,'w').write(s)
