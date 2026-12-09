p='/tmp/wt/src/scenes/table/landing.ts'
s=open(p).read()
a='''    if (gap <= least) continue;
    const arc = arcOver(list, kind, start, down, new Set(), place.yaw);
    if (arc > LANDING.arcMostM) continue;'''
assert s.count(a)==1
s=s.replace(a,'''    if ((globalThis as any).__log) {
      const nb = things.find((b) => b.t.id === nearest);
      const bd = (q: Poly) => `x ${Math.min(...q.map((v) => v[0])).toFixed(4)}..${Math.max(...q.map((v) => v[0])).toFixed(4)} z ${Math.min(...q.map((v) => v[1])).toFixed(4)}..${Math.max(...q.map((v) => v[1])).toFixed(4)}`;
      const rest = shapeAt(kind, place.at[0], place.at[1], place.yaw);
      const all = things.map((b) => ({ id: b.t.id, sw: gapBetween(swept, footprintOf(b.t)), re: gapBetween(rest, footprintOf(b.t)) })).filter((v) => v.sw <= least).map((v) => `${v.id} swept ${(v.sw * 1000).toFixed(1)} rest ${(v.re * 1000).toFixed(1)}`).join("; ");
      (globalThis as any).__log.push(`PLACE (${place.at[0]}, ${place.at[1]}) yaw ${place.yaw} room ${(place.room * 1000).toFixed(1)} least ${(least * 1000).toFixed(1)} start (${start.map((v) => v.toFixed(3)).join(", ")}) down (${down[0].toFixed(4)}, ${down[1].toFixed(4)}) rest ${bd(rest)} swept ${bd(swept)} gap ${(gap * 1000).toFixed(1)} by ${nearest}${nb ? ` at (${nb.x.toFixed(4)}, ${nb.z.toFixed(4)}) spot ${nb.t.data.spot ?? ""} outline ${bd(footprintOf(nb.t))} rest gap ${(gapBetween(rest, footprintOf(nb.t)) * 1000).toFixed(1)}` : ""} | all that bar: ${all}`);
    }
    if (gap <= least) continue;
    const arc = arcOver(list, kind, start, down, new Set(), place.yaw);
    if (arc > LANDING.arcMostM) continue;''')
open(p,'w').write(s)
t=open('/tmp/draft/m7/zz_nomoney.test.ts').read()
a=t[t.index("    if (seed === 93 && tick % 100 === 0"):t.index("    if (seed === 93 && ([24000")]
t=t.replace(a,'')
t=t.replace('[24000, 25000, 26000, 26140, 26300, 26500, 26530, 27000, 27700]','[24825]').replace('orderChoiceZ(w.things.list, "lighter")','orderChoiceZ(w.things.list, "darts")')
t=t.replace('log.join(" | ")','"\\n" + log.join("\\n")')
open('/tmp/wt/tests/zz_nomoney.test.ts','w').write(t)
