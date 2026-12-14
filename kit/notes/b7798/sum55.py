import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
c=collections.Counter((r['kind'],r['action']) for r in rows if r['kind']=='discard' or 'fold' in str(r['action']).lower())
for k,v in sorted(c.items(),key=lambda x:-x[1])[:8]: print(v,k)
kinds=collections.Counter(r['kind'] for r in rows); print(dict(kinds.most_common(12)))
f=[r for r in rows if r['seed']==5 and (r['kind']=='discard' or 'fold' in str(r['action']).lower())][:7]
for r in f: print({k:r[k] for k in ('seat','id','kind','action','since','first','known','nth','of')})
