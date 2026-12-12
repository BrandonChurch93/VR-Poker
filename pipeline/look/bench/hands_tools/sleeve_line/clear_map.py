# clear_map.py: BY FILE and BY RECORD, A SUM OF MINE ON BALLS (nothing ran in the game, nothing posed, no lift):
# B6615 (3): over the player's side of the felt in 20 mm steps, each hand, each bought kind: is the wrist at the
#   grasp within 560 mm of the shoulder, and do the six balls on the forearm's line stand 14 mm or more out of
#   glass.You, the ashtray and his roll (CLEAR); the two standing dice in a column of their own.
# B6615 (4): the same for the 41 places of the shop's section 180.
# The wrist, the balls, the things: places_forecast.py (the forecast's model). The elbow: today's rule by file
#   (elbowFor, src/hands/sleeve.ts 168 to 296), as ported in circle_places.py (held, toward, ring, the fade):
#   at 560 mm and over the forearm runs toward the elbow by the seat, then held; under 500 mm the elbow is on the
#   circle of the two bones, WHERE on it follows the hand's own turn, which this sum does NOT reckon: every whole
#   degree the file's two rules allow is tried; 500 to 560 mm the fade between the two, for every allowed place.
# THE LEFT HAND is the right hand's mirror (the things and the place mirrored, the names kept).
# A sum on balls is a sum on balls and no more (B6545 (1)); along the line the balls do not stand for the cloth.
import json,math,re,sys,io,contextlib,collections
import numpy as np
src=open('/tmp/wp/fo45/places_forecast.py').read(); cut=src.index("st1=[]")
with contextlib.redirect_stdout(io.StringIO()): exec(src[:cut])
sys.path.insert(0,'/tmp/wp/fo52'); from shop41 import rows as SHOP
EYE=cfg['seat']['eyeHeightM']; TOP=EYE-0.205; FELT=0.517; BAR=14.0
S=np.array([0.2,H+0.3,RAD+0.3]); SEAT=np.array([0.3,H+0.1,RAD+0.35])
AL=np.array([b[0] for b in BALLS]); BR=np.array([b[1] for b in BALLS])
smooth=lambda x:(lambda t:t*t*(3-2*t))(max(0.0,min(1.0,x)))
ANG=np.radians(np.arange(360)); CO=np.cos(ANG); SI=np.sin(ANG)
def held(W,e):
    v=[e[i]-W[i] for i in range(3)]; overTop=W[1]+v[1]>TOP; overMid=(W[0]+v[0])<OWN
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
def toward(W,e):
    v=[e[i]-W[i] for i in range(3)]; n=math.sqrt(sum(c*c for c in v)); return [W[i]+v[i]/n*F for i in range(3)]
def ring(W):
    sw=W-S; d=float(np.linalg.norm(sw)); n=sw/d
    a=(U*U-F*F+d*d)/(2*d); h=math.sqrt(max(0,U*U-a*a)); C=S+n*a
    down=np.array([n[0]*n[1],n[1]*n[1]-1,n[2]*n[1]]); down/=np.linalg.norm(down); out=np.cross(n,down)
    if out[0]<0: out=-out
    E=C[None,:]+np.outer(CO*h,down)+np.outer(SI*h,out)
    return E[(E[:,1]<=TOP)&(E[:,0]>=OWN)]
def clear(W,E,TX,TZ,TR,TH):
    a=E-W[None,:]; a/=np.linalg.norm(a,axis=1)[:,None]
    c=W[None,None,:]+AL[None,:,None]*a[:,None,:]
    hd=np.maximum(np.hypot(c[:,:,0,None]-TX[None,None,:],c[:,:,2,None]-TZ[None,None,:])-TR[None,None,:],0)
    vd=np.maximum(c[:,:,1,None]-(H+TH[None,None,:]),0)
    return 1000*(np.hypot(hd,vd)-BR[None,:,None]).min(axis=1)
names=[t[0] for t in things]
iG=names.index('glass.You'); iA=[i for i,n in enumerate(names) if n.startswith('ashtray#1')][0]; iR=[i for i,n in enumerate(names) if n.startswith('roll#1[')][0]
iD=[i for i,n in enumerate(names) if n.startswith('die#')]
assert len(iD)==2 and abs(things[iA][2]+0.152)<1e-9 and abs(things[iR][2]+0.172)<1e-9
TZ=np.array([t[3] for t in things]); TR=np.array([t[4] for t in things]); TH=np.array([t[5] for t in things])
def unit(o,P0,sx):
    """the thing taken at P0 (world), the hand sx: the wrist's distance, the part, and the least ways (mm) over the allowed places"""
    P=(sx*P0[0],P0[1]); TX=np.array([sx*t[2] for t in things])
    L=math.hypot(S[0]-P[0],S[2]-P[1]); b=((S[0]-P[0])/L,(S[2]-P[1])/L); nb=(b[1],-b[0])
    W=np.array([P[0]+BACK*b[0]+RIGHT*nb[0],WY[o],P[1]+BACK*b[1]+RIGHT*nb[1]]); d=float(np.linalg.norm(W-S)); Wl=[float(c) for c in W]
    if d>=U+F: part='PAST'; E=np.array([held(Wl,toward(Wl,SEAT))])
    else:
        E=ring(W); lifted=smooth((U+F-d)/0.06); part='CIRCLE' if lifted>=1 else 'FADE'
        if len(E)==0: return dict(d=d,part=part,n=0)
        if lifted<1:
            by=held(Wl,toward(Wl,SEAT)); E=np.array([held(Wl,toward(Wl,[by[i]+(float(En[i])-by[i])*lifted for i in range(3)])) for En in E])
    c=clear(W,E,TX,TZ,TR,TH)
    three=c[:,[iG,iA,iR]].min(axis=1); dice=c[:,iD].min(axis=1); allv=c.min(axis=1); w=np.unravel_index(int(c.argmin()),c.shape)
    word=lambda v: 'CLEAR' if (v>=BAR).all() else 'NOT CLEAR' if (v<BAR).all() else "BY THE HAND'S TURN"
    return dict(d=d,part=part,n=len(E),three=word(three),dice=word(dice),t=(float(three.min()),float(three.max())),di=(float(dice.min()),float(dice.max())),
                g=(float(c[:,iG].min()),float(c[:,iG].max())),a=(float(c[:,iA].min()),float(c[:,iA].max())),r=(float(c[:,iR].min()),float(c[:,iR].max())),c0=c,all=word(allv),al=(float(allv.min()),float(allv.max())),near=names[w[1]].split('[')[0])
# ---- the check against the forecast's own model, the 41 places, both hands
chk=[]; SH=[]
for (o,k,x,z,t,s,how) in SHOP:
    p=places[o][k-1]; st=STEP[o]; yw=math.radians(p[2]); P0=(p[0]+st*math.cos(yw),p[1]-st*math.sin(yw))
    for hand,sx in (('right',1),('left',-1)):
        u=unit(o,P0,sx); m=model(o,P0,sx)
        if m['ok'] and u['part']=='PAST': chk.append(max(abs(u['c0'][0][i]-m['out'][names[i]]) for i in range(len(names))))
        SH.append((o,k,p,hand,u))
print("CHECK: this sum against the forecast's model at the shop's 41 places, both hands, every one of the %d things: %d units past 560 mm, the most apart %.4f mm"%(len(names),len(chk),max(chk) if chk else float('nan')))
# ---- (4) the 41 places
f=open('/tmp/wp/fo52/clear_map_41.md','w')
f.write("| thing | place | x, z (m); turn | hand | the wrist from the shoulder, mm | within 560 mm | CLEAR by 14 mm of glass.You, the ashtray and his roll (BY SUM ON BALLS, not a cloth read) | the least way, mm: glass.You / the ashtray / his roll | the two standing dice | the least way to a die, mm | every standing thing (19) | the least way, mm, and to what |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n")
tot=collections.Counter()
for (o,k,p,hand,u) in SH:
    f.write("| %s | %d | %g, %g; %g | %s | %.1f | %s | %s | %+.1f / %+.1f / %+.1f | %s | %+.1f | %s | %+.1f %s |\n"%(o,k,p[0],p[1],p[2],hand,1000*u['d'],'no' if u['part']=='PAST' else 'YES',u['three'],u['g'][0],u['a'][0],u['r'][0],u['dice'],u['di'][0],u['all'],u['al'][0],u['near']))
    tot[(hand,'n')]+=1; tot[(hand,'past')]+=u['part']=='PAST'; tot[(hand,'three')]+=u['three']=='CLEAR'; tot[(hand,'both')]+=(u['three']=='CLEAR' and u['dice']=='CLEAR'); tot[(hand,'dice')]+=u['dice']=='CLEAR'; tot[(hand,'all')]+=u['all']=='CLEAR'
f.close()
for hand in ('right','left'):
    print("THE 41 PLACES, %s hand: past 560 mm %d of %d; CLEAR of the three %d; CLEAR of the two standing dice %d; of the three and the dice %d; of every standing thing (19) %d; the wrist %.1f to %.1f mm from the shoulder"%(hand,tot[(hand,'past')],tot[(hand,'n')],tot[(hand,'three')],tot[(hand,'dice')],tot[(hand,'both')],tot[(hand,'all')],min(1000*u['d'] for (o,k,p,h,u) in SH if h==hand),max(1000*u['d'] for (o,k,p,h,u) in SH if h==hand)))
both=sum(1 for i in range(0,len(SH),2) if SH[i][4]['three']=='CLEAR' and SH[i+1][4]['three']=='CLEAR')
print("THE 41 PLACES: CLEAR of the three for both hands at %d; for the right hand alone %d; for the left alone %d; for neither %d"%(both,sum(1 for i in range(0,len(SH),2) if SH[i][4]['three']=='CLEAR' and SH[i+1][4]['three']!='CLEAR'),sum(1 for i in range(0,len(SH),2) if SH[i][4]['three']!='CLEAR' and SH[i+1][4]['three']=='CLEAR'),sum(1 for i in range(0,len(SH),2) if SH[i][4]['three']!='CLEAR' and SH[i+1][4]['three']!='CLEAR')))
# ---- (3) the grid
XS=[round(-0.50+0.02*i,2) for i in range(51)]; ZS=[round(0.02*i,2) for i in range(26)]
pts=[(x,z) for z in ZS for x in XS if math.hypot(x,z)<=FELT]
stands={}
for (x,z) in pts:
    for t in things:
        if math.hypot(x-t[2],z-t[3])<=t[4]: stands[(x,z)]=t[0]
print("THE GRID: x -0.50 to 0.50 m, z 0.00 to 0.50 m, 20 mm steps, inside the felt (0.517 m): %d points; a standing thing's outline covers the point at %d (%s)"%(len(pts),len(stands),', '.join(sorted(set(stands.values())))))
CH={('PAST','CLEAR'):'C',('PAST','NOT CLEAR'):'.',('IN','CLEAR'):'c',('IN','NOT CLEAR'):':',('IN',"BY THE HAND'S TURN"):'?'}
csv=open('/tmp/wp/fo52/clear_map.csv','w'); csv.write("kind,hand,x,z,wrist_mm,part,circle_places,three,three_least_mm,three_most_mm,glass_least_mm,ashtray_least_mm,roll_least_mm,dice,dice_least_mm,dice_most_mm,all19,all19_least_mm,all19_nearest,stands\n")
maps=open('/tmp/wp/fo52/clear_map_maps.txt','w')
maps.write("THE MAPS, BY SUM ON BALLS, not a cloth read. Rows: z 0.00 m (the table's middle) at the top to 0.50 m (toward the player) at the bottom; columns: x -0.50 m (his left) to 0.50 m (his right); 20 mm a letter.\nC CLEAR by 14 mm, the wrist past 560 mm; . NOT CLEAR, past 560 mm; c CLEAR at every allowed place of the circle, the wrist within 560 mm; : NOT CLEAR at any, within; ? BY THE HAND'S TURN, within; ! no allowed place on the circle; blank: off the felt.\n")
G=collections.Counter(); R={}
for o in ORD:
    for hand,sx in (('right',1),('left',-1)):
        m3={}; md={}; ma={}
        for (x,z) in pts:
            u=unit(o,(x,z),sx); R[(o,hand,x,z)]=u; key=(o,hand)
            G[key+('n',)]+=1
            if u['n']==0:
                m3[(x,z)]='!'; md[(x,z)]='!'; ma[(x,z)]='!'; G[key+('noplace',)]+=1
                csv.write("%s,%s,%g,%g,%.1f,%s,0,,,,,,,,,,,,,%s\n"%(o,hand,x,z,1000*u['d'],u['part'],stands.get((x,z),''))); continue
            pp='PAST' if u['part']=='PAST' else 'IN'
            m3[(x,z)]=CH[(pp,u['three'])]; md[(x,z)]=CH[(pp,u['dice'])]; ma[(x,z)]=CH[(pp,u['all'])]; G[key+(pp,'all',u['all'])]+=1
            G[key+(pp,)]+=1; G[key+(pp,'three',u['three'])]+=1; G[key+(pp,'dice',u['dice'])]+=1
            if u['three']=='CLEAR' and u['dice']=='CLEAR': G[key+(pp,'both')]+=1
            if u['part']=='FADE': G[key+('fade',)]+=1
            csv.write("%s,%s,%g,%g,%.1f,%s,%d,%s,%.1f,%.1f,%.1f,%.1f,%.1f,%s,%.1f,%.1f,%s,%.1f,%s,%s\n"%(o,hand,x,z,1000*u['d'],u['part'],u['n'],u['three'],u['t'][0],u['t'][1],u['g'][0],u['a'][0],u['r'][0],u['dice'],u['di'][0],u['di'][1],u['all'],u['al'][0],u['near'],stands.get((x,z),'')))
        for title,mm in (("glass.You, the ashtray and his roll",m3),("the two standing dice",md),("every standing thing (19)",ma)):
            maps.write("\nMAP %s, %s hand: %s\n"%(o,hand,title))
            for z in ZS: maps.write("z %.2f  "%z+''.join(mm.get((x,z),' ') for x in XS).rstrip()+"\n")
csv.close(); maps.close()
for o in ORD:
    for hand in ('right','left'):
        k=(o,hand)
        print("GRID %s, %s hand: %d points; the wrist past 560 mm at %d, within at %d (of them 500 to 560 mm %d), no allowed place on the circle %d; PAST: CLEAR of the three %d, NOT CLEAR %d; CLEAR of the dice %d; of the three and the dice %d; WITHIN: of the three CLEAR %d, NOT CLEAR %d, BY THE HAND'S TURN %d; of the dice CLEAR %d, NOT CLEAR %d, BY THE HAND'S TURN %d; of the three and the dice CLEAR %d; EVERY STANDING THING (19): PAST CLEAR %d, WITHIN CLEAR %d, NOT CLEAR %d, BY THE HAND'S TURN %d"%(o,hand,G[k+('n',)],G[k+('PAST',)],G[k+('IN',)],G[k+('fade',)],G[k+('noplace',)],G[k+('PAST','three','CLEAR')],G[k+('PAST','three','NOT CLEAR')],G[k+('PAST','dice','CLEAR')],G[k+('PAST','both')],G[k+('IN','three','CLEAR')],G[k+('IN','three','NOT CLEAR')],G[k+('IN','three',"BY THE HAND'S TURN")],G[k+('IN','dice','CLEAR')],G[k+('IN','dice','NOT CLEAR')],G[k+('IN','dice',"BY THE HAND'S TURN")],G[k+('IN','both')],G[k+('PAST','all','CLEAR')],G[k+('IN','all','CLEAR')],G[k+('IN','all','NOT CLEAR')],G[k+('IN','all',"BY THE HAND'S TURN")]))
# ---- the forecasts F4 to F7
zin=[z for (o,h,x,z),u in R.items() if u['part']!='PAST']
print("F4: the least z of a point with the wrist within 560 mm: %.2f m; points with z 0.28 or less within 560 mm: %d"%(min(zin) if zin else float('nan'),sum(1 for z in zin if z<=0.28+1e-9)))
box=[(x,z) for (x,z) in pts if 0.14-1e-9<=x<=0.30+1e-9 and z<=0.16+1e-9]
for hand in ('right','left'):
    print("F5/F6: the box x 0.14 to 0.30, z 0.00 to 0.16 (%d points), %s hand, CLEAR of the three by kind: %s"%(len(box),hand,', '.join("%s %d"%(o,sum(1 for q in box if R[(o,hand)+q].get('three')=='CLEAR')) for o in ORD)))
print("F7: CLEAR points past 560 mm, right against left, by kind: "+', '.join("%s %d against %d"%(o,G[(o,'right','PAST','three','CLEAR')],G[(o,'left','PAST','three','CLEAR')]) for o in ORD))
# kinds against dice (the letters of the three's map)
for hand in ('right','left'):
    print("KINDS, %s hand: points whose word for the three is not the dice kind's: %s"%(hand,', '.join("%s %d"%(o,sum(1 for q in pts if (R[(o,hand)+q].get('three'),R[(o,hand)+q]['part']=='PAST')!=(R[('dice',hand)+q].get('three'),R[('dice',hand)+q]['part']=='PAST'))) for o in ORD if o!='dice')))
# both hands
for o in ORD:
    b=sum(1 for q in pts if all(R[(o,h)+q]['part']=='PAST' and R[(o,h)+q]['three']=='CLEAR' for h in ('right','left')))
    bw=sum(1 for q in pts if all(R[(o,h)+q].get('three')=='CLEAR' for h in ('right','left')))
    bd=sum(1 for q in pts if all(R[(o,h)+q].get('three')=='CLEAR' and R[(o,h)+q].get('dice')=='CLEAR' for h in ('right','left')))
    bs=sum(1 for q in pts if q not in stands and all(R[(o,h)+q].get('three')=='CLEAR' and R[(o,h)+q].get('dice')=='CLEAR' for h in ('right','left')))
    ba=sum(1 for q in pts if q not in stands and all(R[(o,h)+q].get('all')=='CLEAR' for h in ('right','left')))
    print("BOTH HANDS %s: CLEAR of the three for both hands, both past 560 mm: %d points; for both hands, past or within (every allowed place): %d; and of the dice too: %d; and no standing thing's outline over the point: %d; CLEAR of every standing thing (19) for both hands and no outline over the point: %d"%(o,b,bw,bd,bs,ba))
