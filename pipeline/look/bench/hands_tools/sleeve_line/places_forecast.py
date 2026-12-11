# places_forecast.py: BY FILE and BY RECORD, A SUM OF MINE ON BALLS (nothing ran in the game, nothing posed):
# for each of the 71 list places and each hand, where the grasp's wrist and the sleeve's line would lie by the
# file's own rules, and how far the sum's six balls would stand from each standing thing of the layout.
#   BY FILE: graspPose and reachTurn (src/hands/poses.ts 67, 34): the wrist is set from the thing by one offset in
#   the frame of the line from the shoulder; shoulderOf, elbowOf, SLEEVE and elbowFor (src/hands/sleeve.ts 115,
#   108, 13, 168): past the two bones (0.56 m) the forearm runs from the wrist toward the elbow by the seat,
#   0.26 m, and is brought to its own side of the middle (held); the lists (src/scenes/table/serve-places.json);
#   the layout's parts (src/scenes/table/layout.ts); the kinds' sizes (src/scenes/table/kinds.ts).
#   BY RECORD (place 1, right hand, 41 starts): the wrist's offset from the thing and its distance from the
#   shoulder (across.ad2d9f1e.txt, elbow.ad2d9f1e.txt); the sum to glass.You on record, as this sum's check.
import json,math,re,collections,sys
cfg=json.load(open('config/showcase.json')); H=cfg['seat']['tableHeightM']; RAD=cfg['seat']['tableDiameterM']/2
U,F=0.3,0.26; OWN=0.02
BALLS=[(0.04,0.04635),(0.08,0.04893),(0.12,0.0479),(0.16,0.05298),(0.2,0.05316),(0.24,0.0541)]
ORD=['bottle_rocket','dice','darts','quarters','flare']
sh=lambda sx:(sx*0.2,H+0.3,RAD+0.3); eb=lambda sx:(sx*0.3,H+0.1,RAD+0.35)
# kinds and layout, by file
size={}
for l in open('src/scenes/table/kinds.ts'):
    m=re.match(r'^  (\w+): k\("[^"]+", "(\w+)", \[([\d.]+), ([\d.]+), ([\d.]+)\]',l)
    if m: size[m[1]]=(m[2],float(m[3]),float(m[4]),float(m[5]),'flat: true' in l)
things=[]; cnt=collections.Counter(); left_out=collections.Counter(); flat=collections.Counter()
for l in open('src/scenes/table/layout.ts'):
    for m in re.finditer(r'kind: "(\w+)", at: \[(-?[\d.]+), (-?[\d.]+)\]',l):
        k=m[1]; x,z=float(m[2]),float(m[3])
        if k not in size: left_out[k]+=1; continue
        s=size[k]; cnt[k]+=1
        name='glass.You' if (k=='glass' and abs(x-0.238)<1e-9 and abs(z-0.328)<1e-9) else '%s#%d[%g, %g]'%(k,cnt[k],x,z)
        if s[4]: flat[k]+=1; continue
        things.append((name,k,x,z,min(s[1],s[3])/2,s[2]))
# the record at place 1 (right hand)
rec={}
for l in open('/tmp/wp/fo34/across.ad2d9f1e.txt'):
    m=re.match(r"^ACROSS (\S+) (\d+): .*the thing at \[([-\d.]+), ([-\d.]+)\]; glass\.You at \[([-\d.]+), ([-\d.]+)\].*the wrist at the last tick \[([-\d.]+), ([-\d.]+)\]",l)
    if m: rec[(m[1],m[2])]=[float(v) for v in m.groups()[2:8]]
for l in open('/tmp/wp/fo37/elbow.ad2d9f1e.txt'):
    m=re.match(r"^ELBOW (\S+) (\d+): .*today the sum (-?[\d.]+) mm .*the wrist ([\d.]+) mm from the shoulder",l)
    if m and (m[1],m[2]) in rec: rec[(m[1],m[2])]+=[float(m[3]),float(m[4])/1000]
rec={k:v for k,v in rec.items() if len(v)==8}
S=sh(1); back=[]; right=[]; wy={}
for k,(tx,tz,gx,gz,wx,wz,sm,d) in rec.items():
    L=math.hypot(S[0]-tx,S[2]-tz); b=((S[0]-tx)/L,(S[2]-tz)/L); nb=(b[1],-b[0])
    back.append((wx-tx)*b[0]+(wz-tz)*b[1]); right.append((wx-tx)*nb[0]+(wz-tz)*nb[1])
    wy.setdefault(k[0],[]).append(S[1]-math.sqrt(max(0,d*d-(wx-S[0])**2-(wz-S[2])**2)))
BACK=sum(back)/len(back); RIGHT=sum(right)/len(right)
print('BY RECORD, place 1, right hand, %d starts: the wrist %.2f to %.2f mm back from the thing along the line to the shoulder, %.2f to %.2f mm to his right of it; the mean taken %.2f and %.2f'%(len(rec),1000*min(back),1000*max(back),1000*min(right),1000*max(right),1000*BACK,1000*RIGHT))
WY={o:sum(v)/len(v) for o,v in wy.items()}
print('BY RECORD: the wrist over the table top, by order (mm): '+'; '.join('%s %.1f to %.1f'%(o,1000*(min(v)-H),1000*(max(v)-H)) for o,v in wy.items()))
def model(o,P,sx,glass=None):
    S=sh(sx); E=eb(sx)
    L=math.hypot(S[0]-P[0],S[2]-P[1]); b=((S[0]-P[0])/L,(S[2]-P[1])/L); nb=(b[1],-b[0])
    W=(P[0]+BACK*b[0]+sx*RIGHT*nb[0],WY[o],P[1]+BACK*b[1]+sx*RIGHT*nb[1])
    d=math.dist(W,S)
    if d<U+F: return dict(d=d,ok=False)
    v=[E[i]-W[i] for i in range(3)]; n=math.sqrt(sum(c*c for c in v)); v=[c/n*F for c in v]; held=False
    if (W[0]+v[0])*sx<OWN:
        held=True; fore=-1 if v[2]<0 else 1
        x=max(-F,min(F,sx*OWN-W[0])); rest=math.hypot(v[1],v[2]); y=(v[1]/rest)*math.sqrt(max(0,F*F-x*x)) if rest>1e-9 else 0
        v=[x,y,fore*math.sqrt(max(0,F*F-x*x-y*y))]
    a=[c/F for c in v]; out={}; foot={}
    for (name,k,x,z,r,h) in things:
        if glass and name=='glass.You': x,z=glass
        best=1e9
        for al,R in BALLS:
            c=[W[i]+al*a[i] for i in range(3)]
            best=min(best,math.hypot(max(math.hypot(c[0]-x,c[2]-z)-r,0),max(c[1]-(H+h),0))-R)
        out[name]=1000*best; foot[name]=1000*((x-W[0])*a[0]+(z-W[2])*a[2])/math.hypot(a[0],a[2])
    return dict(d=d,ok=True,held=held,out=out,foot=foot,W=W,az=math.degrees(math.atan2(a[0],a[2])),el=math.degrees(math.asin(a[1])))
places=json.load(open('src/scenes/table/serve-places.json'))['places']
# BY FILE (src/scenes/table/bought.ts, memberStep): the thing taken (the order's first) lies a step from the place's
# middle, [a cos yaw, -a sin yaw], yaw the place's own turn. BY RECORD at place 1: a = -12 mm for dice (two of
# them), -20 mm for darts (three), 0 for the orders of one thing. The order's other things are NOT READ here.
STEP={'bottle_rocket':0.0,'dice':-0.012,'darts':-0.020,'quarters':0.0,'flare':0.0}
st1=[]
for k,(tx,tz,gx,gz,wx,wz,sm,d) in sorted(rec.items()):
    p=places[k[0]][0]; yw=math.radians(p[2]); st1.append(1000*math.hypot(p[0]+STEP[k[0]]*math.cos(yw)-tx,p[1]-STEP[k[0]]*math.sin(yw)-tz))
print('CHECK BY RECORD: the thing by the place and its step less the thing on record, %d starts: %.2f to %.2f mm'%(len(st1),min(st1),max(st1)))
# CHECK: this sum at place 1, right hand, against the sum on record (the thing and the glass where the record has them)
dd=[]
for k,(tx,tz,gx,gz,wx,wz,sm,d) in sorted(rec.items()):
    r=model(k[0],(tx,tz),1,(gx,gz)); dd.append(r['out']['glass.You']-sm)
print('CHECK BY RECORD: this sum to glass.You less the sum on record, %d starts: %+.2f to %+.2f mm'%(len(dd),min(dd),max(dd)))
for k in flat: del cnt[k]
print('THINGS OF THE LAYOUT READ: %d, not flat (%s); flat parts left out, as the cloth tools leave them: %s; parts left out, their kind not in kinds.ts: %s'%(len(things),', '.join('%s %d'%(k,n) for k,n in sorted(cnt.items())),dict(flat),dict(left_out) or 'none'))
tag=lambda r,n: '%s %.1f (%s, %.0f mm along)'%(n,r['out'][n],'RINGS' if 26.5<=r['foot'][n]<=252.4 else 'END',r['foot'][n])
tot=collections.Counter()
for o in ORD:
    for hand,sx in (('right',1),('left',-1)):
        rows=[]
        for i,p in enumerate(places[o]):
            st=STEP[o]; yw=math.radians(p[2]); r=model(o,(p[0]+st*math.cos(yw),p[1]-st*math.sin(yw)),sx); r['n']=i+1; r['p']=p; rows.append(r)
        for r in rows:
            if not r['ok']: print('PLACE %s %d [%g, %g] %s hand: the wrist %.1f mm from the shoulder, inside the two bones: NOT FORECAST (the elbow on its circle)'%(o,r['n'],r['p'][0],r['p'][1],hand,1000*r['d'])); continue
            ins=sorted(((v,n) for n,v in r['out'].items() if v<0)); near=sorted(((v,n) for n,v in r['out'].items() if 0<=v<14))
            print('PLACE %s %d [%g, %g] %s hand: wrist %.1f mm from the shoulder%s; line %.1f deg round, %.1f deg up; glass.You %+.1f; bottle %+.1f; INSIDE BY BALLS: %s; under 14 mm: %s'%(o,r['n'],r['p'][0],r['p'][1],hand,1000*r['d'],' (HELD to its own side)' if r['held'] else '',r['az'],r['el'],r['out']['glass.You'],[v for n,v in r['out'].items() if n.startswith('whiskey_bottle')][0],', '.join(tag(r,n) for v,n in ins) or 'none',', '.join(tag(r,n) for v,n in near) or 'none'))
        ok=[r for r in rows if r['ok']]
        gb=lambda r: min(r['out']['glass.You'],[v for n,v in r['out'].items() if n.startswith('whiskey_bottle')][0])
        allm=lambda r: min(r['out'].values())
        f=lambda L: ', '.join(str(r['n']) for r in L) or 'none'
        print('SUM %s, %s hand, %d places (%d not forecast): balls out of glass.You and the bottle: %d (places %s); by 14 mm or more: %d (places %s); out of every thing read: %d (places %s); by 14 mm or more: %d (places %s)'%(o,hand,len(rows),len(rows)-len(ok),sum(gb(r)>=0 for r in ok),f([r for r in ok if gb(r)>=0]),sum(gb(r)>=14 for r in ok),f([r for r in ok if gb(r)>=14]),sum(allm(r)>=0 for r in ok),f([r for r in ok if allm(r)>=0]),sum(allm(r)>=14 for r in ok),f([r for r in ok if allm(r)>=14])))
        tot[(hand,'n')]+=len(rows); tot[(hand,'nf')]+=len(rows)-len(ok); tot[(hand,'gb0')]+=sum(gb(r)>=0 for r in ok); tot[(hand,'gb14')]+=sum(gb(r)>=14 for r in ok); tot[(hand,'all0')]+=sum(allm(r)>=0 for r in ok); tot[(hand,'all14')]+=sum(allm(r)>=14 for r in ok); tot[(hand,'held')]+=sum(r['held'] for r in ok)
for hand in ('right','left'):
    print('TOTAL %s hand: %d places, %d not forecast, %d held to its own side; balls out of glass.You and the bottle %d, by 14 mm or more %d; out of every thing read %d, by 14 mm or more %d'%(hand,tot[(hand,'n')],tot[(hand,'nf')],tot[(hand,'held')],tot[(hand,'gb0')],tot[(hand,'gb14')],tot[(hand,'all0')],tot[(hand,'all14')]))
