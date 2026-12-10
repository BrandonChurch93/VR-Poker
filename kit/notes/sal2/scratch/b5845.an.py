import re,sys,collections
tier=sys.argv[2] if len(sys.argv)>2 else 'rough'
L=[re.sub(r'\x1b\[[0-9;]*m','',l) for l in open(sys.argv[1])]
R=collections.defaultdict(dict); name={}
for l in L:
    m=re.match(r'KA carry (\w+) seed (\d+) SET (\d+) (.*?): \(f\) (\d+) \(g\) (\d+); by ages 29-58 (\d+)/(\d+), 59-84 (\d+)/(\d+); ticks (\d+)(?: \[[\d,]*\])?; wrist ([\d.]+)/([\d.]+)/([\d.]+) over (\d+); miss ([\d.]+) at (-?\d+); from the keys\' ride ([\d.]+) at (-?\d+); hold\'s step ([\d.]+) at (-?\d+); elbow\'s step ([\d.]+) at (-?\d+), under (\d+), lowest ([-\d.]+); forearm under (\d+); least bone ([-\d.]+)',l)
    if not m or m.group(1)!=tier: continue
    s=int(m.group(3)); name[s]=m.group(4)
    R[s][int(m.group(2))]=dict(f=int(m.group(5)),g=int(m.group(6)),fc=int(m.group(7))+int(m.group(9)),gc=int(m.group(8))+int(m.group(10)),wo=int(m.group(15)),miss=float(m.group(16)),missAt=m.group(17),ride=float(m.group(18)),rideAt=m.group(19),hs=float(m.group(20)),hsAt=m.group(21),es=float(m.group(22)),esAt=m.group(23),eu=int(m.group(24)),fore=int(m.group(26)))
nights=sorted({n for s in R for n in R[s]}); print('nights',nights,'sets',len(R))
rows=[]
for s in R:
    if len(R[s])<len(nights): continue
    tot=sum(R[s][n]['fc']+R[s][n]['gc'] for n in nights); nz=sum(1 for n in nights if R[s][n]['fc']+R[s][n]['gc']>0)
    rows.append((nz,tot,s))
rows.sort()
for nz,tot,s in rows[:int(sys.argv[3]) if len(sys.argv)>3 else 14]+[r for r in rows if r[2] in (0,1)]:
    print(f"SET {s} {name[s]}: nights not 0/0 at ages 29-84: {nz}; "+" | ".join(f"n{n} {R[s][n]['fc']}/{R[s][n]['gc']} miss {R[s][n]['miss']}@{R[s][n]['missAt']} ride {R[s][n]['ride']}@{R[s][n]['rideAt']} hs {R[s][n]['hs']} es {R[s][n]['es']}@{R[s][n]['esAt']} eu {R[s][n]['eu']} fore {R[s][n]['fore']} wo {R[s][n]['wo']}" for n in nights))
