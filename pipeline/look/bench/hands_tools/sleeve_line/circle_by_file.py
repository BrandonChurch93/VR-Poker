# circle_by_file.py: BY FILE, A SUM OF MINE ON BALLS (nothing ran, nothing posed): the part of the scripted
# take's way before the wrist passes the two bones (0.56 m from the shoulder), place 1 of the five orders, right
# hand. There the elbow stands on a circle about the line from the shoulder to the wrist (elbowFor, src/hands/
# sleeve.ts 168 to 293): the circle's middle and width follow from the wrist's distance alone; WHERE on the
# circle the elbow stands follows from the hand's own turn, which this sum does NOT reckon. So for each wrist on
# the way it tries EVERY place on the circle that the file's two rules allow (the elbow no higher than the eyes
# less 0.205 m, and at least 0.02 m to its own side of the middle) and says of glass.You and of the bottle whether
# the six balls stand in the thing at every such place, at some, or at none.
#   The way's wrist is as in way_by_file.py (the line, the arc's and the bow's brackets, by file).
#   From 0.50 to 0.56 m the forearm is turned from the circle's place toward the line to the elbow by the seat
#   (lifted = smooth((0.56 - d) / 0.06), sleeve.ts 289 to 292): reckoned as the file has it, for every allowed place.
#   Past 0.56 m the forearm runs to the elbow by the seat, brought to its own side (held): one line, no bracket.
#   The way is walked TICK BY TICK for every whole number of ticks the file allows a reach of that length, at the
#   arc's least, most and most raised and the bow's two ends and none.
#   TAKEN, NOT READ: that the hand is at its rest when the take begins.
import json,math,re
cfg=json.load(open('config/showcase.json')); H=cfg['seat']['tableHeightM']; RAD=cfg['seat']['tableDiameterM']/2; EYE=cfg['seat']['eyeHeightM']
U,F,OWN,TOP=0.3,0.26,0.02,EYE-0.205
BALLS=[(0.04,0.04635),(0.08,0.04893),(0.12,0.0479),(0.16,0.05298),(0.2,0.05316),(0.24,0.0541)]
S=(0.2,H+0.3,RAD+0.3); REST=(0.14,H+0.085,0.52); BACK,RIGHT=0.09007,0.02962
THINGS=[('glass.You',0.238,0.328,0.078/2,0.085),('the bottle',0.328,0.199,0.092/2,0.28)]
places=json.load(open('src/scenes/table/serve-places.json'))['places']
STEP={'bottle_rocket':0.0,'dice':-0.012,'darts':-0.020,'quarters':0.0,'flare':0.0}
rec={}; wyr={}
for l in open('/tmp/wp/fo34/across.ad2d9f1e.txt'):
    m=re.match(r"^ACROSS (\S+) (\d+): .*the wrist at the last tick \[([-\d.]+), ([-\d.]+)\]",l)
    if m: rec.setdefault(m[1],[]).append((float(m[3]),float(m[4])))
for l in open('/tmp/wp/fo37/elbow.ad2d9f1e.txt'):
    m=re.match(r"^ELBOW (\S+) (\d+): .*the wrist ([\d.]+) mm from the shoulder",l)
    if m: wyr.setdefault(m[1],[]).append(float(m[3])/1000)
sub=lambda a,b:[a[i]-b[i] for i in range(3)]; dot=lambda a,b:sum(a[i]*b[i] for i in range(3))
def norm(a):
    n=math.sqrt(dot(a,a)); return [c/n for c in a]
cross=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def clear(W,E,x,z,r,h):
    a=norm(sub(E,W)); best=1e9
    for al,R in BALLS:
        c=[W[i]+al*a[i] for i in range(3)]
        best=min(best,math.hypot(max(math.hypot(c[0]-x,c[2]-z)-r,0),max(c[1]-(H+h),0))-R)
    return 1000*best
def ring(W):
    sw=sub(W,S); d=math.sqrt(dot(sw,sw)); n=norm(sw)
    a=(U*U-F*F+d*d)/(2*d); h=math.sqrt(max(0,U*U-a*a)); C=[S[i]+n[i]*a for i in range(3)]
    down=norm([n[0]*n[1],n[1]*n[1]-1,n[2]*n[1]]); out=cross(n,down)
    if out[0]<0: out=[-c for c in out]
    got=[]
    for k in range(360):
        p=math.radians(k); co=math.cos(p)*h; si=math.sin(p)*h
        E=[C[i]+down[i]*co+out[i]*si for i in range(3)]
        if E[1]<=TOP and E[0]>=OWN: got.append((k,E))
    return d,h,got
smooth=lambda x:(lambda t:t*t*(3-2*t))(max(0,min(1,x)))
SEAT=(0.3,H+0.1,RAD+0.35); HZ=cfg['clock']['tickHz']; lo,hi=cfg['hands']['motion']['reachSecondsPerMetre']
eb=lambda u:u*u*u*(u*(u*6-15)+10)
def held(W,e):
    v=sub(e,W); overTop=W[1]+v[1]>TOP; overMid=(W[0]+v[0])<OWN
    if not overTop and not overMid: return e
    fore=-1 if v[2]<0 else 1; x,y=v[0],v[1]
    if overMid:
        x=max(-F,min(F,OWN-W[0])); rest=math.hypot(v[1],v[2]); y=(v[1]/rest)*math.sqrt(max(0,F*F-x*x)) if rest>1e-9 else 0
    if W[1]+y>TOP:
        y=max(-F,TOP-W[1])
        if not overMid:
            flat=math.hypot(v[0],v[2]); x=(v[0]/flat)*math.sqrt(max(0,F*F-y*y)) if flat>1e-9 else 0
            if (W[0]+x)<OWN: x=max(-F,min(F,OWN-W[0]))
        room=math.sqrt(max(0,F*F-y*y)); x=max(-room,min(room,x))
    return [W[0]+x,W[1]+y,W[2]+fore*math.sqrt(max(0,F*F-x*x-y*y))]
toward=lambda W,e:[W[i]+c*F for i,c in enumerate(norm(sub(e,W)))]
def elbows(W):
    """Every elbow the file could give for this wrist: (part, list of elbows)."""
    dw=math.dist(S,W)
    if dw>=U+F: return 'past',[held(W,toward(W,SEAT))]
    d_,h,got=ring(W); lifted=smooth((U+F-dw)/0.06)
    if lifted>=1: return 'circle',[E for k,E in got]
    by=held(W,toward(W,SEAT))
    return 'fade',[held(W,toward(W,[by[i]+(E[i]-by[i])*lifted for i in range(3)])) for k,E in got]
for o in ('bottle_rocket','dice','darts','quarters','flare'):
    p=places[o][0]; yw=math.radians(p[2]); P=(p[0]+STEP[o]*math.cos(yw),p[1]-STEP[o]*math.sin(yw))
    L=math.hypot(S[0]-P[0],S[2]-P[1]); b=((S[0]-P[0])/L,(S[2]-P[1])/L); nb=(b[1],-b[0])
    wx,wz=P[0]+BACK*b[0]+RIGHT*nb[0],P[1]+BACK*b[1]+RIGHT*nb[1]
    dd=sum(wyr[o])/len(wyr[o]); r=rec[o]; rx=sum(v[0] for v in r)/len(r); rz=sum(v[1] for v in r)/len(r)
    W1=(wx,S[1]-math.sqrt(max(0,dd*dd-(rx-S[0])**2-(rz-S[2])**2)),wz)
    d=math.dist(REST,W1); v=[W1[i]-REST[i] for i in range(3)]
    side=(v[2],0,-v[0]); n=math.hypot(side[0],side[2]); side=(side[0]/n,0,side[2]/n)
    lifts=(0.02+d*0.1,0.02+d*0.18,0.02+d*0.18+0.08); bows=(-0.08*d,0.0,0.08*d)
    N0,N1=max(round(0.28*HZ),round(d*lo*HZ)),max(round(0.28*HZ),round(d*hi*HZ))
    tally={t[0]:{q:[0,0,0,1e9,-1e9] for q in ('circle','fade','past')} for t in THINGS}; noplace=0
    first={t[0]:{'any':[],'all':[],'never':0,'broken':0} for t in THINGS}; endc={t[0]:[] for t in THINGS}
    for N in range(N0,N1+1):
        for lift in lifts:
            for bow in bows:
                row={t[0]:[] for t in THINGS}
                for t in range(0,N+1):
                    e=eb(t/N); a=math.sin(math.pi*e)
                    W=(REST[0]+v[0]*e+side[0]*bow*a,REST[1]+v[1]*e+lift*a,REST[2]+v[2]*e+side[2]*bow*a)
                    part,es=elbows(W)
                    if not es:
                        noplace+=1
                        for nm in row: row[nm].append(None)
                        continue
                    for (name,x,z,rr,hh) in THINGS:
                        cs=[clear(W,E,x,z,rr,hh) for E in es]; q=tally[name][part]; ins=sum(1 for c in cs if c<0)
                        q[0 if ins==len(cs) else 1 if ins>0 else 2]+=1; q[3]=min(q[3],min(cs)); q[4]=max(q[4],max(cs))
                        row[name].append((ins,len(cs)))
                        if t==N: endc[name].append(cs[0])
                for nm,rw in row.items():
                    anyt=[t for t,x in enumerate(rw) if x and x[0]>0]
                    if not anyt: first[nm]['never']+=1; continue
                    first[nm]['any'].append(N-anyt[0])
                    # the first tick from which every allowed place is inside at every tick to the reach's end
                    k=N
                    while k>=0 and rw[k] and rw[k][0]==rw[k][1]: k-=1
                    first[nm]['all'].append(N-(k+1))
                    if any((not x) or x[0]==0 for x in rw[anyt[0]:]): first[nm]['broken']+=1
    ways=(N1-N0+1)*9
    print('%s place 1: the way %.1f mm, a reach of %d to %d ticks; %d ways walked (each number of ticks, the arc at its least, most and most raised, the bow at its two ends and none); ticks with no place on the circle inside both rules %d'%(o,1000*d,N0,N1,ways,noplace))
    for (name,x,z,rr,hh) in THINGS:
        for part,word in (('circle','the wrist under 500 mm (the circle alone)'),('fade','500 to 560 mm (the turn toward the seat, as the file has it)'),('past','past 560 mm (the line to the elbow by the seat)')):
            q=tally[name][part]
            if q[0]+q[1]+q[2]==0: print('   %s, %s: no tick'%(name,word)); continue
            print('   %s, %s: ticks with the balls in it at EVERY place the file allows %d, at SOME %d, at NONE %d; the balls from it %.2f to %.2f mm (under 0 is inside)'%(name,word,q[0],q[1],q[2],q[3],q[4]))
        f=first[name]
        if f['any']: print('   %s: of %d ways the balls are never in it in %d; where they are, the first tick with any place inside is %d to %d ticks before the reach ends; every place is inside from %d to %d ticks before the reach ends on; ways in which, once in at some place, a later tick has a place out or none %d; at the reach end the balls from it %.2f to %.2f mm'%(name,ways,f['never'],min(f['any']),max(f['any']),min(f['all']),max(f['all']),f['broken'],min(endc[name]),max(endc[name])))
        else: print('   %s: of %d ways the balls are never in it in %d; at the reach end the balls from it %.2f to %.2f mm'%(name,ways,f['never'],min(endc[name]),max(endc[name])))
