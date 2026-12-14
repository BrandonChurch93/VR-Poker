import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
tu={(r['seed'],r['seat'],r['first']) for r in rows if r['kind']=='top_up'}
own={'ante':['ante'],'bet':['push a bet'],'call':['call','match the keys'],'deal':['deal','deal the draw','dealer draws'],'discard':['ask for cards','dealer draws'],'fold':['fold'],'gather':['gather the cards'],'pot':['pull in the pot'],'raise':['raise'],'take_back':['take stacks back'],'top_up':['top up']}
g=collections.defaultdict(set); d=collections.defaultdict(list); sh=collections.Counter(); n=0
for r in rows:
    if r['action'] in own[r['kind']]: continue
    n+=1; k=(r['seat'],r['kind'],r['action']); s=(r['seed'],r['seat'],r['first'])
    if s not in g[k]: sh[k]+= s in tu
    g[k].add(s); d[k].append(r['since']-r['first'])
for k in sorted(g): print(k,len(d[k]),'rows',len(g[k]),'stamps; with a top_up on the same count',sh[k],'; since-first',min(d[k]),'to',max(d[k]))
print(n,'rows',sum(len(v) for v in g.values()),'stamps')
