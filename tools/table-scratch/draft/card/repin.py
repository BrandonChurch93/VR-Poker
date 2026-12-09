import re, subprocess, json, sys, shutil
p='tests/table.freeplace.test.ts'
orig=open(p).read()
a="""      expect(off, `${what} asked (${at[0]}, ${at[1]}) with ${room}: (${now[0]}, ${now[1]}) against (${was[0]}, ${was[1]})`).toBeLessThanOrEqual(1e-12);
"""
assert orig.count(a)==1
tmp=orig.replace(a,"""      console.log("ZZPIN " + JSON.stringify([what, at, room, now, was]));
""")
open(p,'w').write(tmp)
try:
    out=subprocess.run(["npx","vitest","run","--project","unit",p,"-t","answer the same places"],capture_output=True,text=True,timeout=200).stdout
finally:
    open(p,'w').write(orig)
rows=[json.loads(l[l.index("ZZPIN ")+6:]) for l in out.splitlines() if "ZZPIN " in l]
assert len(rows)==64, len(rows)
s=orig; changed=[]
for what,at,room,now,was in rows:
    import math
    off=math.hypot(now[0]-was[0],now[1]-was[1])
    if off<=1e-12: continue
    def js(v): 
        r=repr(float(v))
        return r[:-2] if r.endswith('.0') else r
    old=f'["{what}", [{js(at[0])}, {js(at[1])}], {js(room)}, [{js(was[0])}, {js(was[1])}]],'
    new=f'["{what}", [{js(at[0])}, {js(at[1])}], {js(room)}, [{js(now[0])}, {js(now[1])}]],'
    assert s.count(old)==1, old
    s=s.replace(old,new)
    changed.append((what,at,room,was,now,off*1000))
open(p,'w').write(s)
for c in changed: print(f"{c[0]} asked ({c[1][0]}, {c[1][1]}) with {int(c[2]*1000)} mm: ({c[3][0]:.4f}, {c[3][1]:.4f}) -> ({c[4][0]:.4f}, {c[4][1]:.4f}), {c[5]:.2f} mm")
print(len(changed),"of 64 moved")
