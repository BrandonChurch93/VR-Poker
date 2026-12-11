# face_by_file.py: BY FILE and BY RECORD, a sum of my own (no run in the game, nothing posed): how the right
# cloth's wide axis (the model's x) and deep axis (its y) stand in the room at the place-1 grasp, and the
# cloth's reach from the sleeve's line toward his right, toward the table's middle, upward and downward,
# beside the round body the sum's six balls make.
#   BY FILE: reachTurn (src/hands/poses.ts 34), boneTurn (src/hands/skeleton.ts 324), aimAlong
#   (src/hands/sleeve.ts 380), shoulderOf (sleeve.ts 115), the rough right hand's model file.
#   BY RECORD: the thing's place and the wrist's (across.ad2d9f1e.txt), the forearm's rise and heading at the
#   last tick (elbow.ad2d9f1e.txt).
import json,struct,math,re
import numpy as np
cfg=json.load(open('config/showcase.json')); H=cfg['seat']['tableHeightM']; RAD=cfg['seat']['tableDiameterM']/2
S=np.array([0.2,H+0.3,RAD+0.3]); PITCH=0.15; UP=np.array([0.,1.,0.])
nrm=lambda v: v/np.linalg.norm(v)
b=open('public/models/hands/right-hand.rough.glb','rb').read()
jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bin0=20+jl+8
def acc(i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
    n={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]; dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]
    off=bin0+bv.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(b,dt,a['count']*n,off).reshape(-1,n)
BALLS=[(0.04,0.04635),(0.08,0.04893),(0.12,0.0479),(0.16,0.05298),(0.2,0.05316),(0.24,0.0541)]
def body(a):
    r=[math.sqrt(R*R-(a-d)**2) for d,R in BALLS if abs(a-d)<R]
    return max(r)*1000 if r else None
rings=[]
for m in j['meshes']:
    for p in m['primitives']:
        at=p['attributes']
        if '_PART' not in at or rings: continue
        P=acc(at['POSITION']).astype(float); part=np.round(acc(at['_PART'])[:,0]); Q=P[part==1]
        Q=Q[np.argsort(Q[:,2])]; cuts=[0]+[i+1 for i in range(len(Q)-1) if Q[i+1,2]-Q[i,2]>0.003]+[len(Q)]
        rings=[Q[cuts[r]:cuts[r+1]] for r in range(len(cuts)-1)]
thing={}; fore={}; off=[]
for l in open('/tmp/wp/fo34/across.ad2d9f1e.txt'):
    m=re.match(r"^ACROSS (\S+) (\d+): .*the thing at \[([-\d.]+), ([-\d.]+)\]; glass\.You at \[([-\d.]+), ([-\d.]+)\].*the wrist at the last tick \[([-\d.]+), ([-\d.]+)\].*the wrist off graspPose by ([\d.]+) deg",l)
    if m: thing[(m[1],m[2])]=[float(x) for x in m.groups()[2:8]]; off.append(float(m[9]))
for l in open('/tmp/wp/fo37/elbow.ad2d9f1e.txt'):
    m=re.match(r"^ELBOW (\S+) (\d+): .*the forearm (-?[\d.]+) deg up, (-?[\d.]+) deg round from straight at the player",l)
    if m: fore[(m[1],m[2])]=(float(m[3]),float(m[4]))
keys=sorted(set(thing)&set(fore)); print('starts with both records',len(keys),'of',len(thing),len(fore),'; the wrist off graspPose turn on record %.3f to %.3f deg'%(min(off),max(off)))
rg=lambda a,f='%.2f': (f+' to '+f)%(min(a),max(a))
rows=[]
for k in keys:
    tx,tz,gx,gz,wx,wz=thing[k]; el,az=[math.radians(v) for v in fore[k]]
    h=nrm(np.array([tx-S[0],0,tz-S[2]])); f=np.array([h[0]*math.cos(PITCH),math.sin(PITCH),h[2]*math.cos(PITCH)])
    z=-f; x=nrm(np.cross(UP,z)); y=np.cross(z,x)                      # boneTurn(fingers, palm down)
    a=np.array([math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)])   # the sleeve's line, wrist to elbow
    bend=math.acos(max(-1,min(1,float(z@a)))); ax=nrm(np.cross(z,a))
    rot=lambda v: v*math.cos(bend)+np.cross(ax,v)*math.sin(bend)+ax*(ax@v)*(1-math.cos(bend))
    xs,ys=rot(x),rot(y)
    nr=nrm(np.array([a[2],0,-a[0]])); u=np.cross(a,nr)                 # level toward his right, and up, both square to the line
    glass_off=1000*float((np.array([gx-wx,0,gz-wz]))@nr)               # the glass's middle from the line, in plan, his right positive
    glass_along=1000*float((np.array([gx-wx,0,gz-wz]))@nrm(np.array([a[0],0,a[2]])))
    d={}
    for name,dirn in (('right',nr),('middle',-nr),('up',u),('down',-u)):
        cx,cy=float(dirn@xs),float(dirn@ys)
        d[name]=[1000*float((R[:,0]*cx+R[:,1]*cy).max()) for R in rings]
    rows.append(dict(k=k,hand_x_level=math.degrees(math.asin(abs(x[1]))),hand_y_up=math.degrees(math.acos(y[1])),bend=math.degrees(bend),wide_tilt=math.degrees(math.asin(xs[1])),deep_up=math.degrees(math.acos(ys[1])),goff=glass_off,galong=glass_along,d=d))
print('THE HAND at the grasp (reachTurn, palm down, pitch 0.15 rad): its x from level %s deg; its y from upright %s deg'%(rg([r['hand_x_level'] for r in rows]),rg([r['hand_y_up'] for r in rows])))
print('THE SLEEVE: the bend from the hand own line to the elbow line %s deg; the wide axis (x) from level %s deg (its right end up positive); the deep axis (y) from upright %s deg'%(rg([r['bend'] for r in rows]),rg([r['wide_tilt'] for r in rows]),rg([r['deep_up'] for r in rows])))
for o in ('bottle_rocket','dice','darts','quarters','flare'):
    rs=[r for r in rows if r['k'][0]==o]
    print('  %s, %d starts: bend %s deg; wide axis from level %s deg; deep axis from upright %s deg; glass.You middle lies %s mm from the sleeve line in plan (his right positive), %s mm along it from the wrist'%(o,len(rs),rg([r['bend'] for r in rs]),rg([r['wide_tilt'] for r in rs]),rg([r['deep_up'] for r in rs]),rg([r['goff'] for r in rs],'%.1f'),rg([r['galong'] for r in rs],'%.1f')))
print('THE CLOTH REACH from the sleeve line, ring by ring, over the %d starts, beside the balls round body (mm; body less cloth)'%len(rows))
print('| ring | mm along | body | cloth toward his right | toward the middle | upward | downward | body less: right | middle | up | down |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
tot={n:[] for n in ('right','middle','up','down')}
for i,R in enumerate(rings):
    al=float(R[:,2].mean()); bd=body(al); c={n:[r['d'][n][i] for r in rows] for n in tot}
    if bd and 4<=i+1<=19:
        for n in tot: tot[n]+=[bd-v for v in c[n]]
    print('| %d | %.1f | %s | %s | %s | %s | %s | %s |'%(i+1,al*1000,'%.2f'%bd if bd else 'NO BALL',rg(c['right']),rg(c['middle']),rg(c['up']),rg(c['down']),' | '.join((rg([bd-v for v in c[n]],'%+.2f') if bd else '-') for n in ('right','middle','up','down'))))
print('RINGS 4 TO 19 (26.5 to 252.4 mm), body less cloth: toward his right %s; toward the middle %s; upward %s; downward %s mm'%tuple(rg(tot[n],'%+.2f') for n in ('right','middle','up','down')))
# two checks of this sum against numbers on record (no number read again)
deep={}; least={}
for l in open('/tmp/wp/fo41/whereline.ad2d9f1e.txt'):
    m=re.match(r"^WHERELINE (\S+) (\d+): .*AT THE GRASP: .*?THE DEEPEST [\d.]+ mm in \([\d.]+ mm under the top\), ([\d.]+) mm along the sleeve",l)
    if m: deep[(m[1],m[2])]=float(m[3])
for l in open('/tmp/wp/fo34/across.ad2d9f1e.txt'):
    m=re.match(r"^ACROSS (\S+) (\d+): .*turn kept: the least to 0 mm \d+ mm at (\d+) deg",l)
    if m: least[(m[1],m[2])]=int(m[3])
dd=[r['galong']-deep[r['k']] for r in rows if r['k'] in deep]
print('CHECK 1, BY RECORD: glass.You middle along the line (this sum) less where the cloth read of 3:27 PM has its deepest point along the sleeve: %s mm in %d starts (the cloth rings stand 16.3 mm apart there)'%(rg(dd,'%+.1f'),len(dd)))
ag=[(r['goff']>0)==(0<least[r['k']]<180) for r in rows]; bad=[(r['k'],round(r['goff'],2),least[r['k']]) for r,a in zip(rows,ag) if not a]
print('CHECK 2, BY RECORD: the side of the line on which glass.You middle lies (this sum) against the side of the least step on record (the thing moves away from the glass): agree in %d of %d; not in: %s'%(sum(ag),len(ag),bad))
g=[abs(r['goff']) for r in rows]
print('COUNT: glass.You middle within 15 mm of the line in plan in %d of %d; within its radius of 39.0 mm (on record) in %d; the others %s mm'%(sum(v<15 for v in g),len(g),sum(v<39.0 for v in g),rg([v for v in g if v>=39.0])))
