import math, numpy as np
def Rax(axis, ang):
    a=np.array(axis,float); a/=np.linalg.norm(a); x,y,z=a; c,s=math.cos(ang),math.sin(ang); C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
ss=lambda x:(lambda u:u*u*(3-2*u))(max(0,min(1,x)))
knX=[0.034,0.009,-0.016,-0.0385]; bones=[[0.028,0.018,0.016],[0.034,0.021,0.018],[0.028,0.018,0.0155],[0.019,0.012,0.0095]]
bend=[1.2,1.3,0.6]; ipd=[0.03,-0.35,0.32]; add=[0.105,0.032,-0.072,-0.145]
def finger(t,f,curl):
    i=f-1; w=0 if f!=1 else ss((curl-0.15)/0.3)*(1-ss((curl-0.75)/0.1))
    ang=[curl*(bend[k]+(w*ipd[k] if f==1 else 0)) for k in range(3)]
    S=Rax([0,t,0], ss((curl-0.35)/0.55)*add[i]); p=np.array([t*knX[i],0,-0.072]); a=0
    for k in range(3):
        a+=ang[k]; p=p+Rax([-1,0,0],a)@S@np.array([0,0,-bones[i][k]])
    return p
def thumb(t,curl):
    c=max(0,min(1,curl)); opp=min(c/0.45,1); wrap=ss((c-0.45)/0.15); arcU=max(0,min(1,(c-0.48)/0.12)); arc=math.sin(math.pi*arcU)**2
    O=dict(cmcX=0.24,cmcY=0.45,mcpX=0.0,mcpY=0.06,ipX=-0.60,ipY=0.25); W=dict(cmcX=0.64,cmcY=0.12,mcpX=-0.18,mcpY=0.44,ipX=-0.10,ipY=0.48); A=dict(cmcX=-0.22,cmcY=0.34,mcpX=0,mcpY=0.18,ipX=0,ipY=0)
    a={k:opp*O[k]+wrap*W[k]+arc*A[k] for k in O}
    d0=np.array([t*0.60,-0.18,-0.78]); d0/=np.linalg.norm(d0); sp=[0,t,0]
    Q1=Rax([-1,0,0],a['cmcX'])@Rax(sp,a['cmcY']); Q2=Rax([-1,0,0],a['mcpX'])@Rax(sp,a['mcpY'])@Q1; Q3=Rax([-1,0,0],a['ipX'])@Rax(sp,a['ipY'])@Q2
    p=np.array([t*0.026,-0.012,-0.014])
    for Q,b in zip((Q1,Q2,Q3),(0.030,0.024,0.0255)): p=p+Q@d0*b
    return p
G=np.array([0,-0.02,-0.08])
out={}
for side,t in (('right',-1),('left',1)):
    th=thumb(t,0.48); ix=finger(t,1,0.69); pp=(th+ix)/2
    print(side,'thumb tip',np.round(th*1000,1),'index tip',np.round(ix*1000,1),'gap',round(np.linalg.norm(th-ix)*1000,2),'pinch point',np.round(pp*1000,1),'grip-pinch',np.round((G-pp)*1000,1))
    out[side]=(t,pp)
# room
p=0.15
def frame(side,target):
    s=np.array([0.2 if side=='right' else -0.2,0.9]); h=np.array(target)-s; h/=np.linalg.norm(h)
    return h
B=np.array([0.328,0.199])
def flat(side,t,d,target,phi=0.0):
    # d = grip - thing in hand frame (x,y,z) metres; palm down, fingers along h pitched up p; phi: extra turn about vertical
    h=frame(side,target); c,s=math.cos(phi),math.sin(phi); h=np.array([c*h[0]-s*h[1],s*h[0]+c*h[1]])
    right=np.array([-h[1],h[0]])  # player's right of forward, flat
    # hand +x in room: for palm down, fingers forward: +x = right (x = y cross z with y up, z back)
    fwd=-d[2]*math.cos(p)-d[1]*math.sin(p)
    return right*d[0]+h*fwd
places={'quarters':(0.25,0.12),'flare':(0.25,0.16),'dice':(0.18,0.09),'darts':(0.22,0.15),'bottle_rocket':(0.18,0.15)}
for side in ('right','left'):
    t,pp=out[side]; d=G-pp
    for k,P in places.items():
        o=flat(side,t,d,P); P=np.array(P); g=P+o; u=(B-P)/np.linalg.norm(B-P)
        print(side,k,'offset mm',np.round(o*1000,1),'len',round(np.linalg.norm(o)*1000,1),'toward bottle',round(float(o@u)*1000,1),'thing-bottle',round(np.linalg.norm(B-P)*1000,1),'grip-bottle',round(np.linalg.norm(B-g)*1000,1))
# quarters, right hand, by turn
t,pp=out['right']; d=G-pp; P=np.array(places['quarters'])
for deg in range(-180,181,15):
    o=flat('right',t,d,places['quarters'],math.radians(deg)); print('turn',deg,'grip-bottle',round(np.linalg.norm(B-P-o)*1000,1))
# generic fist
for name,r in (('lighter',6.5),('ball',30),('hairspray',27.5),('tonic',26),('clippers',32),('camera',40),('r>=40',40)):
    for side,t in (('right',-1),):
        d=np.array([t*0.003,0.008+0.55*r/1000,-0.012]); fwd=-d[2]*math.cos(p)-d[1]*math.sin(p)
        print(name,'fist: side(thumb) 3.0, fwd',round(fwd*1000,1),'flat',round(math.hypot(3,fwd*1000),1),'up',round((d[1]*math.cos(p)-d[2]*math.sin(p))*1000,1))
print('--- balls, open hand at the grasp pose')
def R3(side,target):
    h=frame(side,target); H=np.array([h[0],0,h[1]]); up=np.array([0,1,0.0])
    X=np.array([-h[1],0,h[0]]); Y=-H*math.sin(p)+up*math.cos(p); Z=-(H*math.cos(p)+up*math.sin(p))
    return np.column_stack([X,Y,Z])
OPEN=[0.05,0.08,0.1,0.1,0.1]
def balls(side,t,target,curls=OPEN,thing_local=None):
    R=R3(side,target); pp=out[side][1] if thing_local is None else thing_local
    Pm=np.array([target[0],0.0,target[1]]); w=Pm-R@pp
    bs=[('wrist',w,26.0),('palm',w+R@np.array([0,-0.012,-0.05]),12.0),('thumb tip',w+R@thumb(t,curls[0]),9.5)]
    names=['index','middle','ring','little']
    for f in range(1,5):
        bs.append((names[f-1]+' tip',w+R@finger(t,f,curls[f]),9.5)); bs.append((names[f-1]+' knuckle',w+R@np.array([t*knX[f-1],0,-0.072]),11.5))
    if side=='left': bs+= [('watch a',w+R@np.array([0,0.018,0.035]),6.0),('watch b',w+R@np.array([0,0.016,0.0125]),8.0)]
    return w,bs
for side,k in (('left','flare'),('left','quarters'),('right','flare'),('right','quarters')):
    t=out[side][0]; w,bs=balls(side,t,places[k])
    res=sorted([(np.hypot(c[0]-B[0],c[2]-B[1])*1000-46.0-r,n,round((c[1])*1000,1)) for n,c,r in bs])
    print(side,k,'least three:',[(round(a,1),n,'h',hh) for a,n,hh in res[:3]])
_frame=frame
print('--- quarters by turn, right hand, pinch: grip-bottle, least ball')
def frame_turn(side,target,phi):
    h=_frame(side,target); c,s=math.cos(phi),math.sin(phi); return np.array([c*h[0]-s*h[1],s*h[0]+c*h[1]])
def least(side,k,phi,thing_local=None):
    global frame
    frame=lambda s,tg: frame_turn(s,tg,phi)
    t=out[side][0]; w,bs=balls(side,t,places[k],OPEN,thing_local)
    R=R3(side,places[k]); g=w+R@G
    res=sorted([(np.hypot(c[0]-B[0],c[2]-B[1])*1000-46.0-r,n) for n,c,r in bs])
    frame=_frame
    return round(float(np.hypot(g[0]-B[0],g[2]-B[1])*1000),1), round(float(res[0][0]),1), res[0][1]
for deg in (-90,-75,-60,-56,-55,-45,-30,-20,-17,-16,-15,-10,0,10,30,60,69,70,75,90,109,110):
    print(deg, least('right','quarters',math.radians(deg)))
print('left unturned', least('left','quarters',0.0))
for side in ('right','left'):
    t=out[side][0]; fl=np.array([t*-0.003,-0.028-0.55*0.01215,-0.068])
    print(side,'fist on quarters', least(side,'quarters',0.0,fl))
    fl=np.array([t*-0.003,-0.028-0.55*0.019,-0.068]); print(side,'fist on flare', least(side,'flare',0.0,fl))
import numpy
for side in ('right','left'):
    h=_frame(side,places['quarters']); s=np.array([0.2 if side=='right' else -0.2,0.9]); print(side,'shoulder to quarters flat mm',round(float(np.linalg.norm(np.array(places['quarters'])-s))*1000))
print('--- the straight line shoulder to wrist against the bottle, right hand pinch on quarters')
def seg(a,b,c):
    a,b,c=map(np.array,(a,b,c)); u=b-a; tt=max(0,min(1,float((c-a)@u/(u@u)))); return float(np.linalg.norm(a+tt*u-c))*1000
for deg in (0,-75,-90):
    frame=lambda s,tg: frame_turn(s,tg,math.radians(deg))
    w,bs=balls('right',-1,places['quarters']); frame=_frame
    print(deg,'wrist flat',round(float(w[0]),3),round(float(w[2]),3),'line to bottle middle mm',round(seg((0.2,0.9),(w[0],w[2]),B),1))
for side in ('right','left'):
    for k in ('quarters','flare'):
        w,bs=balls(side,out[side][0],places[k]); s=(0.2 if side=='right' else -0.2,0.9)
        print(side,k,'pinch unturned: line to bottle middle mm',round(seg(s,(w[0],w[2]),B),1))
    fl=np.array([out[side][0]*-0.003,-0.028-0.55*0.01215,-0.068]); w,bs=balls(side,out[side][0],places['quarters'],OPEN,fl)
    print(side,'fist quarters: line to bottle middle mm',round(seg((0.2 if side=='right' else -0.2,0.9),(w[0],w[2]),B),1))
d=G-out['right'][1]; print('pinch: grip over thing mm',round(float(d[1]*math.cos(p)-d[2]*math.sin(p))*1000,1),'back',round(float(-d[2]*math.cos(p)-d[1]*math.sin(p))*1000,1))
print('--- closed hands, quarters')
def lst(side,k,curls,thing_local=None):
    w,bs=balls(side,out[side][0],places[k],curls,thing_local)
    res=sorted([(float(np.hypot(c[0]-B[0],c[2]-B[1])*1000-46.0-r),n) for n,c,r in bs]); return [(round(a,1),n) for a,n in res[:2]]
print('left pinch shut (thumb 0.48, index 0.69, rest 0.9)', lst('left','quarters',[0.48,0.69,0.9,0.9,0.9]))
print('left pinch, halfway', lst('left','quarters',[0.265,0.385,0.5,0.5,0.5]))
fl=lambda side: np.array([out[side][0]*-0.003,-0.028-0.55*0.01215,-0.068])
print('right whole hand, fist curls', lst('right','quarters',[0.6,0.9,0.9,0.9,0.9],fl('right')))
print('right whole hand, halfway', lst('right','quarters',[0.325,0.49,0.5,0.5,0.5],fl('right')))
print('--- whole hand on the roll: the curl at which each tip first touches (right hand)')
t=-1; ctr=np.array([t*-0.003,-0.028-0.55*0.01215,-0.068]); r=0.01215
def touch(fn,body):
    last=0.0
    for i in range(1,201):
        c=i/200; d=fn(c)-ctr
        dist=np.linalg.norm(d) if body=='ball' else (np.hypot(d[1],d[2]) if abs(d[0])<=0.035 else np.hypot(np.hypot(d[1],d[2]),abs(d[0])-0.035))
        if r+0.0095-dist>0: return last
        last=c
    return 1.0
def least(fn,body):
    m=9; 
    for i in range(0,201):
        c=i/200; d=fn(c)-ctr
        dist=np.linalg.norm(d) if body=='ball' else (np.hypot(d[1],d[2]) if abs(d[0])<=0.035 else np.hypot(np.hypot(d[1],d[2]),abs(d[0])-0.035))
        m=min(m,dist-r-0.0095)
    return round(m*1000,1)
fns=[('thumb',lambda c: thumb(t,c))]+[(n,(lambda f: (lambda c: finger(t,f,c)))(f)) for f,n in ((1,'index'),(2,'middle'),(3,'ring'),(4,'little'))]
for body in ('ball','roll'):
    print(body,[(n,touch(fn,body),least(fn,body)) for n,fn in fns])
pal=np.array([t*-0.003,-0.028,-0.056]); print('palm point to the middle mm',round(float(np.linalg.norm(pal-ctr))*1000,1),'reach mm',round(float(np.linalg.norm(pal-ctr))*1000-12.15,1))
def depth(fn,c):
    d=fn(c)-ctr; dist=np.hypot(d[1],d[2]) if abs(d[0])<=0.035 else np.hypot(np.hypot(d[1],d[2]),abs(d[0])-0.035); return round(float(r+0.0095-dist)*1000,1)
print('depth in the roll at the stand-in grip curls', [(n,c,depth(fn,c)) for (n,fn),c in zip(fns,(0.5,1.0,1.0,0.705,1.0))])
print('depth at the fist curls of the closing', [(n,c,depth(fn,c)) for (n,fn),c in zip(fns,(0.6,0.9,0.9,0.9,0.9))])
print('--- left hand pinch at the flare by turn (positive: fingers swung to the player right): grip-bottle, least ball; and the line shoulder-wrist')
def lturn(side,k,deg):
    global frame
    frame=lambda s,tg: frame_turn(s,tg,math.radians(deg))
    w,bs=balls(side,out[side][0],places[k]); R=R3(side,places[k]); g=w+R@G; frame=_frame
    res=sorted([(float(np.hypot(c[0]-B[0],c[2]-B[1])*1000-46.0-r),n) for n,c,r in bs])
    s=(0.2 if side=='right' else -0.2,0.9)
    return round(float(np.hypot(g[0]-B[0],g[2]-B[1])*1000),1), round(res[0][0],1), res[0][1], round(seg(s,(w[0],w[2]),B),1)
for deg in (-60,-45,-30,-20,-15,-10,-5,0,5,10,20,30):
    print(deg, lturn('left','flare',deg))
print('--- the three darts of the first place (0.22, 0.15), turn 0, 20 mm apart along x: grip-bottle, least ball')
for x in (0.20,0.22,0.24):
    places['d']=(x,0.15)
    print(x, 'right', lturn('right','d',0)[:3], 'left', lturn('left','d',0)[:3])
print('--- B6316 (3): the flare at (0.240, 0.160): grip-bottle, then least two balls open / halfway / shut')
places['f2']=(0.240,0.160); print('thing-bottle', round(float(np.hypot(B[0]-0.240,B[1]-0.160))*1000,1))
PO=OPEN; PH=[0.265,0.385,0.5,0.5,0.5]; PS=[0.48,0.69,0.9,0.9,0.9]; FH=[0.325,0.49,0.5,0.5,0.5]; FS=[0.6,0.9,0.9,0.9,0.9]
def gb(side,k,tl=None):
    w,bs=balls(side,out[side][0],places[k],OPEN,tl); g=w+R3(side,places[k])@G
    s=(0.2 if side=='right' else -0.2,0.9)
    return round(float(np.hypot(g[0]-B[0],g[2]-B[1])*1000),1), 'arm line', round(seg(s,(w[0],w[2]),B),1)
for side in ('right','left'):
    print(side,'pinch',gb(side,'f2'),[lst(side,'f2',c) for c in (PO,PH,PS)])
    fl2=np.array([out[side][0]*-0.003,-0.028-0.55*0.019,-0.068])
    print(side,'whole',gb(side,'f2',fl2),[lst(side,'f2',c,fl2) for c in (PO,FH,FS)])
print('control, old place (0.25,0.16):', gb('right','flare')[0], gb('left','flare')[0], lst('left','flare',OPEN)[0], lst('right','flare',OPEN)[0])
for deg in (0,10,14,20,30):
    places['f2']=(0.240,0.160); print('left pinch turned',deg, lturn('left','f2',deg)[:3], 'right pinch turned',-deg, lturn('right','f2',-deg)[:3])
print('--- B6316 (3): right whole hand at the flare (240,160), turn 90: each ball against the flare own box 38 x 38 x 200 along z')
def boxd(c,P,hx,hy,hz):
    q=np.abs(np.array([c[0]-P[0],c[1],c[2]-P[1]]))-np.array([hx,hy,hz]); return float(np.linalg.norm(np.maximum(q,0))+min(max(q[0],q[1],q[2]),0))
for side in ('right','left'):
    fl2=np.array([out[side][0]*-0.003,-0.028-0.55*0.019,-0.068])
    for nm,c in (('open',PO),('halfway',FH),('fist',FS)):
        w,bs=balls(side,out[side][0],places['f2'],c,fl2)
        res=sorted([(round((boxd(cc,places['f2'],0.019,0.019,0.1)-r/1000)*1000,1),n) for n,cc,r in bs])
        print(side,nm,res[:5])
    for nm,c in (('pinch open',PO),('pinch shut',PS)):
        w,bs=balls(side,out[side][0],places['f2'],c)
        res=sorted([(round((boxd(cc,places['f2'],0.019,0.019,0.1)-r/1000)*1000,1),n) for n,cc,r in bs])
        print(side,nm,res[:4])
print('--- B6316 next: the way out from rest to over the flare at (240,160), then straight down; least ball, 3D as solidClear')
from scipy.spatial.transform import Rotation as Rot, Slerp
REST=[0.25,0.3,0.32,0.34,0.36]
def Rp(side,target,pitch):
    global p
    old=p; p=pitch; R=R3(side,target); p=old; return R
def ballsAt(side,w,R,curls):
    t=out[side][0]
    bs=[('wrist',w,26.0),('palm',w+R@np.array([0,-0.012,-0.05]),12.0),('thumb tip',w+R@thumb(t,curls[0]),9.5)]
    names=['index','middle','ring','little']
    for f in range(1,5):
        bs.append((names[f-1]+' tip',w+R@finger(t,f,curls[f]),9.5)); bs.append((names[f-1]+' knuckle',w+R@np.array([t*knX[f-1],0,-0.072]),11.5))
    if side=='left': bs+= [('watch a',w+R@np.array([0,0.018,0.035]),6.0),('watch b',w+R@np.array([0,0.016,0.0125]),8.0)]
    return bs
# heights are over the felt here
THINGS={'bottle':((0.328,0.199),0.046,0.280),'glass.You (STATED place)':((0.238,0.328),0.039,0.085)}
def clear3(bs,th):
    (x,z),rad,top=THINGS[th]; m=(9e9,'')
    for n,c,r in bs:
        ac=max(0.0,math.hypot(c[0]-x,c[2]-z)-rad); v=math.hypot(ac,max(0.0,c[1]-top))*1000-r
        if v<m[0]: m=(v,n)
    return m
def way(side,P,tl,hh,liftk,bowk,more=0.0,N=60):
    sx=1 if side=='right' else -1
    Ro=R3(side,P); pp=out[side][1] if tl is None else tl
    wg=np.array([P[0],hh,P[1]])-Ro@pp; wo=wg+np.array([0,2*hh+0.04,0])
    wr=np.array([sx*0.14,0.085,0.52]); Rr=Rp(side,(sx*0.12,0.0),0.1)
    d=float(np.linalg.norm(wo-wr)); sd=np.cross(wo-wr,[0,1,0]); sd/=np.linalg.norm(sd)
    lift=0.02+d*liftk+more; bow=sd*d*bowk
    sl=Slerp([0,1],Rot.from_matrix(np.array([Rr,Ro])))
    res={k:(9e9,'',0) for k in THINGS}
    for i in range(1,N+1):
        u=i/N; e=ss(u); arc=math.sin(math.pi*e); f=ss(min(1,1.5*u))
        w=wr+(wo-wr)*e+np.array([0,lift*arc,0])+bow*arc; R=sl([e]).as_matrix()[0]
        cu=[REST[k]+(OPEN[k]-REST[k])*f for k in range(5)]
        for k in THINGS:
            v,n=clear3(ballsAt(side,w,R,cu),k)
            if v<res[k][0]: res[k]=(round(v,1),n,i)
    dn={k:(9e9,'',0) for k in THINGS}
    for i in range(0,N+1):
        w=wo+(wg-wo)*ss(i/N)
        for k in THINGS:
            v,n=clear3(ballsAt(side,w,Ro,OPEN),k)
            if v<dn[k][0]: dn[k]=(round(v,1),n,i)
    return round(d*1000),res,dn
F2=(0.240,0.160)
for side,nm,tl in (('right','whole',np.array([-1*-0.003,-0.028-0.55*0.019,-0.068])),('left','pinch',None),('right','pinch',None)):
    for lk,bk in ((0.1,-0.08),(0.1,0.0),(0.1,0.08),(0.18,-0.08),(0.18,0.0),(0.18,0.08)):
        d,res,dn=way(side,F2,tl,0.019,lk,bk)
        print(side,nm,'lift',lk,'bow',bk,'d',d,'OUT',res['bottle'],res['glass.You (STATED place)'],'DOWN',dn['bottle'],dn['glass.You (STATED place)'])
