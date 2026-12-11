# The level way of ad2d9f1e (one reach from rest to the grasp pose) and the push on the thing asked for. By sum.
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('/tmp/wp/go/sum.py').read())
K={'flare':((0.25,0.16),0.019,0.019),'quarters':((0.25,0.12),0.01215,0.01215),'dart':((0.20,0.15),0.006,0.006),'bottle_rocket':((0.18,0.15),0.02,0.02),'die':((0.18,0.09),0.008,0.008)}
def lvl(side,P,hh,rad,liftk,bowk,N):
    sx=1 if side=='right' else -1
    Ro=R3(side,P); pp=out[side][1]
    wg=np.array([P[0],hh,P[1]])-Ro@pp
    wr=np.array([sx*0.14,0.085,0.52]); Rr=Rp(side,(sx*0.12,0.0),0.1)
    d=float(np.linalg.norm(wg-wr)); sd=np.cross(wg-wr,[0,1,0]); sd/=np.linalg.norm(sd)
    lift=0.02+d*liftk; bow=sd*d*bowk
    sl=Slerp([0,1],Rot.from_matrix(np.array([Rr,Ro])))
    gs=[wr+Rr@G]
    for i in range(1,N+1):
        e=ss(i/N); arc=math.sin(math.pi*e)
        w=wr+(wg-wr)*e+np.array([0,lift*arc,0])+bow*arc; R=sl([e]).as_matrix()[0]; gs.append(w+R@G)
    first=None; reach=0.045+rad
    for i in range(1,N+1):
        g,gp=gs[i],gs[i-1]; mx,mz=g[0]-gp[0],g[2]-gp[2]; dx,dz=P[0]-g[0],P[1]-g[2]
        if math.hypot(mx,mz)>1e-6 and not (2*hh<g[1]-0.025 or 0>g[1]+0.025) and math.hypot(dx,dz)<=reach and dx*mx+dz*mz>0:
            first=i; break
    if first is None: return None
    trav=sum(math.hypot(gs[i][0]-gs[i-1][0],gs[i][2]-gs[i-1][2]) for i in range(first,N+1))
    ge=gs[N]; return first,N,round(trav*1000,1),round(math.hypot(P[0]-ge[0],P[1]-ge[2])*1000,1),round((ge[1]-hh)*1000,1)
for k,(P,hh,rad) in K.items():
    for side in ('right','left'):
        res=[]
        for N in (17,26,36):
            for lk in (0.1,0.18):
                for bk in (-0.08,0.0,0.08):
                    r=lvl(side,P,hh,rad,lk,bk,N); res.append(r)
        ok=[r for r in res if r]
        tr=[r[2] for r in ok]; back=[r[1]-r[0]+1 for r in ok]
        print(k,side,'pushed in',len(ok),'of',len(res),'draws; ticks of push',min(back) if ok else '-',max(back) if ok else '-','; grip travel while pushing mm',min(tr) if ok else '-',max(tr) if ok else '-','; at the hold: grip flat from middle',ok[0][3] if ok else '-','over middle',ok[0][4] if ok else '-','reach of the round',round((0.045+rad)*1000,1))
