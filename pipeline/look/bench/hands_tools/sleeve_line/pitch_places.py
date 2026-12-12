# pitch_places.py: BY FILE and BY RECORD, A SUM OF MINE ON BALLS (nothing ran in the game, nothing posed; B6599 (4)):
# at each of the 20 list places read with both hands, each hand, with the grasp's wrist WHERE IT IS (the forecast's
# model: places_forecast.py), the forearm's line is tipped up about the wrist on its own heading, 0.25 deg a step
# to 90 deg, and the six balls of the sum are set against the player's glass, the ashtray and his roll.
#   TODAY'S LINE (BY FILE, sleeve.ts): the wrist is past the two bones (0.56 m), so elbowFor gives off(seat): the
#   forearm runs from the wrist toward the elbow by the seat (elbowOf), brought to its own side (held).
#   THE HAND'S OWN LINE (BY FILE, poses.ts reachTurn, grips.ts: a bought thing is taken "over", palm down, the
#   fingers from the shoulder toward the thing, tipped up 0.15 rad): taken as straight back from the fingers.
#   THE LEFT HAND is the right hand's mirror (by file: sideX).
# A sum on balls is no word on the sleeve (B6545 (1)); along the line the balls do not stand for the cloth
# (B6555 (1)): the cuff's hem by the wrist and the cloth past 294 mm along are NOT in the sum.
import json,math,re,sys,io,contextlib
src=open('/tmp/wp/fo45/places_forecast.py').read(); cut=src.index("st1=[]")
with contextlib.redirect_stdout(io.StringIO()): exec(src[:cut])
EYE=cfg['seat']['eyeHeightM']; TOPM=EYE-0.205; HEAD=(0.0,EYE,RAD+0.3); END=0.52; BAR=14.0; PITCH=0.15
read=[e for e in json.load(open('/tmp/wp/fo44/places.json'))['read'] if e[2]=='both']
def find(kind,x,z):
    for t in things:
        if t[1]==kind and abs(t[2]-x)<1e-9 and abs(t[3]-z)<1e-9: return t
    raise SystemExit('no %s at %g, %g in the layout'%(kind,x,z))
glass=[t for t in things if t[0]=='glass.You'][0]; ash=[t for t in things if t[1]=='ashtray']; assert len(ash)==1
roll=find('roll',-0.172,0.292)
NAMED=[('glass.You',glass),('the ashtray',ash[0]),('his roll',roll)]
def clear_of(W,a,t,sx):
    name,k,x,z,r,h=t; x=sx*x; best=1e9
    for al,R in BALLS:
        c=[W[i]+al*a[i] for i in range(3)]
        best=min(best,math.hypot(max(math.hypot(c[0]-x,c[2]-z)-r,0),max(c[1]-(H+h),0))-R)
    return 1000*best
def line(az,el): return (math.cos(el)*math.sin(az),math.sin(el),math.cos(el)*math.cos(az))
def least(W,az,el0,ts,sx,bar):
    """The least pitch at or over today's with every thing of ts clear by bar; and the best there is."""
    k=0; best=(-1e9,None)
    while True:
        el=el0+math.radians(0.25*k)
        if el>math.radians(90)+1e-9: return None,best
        c=min(clear_of(W,line(az,el),t,sx) for t in ts)
        if c>best[0]: best=(c,math.degrees(el))
        if c>=bar: return math.degrees(el),best
        k+=1
print('THE FOREARM TIPPED UP ABOUT THE WRIST, BY A SUM ON BALLS: %d places, both hands, %d units; the bar %.0f mm; the three things: glass.You [%g, %g] (%.0f mm round, %.0f high), the ashtray [%g, %g] (%.0f, %.0f), his roll [%g, %g] (%.0f, %.0f)'%(len(read),2*len(read),BAR,glass[2],glass[3],2000*glass[4],1000*glass[5],ash[0][2],ash[0][3],2000*ash[0][4],1000*ash[0][5],roll[2],roll[3],2000*roll[4],1000*roll[5]))
for o,k,w in read:
    p=places[o][k-1]; st=STEP[o]; yw=math.radians(p[2]); P0=(p[0]+st*math.cos(yw),p[1]-st*math.sin(yw))
    for hand,sx in (('right',1),('left',-1)):
        r=model(o,P0,sx)
        if not r['ok']: print('UNIT %s %d %s: the wrist inside the two bones: NOT RECKONED'%(o,k,hand)); continue
        # the model reckons a left hand in the room as it is; the pitch sweep is done in the mirror, the right hand's room
        W=(sx*r['W'][0],r['W'][1],r['W'][2]); az=math.radians(sx*r['az']); el0=math.radians(r['el']); S=sh(1)
        today={n:clear_of(W,line(az,el0),t,sx) for n,t in NAMED}
        chk=max(abs(today[n]-r['out'][t[0]]) for n,t in NAMED)
        hh=(sx*P0[0]-S[0],P0[1]-S[2]); L=math.hypot(*hh); back=(-hh[0]/L*math.cos(PITCH),-math.sin(PITCH),-hh[1]/L*math.cos(PITCH))
        bend=lambda el: math.degrees(math.acos(max(-1,min(1,sum(back[i]*line(az,el)[i] for i in range(3))))))
        e0,b0=least(W,az,el0,[t for n,t in NAMED],sx,0.0); e14,b14=least(W,az,el0,[t for n,t in NAMED],sx,BAR)
        eall,ball=least(W,az,el0,things,sx,BAR)
        per=[]
        for n,t in NAMED:
            x14,bb=least(W,az,el0,[t],sx,BAR); per.append('%s today %+.1f mm, to 14 mm %s'%(n,today[n],('%.2f deg'%x14) if x14 is not None else 'NONE to 90 deg (the most %+.1f mm at %.2f deg)'%bb))
        def at(el):
            a=line(az,math.radians(el)); E=[W[i]+0.26*a[i] for i in range(3)]; C=[W[i]+END*a[i] for i in range(3)]
            return 'the elbow %.1f mm higher, %.1f mm over the top (%s the line 255.0 mm over the top that elbowFor holds it under), %.1f mm from the shoulder (the upper arm 300.0); the wrist bent %.1f deg (today %.1f; the drawn line\'s bar 75); the straight sleeve\'s end %.1f mm over the top, %.1f mm from the eyes'%(260*(math.sin(math.radians(el))-math.sin(el0)),1000*(E[1]-H),'OVER' if E[1]>TOPM else 'under',1000*math.dist(E,S),bend(math.radians(el)),bend(el0),1000*(C[1]-H),1000*math.dist(C,HEAD))
        print('UNIT %s %d %s: the wrist %.1f mm from the shoulder, %.1f mm over the top; today the forearm %.2f deg up%s (the sum against the model\'s own %.2f mm apart); %s; ALL THREE to 0 mm: %s; ALL THREE to 14 mm: %s; EVERY STANDING THING (%d) to 14 mm: %s'%(o,k,hand,1000*r['d'],1000*(W[1]-H),math.degrees(el0),', HELD to its own side' if r['held'] else '',chk,'; '.join(per),('%.2f deg'%e0) if e0 is not None else 'NONE to 90 deg',('%.2f deg: %s'%(e14,at(e14))) if e14 is not None else 'NONE to 90 deg (the most %+.1f mm at %.2f deg)'%b14,len(things),('%.2f deg'%eall) if eall is not None else 'NONE to 90 deg (the most %+.1f mm at %.2f deg)'%ball))
