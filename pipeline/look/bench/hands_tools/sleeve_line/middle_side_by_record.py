# middle_side_by_record.py: BY RECORD (the across sum's own TURNS lines, sleeve_line/across.ad2d9f1e.txt) and
# BY FILE (src/scenes/table/serve-places.json, config/showcase.json, src/scenes/table/layout.ts read by eye).
# No run in the game. Sums on balls, the thing moved with the grasp's turn kept (T).
import json,re,math
J=json.load(open('src/scenes/table/serve-places.json'))['places']
most=json.load(open('config/showcase.json'))['table']['serve']['placesTriedMost']
DICE=[(0.088,0.158),(0.131,0.145)]   # layout.ts 234, 235: the two dice of "dice" as laid, by file
BOTTLE=(0.328,0.199)                 # layout.ts 204
F='/tmp/wp/fo34/across.ad2d9f1e.txt'
head={}; turns={}
for l in open(F):
    m=re.match(r"^ACROSS (\S+) (\d+): .*the thing at \[([-\d.]+), ([-\d.]+)\]; glass\.You at \[([-\d.]+), ([-\d.]+)\].*turn kept: the least to 0 mm (\d+) mm at (\d+) deg, to 14 mm (\d+) mm at (\d+) deg",l)
    if m: head[(m[1],int(m[2]))]=[float(x) for x in m.groups()[2:6]]+[int(x) for x in m.groups()[6:]]
    m=re.match(r"^ACROSS (\S+) (\d+) TURNS \(.*?mm\): (.*)$",l)
    if m:
        t={}
        for part in m[3].split('; '):
            a,rest=part.split(': ',1); th=rest.split(' | ')[0].split(', ')
            t[int(a)]=tuple(None if x.strip()=='-' else int(x) for x in th)
        turns[(m[1],int(m[2]))]=t
print('starts with a head line',len(head),'with a TURNS line',len(turns),'directions in each',sorted(set(len(t) for t in turns.values())))
rg=lambda a,f='%.0f': (f+' to '+f)%(min(a),max(a)) if min(a)!=max(a) else f%min(a)
def spot(k,s,ang,step):
    tx,tz,gx,gz=head[(k,s)][:4]; n=math.hypot(tx-gx,tz-gz); ux,uz=(tx-gx)/n,(tz-gz)/n
    th=math.radians(ang); dx,dz=ux*math.cos(th)+uz*math.sin(th),-ux*math.sin(th)+uz*math.cos(th)
    p=J[k][0]; return p[0]+dx*step/1000,p[1]+dz*step/1000
for k,pick,name in (('quarters',lambda s:True,'quarters'),('flare',lambda s:True,'flare'),('darts',lambda s:head[('darts',s)][4+1]==260,'darts, the eight whose least lies to his right'),('darts',lambda s:head[('darts',s)][5]!=260,'darts, the ninth (its least lies toward the middle already)')):
    ss=sorted(s for (o,s) in turns if o==k and pick(s))
    L=J[k][:most]
    print('THING %s: %d starts (seeds %s); list of %d places; place 1 [%g, %g]'%(name,len(ss),', '.join(map(str,ss)),len(L),L[0][0],L[0][1]))
    for a in (80,90,100):
        print('  at %d deg: to out %s mm, to 14 mm %s mm'%(a,rg([turns[(k,s)][a][0] for s in ss]),rg([turns[(k,s)][a][1] for s in ss])))
    for i,which in ((0,'out'),(1,'14 mm')):
        best=[min(((turns[(k,s)][a][i],a) for a in (80,90,100) if turns[(k,s)][a][i] is not None)) for s in ss]
        rec=[head[(k,s)][4+2*i] for s in ss]
        sp=[spot(k,s,b[1],b[0]) for s,b in zip(ss,best)]
        print('  THE LEAST of 80, 90, 100 deg to %s: %s mm at %s deg in %d starts; the least any way on record %s mm (so %s mm more)'%(which,rg([b[0] for b in best]),', '.join(str(x) for x in sorted(set(b[1] for b in best))),len(best),rg(rec),rg([b[0]-r for b,r in zip(best,rec)])))
        print('    place 1 moved so lands at x %s, z %s; %s mm from the table middle; from the layout dice %s and %s mm; from the bottle %s mm'%(rg([p[0] for p in sp],'%.3f'),rg([p[1] for p in sp],'%.3f'),rg([1000*math.hypot(*p) for p in sp]),rg([1000*math.hypot(p[0]-DICE[0][0],p[1]-DICE[0][1]) for p in sp]),rg([1000*math.hypot(p[0]-DICE[1][0],p[1]-DICE[1][1]) for p in sp]),rg([1000*math.hypot(p[0]-BOTTLE[0],p[1]-BOTTLE[1]) for p in sp])))
        near={}
        for p in sp:
            for j,r in enumerate(L):
                d=1000*math.hypot(r[0]-p[0],r[1]-p[1])
                if d<=30: near.setdefault(j+1,[]).append(d)
        nearest=[min((1000*math.hypot(r[0]-p[0],r[1]-p[1]),j+1) for j,r in enumerate(L) if j>0) for p in sp]
        print('    places of the list within 30 mm of the spot: %s; the nearest place but place 1: place %s, %s mm off'%('; '.join('place %d [%g, %g] in %d of %d starts, %s mm off'%(j,L[j-1][0],L[j-1][1],len(v),len(sp),rg(v,'%.1f')) for j,v in sorted(near.items())) or 'NONE',', '.join(str(x) for x in sorted(set(n[1] for n in nearest))),rg([n[0] for n in nearest],'%.1f')))
# the nearer of the layout's two dice, over every spot above
allsp=[]
for (k,s),t in turns.items():
    if k not in ('quarters','flare','darts'): continue
    for i in (0,1):
        b=min((t[a][i],a) for a in (80,90,100)); p=spot(k,s,b[1],b[0]); allsp.append(min(1000*math.hypot(p[0]-d[0],p[1]-d[1]) for d in DICE))
print('NEARER DIE over %d spots (22 starts, two bars): %.1f to %.1f mm from its middle as laid'%(len(allsp),min(allsp),max(allsp)))
old=[(0.098,0.162),(0.081,0.164),(0.087,0.129),(0.071,0.136),(0.124,0.170),(0.108,0.174)]
o=[min(1000*math.hypot(p[0]-d[0],p[1]-d[1]) for d in DICE) for p in old]
print('NEARER DIE over the six spots toward the middle of the 3:37 PM paper (as rounded there): %.1f to %.1f mm'%(min(o),max(o)))
