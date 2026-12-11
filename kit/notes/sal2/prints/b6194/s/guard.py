# ON PAPER (RECKONED by file from the rule-off prints; no run): the rig's pole and its rail guard, serve.ts 1333 to 1355 as read at 6a6963ec,
# laid on the drawn shoulder S and wrist W with the drawn bone lengths. Checks the reckoning against the rig's turn as the hook printed it.
import re,math
def v(s): return tuple(float(x)/1000 for x in s.split(','))
sub=lambda a,b: tuple(x-y for x,y in zip(a,b)); add=lambda a,b: tuple(x+y for x,y in zip(a,b)); mul=lambda a,k: tuple(x*k for x in a)
dot=lambda a,b: sum(x*y for x,y in zip(a,b)); ln=lambda a: math.sqrt(dot(a,a)); nz=lambda a: mul(a,1/ln(a))
cross=lambda a,b: (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def turn(S,E,W):
    ax=nz(sub(W,S)); dn=(0,-1,0); e1=nz(sub(dn,mul(ax,dot(dn,ax)))); e2=cross(ax,e1); r=sub(E,S); o=sub(r,mul(ax,dot(r,ax)))
    return math.degrees(math.atan2(dot(o,e2),dot(o,e1)))
def sm(x): x=max(0,min(1,x)); return x*x*(3-2*x)
FELT,RISE,RAD=0.740,0.012,0.600
def solve(S,W,L1,L2,by):
    d=sub(W,S); D=ln(d); d=nz(d); D=max(abs(L1-L2)+0.002,min(L1+L2-0.001,D))
    ca=max(-1,min(1,(L1*L1+D*D-L2*L2)/(2*L1*D))); sa=math.sqrt(max(0,1-ca*ca))
    pole=(-0.45,by,-0.85); b=nz(sub(pole,mul(d,dot(pole,d))))
    return add(S,add(mul(d,L1*ca),mul(b,L1*sa)))
out=["| night | age: the rig's turn as printed; reckoned with no guard -> with the guard (did the guard's test pass: Y/N; the elbow before it: over the felt, out; after it: over the felt, out) |","|---|---|"]
worst=0
for t,s in (('rough',3),('rough',7),('rough',11),('rough',12)):
    cells=[]
    for l in open(f'/dev/shm/b6194/r/r.rule0.{t}.seed{s}.txt'):
        m=re.search(r'age (\d+) "[^"]*" S (\S+) E (\S+) W (\S+) H \S+ \| turn clip \S+ rig (\S+) ',l); a=int(m.group(1))
        if not 36<=a<=68: continue
        S,E,W=v(m.group(2)),v(m.group(3)),v(m.group(4)); L1,L2=ln(sub(E,S)),ln(sub(W,E))
        E0=solve(S,W,L1,L2,0.04); r=math.hypot(E0[0],E0[2]); clear=FELT+RISE+0.016
        fire = r<=RAD+0.02 and E0[1]<clear
        E1=solve(S,W,L1,L2,0.04+0.22*sm((clear-E0[1])/0.03)) if fire else E0
        t1=turn(S,E1,W); worst=max(worst,abs(t1-float(m.group(5))))
        cells.append(f"{a}: {m.group(5)}; {turn(S,E0,W):.1f} -> {t1:.1f} ({'Y' if fire else 'N'}; {(E0[1]-FELT)*1000:.1f}, {r*1000:.1f}; {(E1[1]-FELT)*1000:.1f}, {math.hypot(E1[0],E1[2])*1000:.1f})")
    out.append(f"| {s} | {'; '.join(cells)} |")
out.append(f"\nThe reckoning against the rig's turn as printed: largest difference {worst:.1f} deg over these ages and nights.")
open('/tmp/k/b6194/guard.md','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
