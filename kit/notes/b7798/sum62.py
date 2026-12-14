import json
a={};
for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'):
    r=json.loads(l)
    if r['seed']==10 and r['seat']=='Donnie' and r['first']==23814: a.setdefault(r['kind'],[]).append((r['id'],r['nth'],r['of']))
for k,v in a.items(): print(k,len(v),sorted(v)[:5])
ids=[i for v in a.values() for (i,_,_) in v]; print(len(ids),'rows',len(set(ids)),'separate ids')
