# 45.548: a second road for the list's l.141 (the discards). Writes nothing but its print. sum31.py not opened.
import math,itertools
PARTS=[((0.12,-0.225),25.0),((0.165,-0.24),-30.0),((0.145,-0.2),-17.0)]
def frame(deg,sense):
    a=math.radians(deg)*sense; c,s=math.cos(a),math.sin(a)
    return (c,s),(-s,c)   # the card's own two axes on the felt
def inside(card,pt):
    (cx,cz),(u,v),(hu,hv)=card; dx,dz=pt[0]-cx,pt[1]-cz
    return abs(dx*u[0]+dz*u[1])<=hu and abs(dx*v[0]+dz*v[1])<=hv
def corners(card):
    (cx,cz),(u,v),(hu,hv)=card
    return [(cx+a*hu*u[0]+b*hv*v[0],cz+a*hu*u[1]+b*hv*v[1]) for a,b in((1,1),(1,-1),(-1,-1),(-1,1))]
def depth(A,B):
    least=1e9
    for ax in (A[1][0],A[1][1],B[1][0],B[1][1]):
        pa=[p[0]*ax[0]+p[1]*ax[1] for p in corners(A)]; pb=[p[0]*ax[0]+p[1]*ax[1] for p in corners(B)]
        o=min(max(pa),max(pb))-max(min(pa),min(pb))
        if o<=0: return 0.0
        least=min(least,o)
    return least
for sense,(hu,hv),name in [(1,(0.03175,0.0445),'turn +, long side along z'),(-1,(0.03175,0.0445),'turn -, long side along z'),(1,(0.0445,0.03175),'turn +, long side along x'),(-1,(0.0445,0.03175),'turn -, long side along x')]:
    cards=[]; levels=[]; out=[]
    for n in range(15):
        at,deg=PARTS[n%3]; c=(at,frame(deg,sense),(hu,hv))
        lv=1+max([levels[i] for i in range(n) if inside(cards[i],at)],default=0)
        cards.append(c); levels.append(lv)
        if n+1 in (3,6,9,15):
            pairs=sum(1 for i,j in itertools.combinations(range(n+1),2) if levels[i]==levels[j] and depth(cards[i],cards[j])>0)
            out.append(f"{n+1}: pairs {pairs}, top {max(levels)}")
    print(f"{name}: levels {levels}; "+'; '.join(out)+f"; parts 1 and 2 overlap by {depth(cards[0],cards[1])*1000:.1f} mm, 2's middle in 1: {inside(cards[0],PARTS[1][0])}, 3's in 1: {inside(cards[0],PARTS[2][0])}, 3's in 2: {inside(cards[1],PARTS[2][0])}")
