# line_check.py: BY RECORD and a SUM OF MINE (nothing ran): at the 41 place-1 grasps on record, how far a plain
# straight line in plan (the thing back to the right shoulder) lies from the sleeve's line on record.
import json,math,re,collections
cfg=json.load(open('config/showcase.json')); RAD=cfg['seat']['tableDiameterM']/2
S=(0.2,RAD+0.3)
thing={}; fore={}
for l in open('/tmp/wp/fo34/across.ad2d9f1e.txt'):
    m=re.match(r"^ACROSS (\S+) (\d+): .*the thing at \[([-\d.]+), ([-\d.]+)\]; glass\.You at \[([-\d.]+), ([-\d.]+)\].*the wrist at the last tick \[([-\d.]+), ([-\d.]+)\]",l)
    if m: thing[(m[1],m[2])]=[float(x) for x in m.groups()[2:8]]
for l in open('/tmp/wp/fo37/elbow.ad2d9f1e.txt'):
    m=re.match(r"^ELBOW (\S+) (\d+): .*the forearm (-?[\d.]+) deg up, (-?[\d.]+) deg round from straight at the player",l)
    if m: fore[(m[1],m[2])]=(float(m[3]),float(m[4]))
keys=sorted(set(thing)&set(fore)); print('starts with both records',len(keys))
rg=lambda a,f='%+.1f': (f+' to '+f)%(min(a),max(a))
out=collections.OrderedDict()
for k in keys:
    tx,tz,gx,gz,wx,wz=thing[k]; el,az=fore[k]
    L=math.hypot(S[0]-tx,S[1]-tz); b=((S[0]-tx)/L,(S[1]-tz)/L)          # the thing back to the shoulder, in plan
    nb=(b[1],-b[0])                                                    # his right of that line
    w_al=1000*((wx-tx)*b[0]+(wz-tz)*b[1]); w_ac=1000*((wx-tx)*nb[0]+(wz-tz)*nb[1])
    hb=math.degrees(math.atan2(b[0],b[1])); turn=az-hb                 # the record's line round from the plain one
    a=(math.sin(math.radians(az)),math.cos(math.radians(az))); na=(a[1],-a[0])
    g_rec=1000*((gx-wx)*na[0]+(gz-wz)*na[1]); g_pl=1000*((gx-tx)*nb[0]+(gz-tz)*nb[1])
    out.setdefault(k[0],[]).append((w_al,w_ac,turn,el,g_rec,g_pl,g_pl-g_rec,1000*L))
al=[]
for o,v in out.items():
    c=list(zip(*v)); al+=v
    print('%s, %d starts: the wrist from the thing %s mm back along the plain line, %s mm to his right of it; the record line turned %s deg from the plain one, %s deg up; glass.You middle from the line: record %s, plain %s, plain less record %s mm; thing to shoulder in plan %s mm'%(o,len(v),rg(c[0]),rg(c[1]),rg(c[2],'%+.2f'),rg(c[3],'%.2f'),rg(c[4]),rg(c[5]),rg(c[6]),rg(c[7],'%.1f')))
c=list(zip(*al)); print('ALL %d: wrist back %s, to his right %s mm; turn %s deg; plain less record %s mm; same side of the line in %d of %d'%(len(al),rg(c[0]),rg(c[1]),rg(c[2],'%+.2f'),rg(c[6]),sum((r[4]>0)==(r[5]>0) for r in al),len(al)))
# BY FILE (sleeve.ts 108, 168): past the two bones the forearm runs from the wrist toward the elbow by the seat,
# [0.3, table top + 0.1, table radius + 0.35]. Its heading in plan from the wrist on record, beside the record's.
wr={}
for l in open('/tmp/wp/fo34/across.ad2d9f1e.txt'):
    m=re.match(r"^ACROSS (\S+) (\d+): .*the wrist at the last tick \[([-\d.]+), ([-\d.]+)\]",l)
    if m: wr[(m[1],m[2])]=(float(m[3]),float(m[4]))
d=[math.degrees(math.atan2(0.3-wr[k][0],RAD+0.35-wr[k][1]))-fore[k][1] for k in keys]
print('BY FILE AGAINST THE RECORD: the heading from the wrist to the elbow by the seat less the forearm heading on record, %d starts: %+.3f to %+.3f deg'%(len(d),min(d),max(d)))
