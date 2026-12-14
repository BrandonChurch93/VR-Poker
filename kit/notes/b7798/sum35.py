# 45.350's sum, its forecast made whole in 45.352, both pushed first. By sum, weak, one road, zero starts; no engine, no line of the repo run.
# A pot whose pieces all leave on ONE count and go alone (45.349's case, the wait of 4 counts run out): the fifteen of 8f1ae744's places, all to one man.
# The world's side as sum20 has it (the highest first, 3 counts apart, a flight and a slide of 17). The drawn side as handsteps.ts l.244 to l.257, l.297 to l.307:
# stands till count 4, then a straight line from where it lay to move.to in max(12, ceil(2 x far / 0.05)) counts, e = 1 - (1 - u)^2; landed at move.to after.
# move.to (onmove.ts l.31): the pile's spot at the height of the pile's top as the WORLD has it on that count (things on a way not counted).
# Once its own world's path is done it is drawn where it lies. TAKEN: no scatter on the piles; he holds ten (five on each pile); the turn goes with e.
import math,sys
sys.argv=['x']; import sum19 as S, sum20 as P
TH=S.TH; K=4
def run(picks,man):
    pot=sorted(P.pot_of(picks),key=lambda t:t['id']); piles=S.PILES[man]; have=[5,5]; sends=[]
    for n,t in enumerate(pot):
        pile=0 if have[0]<=have[1] else 1; have[pile]+=1; sends.append((t,pile,n))
    go=sorted(sends,key=lambda s:(-s[0]['lev'],s[2])); ps=[]
    for k,(t,pile,n) in enumerate(go):
        tx,tz,deg=piles[pile]; far=math.hypot(tx-t['x'],tz-t['z']); sm=min(0.07,0.4*far); fly=max(1,round(60*max(0.22,(far-sm)*0.55)))
        ps.append(dict(pile=pile,endw=3*k+fly+17,f=(t['x'],t['lev']*TH-TH/2,t['z']),to=(tx,tz),y0=t['yaw'],y1=math.radians(deg)))
    rectp=[S.rect(piles[i][0],piles[i][1],math.radians(piles[i][2])) for i in (0,1)]
    both_go=set(); both_landed=set(); go_in_landed=set(); in_pile=set(); span=[None,None]; most=0; lands=[]
    for tick in range(1,max(p['endw'] for p in ps)+1):
        lying=[5+sum(1 for q in ps if q['pile']==i and q['endw']<=tick) for i in (0,1)]
        seen=[]
        for k,p in enumerate(ps):
            if tick>=p['endw'] or tick<K: continue          # at rest in the world, or standing in the pot yet
            to=(p['to'][0],TH/2+lying[p['pile']]*TH,p['to'][1]); far3=math.dist(p['f'],to); ticks=max(12,math.ceil(2*far3/0.05)); n=tick-K
            if n>=ticks:
                seen.append((k,'landed',S.rect(to[0],to[2],p['y1']),to[1]))
                if 'drawnland' not in p: p['drawnland']=tick; lands.append(tick)
            else:
                u=n/ticks; e=1-(1-u)**2; seen.append((k,'goes',S.rect(p['f'][0]+(to[0]-p['f'][0])*e,p['f'][2]+(to[2]-p['f'][2])*e,p['y0']+(p['y1']-p['y0'])*e),p['f'][1]+(to[1]-p['f'][1])*e))
        nb=0
        for a,(k,part,R,y) in enumerate(seen):
            if part=='goes':
                for i in (0,1):
                    for L in range(1,lying[i]+1):
                        if TH-abs(y-(L*TH-TH/2))>0.001 and S.cut(R,rectp[i])>1e-6: in_pile.add((k,i,L))
            for (k2,part2,R2,y2) in seen[:a]:
                if TH-abs(y-y2)>0.001 and S.cut(R,R2)>1e-6:
                    if part=='goes' and part2=='goes': both_go.add((k2,k))
                    elif part=='landed' and part2=='landed': both_landed.add((k2,k)); nb+=1
                    else: go_in_landed.add((k2,k))
        if nb:
            span[0]=span[0] or tick; span[1]=tick; most=max(most,nb)
    return (f"both going, in one another {len(both_go)} of 105; both drawn landed, in one another {len(both_landed)} of 105 (counts {span[0]} to {span[1]}; the most on one count {most}); "
            f"one going in one drawn landed {len(go_in_landed)}; a going piece in a lying stack of his piles {len(in_pile)}; drawn landed at counts {min(lands)} to {max(lands)}; the world's rests {min(p['endw'] for p in ps)} to {max(p['endw'] for p in ps)}")
picks=S.PICKS["8f1ae744 (FORM A at 400)"]
for man in (0,1,2): print(f"all fifteen to {P.SEATS[man]:6}: {run(picks,man)}")
