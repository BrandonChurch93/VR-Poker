# B6194 (4) / the red of 31.1, ON PAPER from the rule-off prints (no run): what turn of the elbow about the shoulder-to-wrist line
# (drawn shoulder, wrist and bend kept) would put the arm's two LINES (shoulder-elbow, elbow-wrist) M mm over the rail's top
# everywhere they pass the rail's ring (517 to 600 mm out). The skin stands 43 to 62 mm under the forearm's line by the 5 runs.
import re,math,sys
def v(s): return tuple(float(x) for x in s.split(','))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def add(a,b): return tuple(x+y for x,y in zip(a,b))
def mul(a,k): return tuple(x*k for x in a)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def ln(a): return math.sqrt(dot(a,a))
def nz(a): return mul(a,1/ln(a))
def frame(S,W):
    ax=nz(sub(W,S)); dn=(0,-1,0); e1=nz(sub(dn,mul(ax,dot(dn,ax)))); return ax,e1,cross(ax,e1)
def swivel(S,E,W):
    ax,e1,e2=frame(S,W); r=sub(E,S); o=sub(r,mul(ax,dot(r,ax))); return math.degrees(math.atan2(dot(o,e2),dot(o,e1))), ln(o), dot(r,ax)
def place(S,W,phi,h,f):
    ax,e1,e2=frame(S,W); p=math.radians(phi); return add(add(S,mul(ax,f)),add(mul(e1,h*math.cos(p)),mul(e2,h*math.sin(p))))
def low(S,E,W):
    m=None
    for A,B in ((S,E),(E,W)):
        for i in range(201):
            P=add(A,mul(sub(B,A),i/200)); r=math.hypot(P[0],P[2])
            if 517<=r<=600: m=P[1]-752 if m is None else min(m,P[1]-752)
    return m
out=[]
for M in (62,45):
    out.append(f"\nThe least turn from today's for both lines to stand {M} mm or more over the rail's top through the ring (whole degrees):")
    out.append("| night | age: today's turn, lines' lowest in the ring today -> the turn needed (by how much), the elbow then: over the felt, out |"); out.append('|---|---|')
    for t,s in (('rough',3),('rough',7),('rough',11),('rough',12)):
        R={}
        for l in open(f'/dev/shm/b6194/r/r.rule0.{t}.seed{s}.txt'):
            m=re.search(r'age (\d+) "[^"]*" S (\S+) E (\S+) W (\S+) ',l); R[int(m.group(1))]=(v(m.group(2)),v(m.group(3)),v(m.group(4)))
        cells=[]; P={}
        for a in range(36,72,4):
            S,E,W=R[a]; ph,h,f=swivel(S,E,W); l0=low(S,E,W); best=None
            if l0 is None or l0>=M: best=0
            else:
                for d in range(1,181):
                    for sg in (1,-1):
                        l=low(S,place(S,W,ph+sg*d,h,f),W)
                        if l is None or l>=M: best=sg*d; break
                    if best is not None: break
            if best is None: cells.append(f"{a}: {ph:.0f}, {l0:.1f} -> NONE"); P[a]=E; continue
            En=place(S,W,ph+best,h,f); P[a]=En
            cells.append(f"{a}: {ph:.0f}, {'none in the ring' if l0 is None else format(l0,'.1f')} -> {ph+best:.0f} ({best:+d}), {En[1]-740:.0f}, {math.hypot(En[0],En[2]):.0f}")
        st=[ln(sub(P[a],P[a-4])) for a in range(40,72,4)]
        out.append(f"| {s} | {'; '.join(cells)} |"); out.append(f"| {s}, the elbow's steps then, ages 36 to 68 | {', '.join(f'{x:.1f}' for x in st)} (today {', '.join(f'{ln(sub(R[a][1],R[a-4][1])):.1f}' for a in range(40,72,4))}) |")
open('/tmp/k/b6194/skinroad.md','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
