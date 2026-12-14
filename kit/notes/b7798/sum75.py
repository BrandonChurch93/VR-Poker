# 45.539 (c): a second road for sum74's 7,199 and 410. Writes nothing but its print.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
pot=[r for r in rows if r['kind']=='pot']
print('pot rows',len(pot),'; by owner in the id:',dict(collections.Counter(r['id'].split('.')[1] if r['id'].startswith('stack.') else r['id'].split('.')[0] for r in pot)))
print('pot rows by the seat that takes:',dict(collections.Counter(r['seat'] for r in pot)))
g=collections.defaultdict(set)
for r in pot: g[(r['seed'],r['first'])].add(r['id'])
v=sorted(len(x) for x in g.values()); print('pots by ids distinct:',len(v),'least',v[0],'middle',v[len(v)//2],'greatest',v[-1],'; sum',sum(v))
d=collections.defaultdict(set)
for r in rows:
    if r['kind']=='deal': d[(r['seed'],r['first'])].add(r['id'])
print('deal groups (seed, first):',len(d),'; cards in all',sum(len(x) for x in d.values()),'; by 15 cards a hand of three men:',sum(len(x) for x in d.values())/15)
ga=collections.Counter((r['seed'],r['first']) for r in rows if r['kind']=='gather'); print('gather groups:',len(ga))
an=collections.Counter(r['kind'] for r in rows if r['kind']=='ante'); print('ante pieces',sum(an.values()),'; by 3 men a hand (one piece each?):',sum(an.values())/3)
