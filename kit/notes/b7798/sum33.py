# After 45.342: a thing that flies comes down short of its end at the height of the pile's top AT ITS END and slides the last way at that height (cards.ts l.202, l.203, l.224).
# By sum, weak: sum19's pieces (the test's fifteen on 8f1ae744's places, three men on one count, 3 counts between a man's pieces), the pile read each count from what has landed.
# For each stack: at the first count of its slide, at its middle count and at its last count before rest: its foot (the pile's height under its END then) against the highest
# top of a landed stack whose outline holds its MIDDLE where it is then. "Over nothing": the foot 3 mm or more over that top.
import math,sys
sys.argv=['x']; import sum19 as S
TH=S.TH; picks=S.PICKS["8f1ae744 (FORM A at 400)"]; ps=S.pieces(picks,3); order=sorted(range(15),key=lambda k:(ps[k]['end'],ps[k]['key']))
def lying_at(tick):
    lying=[]
    for k in order:
        p=ps[k]
        if p['end']<=tick: lying.append((S.rect(p['t'][0],p['t'][1],p['y1']),1+max([L for (Rq,L) in lying if S.inside(Rq,*p['t'])],default=0)))
    return lying
FINAL={}
_l=[]
for k in order:
    p=ps[k]; lv=1+max([L for (Rq,L) in _l if S.inside(Rq,*p['t'])],default=0); _l.append((S.rect(p['t'][0],p['t'][1],p['y1']),lv)); FINAL[k]=lv
rows=[]; SEATS=["Donnie","Vince","Sal"]
for k,p in enumerate(ps):
    worst=(0,None)
    for name,n in (("first",p['fly']),("middle",p['fly']+8),("last",p['fly']+16)):
        tick=p['T0']+n; L=lying_at(tick); s=(n-p['fly'])/17; e=1-(1-s)**2; x=p['l'][0]+(p['t'][0]-p['l'][0])*e; z=p['l'][1]+(p['t'][1]-p['l'][1])*e
        foot=max([lv for (Rq,lv) in L if S.inside(Rq,*p['t'])],default=0)*TH; here=max([lv for (Rq,lv) in L if S.inside(Rq,x,z)],default=0)*TH
        gap=(foot-here)*1000
        if gap>worst[0]: worst=(gap,name,round(foot*1000),round(here*1000),round(math.hypot(x-p['t'][0],z-p['t'][1])*1000,1))
    endlev=FINAL[k]
    rows.append((worst[0],SEATS[p['man']],p['key'][1],endlev,worst))
over=[r for r in rows if r[0]>=3]
print(f"stacks with an end level over 1: {sum(1 for r in rows if r[3]>1)} of 15; sliding with the foot 3 mm or more over what lies under their middle: {len(over)}; by mm: {sorted(round(r[0]) for r in over)}")
for r in sorted(rows,reverse=True): print(f"  {r[1]:6s} {r[2]:2d}: end level {r[3]}; worst {r[4]}")
print("sm, the slide's length (mm):",sorted(round(math.hypot(p['l'][0]-p['t'][0],p['l'][1]-p['t'][1])*1000) for p in ps))
# ADDED after the first print (kept as sum33.first.out.txt; its "end level" column was wrong where two stacks rest on one count: set right above by FINAL). NOT FORECAST:
# the pile under its END is read each count (l.202), so a stack's height STEPS on the count a stack lands under its end. Counted: such steps while it flies or slides.
def steps(men):
    out=[]
    for k,p in enumerate(ps):
        if p['man'] not in men: continue
        prev=None
        for n in range(1,p['fly']+17):
            tick=p['T0']+n; L=[(Rq,lv) for (Rq,lv),kk in zip(lying_at_all(tick),landed(tick)) if ps[kk]['man'] in men]
            # levels among the men taken alone
            lv2=[]; 
            for (Rq,_),kk in zip(lying_at_all(tick),landed(tick)):
                if ps[kk]['man'] in men: lv2.append((Rq,1+max([l for (r,l) in lv2 if S.inside(r,*ps[kk]['t'])],default=0)))
            foot=max([lv for (Rq,lv) in lv2 if S.inside(Rq,*p['t'])],default=0)
            if prev is not None and foot>prev: out.append((SEATS[p['man']],p['key'][1],"slide" if n>=p['fly'] else "flight",tick,(foot-prev)*6))
            prev=foot
    return out
def landed(tick): return [k for k in order if ps[k]['end']<=tick]
def lying_at_all(tick): return lying_at(tick)
for name,men in (("three men on one count (the test's case)",(0,1,2)),("Donnie alone",(0,)),("Vince alone",(1,)),("Sal alone",(2,))):
    st=steps(men); sl=[x for x in st if x[2]=="slide"]
    print(f"{name}: steps of height on one count: {len(st)} ({len(sl)} in a slide, {len(st)-len(sl)} in a flight); sizes mm {sorted(set(x[4] for x in st))}; stacks stepped {len(set((x[0],x[1]) for x in st))}")
    for x in st[:4]: print("     ",x)
