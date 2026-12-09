# SCRATCH hook, never committed (the lead's B4694): sip.ts's clearStandingGlass (1) returns false at once while
# globalThis.__zzGuardOff is true (the standing glass's guard off, every call of it), and (2) hands
# globalThis.__zzDeep the deepest point of his left arm's skin in the glass as the first measure found it:
# its place, its depth, and the bones that carry it with their weights.
p = "src/scenes/sal/built/sip.ts"
s = open(p).read()
def put(old, new):
    global s
    assert s.count(old) >= 1, old
    i = s.index(old)
    s = s[:i] + new + s[i + len(old):]
put('''      if (!upper || !fore || !hand || handLPacks.length === 0) return false;
      const list = world.things?.list;''', '''      if (!upper || !fore || !hand || handLPacks.length === 0) return false;
      if ((globalThis as unknown as { __zzGuardOff?: boolean }).__zzGuardOff) return false;
      let zzPi = -1, zzK = -1, zzX = 0, zzY = 0, zzZ = 0;
      const list = world.things?.list;''')
put('''            if (depth > maxIn) maxIn = depth;''', '''            if (depth > maxIn) { maxIn = depth; zzPi = pi; zzK = k; zzX = wx; zzY = wy; zzZ = wz; }''')
put('''      measure();
      if (maxIn <= 1e-4) return false;''', '''      measure();
      if (maxIn <= 1e-4) return false;
      {
        const zz = (globalThis as unknown as { __zzDeep?: (r: Record<string, unknown>) => void }).__zzDeep;
        if (zz && zzPi >= 0) {
          const p = handLPacks[zzPi]!;
          const bones: string[] = [];
          for (let j = 0; j < 4; j++) { const w = p.wts[zzK * 4 + j]!; if (w > 0) bones.push(`${p.usedBones[p.jOff[zzK * 4 + j]! / 16]!.name} ${w.toFixed(3)}`); }
          zz({ mesh: p.mesh.name, vert: zzK, of: p.count, at: [zzX, zzY, zzZ], glass: [gx, gy, gz], depth: maxIn, underTop: maxTopInY, bones });
        }
      }''')
open(p, "w").write(s)
