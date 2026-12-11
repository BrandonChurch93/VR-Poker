# B6323 step A: throwaway copies with a second ask (turnAt) beside every ask of faceAt. Run with python3 -P.
import sys
which, dst = sys.argv[1], sys.argv[2]
CMP = '''const cmpB = vi.hoisted(() => {
  const q: Record<string, { asks: number; hy: number; sy: number; p: number; r: number; mhy: number; msy: number; mp: number; at: string }> = {};
  const cmp = (man: string, tick: number, f: { head: { yaw: number; pitch: number; roll: number }; shoulders: { yaw: number } }, t: { head: { yaw: number; pitch: number; roll: number }; shoulders: { yaw: number } }): void => {
    const x = (q[man] ??= { asks: 0, hy: 0, sy: 0, p: 0, r: 0, mhy: 0, msy: 0, mp: 0, at: "" });
    x.asks++;
    if (t.head.yaw !== f.head.yaw) { x.hy++; x.mhy = Math.max(x.mhy, Math.abs(t.head.yaw - f.head.yaw)); }
    if (t.shoulders.yaw !== f.shoulders.yaw) { x.sy++; x.msy = Math.max(x.msy, Math.abs(t.shoulders.yaw - f.shoulders.yaw)); }
    if (t.head.pitch !== f.head.pitch) { x.p++; const d = Math.abs(t.head.pitch - f.head.pitch); if (d > x.mp) { x.mp = d; x.at = `tick ${tick}`; } }
    if (t.head.roll !== f.head.roll) x.r++;
  };
  const say = (tag: string): void => {
    for (const man of Object.keys(q).sort()) { const x = q[man]!; console.log(`B6323F | ${tag} | ${man} | asks ${x.asks} | head.yaw differs ${x.hy} most ${x.mhy.toExponential(3)} | shoulders.yaw differs ${x.sy} most ${x.msy.toExponential(3)} | head.pitch differs ${x.p} most ${x.mp.toExponential(3)} rad (${x.at}) | roll differs ${x.r}`); }
    for (const man of Object.keys(q)) delete q[man];
  };
  return { cmp, say };
});
'''
def once(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:70])
    return s.replace(a, b)
if which == "f1":
    s = open("tests/men.headcost.test.ts").read()
    s = once(s, 'const n = vi.hoisted(() => ({', CMP + 'const n = vi.hoisted(() => ({')
    s = once(s, 'faceAt: (input: Parameters<typeof real.faceAt>[0]) => { n.whole[input.man] = (n.whole[input.man] ?? 0) + 1; return real.faceAt(input); },',
             'faceAt: (input: Parameters<typeof real.faceAt>[0]) => { n.whole[input.man] = (n.whole[input.man] ?? 0) + 1; const f = real.faceAt(input); cmpB.cmp(input.man, input.tick ?? -1, f, real.turnAt(input)); return f; },')
    s = once(s, '      const out: Read = { ticks: world().tick,', '      cmpB.say(`night.first seed ${seed}, ${world().tick} ticks`);\n      const out: Read = { ticks: world().tick,')
else:
    s = open("tests/men.facereads.test.ts").read()
    s = once(s, 'const calls = vi.hoisted(() => ({ faceAt: 0, faceMs: 0, applyBody: 0 }));', CMP + 'const calls = vi.hoisted(() => ({ faceAt: 0, faceMs: 0, applyBody: 0 }));')
    s = once(s, 'try { return m.faceAt(...a); } finally', 'try { const f = m.faceAt(...a); cmpB.cmp(a[0].man, a[0].tick ?? -1, f, m.turnAt(a[0])); return f; } finally')
    s = once(s, '      const r = await costOf(who, sip);\n', '      const r = await costOf(who, sip);\n      cmpB.say(`${who.who} ${short(sip)}`);\n')
open(dst, "w").write(s)
print(f"copy {which} -> {dst}: {len(s)} bytes")
