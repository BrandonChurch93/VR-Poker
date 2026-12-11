# circle_places.py: BY FILE and BY RECORD, A SUM OF MINE ON BALLS (nothing ran in the game, nothing posed): the
# part of the scripted take's way BEFORE the wrist passes the two bones (0.56 m from the shoulder), at the lead's
# 24 places of B6582 (44 place-and-hand units), against every standing thing of the layout the forecast read.
# It is circle_by_file.py (place 1, right hand, two things; pushed 4:19 PM) carried to these places:
#   under 0.50 m the elbow stands on a circle about the line from the shoulder to the wrist (elbowFor, src/hands/
#   sleeve.ts 168 to 293); WHERE on the circle follows from the hand's own turn, which this sum does NOT reckon:
#   it tries EVERY whole degree of the circle that the file's two rules allow (the elbow no higher than the eyes
#   less 0.205 m, at least 0.02 m to its own side of the middle);
#   from 0.50 to 0.56 m the forearm is turned from the circle's place toward the line to the elbow by the seat
#   (lifted = smooth((0.56 - d) / 0.06)), reckoned as the file has it for every allowed place;
#   the way is walked tick by tick for every whole number of ticks the file allows a reach of that length, the
#   arc at its least, most and most raised, the bow at its two ends and none (9 ways for each number of ticks).
# TAKEN, NOT READ: the hand is at its rest when the take begins; the way runs to the grasp's wrist of the
#   forecast's model (the take's first reach in the game runs to a place over the thing where fromOver gives one:
#   the wrist's height at the way's end is then higher than here; NOT RECKONED).
# THE LEFT HAND is reckoned as the right hand's mirror (shoulderOf, elbowOf, the rest and the own-side rule are
#   mirrored by file: sideX); the things and the place are mirrored for it and the names kept.
# A sum on balls is a sum on balls and no more (B6545 (1)): no word on the sleeve until a cloth read stands
# beside it. Along the line the balls do not stand for the cloth (B6555 (1)).
import json,math,re,sys,io,contextlib
import numpy as np
src=open('/tmp/wp/fo45/places_forecast.py').read(); cut=src.index("st1=[]")
with contextlib.redirect_stdout(io.StringIO()): exec(src[:cut])
EYE=cfg['seat']['eyeHeightM']; TOP=EYE-0.205; HZ=cfg['clock']['tickHz']; lo,hi=cfg['hands']['motion']['reachSecondsPerMetre']
S=np.array([0.2,H+0.3,RAD+0.3]); REST=np.array([0.14,H+0.085,0.52]); SEAT=np.array([0.3,H+0.1,RAD+0.35]); GATE=16.17
read=json.load(open('/tmp/wp/fo44/places.json'))['read']
AL=np.array([b[0] for b in BALLS]); BR=np.array([b[1] for b in BALLS])
ebf=lambda u:u*u*u*(u*(u*6-15)+10); smooth=lambda x:(lambda t:t*t*(3-2*t))(max(0.0,min(1.0,x)))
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
    c=W[None,None,:]+AL[None,:,None]*a[:,None,:]                      # places, balls, 3
    hd=np.maximum(np.hypot(c[:,:,0,None]-TX[None,None,:],c[:,:,2,None]-TZ[None,None,:])-TR[None,None,:],0)
    vd=np.maximum(c[:,:,1,None]-(H+TH[None,None,:]),0)
    return 1000*(np.hypot(hd,vd)-BR[None,:,None]).min(axis=1)        # places, things
names=[t[0] for t in things]; T=len(things)
print('THE CIRCLE BEFORE 560 MM, BY A SUM ON BALLS: %d entries, %d place-and-hand units, %d standing things each (the forecast\'s list); the gate %.2f mm'%(len(read),sum(2 if w=='both' else 1 for o,k,w in read),T,GATE))
print('THE WORDS, for the part of the way with the wrist under 560 mm: OUT: the balls stand out of the thing by %.2f mm or more at every tick, on every way walked, at every place of the circle the file allows. IN AT SOME: on some tick at some allowed place the balls are in the thing (under 0). OPEN: neither (out by less than the gate somewhere, in nowhere).'%GATE)
tot={'OUT':0,'IN AT SOME':0,'OPEN':0}; units=0; lines=[]
for o,k,w in read:
    p=places[o][k-1]; st=STEP[o]; yw=math.radians(p[2]); P0=(p[0]+st*math.cos(yw),p[1]-st*math.sin(yw))
    for hand,sx in (('right',1),('left',-1)):
        if w!='both' and w!=hand: continue
        units+=1; P=(sx*P0[0],P0[1])
        TX=np.array([sx*t[2] for t in things]); TZ=np.array([t[3] for t in things]); TR=np.array([t[4] for t in things]); TH=np.array([t[5] for t in things])
        L=math.hypot(S[0]-P[0],S[2]-P[1]); b=((S[0]-P[0])/L,(S[2]-P[1])/L); nb=(b[1],-b[0])
        W1=np.array([P[0]+BACK*b[0]+RIGHT*nb[0],WY[o],P[1]+BACK*b[1]+RIGHT*nb[1]])
        v=W1-REST; d=float(np.linalg.norm(v)); side=np.array([v[2],0,-v[0]]); side/=np.linalg.norm(side)
        lifts=(0.02+d*0.1,0.02+d*0.18,0.02+d*0.18+0.08); bows=(-0.08*d,0.0,0.08*d)
        N0,N1=max(round(0.28*HZ),round(d*lo*HZ)),max(round(0.28*HZ),round(d*hi*HZ))
        least={q:np.full(T,1e9) for q in ('circle','fade')}; ticks={'circle':0,'fade':0,'past':0}; noplace=0; ways=0
        insome={q:np.zeros(T,int) for q in ('circle','fade')}; inall={q:np.zeros(T,int) for q in ('circle','fade')}
        lastunder=[]; back=0
        for N in range(N0,N1+1):
            for lift in lifts:
                for bow in bows:
                    ways+=1; lu=-1; passed=False
                    for t in range(0,N+1):
                        e=ebf(t/N); a=math.sin(math.pi*e)
                        W=REST+v*e+side*(bow*a); W[1]+=lift*a
                        dw=float(np.linalg.norm(W-S))
                        if dw>=U+F: ticks['past']+=1; passed=True; continue
                        if passed: back+=1
                        lu=t; E=ring(W)
                        if len(E)==0: noplace+=1; continue
                        lifted=smooth((U+F-dw)/0.06); part='circle'
                        if lifted<1:
                            part='fade'; by=held(W,toward(W,SEAT)); Wl=[float(c) for c in W]
                            E=np.array([held(Wl,toward(Wl,[by[i]+(float(En[i])-by[i])*lifted for i in range(3)])) for En in E])
                        ticks[part]+=1; c=clear(W,E,TX,TZ,TR,TH)
                        least[part]=np.minimum(least[part],c.min(axis=0)); ins=(c<0).sum(axis=0)
                        insome[part]+=(ins>0); inall[part]+=(ins==len(E))
                    lastunder.append(N-lu)
        both=np.minimum(least['circle'],least['fade']); some=insome['circle']+insome['fade']
        ws=['IN AT SOME' if some[i]>0 else 'OUT' if both[i]>=GATE else 'OPEN' for i in range(T)]
        for x in ws: tot[x]+=1
        named=['%s %s (the least %+.2f mm; under 500 mm %+.2f, 500 to 560 mm %+.2f; in at some place on %d ticks, at every place on %d)'%(names[i],ws[i],both[i],least['circle'][i],least['fade'][i],some[i],inall['circle'][i]+inall['fade'][i]) for i in range(T) if ws[i]!='OUT']
        i0=int(np.argmin(np.where(np.array(ws)=='OUT',both,1e9))) if 'OUT' in ws else -1
        lines.append((o,k,hand))
        print('UNIT %s %d %s: the way %.1f mm, a reach of %d to %d ticks, %d ways; ticks with the wrist under 500 mm %d, 500 to 560 mm %d, at or past 560 mm %d; the wrist is last under 560 mm %d to %d ticks before the reach ends; ticks under 560 mm after a tick past it %d; ticks with no allowed place on the circle %d; %s; the other %d things OUT%s'%(o,k,hand,1000*d,N0,N1,ways,ticks['circle'],ticks['fade'],ticks['past'],min(lastunder),max(lastunder),back,noplace,'; '.join(named) if named else 'no thing IN or OPEN',sum(1 for x in ws if x=='OUT'),(', the nearest of them %s by %+.2f mm'%(names[i0],both[i0])) if i0>=0 else ''))
        sys.stdout.flush()
print('TOTAL: %d units; thing-words OUT %d, IN AT SOME %d, OPEN %d'%(units,tot['OUT'],tot['IN AT SOME'],tot['OPEN']))
