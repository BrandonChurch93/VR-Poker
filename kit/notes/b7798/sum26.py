# A seat's two piles as the night's first lay sets them (money.ts makeMoney l.86 to l.96, pileAt l.78 to l.83, the scatter l.52, the half turn l.75; layout.ts's spots).
# By sum, weak. No engine, no line of the repo run. valueAt is sum9's (core/random.ts written again); outlines and the clipped area are sum19's; sat is sum11's (a second road for "meet").
# The first print (sum26.first.out.txt) took each stack at the level of its own pile's count; this one lays them by the rule (on what lies under its MIDDLE).
import io,contextlib,math,sys
sys.argv=['x']; import sum19 as S
g9={}
with contextlib.redirect_stdout(io.StringIO()): exec(open('/dev/shm/b7760/sum9.py').read().split('def place')[0],g9)
valueAt=g9['valueAt']
MAIN='if __name__=='+'"__main__":'
g={}
with contextlib.redirect_stdout(io.StringIO()): exec(open('/dev/shm/b7766/sum11.py').read().replace(MAIN,'if False:'),g)
corners,sat=g['corners'],g['sat']
SEED=1987; SC=0.004
SPOT={"You":[(-0.32,0.298,0),(-0.27,0.344,15)],"Sal":[(-0.276,-0.323,0),(-0.23,-0.26,14)],"Vince":[(-0.395,0.026,90),(-0.35,0.088,105)],"Donnie":[(0.343,0.007,90),(0.388,0.07,104)]}
HALF={"You":math.pi,"Sal":0,"Vince":0,"Donnie":0}
def stack(seat,pile,n,scatter=True):
    x,z,deg=SPOT[seat][pile]; yaw=math.radians(deg)+HALF[seat]
    if scatter: x+=(valueAt(SEED,pile,n,1)-0.5)*2*SC; z+=(valueAt(SEED,pile,n,2)-0.5)*2*SC; yaw+=(valueAt(SEED,pile,n,3)-0.5)*0.08
    return x,z,yaw
def depth(A,B):   # the least way one outline must be moved to be clear of the other (the least overlap over the sides' normals)
    best=1e9
    for P in (A,B):
        for i in range(4):
            ex,ez=P[(i+1)%4][0]-P[i][0],P[(i+1)%4][1]-P[i][1]; L=math.hypot(ex,ez); nx,nz=-ez/L,ex/L
            a=[p[0]*nx+p[1]*nz for p in A]; b=[p[0]*nx+p[1]*nz for p in B]; best=min(best,min(max(a),max(b))-max(min(a),min(b)))
    return best
def lay(seat):    # the pile with the fewer (the lower index on a tie), the place by the scatter of its made number, laid on what lies under its MIDDLE
    lain=[]; cnt=[0,0]
    for m in range(15):
        pile=0 if cnt[0]<=cnt[1] else 1; cnt[pile]+=1; x,z,yaw=stack(seat,pile,m); R=S.rect(x,z,yaw)
        lev=1+max([L for (Rq,L,_,_,_) in lain if S.inside(Rq,x,z)],default=0); lain.append((R,lev,pile,m,(x,z,yaw)))
    return lain
if __name__=="__main__":
    tot=0
    for seat in ("Donnie","You","Vince","Sal"):
        lain=lay(seat); pairs=[(S.cut(a[0],b[0])*1e6,depth(a[0],b[0])*1000,sat(corners(*a[4]),corners(*b[4]))) for i,a in enumerate(lain) for b in lain[:i] if a[1]==b[1] and S.cut(a[0],b[0])>1e-6]
        tot+=len(pairs); tops=[max(L for (_,L,p,_,_) in lain if p==i) for i in (0,1)]; odd=[(m,L) for (_,L,p,m,_) in lain if L!=m//2+1]
        print(f"{seat:6}: pairs at one height whose outlines meet {len(pairs):2} (by sat {sum(1 for p in pairs if p[2])}); the area shared {min(p[0] for p in pairs):.0f} to {max(p[0] for p in pairs):.0f} square mm; one in the other by {min(p[1] for p in pairs):.1f} to {max(p[1] for p in pairs):.1f} mm; the piles' tops at levels {tops[0]} and {tops[1]}; stacks not at the level of their own pile's count (made number, level) {odd}")
        a0=stack(seat,0,0,False); b0=stack(seat,1,1,False)
        print(f"        with no scatter: the area {S.cut(S.rect(*a0),S.rect(*b0))*1e6:.0f} square mm, one in the other by {depth(S.rect(*a0),S.rect(*b0))*1000:.1f} mm")
    print(f"in all {tot}")
