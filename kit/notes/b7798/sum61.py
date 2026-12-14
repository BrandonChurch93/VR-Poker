import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
tu=collections.defaultdict(set); ofs=collections.Counter()
seen=set()
for r in rows:
    if r['kind']=='top_up':
        s=(r['seed'],r['seat'],r['first']); tu[r['seat']].add(s)
        if s not in seen: seen.add(s); ofs[r['of']]+=1
pay=collections.defaultdict(set)
for r in rows:
    if r['kind'] in('ante','bet','call','raise'):
        s=(r['seed'],r['seat'],r['first'])
        if s in tu[r['seat']]: pay[(r['seat'],'top up' if r['action']=='top up' else 'own')].add((s,r['kind']))
for st in sorted(tu):
    w={s for (s,k) in pay[(st,'top up')]}|{s for (s,k) in pay[(st,'own')]}
    print(st,len(tu[st]),'top_up stamps;',len(w),'with a payment on the count; payments under top up',len(pay[(st,'top up')]),', under their own',len(pay[(st,'own')]))
print(sum(len(v) for v in tu.values()),'top_up stamps; of:',sorted(ofs.items()))
