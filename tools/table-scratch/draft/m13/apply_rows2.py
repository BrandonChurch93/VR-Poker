p='/tmp/wt/tests/table.throwman.test.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a, s.count(a))
    s=s.replace(a,b)
rep('''    const shadow: [number, number][] = [];''','''    const shadow: [number, number][] = [];
    const skin: Vec3[] = [];''')
rep('''      shadow.push([d.p[0] + q[0], d.p[2] + q[2]]);''','''      shadow.push([d.p[0] + q[0], d.p[2] + q[2]]);
      skin.push([d.p[0] + q[0], d.p[1] + q[1], d.p[2] + q[2]]);''')
rep('''    let falls = 0, over = 0, overAt = "", low = 0,''','''    let falls = 0, up = 0, upAt = "", inHead = 0, inHeadAt = "", over = 0, overAt = "", low = 0,''')
rep('''        const wasUnder = t.p[1] - half;
        step();''','''        const wasUnder = t.p[1] - half;
        const wasY = t.p[1];
        step();''')
rep('''        px = t.p[0];
        pz = t.p[2];
        const seat = Math.sqrt''','''        if (t.p[1] - wasY > up) { up = t.p[1] - wasY; upAt = at; }
        // How deep the head's skin stands in the thing at the end of the tick (7,381 points of it).
        if (Math.abs(t.p[1] - d.p[1]) < 0.5 && Math.abs(t.p[0] - d.p[0]) < 0.5 && Math.abs(t.p[2] - d.p[2]) < 0.5) {
          for (const q of skin) {
            const dy = half - Math.abs(q[1] - t.p[1]);
            if (dy <= inHead) continue;
            const flat = r - Math.sqrt((q[0] - t.p[0]) ** 2 + (q[2] - t.p[2]) ** 2);
            if (flat <= inHead) continue;
            inHead = Math.min(dy, flat);
            inHeadAt = at;
          }
        }
        px = t.p[0];
        pz = t.p[2];
        const seat = Math.sqrt''')
rep('''    return { falls, over, onHim,''','''    return { falls, up, inHead, over, onHim,''')
rep('''; the deepest under his head's underside while over his post ${(deepest * 1000).toFixed(1)} mm''','''; the largest step up in a tick ${(up * 1000).toFixed(1)} mm${up > 0 ? ` (${upAt})` : ""}; the deepest his head's skin stands in it at a tick's end ${(inHead * 1000).toFixed(1)} mm${inHead > 0 ? ` (${inHeadAt})` : ""}; the deepest under his head's underside while over his post ${(deepest * 1000).toFixed(1)} mm''')
rep('''        expect(got.deepest, `${kind}: under his head's underside while over his post`).toBeLessThanOrEqual(0.03);''','''        expect(got.up, `${kind}: the largest step up in a tick`).toBeLessThanOrEqual(0.05);
        expect(got.inHead, `${kind}: his head's skin in the thing at a tick's end (B2970 (2): never more than 10 mm inside the solid)`).toBeLessThanOrEqual(0.01);
        expect(got.deepest, `${kind}: under his head's underside while over his post (B2970 (2))`).toBeLessThanOrEqual(0.01);''')
rep('''  // A THING THAT COMES DOWN ON HIM.''','''  // (The lead's B2970 (2), 5:11 PM MT: "it is put out along the ellipsoid's own normal at the place where it
  // would enter, so from above it stops on the head. By this it never moves more than 50 mm in a tick, and it
  // is never drawn more than 10 mm inside the solid. If the solver cannot hold all three at once, take your
  // (c). Rows first, seen red.")
  // A THING THAT COMES DOWN ON HIM.''')
open(p,'w').write(s)
