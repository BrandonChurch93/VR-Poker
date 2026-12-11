import re,math
import numpy as np
runs=[('rough',3),('rough',7),('rough',11),('rough',12),('film',7)]
RAIL=752.0
def rot(p,a,b,th):
    k=(b-a)/np.linalg.norm(b-a); v=p-a
    return a+v*math.cos(th)+np.cross(k,v)*math.sin(th)+k*np.dot(k,v)*(1-math.cos(th))
def low(E,W):
    # lowest height over the rail's top of the forearm's line where it is 517..600 out, and of the joint if within 620 out
    best=None
    for i in range(0,201):
        f=i/200; x=W+(E-W)*f; r=math.hypot(x[0],x[2])
        if 517<=r<=600 or (i==200 and r<=620):
            h=x[1]-RAIL
            if best is None or h<best: best=h
    return best
L=[]; S_=[]
for AIM in (45,60):
  L.append(f'\n#### Aim: the forearm\'s line {AIM} mm or more over the rail\'s top through the ring (517 to 600 out), and the joint too while it is within 620 out\n')
  L.append('| run | age | today: line\'s lowest over rail\'s top | turn needed (deg, up) | the line then | the elbow then: out / over felt | elbow moved by mm |'); L.append('|---|---|---|---|---|---|---|')
  for t,s in runs:
    rows={}
    for l in open(f'/dev/shm/b6194/r/r.rule0.{t}.seed{s}.txt'):
        m=re.search(r'age (\d+) ',l)
        if not m or int(m.group(1))>32: continue
        P={k:np.array([float(x) for x in re.search(k+r' (-?[\d.]+),(-?[\d.]+),(-?[\d.]+)',l).groups()]) for k in 'SEW'}
        rows[int(m.group(1))]=P
    new={}
    for age,P in sorted(rows.items()):
        S,E,W=P['S'],P['E'],P['W']; h0=low(E,W); new[age]=E
        if h0 is None or h0>=AIM: continue
        # which way raises the elbow
        sg=1 if rot(E,S,W,0.01)[1]>E[1] else -1
        got=None; bestv=(h0,0,E)
        for d in range(1,181):
            E2=rot(E,S,W,sg*math.radians(d)); h=low(E2,W)
            if h is None: got=(d,None,E2); break   # the line has left the ring
            if h>bestv[0]: bestv=(h,d,E2)
            if h>=AIM: got=(d,h,E2); break
        if got:
            d,h,E2=got; new[age]=E2
            L.append(f'| {t} {s} | {age} | {h0:.1f} | {d} | {"out of the ring" if h is None else f"{h:.1f}"} | {math.hypot(E2[0],E2[2]):.0f} / {E2[1]-740:.1f} | {np.linalg.norm(E2-E):.1f} |')
        else:
            h,d,E2=bestv; new[age]=E2
            L.append(f'| {t} {s} | {age} | {h0:.1f} | NOT REACHED: the most is {h:.1f} at {d} | {h:.1f} | {math.hypot(E2[0],E2[2]):.0f} / {E2[1]-740:.1f} | {np.linalg.norm(E2-E):.1f} |')
    ages=sorted(rows)
    st0=[np.linalg.norm(rows[a]['E']-rows[a-4]['E']) for a in ages if a>=4 and a<=28]
    st1=[np.linalg.norm(new[a]-new[a-4]) for a in ages if a>=4 and a<=28]
    S_.append(f'| {t} {s} | {AIM} | {" ".join(f"{x:.0f}" for x in st0)} | {sum(1 for x in st0 if x>60)} | {" ".join(f"{x:.0f}" for x in st1)} | {sum(1 for x in st1 if x>60)} |')
L.append('\n#### The elbow\'s whole steps on the way in (ages 4 to 28, mm), today and with the turn laid (RECKONED)\n'); L.append('| run | aim | today | over 60 | with the turn | over 60 |'); L.append('|---|---|---|---|---|---|'); L+=S_
open('/tmp/k/b6220/roadb.md','w').write('\n'.join(L)+'\n'); print('\n'.join(L))
