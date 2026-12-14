# After 45.335: the discards laid one after another on the three parts (layout.ts l.257 to l.259; cards.ts l.476 to l.478: the n-th to part n mod 3), each at the level the
# pile's rule gives its MIDDLE (things.ts l.657, l.668: the highest top of a lying flat thing whose outline holds the place). By sum, weak. No engine, no line of the repo run.
# Outlines: 63.5 by 89 mm (kinds.ts l.37), turned as sum19's rect turns a stack; "cross": sum26's depth over 1 mm. The box is 0.3 mm high, the drawn card 1.20 (45.316).
import math,sys
sys.argv=['x']; import sum19 as S, sum26 as Q
LX,LZ,TH,DR=0.0635,0.089,0.0003,0.0012
PARTS=[(0.12,-0.225,25),(0.165,-0.24,-30),(0.145,-0.2,-17)]
def rect(x,z,yaw):
    c,s=math.cos(yaw),math.sin(yaw); return [(x+ax*LX/2*c+az*LZ/2*s,z-ax*LX/2*s+az*LZ/2*c) for ax,az in ((1,1),(-1,1),(-1,-1),(1,-1))]
R=[rect(x,z,math.radians(d)) for x,z,d in PARTS]
print("a part's middle inside another part's card:",{(a,b):S.inside(R[b],PARTS[a][0],PARTS[a][1]) for a in range(3) for b in range(3) if a!=b})
print("the parts' cards cross by (mm):",{(a,b):round(Q.depth(R[a],R[b])*1000,1) for a in range(3) for b in range(a+1,3)})
for k in (3,6,9,15):
    lying=[]
    for n in range(k):
        p=n%3; lev=1+max([L for (q,L) in lying if S.inside(R[q],PARTS[p][0],PARTS[p][1])],default=0); lying.append((p,lev))
    box=[(a,b) for a in range(k) for b in range(a+1,k) if lying[a][0]!=lying[b][0] and lying[a][1]==lying[b][1] and Q.depth(R[lying[a][0]],R[lying[b][0]])>1e-3]
    drawn=[(a,b) for a in range(k) for b in range(a+1,k) if DR-abs(lying[a][1]-lying[b][1])*TH>1e-4 and (lying[a][0]==lying[b][0] or Q.depth(R[lying[a][0]],R[lying[b][0]])>1e-3)]
    print(f"k {k}: levels {[L for _,L in lying]}; box pairs at one level crossing {len(box)} {box[:6]}; drawn pairs in one another {len(drawn)} of {k*(k-1)//2}; top level {max(L for _,L in lying)} (a squared pile's would be {k})")
