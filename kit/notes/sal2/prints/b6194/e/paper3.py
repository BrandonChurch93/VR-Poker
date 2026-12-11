# B6194 (4), row (h): a THIRD elbow on paper, reckoned from the KEPT prints alone (no run): the drawn shoulder, wrist and bend kept;
# the turn about the shoulder-to-wrist line led from the drawn turn at age A0 to the drawn (the clip's) turn at age 84.
import re,math,sys
sys.argv=[sys.argv[0]]
exec(open('/tmp/k/b6194/elbow.py').read().split("out=[]")[0])
def sm(x): x=max(0,min(1,x)); return x*x*(3-2*x)
out=[]
for A0,ease in ((60,'line'),(64,'line'),(68,'line'),(64,'eased'),(60,'eased')):
    out.append(f'\nPAPER 3, the turn led from the drawn at age {A0} to the clip\'s at age 84, by a {ease}:')
    out.append('| night | steps, ages '+str(A0)+' to 84, mm | largest | the turn, deg | over the felt, mm | from the middle, mm | under the felt inside 600 mm | largest move of the elbow off the drawn, mm |')
    out.append('|---|---|---|---|---|---|---|---|')
    for sd in (3,7,11,12):
        R={}
        for l in open(f'/tmp/k/b6042/places.join.seed{sd}.txt'):
            m=re.search(r'age (-?\d+) "([^"]*)" hold (\S+) wrist (\S+) elbow (\S+) shoulder (\S+) ',l)
            if m: R[int(m.group(1))]=(v(m.group(4)),v(m.group(5)),v(m.group(6)))
        p0=swivel(R[A0][2],R[A0][1],R[A0][0])[0]; p1=swivel(R[84][2],R[84][1],R[84][0])[0]
        P={}; T={}; off=0
        for a in range(A0,88,4):
            W,E,S=R[a]; ph,h,f=swivel(S,E,W); k=(a-A0)/(84-A0); k=sm(k) if ease=='eased' else k
            t=p0+((p1-p0+180)%360-180)*k; T[a]=t; P[a]=place(S,W,t,h,f); off=max(off,ln(sub(P[a],E)))
        st=[ln(sub(P[a],P[a-4])) for a in range(A0+4,88,4)]
        hs=[P[a][1]-740 for a in range(A0,88,4)]; rs=[math.hypot(P[a][0],P[a][2]) for a in range(A0,88,4)]
        ins=sum(1 for hh,rr in zip(hs,rs) if hh<0 and rr<600)
        out.append(f"| {sd} | {', '.join(f'{x:.1f}' for x in st)} | {max(st):.1f} | {', '.join(f'{T[a]:.0f}' for a in sorted(T))} | {', '.join(f'{x:.1f}' for x in hs)} | {min(rs):.1f} to {max(rs):.1f} | {ins} | {off:.1f} |")
open('/tmp/k/b6194/paper3.md','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
# the forearm's line (elbow to wrist) where it crosses the table's outer edge (600 mm from the middle): its height over the rail's top (752.0)
o2=['\nThe forearm\'s LINE (elbow to wrist; a line, no skin) where it crosses 600 mm from the middle: height over the rail\'s top (felt + 12 mm), mm. PAPER 3 = from age 68, by a line.',
    '| night | drawn, ages 68, 72, 76, 80 | PAPER 3, ages 68, 72, 76, 80 | the rest pose, ages 84, 88, 92 (the clip alone) | the wrist over the felt / from the middle, ages 68 to 84 |','|---|---|---|---|---|']
def cross600(E,W):
    # point on E->W at radius 600
    for i in range(1,2001):
        t=i/2000; P=add(E,mul(sub(W,E),t))
        if math.hypot(P[0],P[2])<=600: return P[1]-752
    return None
g=lambda x: 'not crossed' if x is None else f'{x:.1f}'
for sd in (3,7,11,12):
    R={}
    for l in open(f'/tmp/k/b6042/places.join.seed{sd}.txt'):
        m=re.search(r'age (-?\d+) "([^"]*)" hold (\S+) wrist (\S+) elbow (\S+) shoulder (\S+) ',l)
        if m: R[int(m.group(1))]=(v(m.group(4)),v(m.group(5)),v(m.group(6)))
    p0=swivel(R[68][2],R[68][1],R[68][0])[0]; p1=swivel(R[84][2],R[84][1],R[84][0])[0]
    d=[];p=[];w=[]
    for a in (68,72,76,80):
        W,E,S=R[a]; ph,h,f=swivel(S,E,W); t=p0+((p1-p0+180)%360-180)*(a-68)/16
        d.append(g(cross600(E,W))); p.append(g(cross600(place(S,W,t,h,f),W)))
    for a in (68,72,76,80,84): w.append(f"{R[a][0][1]-740:.0f}/{math.hypot(R[a][0][0],R[a][0][2]):.0f}")
    r=[g(cross600(R[a][1],R[a][0])) for a in (84,88,92)]
    o2.append(f"| {sd} | {', '.join(d)} | {', '.join(p)} | {', '.join(r)} | {', '.join(w)} |")
open('/tmp/k/b6194/paper3.md','a').write('\n'.join(o2)+'\n'); print('\n'.join(o2))
