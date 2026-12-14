import json,collections
c={}; 
for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'):
    r=json.loads(l)
    if r['kind']=='fold' and r['seat']=='Sal': c[(r['seed'],r['first'])]=(r['action'],r['variant'],r['since'])
n=collections.Counter((a,v) for (a,v,s) in c.values())
print(len(c),'Sal fold stamps',sorted(n.items()))
print('seed 8, 5706:',c.get((8,5706))); print('seed 10, 23637:',c.get((10,23637)))
print('seed 8 near:',sorted((k,v) for k,v in c.items() if k[0]==8 and abs(k[1]-5706)<40))
