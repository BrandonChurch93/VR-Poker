# way_by_file.py: BY FILE, a SUM OF MINE (nothing ran, nothing posed): the wrist's way of the scripted take from
# the rest to the grasp at place 1 of the five orders, right hand, and the share of the way at which the wrist
# passes the two bones (0.56 m from the shoulder), past which the forearm runs toward the elbow by the seat.
#   BY FILE: restPose (src/hands/poses.ts 57); reach, take, overWhatStands and easeBoth (src/hands/sources/
#   scripted.ts 173, 462, 701, 153): the wrist = the straight line from where the hand is to the grasp's pose at
#   e = easeBoth(tick / ticks), plus [0, lift, 0] sin(pi e) plus bow sin(pi e); lift = 0.02 + d * (0.1 to 0.18),
#   raised by 0 or 0.01 to 0.08 where the hand's solid would pass too near a standing thing; bow = d * (-0.08 to
#   0.08) level and square to the way; ticks = the more of 17 and d * (0.9 to 1.4) * 60 (config/showcase.json).
#   SLEEVE.reachFadeM 0.06 (sleeve.ts 29): from 0.50 to 0.56 m the elbow goes over from its circle to the seat's.
#   BY RECORD: the wrist at the last tick (across.ad2d9f1e.txt), as this sum's check at the way's end.
#   TAKEN, NOT READ: that the hand is at its rest when the take begins.
import json,math,re
cfg=json.load(open('config/showcase.json')); H=cfg['seat']['tableHeightM']; RAD=cfg['seat']['tableDiameterM']/2; HZ=cfg['clock']['tickHz']
lo,hi=cfg['hands']['motion']['reachSecondsPerMetre']
S=(0.2,H+0.3,RAD+0.3); REST=(0.14,H+0.085,0.52); BACK,RIGHT=0.09007,0.02962
places=json.load(open('src/scenes/table/serve-places.json'))['places']
STEP={'bottle_rocket':0.0,'dice':-0.012,'darts':-0.020,'quarters':0.0,'flare':0.0}
rec={}
for l in open('/tmp/wp/fo34/across.ad2d9f1e.txt'):
    m=re.match(r"^ACROSS (\S+) (\d+): .*the wrist at the last tick \[([-\d.]+), ([-\d.]+)\]",l)
    if m: rec.setdefault(m[1],[]).append((float(m[3]),float(m[4])))
wyr={}
for l in open('/tmp/wp/fo37/elbow.ad2d9f1e.txt'):
    m=re.match(r"^ELBOW (\S+) (\d+): .*the wrist ([\d.]+) mm from the shoulder",l)
    if m: wyr.setdefault(m[1],[]).append(float(m[3])/1000)
eb=lambda u: u*u*u*(u*(u*6-15)+10)
print('THE REST (BY FILE): the right wrist at [%.3f, %.3f, %.3f], %.1f mm over the table top, %.1f mm from the shoulder (the two bones 560.0)'%(REST[0],REST[1],REST[2],1000*(REST[1]-H),1000*math.dist(S,REST)))
for o in ('bottle_rocket','dice','darts','quarters','flare'):
    p=places[o][0]; yw=math.radians(p[2]); P=(p[0]+STEP[o]*math.cos(yw),p[1]-STEP[o]*math.sin(yw))
    L=math.hypot(S[0]-P[0],S[2]-P[1]); b=((S[0]-P[0])/L,(S[2]-P[1])/L); nb=(b[1],-b[0])
    wx,wz=P[0]+BACK*b[0]+RIGHT*nb[0],P[1]+BACK*b[1]+RIGHT*nb[1]
    # the wrist height from the record's distance to the shoulder (by order; the mean)
    dd=sum(wyr[o])/len(wyr[o]); r=rec[o]; rx=sum(v[0] for v in r)/len(r); rz=sum(v[1] for v in r)/len(r)
    wy=S[1]-math.sqrt(max(0,dd*dd-(rx-S[0])**2-(rz-S[2])**2)); W=(wx,wy,wz)
    chk=[1000*math.hypot(wx-v[0],wz-v[1]) for v in r]
    d=math.dist(REST,W); v=[W[i]-REST[i] for i in range(3)]
    side=(v[2],0,-v[0]); n=math.hypot(side[0],side[2]); side=(side[0]/n,0,side[2]/n)   # cross(to - from, up), level
    tk=(max(round(0.28*HZ),round(d*lo*HZ)),max(round(0.28*HZ),round(d*hi*HZ)))
    lifts=(0.02+d*0.1,0.02+d*0.18,0.02+d*0.18+0.08); bows=(-0.08*d,0.0,0.08*d)
    def path(e,lift,bow):
        a=math.sin(math.pi*e); return (REST[0]+v[0]*e+side[0]*bow*a,REST[1]+v[1]*e+lift*a,REST[2]+v[2]*e+side[2]*bow*a)
    def cross(mark,lift,bow):
        last=None
        for i in range(0,1001):
            e=i/1000
            if math.dist(S,path(e,lift,bow))<mark: last=e
        return (last+0.001) if last is not None else 0.0   # past this share the wrist stays at or past the mark
    def uof(e):   # the share of the way's ticks at which easeBoth reaches e
        a,bb=0.0,1.0
        for _ in range(60):
            m=(a+bb)/2
            if eb(m)<e: a=m
            else: bb=m
        return (a+bb)/2
    c50=[cross(0.50,l,bw) for l in lifts for bw in bows]; c56=[cross(0.56,l,bw) for l in lifts for bw in bows]
    top=[1000*(path(0.5,l,0)[1]-H) for l in lifts]
    print('%s place 1: the grasp wrist by file [%.4f, %.4f], %.1f mm over the table top (BY RECORD), %.2f to %.2f mm from the wrist on record at the last tick (%d starts); the way %.1f mm long; in %d to %d ticks; the arc %.1f to %.1f mm (to %.1f if raised the most); the bow up to %.1f mm either side; the wrist at half way %.1f to %.1f mm over the table top (%.1f raised the most)'%(o,wx,wz,1000*(wy-H),min(chk),max(chk),len(r),1000*d,tk[0],tk[1],1000*lifts[0],1000*lifts[1],1000*lifts[2],1000*bows[2],top[0],top[1],top[2]))
    print('   the wrist is at or past 500 mm from the shoulder (the elbow begins to go over to the seat) from %.3f to %.3f of the way on; at or past 560 mm (the forearm runs to the elbow by the seat; my 4:08 PM line holds by file) from %.3f to %.3f of the way on, which is from %.3f to %.3f of its ticks: the last %d to %d ticks of %d, %d to %d of %d'%(min(c50),max(c50),min(c56),max(c56),uof(min(c56)),uof(max(c56)),math.floor(tk[0]*(1-uof(max(c56)))),math.floor(tk[0]*(1-uof(min(c56)))),tk[0],math.floor(tk[1]*(1-uof(max(c56)))),math.floor(tk[1]*(1-uof(min(c56)))),tk[1]))
