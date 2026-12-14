import json,collections
c=collections.Counter(); g=collections.defaultdict(set); a=collections.Counter()
for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'):
    r=json.loads(l)
    if r['action']=='idle': c[r['kind']]+=1; g[r['kind']].add((r['seed'],r['seat'],r['first'])); a[(r['seat'],r['since']-r['first'])]+=1
for k,v in c.most_common(): print(k,v,'rows;',len(g[k]),'stamps')
print(sum(c.values()),'idle rows'); print(sorted(a.items()))
