# 45.379's count, named and forecast there first. BY FILE, zero starts: my kept dump of Dec 11 (the stamps of 24 nights on 0743e0b4, the list read).
# The kinds of move, and for each kind of a man's push how many moves carry each count of pieces (the rows of one seed, seat, kind and first tick; "of" beside it).
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
print('rows',len(rows),'; kinds',dict(collections.Counter(r['kind'] for r in rows)))
M=collections.OrderedDict()
for r in rows: M.setdefault((r['seed'],r['seat'],r['kind'],r['first']),[]).append(r)
by=collections.defaultdict(collections.Counter); ofs=collections.defaultdict(collections.Counter)
for (seed,seat,kind,first),v in M.items():
    if v[0]['id'].startswith('stack'): by[kind][len(v)]+=1; ofs[kind][v[0].get('of')]+=1
for kind in by:
    print(kind,': moves',sum(by[kind].values()),'; by pieces',dict(sorted(by[kind].items())),'; by "of"',dict(sorted(ofs[kind].items(),key=lambda x:(x[0] is None,x[0]))))
push=[k for k in by if k not in('pot','take_back','top_up')]
tot=collections.Counter()
for k in push: tot.update(by[k])
n=sum(tot.values())
print('a man\'s pushes (kinds',push,'):',n,'; by pieces',dict(sorted(tot.items())),'; of five',tot.get(5,0),'; in 100: of 1 %.0f, of 2 %.0f'%(100*tot.get(1,0)/n,100*tot.get(2,0)/n))
five=[(k,len(v)) for k,v in M.items() if v[0]['id'].startswith('stack') and k[2] in push and len(v)==5]
print('moves of five:',[k for k,_ in five][:12])
