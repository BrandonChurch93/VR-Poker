import json,sys
d=json.load(open(sys.argv[1])); hz=d['hz']
rows=d['rows']
print(d['preset'],d['seed'],'ticks',d['ticks'],'ids played',len(set(r['id'] for r in rows)),'files',len(rows))
import collections
by=collections.defaultdict(list)
for r in rows: by[r['rank']].append(r)
for k in sorted(by, key=lambda x:(x is None,x)):
    v=sorted(by[k],key=lambda r:r['first'])
    for lim in (60,120,300,600,1200):
        pass
    print('rank',k,'files played',len(v),'ids',len(set(r['id'] for r in v)),'first s',[round(v[0]['first']/hz,1),v[0]['id']], 'within 30/60/120/300/600/1200 s:',[sum(1 for r in v if r['first']<=s*hz) for s in (30,60,120,300,600,1200)])
snd=sorted([r for r in rows if r['rank'] in (0,2,3)],key=lambda r:r['first'])
ids=collections.OrderedDict()
for r in snd: ids.setdefault(r['id'],r['first'])
print(' '.join(f"{i}@{round(t/hz)}" for i,t in ids.items()))
