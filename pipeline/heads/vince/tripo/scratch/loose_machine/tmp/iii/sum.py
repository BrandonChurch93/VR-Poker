import json, statistics as s
d=json.load(open('/tmp/vh/iii/counted_7aed.json'))
for k,v in d.items():
    for label,rows in (('old rule, all',v),('not at rest too',[r for r in v if not r['atRestToo']]),('three-ray rule',[r for r in v if r['threeRays']])):
        dep=[r['depthMm'] for r in rows]
        if not dep: print(k,label,0); continue
        sf=[r['skinInFrontMm'] for r in rows if r['skinInFrontMm'] is not None]
        print(k,label,len(rows),'deepest %.2f median %.2f >0.2: %d'%(max(dep),s.median(dep),sum(x>0.2 for x in dep)), {p:sum(r['part']==p for r in rows) for p in sorted(set(r['part'] for r in rows))},
          'nearest is lining for',sum(r['toLiningMm']<r['toSkinMm'] for r in rows),'skin in front min %.1f max %.1f mm'%(min(sf),max(sf)) if sf else '', 'none in front',sum(r['skinInFrontMm'] is None for r in rows))
