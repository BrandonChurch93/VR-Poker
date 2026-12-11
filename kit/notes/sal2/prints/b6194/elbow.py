# B6194 (4): the elbow's step by whole steps, from KEPT prints alone (no run). Reads /tmp/k/b6042/places.join.seedN.txt (the unmended join, rough).
import re,math,sys
def v(s): return tuple(float(x) for x in s.split(','))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def add(a,b): return tuple(x+y for x,y in zip(a,b))
def mul(a,k): return tuple(x*k for x in a)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def ln(a): return math.sqrt(dot(a,a))
def nz(a): l=ln(a); return mul(a,1/l)
def frame(S,W):
    ax=nz(sub(W,S)); dn=(0,-1,0); e1=nz(sub(dn,mul(ax,dot(dn,ax)))); e2=cross(ax,e1); return ax,e1,e2
def swivel(S,E,W):
    ax,e1,e2=frame(S,W); r=sub(E,S); o=sub(r,mul(ax,dot(r,ax))); return math.degrees(math.atan2(dot(o,e2),dot(o,e1))), ln(o), dot(r,ax)
def place(S,W,phi,h,f):
    ax,e1,e2=frame(S,W); p=math.radians(phi); return add(add(S,mul(ax,f)),add(mul(e1,h*math.cos(p)),mul(e2,h*math.sin(p))))
out=[]
for sd in [3,7,11,12]:
    rows=[]
    for l in open(f'/tmp/k/b6042/places.join.seed{sd}.txt'):
        m=re.search(r'age (-?\d+) "([^"]*)" hold (\S+) wrist (\S+) elbow (\S+) shoulder (\S+) ',l)
        if m: rows.append((int(m.group(1)),m.group(2),v(m.group(3)),v(m.group(4)),v(m.group(5)),v(m.group(6))))
    out.append(f'\nNIGHT {sd} ({len(rows)} whole steps kept, ages {rows[0][0]} to {rows[-1][0]})')
    out.append('| ages | elbow\'s step | shoulder\'s | wrist\'s | hold\'s | the elbow\'s turn about the shoulder-wrist line, deg (from, to, by) | elbow off that line, mm (from, to) | the elbow\'s step with that turn kept (RECKONED) | elbow over the felt after | action after |')
    out.append('|---|---|---|---|---|---|---|---|---|---|')
    over=[]
    for (a0,n0,H0,W0,E0,S0),(a1,n1,H1,W1,E1,S1) in zip(rows,rows[1:]):
        dE=ln(sub(E1,E0)); dS=ln(sub(S1,S0)); dW=ln(sub(W1,W0)); dH=ln(sub(H1,H0))
        p0,h0,f0=swivel(S0,E0,W0); p1,h1,f1=swivel(S1,E1,W1); dp=(p1-p0+180)%360-180
        Ek=place(S1,W1,p0,h1,f1); dK=ln(sub(Ek,E0))
        mark=' **' if dE>60 else ''
        out.append(f'| {a0} to {a1} | {dE:.1f}{" OVER" if dE>60 else ""} | {dS:.1f} | {dW:.1f} | {dH:.1f} | {p0:.0f}, {p1:.0f}, {dp:+.0f} | {h0:.0f}, {h1:.0f} | {dK:.1f} | {E1[1]-740:.1f} | {n1} |')
        if dE>60: over.append((a0,a1,dE,dS,dp,dK))
    out.append(f'over 60 mm: {len(over)} steps: ' + '; '.join(f'ages {a0} to {a1}: {dE:.1f} (shoulder {dS:.1f}, turn {dp:+.0f} deg, with the turn kept {dK:.1f})' for a0,a1,dE,dS,dp,dK in over))
open('/tmp/k/b6194/elbow.table.md','w').write('\n'.join(out)+'\n')
print('\n'.join(l for l in out if l.startswith('NIGHT') or l.startswith('over') or l.startswith('\nNIGHT')))
