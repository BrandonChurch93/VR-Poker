import json,re,math
J=json.load(open('src/scenes/table/serve-places.json'))['places']
cfg=json.load(open('config/showcase.json'))
most=cfg['table']['serve']['placesTriedMost']; H=cfg['seat']['tableHeightM']; R=cfg['seat']['tableDiameterM']/2
O=['bottle_rocket','dice','darts','quarters','flare']
SR=(0.2,H+0.3,R+0.3); SL=(-0.2,H+0.3,R+0.3)
d=lambda S,x,z: 1000*math.sqrt((x-S[0])**2+(H-S[1])**2+(z-S[2])**2)
print('placesTriedMost',most,'table top',H,'radius',R,'right shoulder',SR)
out=[]
for k in O:
    L=J[k][:most]
    out.append('LIST %s: %d places, in the order the game tries them (the first that is clear is filled):'%(k,len(L)))
    for i,r in enumerate(L):
        x,z=r[0],r[1]
        out.append('  place %d [%g, %g] room %g mm: %s; from the right shoulder %.1f mm, from the left %.1f mm; %.1f mm from the table middle'%(i+1,x,z,r[3],'on his right' if x>0 else 'on his left' if x<0 else 'on the middle line',d(SR,x,z),d(SL,x,z),1000*math.hypot(x,z)))
    dr=[d(SR,r[0],r[1]) for r in L]; near=[min(d(SR,r[0],r[1]),d(SL,r[0],r[1])) for r in L]
    out.append('  SUM %s: from the right shoulder %.1f to %.1f mm; from the nearer shoulder %.1f to %.1f mm; within 560 mm of the right shoulder: %d of %d; of the nearer: %d'%(k,min(dr),max(dr),min(near),max(near),sum(x<=560 for x in dr),len(L),sum(x<=560 for x in near)))
# the spot across the line at the cloth's own step
thing={}
for l in open('/tmp/wp/fo34/across.ad2d9f1e.txt'):
    m=re.match(r"^ACROSS (\S+) (\d+): .*the thing at \[([-\d.]+), ([-\d.]+)\]; glass\.You at \[([-\d.]+), ([-\d.]+)\]",l)
    if m: thing[(m[1],m[2])]=tuple(float(x) for x in m.groups()[2:])
rows={k:[] for k in O}
for l in open('/tmp/wp/fo36/wherecloth.ad2d9f1e.txt'):
    m=re.match(r"^WHERECLOTH (\S+) (\d+): .*the cloth's own along (\d+) deg, \d+ steps posed: out from (\d+) mm .*?14 mm off or more from (\d+) mm",l)
    if not m: continue
    tx,tz,gx,gz=thing[(m[1],m[2])]; n=math.hypot(tx-gx,tz-gz); ux,uz=(tx-gx)/n,(tz-gz)/n
    th=math.radians(float(m[3])); dx,dz=ux*math.cos(th)+uz*math.sin(th),-ux*math.sin(th)+uz*math.cos(th)
    p1=J[m[1]][0]
    for which,step in (('out',int(m[4])),('14 mm',int(m[5]))):
        x,z=p1[0]+dx*step/1000,p1[1]+dz*step/1000
        L=J[m[1]][:most]
        j=min(range(1,len(L)),key=lambda i: math.hypot(L[i][0]-x,L[i][1]-z))
        rows[m[1]].append((which,float(m[3]),step,x,z,1000*math.hypot(x,z),d(SR,x,z),d(SL,x,z),j+1,1000*math.hypot(L[j][0]-x,L[j][1]-z)))
print(len(thing),sum(len(v) for v in rows.values())//2)
rg=lambda a,f='%.1f': (f+' to '+f)%(min(a),max(a)) if min(a)!=max(a) else f%min(a)
for k in O:
    for which,ang in sorted(set((x[0],x[1]) for x in rows[k]),key=lambda t:(t[1],t[0]!='out')):
        r=[x for x in rows[k] if x[0]==which and x[1]==ang]
        out.append('SPOT %s, place 1 [%g, %g] moved across the line by the cloth own step to %s (%s mm at %s deg), %d starts: lands at x %s, z %s; %s mm from the table middle (the felt edge at 517, the table edge at 600); from the right shoulder %s mm, from the left %s mm; the nearest other place of its list: place %s, %s mm off'%(k,J[k][0][0],J[k][0][1],which,rg([x[2] for x in r],'%d'),rg([x[1] for x in r],'%g'),len(r),rg([x[3] for x in r],'%.3f'),rg([x[4] for x in r],'%.3f'),rg([x[5] for x in r]),rg([x[6] for x in r]),rg([x[7] for x in r]),sorted(set(x[8] for x in r)),rg([x[9] for x in r])))
open('/tmp/wp/fo41/place.txt','w').write('\n'.join(out)+'\n')
