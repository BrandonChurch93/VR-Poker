# 45.552: a second road for the list's l.166. Writes nothing but its print. sum53.py not opened.
import math,itertools,collections
PARTS=[((0.12,-0.225),25.0),((0.165,-0.24),-30.0),((0.145,-0.2),-17.0)]; HU,HV=0.03175,0.0445
def card(n):
    at,deg=PARTS[n%3]; a=-math.radians(deg); c,s=math.cos(a),math.sin(a); return (at,((c,s),(-s,c)))
def inside(k,pt):
    (cx,cz),(u,v)=k; dx,dz=pt[0]-cx,pt[1]-cz
    return abs(dx*u[0]+dz*u[1])<=HU and abs(dx*v[0]+dz*v[1])<=HV
def corners(k):
    (cx,cz),(u,v)=k
    return [(cx+a*HU*u[0]+b*HV*v[0],cz+a*HU*u[1]+b*HV*v[1]) for a,b in((1,1),(1,-1),(-1,-1),(-1,1))]
def over(A,B):
    for ax in (A[1][0],A[1][1],B[1][0],B[1][1]):
        pa=[p[0]*ax[0]+p[1]*ax[1] for p in corners(A)]; pb=[p[0]*ax[0]+p[1]*ax[1] for p in corners(B)]
        if min(max(pa),max(pb))-max(min(pa),min(pb))<=0: return False
    return True
C=[card(n) for n in range(5)]
def lay(order):
    lv={}
    for n in order: lv[n]=1+max([lv[i] for i in lv if inside(C[i],C[n][0])],default=0)
    L=[lv[i] for i in range(5)]
    pairs=sum(1 for i,j in itertools.combinations(range(5),2) if L[i]==L[j] and i%3!=j%3 and over(C[i],C[j]))
    same=sum(1 for i,j in itertools.combinations(range(5),2) if L[i]==L[j] and i%3==j%3)
    return tuple(L),max(L),pairs,same
print('the counted order 0,1,2,3,4:',lay(range(5)))
res=collections.defaultdict(list)
for o in itertools.permutations(range(5)): res[lay(o)].append(o)
tops=collections.Counter(k[1] for k,v in res.items() for _ in v); print('tops over the 120 orders:',dict(sorted(tops.items())))
for k,v in sorted(res.items(),key=lambda x:-len(x[1])): print('levels by card',k[0],'top',k[1],'pairs at one level (other parts)',k[2],'(same part at one level',k[3],'):',len(v),'orders, e.g.',v[0])
