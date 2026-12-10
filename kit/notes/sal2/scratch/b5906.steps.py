import re,sys,math
log=open('/tmp/k/b5906/diag.log').read()
log=re.sub(r'\x1b\[[0-9;]*m','',log)
for seed in (7,3):
    prev=None; prevh=None
    print("night",seed)
    for m in re.finditer(r'KA diag rough seed %d SET 0 age (\d+): rest y (\S+) place y (\S+) weight (\S+) lean (\S+) asked \(([^)]*)\) after the rig \(([^)]*)\) hold \(([^)]*)\) elbow \(([^)]*)\) wrist y (\S+) \(f\) (\d+) \(g\) (\d+)'%seed,log):
        age=int(m.group(1)); e=[float(x) for x in m.group(9).split(',')]; h=[float(x) for x in m.group(8).split(',')]
        a=m.group(6); 
        s=math.dist(e,prev) if prev else 0; hs=math.dist(h,prevh) if prevh else 0
        r=math.hypot(e[0],e[2])
        lift = (h[1]-float(a.split(',')[1])) if a!='-' else 0
        print(f"age {age:2d} w {m.group(4):>5} lean {m.group(5):>5} elbow ({e[0]:7.1f},{e[1]:6.1f},{e[2]:7.1f}) r {r:5.1f} step {s:6.1f}{' OVER' if s>60 else ''} | hold step {hs:5.1f} hold over asked {lift:5.1f} | g {m.group(12)}")
        prev=e; prevh=h
