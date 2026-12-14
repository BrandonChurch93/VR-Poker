# 45.489 (a): men's stamps of kind ante, bet, call, raise in the kept dump: stamps by kind and by "of".
import json,collections
st={}
for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'):
    r=json.loads(l)
    if r['kind'] in ('ante','bet','call','raise'): st.setdefault((r['seed'],r['seat'],r['kind'],r['first']),[]).append(r)
c=collections.Counter((k[2],v[0]['of'],len(v)) for k,v in st.items())
by=collections.defaultdict(dict)
for (kind,of,n),m in sorted(c.items()): by[kind][(of,n)]=m
for kind in ('ante','bet','call','raise'): print(kind, sum(by[kind].values()), 'stamps; (of, rows): count', by[kind])
print('all', len(st), 'stamps;', sum(len(v) for v in st.values()), 'rows; seats', dict(collections.Counter(k[1] for k in st)))
