import json,sys,statistics as st
from collections import defaultdict
def summ(path):
    d=json.load(open(path))
    out={'commit':d['commit'],'nights':d['nights']}
    for man in ('Vince','Donnie'):
        T=[t for t in d['turns'] if t['man']==man]
        o={}
        for kind in ('begins','ends','cut','over'):
            xs=sorted(T,key=lambda t:-t['deg']); xs=[t for t in xs if t['kind']==kind]
            if not xs: o[kind]=None; continue
            degs=[t['deg'] for t in xs]
            o[kind]=dict(n=len(xs),greatest=round(degs[0],1),at=f"{xs[0]['fromAction']} -> {xs[0]['toAction']} ({xs[0]['from']} -> {xs[0]['to']}), {xs[0]['bone']}, seed {xs[0]['seed']} tick {xs[0]['tick']}",middle=round(st.median(degs),1),over30=sum(1 for x in degs if x>30),over60=sum(1 for x in degs if x>60))
        ins=sorted(d['inside'][man],key=lambda x:-x['deg'])
        o['insideClips']=dict(greatest=round(ins[0]['deg'],1),clip=ins[0]['clip'],middle=round(st.median([x['deg'] for x in ins]),1))
        out[man]=o
    R=defaultdict(list)
    for r in d['reaches']: R[(r['man'],r['action'])].append(r)
    out['reaches']={}
    for (man,action),rs in sorted(R.items()):
        allw=[r for r in rs if r['atReach']]
        # Chips: only the rows whose thing is in the air 5 ticks or more are a throw; in the others the probe took a
        # stack of his that moved in one tick (which stack that is was not found out). Cards (a fold) move in one tick.
        w=[r for r in allw if r['thingKind']!='stack' or r['landedTick']-r['leftTick']>=5]
        tick=d['tickHz']
        out['reaches'][f'{man} {action}']=dict(n=len(rs),withThing=len(allw),read=len(w),
          kinds=sorted(set(r['thingKind'] for r in w)),
          leavesAtS=round(st.median([(r['leftTick']-r['since'])/tick for r in w]),2) if w else None,
          leavesRange=[min((r['leftTick']-r['since']) for r in w),max((r['leftTick']-r['since']) for r in w)] if w else None,
          landsAtS=round(st.median([(r['landedTick']-r['since'])/tick for r in w]),2) if w else None,
          reachAtS=round(st.median([(r['reachTick']-r['since'])/tick for r in rs]),2),
          reachMm=round(st.median([r['reachM'] for r in rs])*1000),
          handGoneAtLeavingMm=round(st.median([r['atLeaving']['handGoneM'] for r in w])*1000) if w else None,
          handToThingAtLeavingMm=round(st.median([r['atLeaving']['handToThingM'] for r in w])*1000) if w else None,
          handToThingAtReachMm=[round(min(r['atReach']['handToThingM'] for r in w)*1000),round(st.median([r['atReach']['handToThingM'] for r in w])*1000),round(max(r['atReach']['handToThingM'] for r in w)*1000)] if w else None,
          thingGoneAtReachMm=round(st.median([r['atReach']['thingGoneM'] for r in w])*1000) if w else None,
          whereAtReach=dict((k,sum(1 for r in w if r['atReach']['thingWhere']==k)) for k in set(r['atReach']['thingWhere'] for r in w)),
          hands=dict((h,sum(1 for r in rs if r['hand']==h)) for h in 'LR'))
    return out
if __name__=='__main__':
    for p in sys.argv[1:]:
        s=summ(p); print('==',p,s['commit'][:10],[n['ticks'] for n in s['nights']])
        for man in ('Vince','Donnie'):
            for k,v in s[man].items(): print(' ',man,k,v)
        for k,v in s['reaches'].items(): print(' ',k,v)
