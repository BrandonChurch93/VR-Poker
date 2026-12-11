# B6333 (2): each hand's pinch, from over, from rest, at every listed place of the first table's paper. By sum.
import io,contextlib,re,sys
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('/tmp/wp/go/sum.py').read())
HH={'flare':0.019,'quarters':0.01215,'darts':0.006}
TH={'bottle':((0.328,0.199),0.046,0.280),'glass':((0.238,0.328),0.039,0.085)}
def cl(bs,th):
    (x,z),rad,top=TH[th]; m=9e9
    for n,c,r in bs:
        ac=max(0.0,math.hypot(c[0]-x,c[2]-z)-rad); m=min(m,math.hypot(ac,max(0.0,c[1]-top))*1000-r)
    return m
def one(side,P,hh,liftk,bowk,sib=(),rs=0.0,N=26):
    sx=1 if side=='right' else -1
    Ro=R3(side,P); pp=out[side][1]
    wg=np.array([P[0],hh,P[1]])-Ro@pp; wo=wg+np.array([0,2*hh+0.04,0])
    wr=np.array([sx*0.14,0.085,0.52]); Rr=Rp(side,(sx*0.12,0.0),0.1)
    d=float(np.linalg.norm(wo-wr)); sd=np.cross(wo-wr,[0,1,0]); sd/=np.linalg.norm(sd)
    lift0=0.02+d*liftk; bow=sd*d*bowk
    sl=Slerp([0,1],Rot.from_matrix(np.array([Rr,Ro])))
    ALL=dict(TH)
    for j,q in enumerate(sib): ALL['sib%d'%j]=(q,rs,2*hh)
    def clA(bs,th):
        (x,z),rad,top=ALL[th]; m=9e9
        for n,c,r in bs:
            ac=max(0.0,math.hypot(c[0]-x,c[2]-z)-rad); m=min(m,math.hypot(ac,max(0.0,c[1]-top))*1000-r)
        return m
    def first(lift):
        steps=[]
        for i in range(1,N+1):
            u=i/N; e=ss(u); arc=math.sin(math.pi*e); f=ss(min(1,1.5*u))
            w=wr+(wo-wr)*e+np.array([0,lift*arc,0])+bow*arc; R=sl([e]).as_matrix()[0]
            cu=[REST[k]+(OPEN[k]-REST[k])*f for k in range(5)]; steps.append((w,R,ballsAt(side,w,R,cu)))
        return steps, min(clA(bs,k) for w,R,bs in steps for k in ALL)
    steps,l0=first(lift0); ra='not needed'
    if l0<14.0:
        ra='none clears'
        for more in (0.01,0.02,0.03,0.045,0.06,0.08):
            st2,l2=first(lift0+more)
            if l2>=14.0: steps=st2; ra='lifted %d'%round(more*1000); break
    ball={k:9e9 for k in TH}; push={k:9e9 for k in TH}
    gprev=wr+Rr@G
    for w,R,bs in steps:
        g=w+R@G
        for k in TH:
            ball[k]=min(ball[k],cl(bs,k)); (x,z),rad,top=TH[k]
            mx,mz=g[0]-gprev[0],g[2]-gprev[2]; dx,dz=x-g[0],z-g[2]
            if math.hypot(mx,mz)>1e-6 and not (top<g[1]-0.025 or 0>g[1]+0.025) and dx*mx+dz*mz>0:
                push[k]=min(push[k],(math.hypot(dx,dz)-0.045-rad)*1000)
        gprev=g
    for i in range(0,N+1):
        w=wo+(wg-wo)*ss(i/N); bs=ballsAt(side,w,Ro,OPEN)
        for k in TH: ball[k]=min(ball[k],cl(bs,k))
    gg=wg+Ro@G
    return ball,push,[ (math.hypot(gg[0]-TH[k][0][0],gg[2]-TH[k][0][1])-0.045-TH[k][1])*1000 for k in ('bottle','glass')],ra
def hand(side,P,hh,sib=(),rs=0.0):
    b={k:9e9 for k in TH}; p={k:9e9 for k in TH}; ras=[]
    for lk in (0.1,0.18):
        for bk in (-0.08,0.0,0.08):
            ball,push,ge,ra=one(side,P,hh,lk,bk,sib,rs)
            for k in TH: b[k]=min(b[k],ball[k]); p[k]=min(p[k],push[k])
            if ra not in ras: ras.append(ra)
    return b,p,ge,'; '.join(ras)
rows=[]; order=None
for ln in open('/tmp/wp/go/table_paper.md'):
    m=re.match(r'### (\w+):',ln)
    if m: order=m.group(1); continue
    m=re.match(r'\| (\d+) \| \((-?\d+), (-?\d+)\) (\d+) \|[^|]*\|[^|]*\| \((-?\d+), (-?\d+)\) (\d+) \|[^|]*\|[^|]*\| (\w+) \|',ln)
    if m and order:
        n=int(m.group(1)); a=tuple(int(v) for v in m.group(2,3,4)); t=tuple(int(v) for v in m.group(5,6,7))
        rows.append((order,n,'game',a)); 
        if t!=a: rows.append((order,n,'trial',t))
seen={}
def fmt(v): return 'none' if v>1e8 else ('%+.1f'%v)
print('| order | # | list | place, turn | thing | hand | grip to bottle round | to glass round | least ball: bottle | glass | push on the first reach: bottle | glass | the read ahead, over 6 draws | reads |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for order,n,lst_,(x,z,T) in rows:
    mem=[0] if order!='darts' else [-0.02,0.0,0.02]
    for a in mem:
        P=(x/1000+a*math.cos(math.radians(T)), z/1000-a*math.sin(math.radians(T)))
        nm=order if order!='darts' else 'dart %+d'%round(a*1000)
        for side in ('right','left'):
            key=(order,round(P[0],4),round(P[1],4),side)
            sib=[(x/1000+c*math.cos(math.radians(T)), z/1000-c*math.sin(math.radians(T))) for c in mem if c!=a]
            if key not in seen: seen[key]=hand(side,P,HH[order],sib,0.006)
            b,pu,ge,ra=seen[key]
            bad=[]
            if b['bottle']<0: bad.append('ball in bottle')
            if b['glass']<0: bad.append('ball in glass')
            if pu["bottle"]<=0: bad.append('pushes bottle')
            if pu["glass"]<=0: bad.append('pushes glass')
            print('| %s | %d | %s | (%d, %d) %d | %s | %s | %+.1f | %+.1f | %+.1f | %+.1f | %s | %s | %s | %s |'%(order,n,lst_,x,z,T,nm,side,ge[0],ge[1],b['bottle'],b['glass'],fmt(pu["bottle"]),fmt(pu["glass"]),ra,'CLEAR' if not bad else ', '.join(bad)))
