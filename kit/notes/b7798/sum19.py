# B7798, after (xiii): A SECOND ROAD for sum18's 19 and 81, and the GAP between a man's pieces. By sum, weak. No engine, no vitest, no line of the repo run.
# Written again from cards.ts (startPath l.96 to l.159, pathAt l.179 to l.228): no line of sum18's "at" or "run". Outlines and their meeting are this file's own
# (a clipped area over 1 square mm, not sat); only the pot's places come from sum11's place(), and the picks are sum18's print for each form.
import io,contextlib,math,sys
g={}
with contextlib.redirect_stdout(io.StringIO()): exec(open('/dev/shm/b7766/sum11.py').read().replace('if __name__=="__main__":','if False:'),g)
place=g['place']; SEED=g['SEED']
LX,LZ,TH=0.134,0.063,0.006
PICKS={"bad9bef0 as typed":[0,1,2,4,6,9,14,27,44,15,28,36,23,48,49],"8f1ae744 (FORM A at 400)":[0,1,2,4,6,31,43,7,9,14,47,89,28,15,18],"LOWEST":[0,31,43,3,39,47,114,14,182,351,67,26,41,13,17]}
PILES=[[(0.343,0.007,90),(0.388,0.07,104)],[(-0.395,0.026,90),(-0.35,0.088,105)],[(-0.276,-0.323,0),(-0.23,-0.26,14)]]
def rect(x,z,yaw):
    c,s=math.cos(yaw),math.sin(yaw); out=[]
    for ax,az in ((1,1),(-1,1),(-1,-1),(1,-1)):
        lx,lz=ax*LX/2,az*LZ/2; out.append((x+lx*c+lz*s,z-lx*s+lz*c))
    return out
def area(P):
    return abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))/2 if len(P)>2 else 0.0
def cut(P,Q):  # P clipped by the convex Q, edge by edge
    def side(a,b,p): return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
    sgn=1 if sum(Q[i][0]*Q[(i+1)%4][1]-Q[(i+1)%4][0]*Q[i][1] for i in range(4))>0 else -1
    out=P[:]
    for i in range(4):
        a,b=Q[i],Q[(i+1)%4]; inp=out; out=[]
        for j in range(len(inp)):
            p,q=inp[j],inp[(j+1)%len(inp)]; sp,sq=sgn*side(a,b,p),sgn*side(a,b,q)
            if sp>=0: out.append(p)
            if (sp>=0)!=(sq>=0):
                t=sp/(sp-sq); out.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))
        if not out: return 0.0
    return area(out)
def inside(R,x,z):
    s=[(R[(i+1)%4][0]-R[i][0])*(z-R[i][1])-(R[(i+1)%4][1]-R[i][1])*(x-R[i][0]) for i in range(4)]
    return all(v>=0 for v in s) or all(v<=0 for v in s)
def pieces(picks,gapc):
    ps=[]
    for man in range(3):
        for i,m in enumerate((14,12,13,10,11)):
            fx,fz,deg=PILES[man][m%2]; tx,tz,tyaw=place(SEED,picks[man*5+i]); far=math.hypot(tx-fx,tz-fz); sm=min(0.07,0.4*far)
            fly=max(1,round(60*max(0.22,(far-sm)*0.55))); T0=gapc*i
            ps.append(dict(key=(man,m),man=man,T0=T0,fly=fly,end=T0+fly+17,f=(fx,(m//2)*TH+TH/2,fz),t=(tx,tz),l=(tx-(tx-fx)/far*sm,tz-(tz-fz)/far*sm),y0=math.radians(deg),y1=tyaw,arc=0.12*far+0.02))
    return ps
def tally(picks,gapc=3,mode=None):
    ps=pieces(picks,gapc); order=sorted(range(15),key=lambda k:(ps[k]['end'],ps[k]['key'])); lying=[]; li=0
    inl=set(); inm=set(); cnt=0
    for tick in range(1,max(p['end'] for p in ps)+1):
        while li<15 and ps[order[li]]['end']<=tick:
            p=ps[order[li]]; R=rect(p['t'][0],p['t'][1],p['y1']); lev=1+max([L for (Rq,L,_) in lying if inside(Rq,*p['t'])],default=0); lying.append((R,lev,order[li])); li+=1
        seen=[]
        for k,p in enumerate(ps):
            n=tick-p['T0']
            if n<=0 or tick>=p['end']: continue
            under=max([L for (Rq,L,_) in lying if inside(Rq,*p['t'])],default=0)*TH
            if n<p['fly']:
                s=n/p['fly']; x=p['f'][0]+(p['l'][0]-p['f'][0])*s; z=p['f'][2]+(p['l'][1]-p['f'][2])*s
                e=TH/2+under; y=max(TH/2,p['f'][1]+(e-p['f'][1])*s+p['arc']*4*s*(1-s)); yaw=p['y0']+(p['y1']-p['y0'])*s
            else:
                s=(n-p['fly'])/17; e=1-(1-s)**2; x=p['l'][0]+(p['t'][0]-p['l'][0])*e; z=p['l'][1]+(p['t'][1]-p['l'][1])*e; y=TH/2+under; yaw=p['y1']
            R=rect(x,z,yaw)
            if mode=='outline': y=max(y,TH/2+TH*max([L for (Rq,L,_) in lying if cut(R,Rq)>1e-6],default=0))
            seen.append((k,R,y))
        for a,(k,R,y) in enumerate(seen):
            hit=False
            for (Rq,L,kq) in lying:
                if TH-abs(y-(L*TH-TH/2))>0.001 and cut(R,Rq)>1e-6: inl.add((k,kq)); hit=True
            cnt+=hit
            for (k2,R2,y2) in seen[:a]:
                if TH-abs(y-y2)>0.001 and cut(R,R2)>1e-6: inm.add((k2,k))
    same=sum(1 for (a,b) in inm if ps[a]['man']==ps[b]['man'])
    return len(inl),cnt,len(inm),same,len(inm)-same
if __name__=="__main__":
    print("THE SECOND ROAD (gap 3 counts): a piece on its way in a piece that lies (pairs; piece-counts); both on their way of 105 (of one man's push of 30; of two men of 75)")
    for name,picks in PICKS.items():
        a=tally(picks); print(f"  {name:26}: {a[0]:2}; {a[1]:2}; both on their way {a[2]:2} ({a[3]:2}; {a[4]:2})")
    print("THE GAP between a man's pieces, 8f1ae744's places and LOWEST's, the places and the order unchanged:")
    for name in ("8f1ae744 (FORM A at 400)","LOWEST"):
        for gapc in (3,6,9,12,16,20,30):
            a=tally(PICKS[name],gapc); b=tally(PICKS[name],gapc,'outline')
            print(f"  {name:26} gap {gapc:2}: in a piece that lies {a[0]:2} pairs ({a[1]:3} piece-counts), by outline {b[0]}; both on their way {a[2]:2} (one man's {a[3]:2}; two men's {a[4]:2}); by outline {b[2]}")
