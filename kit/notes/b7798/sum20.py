# B7798, the way OUT (place 1, money.ts potTo l.313 to l.351): the pot of the test's fifteen as the way in laid it, all fifteen to ONE man. By sum, weak.
# No engine, no vitest, no line of the repo run. sum19's own outlines, clipped area and way (cards.ts startPath, pathAt written again). TAKEN: no scatter on
# the piles; he holds ten (five on each pile) when the pot comes; "under its middle"; the pot's levels as sum19 lays them (gap 3).
import math,sys
sys.argv=['x']; import sum19 as S
TH=S.TH; SEATS=("Donnie","Vince","Sal")
def pot_of(picks):
    ps=S.pieces(picks,3); order=sorted(range(15),key=lambda k:(ps[k]['end'],ps[k]['key'])); lying=[]
    for k in order:
        p=ps[k]; R=S.rect(p['t'][0],p['t'][1],p['y1']); lev=1+max([L for (Rq,L,_) in lying if S.inside(Rq,*p['t'])],default=0); lying.append((R,lev,k))
    return [dict(id=f"stack.{SEATS[ps[k]['man']]}.{ps[k]['key'][1]}",x=ps[k]['t'][0],z=ps[k]['t'][1],yaw=ps[k]['y1'],lev=lev,R=R) for (R,lev,k) in lying]
def out(picks,man,gapc=3):
    pot=sorted(pot_of(picks),key=lambda t:t['id'])           # l.321: by worth (all 1), then by id as a string
    piles=S.PILES[man]; have=[5,5]; sends=[]
    for n,t in enumerate(pot):                               # l.333: the pile with the fewer, the lower index on a tie
        pile=0 if have[0]<=have[1] else 1; have[pile]+=1; sends.append((t,pile,n))
    go=sorted(sends,key=lambda s:(-s[0]['lev'],s[2]))        # l.347: the highest first; l.348: 3 counts apart
    ps=[]
    for k,(t,pile,n) in enumerate(go):
        tx,tz,deg=piles[pile]; far=math.hypot(tx-t['x'],tz-t['z']); sm=min(0.07,0.4*far); fly=max(1,round(60*max(0.22,(far-sm)*0.55))); T0=gapc*k
        ps.append(dict(t=t,pile=pile,T0=T0,fly=fly,end=T0+fly+17,f=(t['x'],t['lev']*TH-TH/2,t['z']),to=(tx,tz),l=(tx-(tx-t['x'])/far*sm,tz-(tz-t['z'])/far*sm),y0=t['yaw'],y1=math.radians(deg),arc=0.12*far+0.02))
    rest=[[S.rect(piles[i][0],piles[i][1],math.radians(piles[i][2])),5] for i in (0,1)]   # his two piles: outline and how many lie
    inpot=set(); inpile=set(); inm=set(); cp=0; cq=0
    for tick in range(1,max(p['end'] for p in ps)+1):
        for p in ps:
            if p['end']==tick: rest[p['pile']][1]+=1; p['lies']=rest[p['pile']][1]
        seen=[]
        for k,p in enumerate(ps):
            n=tick-p['T0']
            if n<=0 or tick>=p['end']: continue
            under=rest[p['pile']][1]*TH
            if n<p['fly']:
                s=n/p['fly']; x=p['f'][0]+(p['l'][0]-p['f'][0])*s; z=p['f'][2]+(p['l'][1]-p['f'][2])*s
                y=max(TH/2,p['f'][1]+(TH/2+under-p['f'][1])*s+p['arc']*4*s*(1-s)); yaw=p['y0']+(p['y1']-p['y0'])*s
            else:
                s=(n-p['fly'])/17; e=1-(1-s)**2; x=p['l'][0]+(p['to'][0]-p['l'][0])*e; z=p['l'][1]+(p['to'][1]-p['l'][1])*e; y=TH/2+under; yaw=p['y1']
            seen.append((k,S.rect(x,z,yaw),y))
        for a,(k,R,y) in enumerate(seen):
            h1=h2=False
            for k2,q in enumerate(ps):       # the pot's pieces that still lie (their way not begun)
                if tick<=q['T0'] and TH-abs(y-q['f'][1])>0.001 and S.cut(R,q['t']['R'])>1e-6: inpot.add((k,k2)); h1=True
            for i in (0,1):                  # his piles: every level that lies there
                for L in range(1,rest[i][1]+1):
                    if TH-abs(y-(L*TH-TH/2))>0.001 and S.cut(R,rest[i][0])>1e-6: inpile.add((k,i,L)); h2=True
            cp+=h1; cq+=h2
            for (k2,R2,y2) in seen[:a]:
                if TH-abs(y-y2)>0.001 and S.cut(R,R2)>1e-6: inm.add((k2,k))
    own=sum(1 for (k,i,L) in inpile if i==ps[k]['pile'])
    return f"in a piece that lies in the pot {len(inpot):2} pairs ({cp} piece-counts); in a stack of his piles {len(inpile):2} ({cq} piece-counts; of the pile it goes to {own}, of the other {len(inpile)-own}); both on their way {len(inm):2} of 105; the last lands on count {max(p['end'] for p in ps)}; his piles then {rest[0][1]} and {rest[1][1]} high"
if __name__=="__main__":
    for name,picks in S.PICKS.items():
        print(name)
        for man in (0,1,2):
            print(f"  all fifteen to {SEATS[man]:6}: {out(picks,man)}")
    print("THE GAP on the way out, 8f1ae744's places, to Donnie:")
    for gapc in (3,6,12,20): print(f"  gap {gapc:2}: {out(S.PICKS['8f1ae744 (FORM A at 400)'],0,gapc)}")
