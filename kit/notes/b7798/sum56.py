import json
for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'):
    r=json.loads(l)
    if r['kind']=='fold' and r['action']!='fold': print({k:r[k] for k in ('seed','seat','id','action','variant','since','first','known','nth','of')})
