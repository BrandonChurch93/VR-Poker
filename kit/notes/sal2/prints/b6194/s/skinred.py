# The red of 31.1, TODAY (rule off), from the prints of 6:12 to 6:13 AM alone (no new run). Heights mm over the felt's top (740.0);
# 'out' = from the table's middle; the rail's top is +12.0; the felt's edge 517, the outer edge 600 (layout.ts as read).
import re,math
def v(s): return tuple(float(x) for x in s.split(','))
r=lambda p: math.hypot(p[0],p[2])
out=[]; S={}
for t,s in (('rough',3),('rough',7),('rough',11),('rough',12),('film',7)):
    out.append(f"\n{t} night {s}\n| age | hold: over the felt, out | wrist: over, out | elbow's joint: over, out | the elbow's turn: clip, rig, drawn | the forearm's LINE where it crosses 600 out / 517 out: over the RAIL'S top | wrist: bend, to the side (limits 45; -15 thumb's side, +32.5 little finger's) | arm's skin inside 600: lowest over the RAIL'S top; where | points under the FELT'S top inside 600 |\n|---|---|---|---|---|---|---|---|---|")
    for l in open(f'/dev/shm/b6194/r/r.rule0.{t}.seed{s}.txt'):
        m=re.search(r'age (\d+) "[^"]*" S (\S+) E (\S+) W (\S+) H (\S+) \| turn clip (\S+) rig (\S+) .* drawn (\S+) \| .*wrist flex (\S+) dev (\S+) .*lowrail (\S+) lowfelt \S+ underfelt (\d+) lowat (.*?) \| elbow',l)
        a=int(m.group(1))
        if a>68: continue
        E,W,H=v(m.group(3)),v(m.group(4)),v(m.group(5))
        def cr(R):
            if (r(E)-R)*(r(W)-R)>0: return None
            lo,hi=0.0,1.0
            for _ in range(50):
                mid=(lo+hi)/2; p=[E[i]+(W[i]-E[i])*mid for i in range(3)]
                if (r(p)-R)*(r(E)-R)>0: lo=mid
                else: hi=mid
            return E[1]+(W[1]-E[1])*lo-752
        c6,c5=cr(600),cr(517); f=lambda x: 'not crossed' if x is None else f'{x:.1f}'
        out.append(f"| {a} | {H[1]-740:.1f}, {r(H):.1f} | {W[1]-740:.1f}, {r(W):.1f} | {E[1]-740:.1f}, {r(E):.1f} | {m.group(6)}, {m.group(7)}, {m.group(8)} | {f(c6)} / {f(c5)} | {m.group(9)}, {m.group(10)} | {m.group(11)}; {m.group(13)} | {m.group(12)} |")
        if m.group(11)!='none': S[(t,s,a)]=(E[1]-740,r(E),W[1]-740,r(W),c6,float(m.group(11)),int(m.group(12)),H[1]-740,r(H))
out.append("\nSUMS, rough nights 3, 7, 11, 12:")
for lo,hi in ((4,12),(44,44),(48,60)):
    k=[x for (t,s,a),x in S.items() if t=='rough' and lo<=a<=hi]
    mm=lambda i: f"{min(x[i] for x in k):.1f} to {max(x[i] for x in k):.1f}"
    c=[x[4] for x in k if x[4] is not None]
    out.append(f"ages {lo} to {hi}: elbow's joint {mm(0)} over the felt at {mm(1)} out; wrist {mm(2)} over at {mm(3)} out; hold {mm(7)} over at {mm(8)} out; the forearm's line at 600 out {min(c):.1f} to {max(c):.1f} over the rail's top ({len(c)} of {len(k)} crossed); skin's lowest {mm(5)} over the rail's top; points under the felt {min(x[6] for x in k)} to {max(x[6] for x in k)}")
k=[(x[4]-x[5]) for (t,s,a),x in S.items() if t=='rough' and 48<=a<=60 and x[4] is not None]
out.append(f"ages 48 to 60: the skin's lowest stands {min(k):.1f} to {max(k):.1f} mm under the forearm's line at 600 out.")
open('skinred.md','w').write("TODAY (rule off), from the prints of 6:12 to 6:13 AM (no new run).\n"+'\n'.join(out)+'\n'); print('\n'.join(out[-4:]))
