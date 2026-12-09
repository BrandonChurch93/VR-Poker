# SCRATCH hook, never committed (the lead's B4807 (3)): sip.ts's clearStandingGlass reads globalThis.__zzGrow
# (metres) and adds it to the radius of the standing glass's cylinder, so that a scratch can ask whether a
# reading stands that much clear of the cylinder's side (0 calls with the cylinder that much wider).
p = "src/scenes/sal/built/sip.ts"
s = open(p).read()
old = '''      const safeR = GLASS_OUTER_R + 0.001;
      const safeHalfY = GLASS_TALL / 2 + 0.001;
      // Exact convex bone-sphere AABB broadphase'''
assert s.count(old) == 1
s = s.replace(old, '''      const safeR = GLASS_OUTER_R + 0.001 + ((globalThis as unknown as { __zzGrow?: number }).__zzGrow ?? 0);
      const safeHalfY = GLASS_TALL / 2 + 0.001;
      // Exact convex bone-sphere AABB broadphase''')
open(p, "w").write(s)
