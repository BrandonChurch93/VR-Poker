import json
s=set()
for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'):
    r=json.loads(l)
    if r['seed']==10 and 23400<=r['first']<=23900: s.add((r['first'],r['seat'],r['kind'],r['action'],r['since'],r['of']))
for x in sorted(s)[:14]: print(x)
print(len(s),'separate')
