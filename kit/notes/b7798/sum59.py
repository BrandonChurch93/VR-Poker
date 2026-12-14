import json,collections
c=collections.Counter(); n=0
for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'):
    r=json.loads(l); c[(r['kind'],r['action'])]+=1; n+=1
top={}
for (k,a),v in c.items():
    if v>top.get(k,(0,))[0]: top[k]=(v,a)
cross=0
for (k,a),v in sorted(c.items()):
    m='' if top[k][1]==a else ' CROSS'
    if m: cross+=v
    print(k,'|',a,'|',v,m)
print(n,'rows;',cross,'cross;',len(c),'pairs')
