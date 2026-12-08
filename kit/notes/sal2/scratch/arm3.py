import json, sys
lo, hi = int(sys.argv[1]), int(sys.argv[2])
for tier in ('rough','film'):
    A=json.load(open(f'arm3.arm.{tier}.json')); B=json.load(open(f'arm3.both.{tier}.json'))
    ra={r['age']:r for r in A['rows']}; rb={r['age']:r for r in B['rows']}
    print(f"\n{tier}: the thing {A['thing']} ({A['kind']}, {A['shape']} {A['size']}), his glass {A['glass']['id']} at {[round(x,4) for x in A['glass']['p']]} ({A['glass']['shape']} {A['glass']['size']}); finger points {ra[0]['fingers']['nV']}, palm points {ra[0]['palm']['nV']}; felt y {A['feltY']}")
    print("age | where | fingers in the thing, mm (bone; points over 1 mm): as it stands | cloned || palm in the thing, mm || fingers in his glass, mm (points over 1 mm) || lowest finger point over the felt, mm: as it stands | cloned || lowest palm point over the felt, mm")
    f=lambda x: '   -  ' if x is None or x<-1e6 else f'{x*1000:6.1f}'
    for a in range(lo,hi+1):
        x=ra[a]; y=rb[a]; fx=x['fingers']; fy=y['fingers']
        print(f"{a:4d} | {x['where']:5s} | {f(fx['tMax'])} ({fx['tBone'][:-2]:9s}; {fx['tOver']:4d}) | {f(fy['tMax'])} ({fy['tBone'][:-2]:9s}; {fy['tOver']:4d}) || {f(x['palm']['tMax'])} | {f(y['palm']['tMax'])} || {f(fx['gMax'])} ({fx['gOver']:3d}) | {f(fy['gMax'])} ({fy['gOver']:3d}) || {f(fx['fMin'])} | {f(fy['fMin'])} || {f(x['palm']['fMin'])}")
    for nm,R in (('as it stands',ra),('cloned',rb)):
        ages=[a for a in sorted(R) if a>=0]
        t=[(R[a]['fingers']['tMax'],a) for a in ages if R[a]['fingers']['tMax'] is not None and R[a]['fingers']['tMax']>-1e6]
        over=[a for a in ages if (R[a]['fingers']['tMax'] or -9)>0.001]
        g=max((R[a]['fingers']['gMax'],a) for a in ages); gp=max((R[a]['palm']['gMax'],a) for a in ages)
        gover=[a for a in ages if R[a]['fingers']['gMax']>0.001 or R[a]['palm']['gMax']>0.001]
        pover=[a for a in ages if (R[a]['palm']['tMax'] or -9)>0.001]
        OV=[a for a in ages if a<136]; fm=min((R[a]['fingers']['fMin'],a) for a in OV if R[a]['fingers']['fMin'] is not None); pm=min((R[a]['palm']['fMin'],a) for a in OV if R[a]['palm']['fMin'] is not None); funder=[a for a in OV if (R[a]['fingers']['fMin'] if R[a]['fingers']['fMin'] is not None else 9)<-0.001]; punder=[a for a in OV if (R[a]['palm']['fMin'] if R[a]['palm']['fMin'] is not None else 9)<-0.001]
        def runs(L):
            out=[]; 
            for a in L:
                if out and a==out[-1][1]+1: out[-1][1]=a
                else: out.append([a,a])
            return ', '.join(f'{p}' if p==q else f'{p}-{q}' for p,q in out)
        mt=max(t)
        print(f"  {nm}: fingers deepest in the thing {mt[0]*1000:.1f} mm (age {mt[1]}); ages with a finger point over 1 mm in it: {len(over)}: {runs(over)}; palm over 1 mm in it: {len(pover)}: {runs(pover)}")
        print(f"  {nm}: his glass: fingers nearest/deepest {g[0]*1000:.1f} mm (age {g[1]}), palm {gp[0]*1000:.1f} mm (age {gp[1]}); ages with a point over 1 mm in it: {len(gover)}: {runs(gover)}; the felt, ages 0 to 135 (while he is over the table), points within the table's radius: lowest finger point {fm[0]*1000:.1f} mm (age {fm[1]}), ages with a finger point over 1 mm under it: {len(funder)}: {runs(funder)}; palm {pm[0]*1000:.1f} mm (age {pm[1]}), ages: {len(punder)}: {runs(punder)}")
