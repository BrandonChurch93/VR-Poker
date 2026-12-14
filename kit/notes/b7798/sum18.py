# B7798 5 (xiii): THE WORLD'S WAY (a) of a piece to the pot, tick by tick, and the pairs "a piece on its way in another piece". By sum, weak.
# No engine, no vitest, no line of the repo run. The way is cards.ts startPath (l.96 to l.159) and pathAt (l.179 to l.228) written again here;
# the places are sum16's cast (its own model of the ends: 3 counts apart, the men a hundredth apart). TAKEN: no scatter on the piles (4 mm at most),
# the felt at height 0, a level 6 mm, "under its middle" as sum16's lvl, all three men push on tick 0.
import io,contextlib,math
src=open('/dev/shm/b7782/sum16.py').read().replace('if __name__=="__main__":','if False:')
a='held.add(pick)'; assert src.count(a)==1; src=src.replace(a,'held.add(pick); PICKS.append(pick)')
G={'PICKS':[]}
with contextlib.redirect_stdout(io.StringIO()): exec(src,G)
place,corners,holds,sat,cast,fifteen,SEED=(G[k] for k in ('place','corners','holds','sat','cast','fifteen','SEED'))
H=0.006; HZ=60
SPOTS={"Donnie":[((0.343,0.007),90),((0.388,0.07),104)],"Vince":[((-0.395,0.026),90),((-0.35,0.088),105)],"Sal":[((-0.276,-0.323),0),((-0.23,-0.26),14)]}  # layout.ts l.304, l.305; l.290, l.291; l.271, l.272
TAKE=[14,12,13,10,11]
def paths(picks):
    out=[]
    for mi,man in enumerate(("Donnie","Vince","Sal")):
        for i,m in enumerate(TAKE):
            (fx,fz),yd=SPOTS[man][m%2]; fy=(m//2+0.5)*H
            x,z,yaw=place(SEED,picks[mi*5+i]); far=math.hypot(x-fx,z-fz)
            slideM=min(0.07,far*0.4); ux,uz=(x-fx)/far,(z-fz)/far
            out.append(dict(id=(mi,m),t0=3*i,fly=max(1,round(max(0.22,(far-slideM)*0.55)*HZ)),slide=max(1,round(0.28*HZ)),frm=(fx,fy,fz),land=(x-ux*slideM,z-uz*slideM),to=(x,z),yaw0=math.radians(yd),yaw1=yaw,arc=0.12*far+0.02,far=far))
    return out
def topmid(lain,x,z): return max([l for (q,qo,l) in lain if holds(q,x,z)],default=0)
def topout(lain,po): return max([l for (q,qo,l) in lain if sat(po,qo)],default=0)
def at(p,tick,lain,variant):
    n=tick-p['t0']
    if n<=0: return None
    pile=topmid(lain,*p['to'])*H; topY=H/2+pile; fly,slide=p['fly'],p['slide']
    if n<fly:
        s=n/fly; x=p['frm'][0]+(p['land'][0]-p['frm'][0])*s; z=p['frm'][2]+(p['land'][1]-p['frm'][2])*s
        endY=max(H/2,topY) if pile>0 else H/2
        y=max(H/2,p['frm'][1]+(endY-p['frm'][1])*s+p['arc']*4*s*(1-s)); yaw=p['yaw0']+(p['yaw1']-p['yaw0'])*s; part='fly'
    elif n<fly+slide:
        s=(n-fly)/slide; e=1-(1-s)*(1-s); x=p['land'][0]+(p['to'][0]-p['land'][0])*e; z=p['land'][1]+(p['to'][1]-p['land'][1])*e
        y=max(H/2,topY) if pile>0 else H/2; yaw=p['yaw1']; part='slide'
    else: return 'done'
    if variant=='slide line' and part=='slide': y=max(y,H/2+topmid(lain,x,z)*H)
    if variant=='both lines': y=max(y,H/2+topmid(lain,x,z)*H)
    if variant=='by outline': y=max(y,H/2+topout(lain,corners(x,z,yaw))*H)
    return (x,y,z,yaw,part)
def run(picks,variant):
    ps=paths(picks); lain=[]; done=set(); pl=set(); pm=set(); ticks_l=0; deep=0.0; parts={'fly':0,'slide':0}; rise=0.0; last={}; same=0; seen=set()
    for tick in range(0,400):
        now=[]
        for k,p in enumerate(ps):  # first what comes to lie on this count, in the list's order; then the places drawn, read from the list as it then is
            if k not in done and tick-p['t0']>=p['fly']+p['slide']:
                x,z=p['to']; pg=(x,z,p['yaw1']); lain.append((pg,corners(*pg),1+topmid(lain,x,z))); done.add(k)
        for k,p in enumerate(ps):
            if k in done: continue
            r=at(p,tick,lain,variant)
            if r: now.append((k,r))
        for k,(x,y,z,yaw,part) in now:
            if k in last: rise=max(rise,abs(y-last[k]))
            last[k]=y
            po=corners(x,z,yaw); hit=False
            for j,(q,qo,l) in enumerate(lain):
                d=H-abs(y-(l-0.5)*H)
                if d>0.001 and sat(po,qo): pl.add((k,j)); hit=True; deep=max(deep,d)
            if hit: ticks_l+=1; parts[part]+=1
            for k2,(x2,y2,z2,yaw2,part2) in now:
                if k2<k and H-abs(y-y2)>0.001 and sat(po,corners(x2,z2,yaw2)): pm.add((k2,k)); same+=(ps[k]["id"][0]==ps[k2]["id"][0] and (k2,k) not in seen); seen.add((k2,k))
        if len(done)==len(ps): break
    L=[x[2] for x in lain]; rest=sum(1 for i in range(len(lain)) for j in range(i) if L[i]==L[j] and sat(lain[i][1],lain[j][1]))
    return f"way-in-lain pairs {len(pl):3}, piece-counts {ticks_l:3} (in the flight {parts['fly']}, in the slide {parts['slide']}), deepest {deep*1000:.1f} mm; both on their way {len(pm):2} of 105 (of one man's push {same} of 30); at rest in one another {rest:2}; levels {max(L)}; last lands on count {tick}; greatest step in height {rise*1000:.1f} mm"
if __name__=="__main__":
    for name,rule in (("bad9bef0 as typed","bad9"),("8f1ae744 (FORM A at 400)","A400"),("LOWEST","A400low")):
        G['PICKS'].clear(); cast(fifteen,[],rule,"as sent"); picks=list(G['PICKS'])
        print(f"{name}: the test's fifteen, three men on one count; places {picks}")
        for v in ("as the lines stand","slide line","both lines","by outline"):
            print(f"  {v:18}: {run(picks,v)}")
