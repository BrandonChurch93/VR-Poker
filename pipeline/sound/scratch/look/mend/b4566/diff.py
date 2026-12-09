import json, collections
a=json.load(open('own/night.first.s2.take.json'))['sound']
b=json.load(open('join/night.first.s2.take.json'))['sound']
def cnt(rows, f): return collections.Counter(f(r) for r in rows)
f=lambda r:(r['id'],r['action'],r['kind'],r.get('source'))
ca,cb=cnt(a,f),cnt(b,f)
print("rows: written night (2c8605bd)",len(a),"; joined night (bfc8dcea)",len(b),"; gone",len(a)-len(b))
print("BY id / action / kind / source: written -> joined")
tot=0
for k in sorted(set(ca)|set(cb), key=str):
    if ca[k]!=cb[k]:
        print(" ",k,ca[k],"->",cb[k],"(%+d)"%(cb[k]-ca[k])); tot+=cb[k]-ca[k]
print("sum of the differences",tot)
# rows by full identity (tick too)
g=lambda r:json.dumps(r,sort_keys=True)
sa,sb=collections.Counter(map(g,a)),collections.Counter(map(g,b))
onlya=list((sa-sb).elements()); onlyb=list((sb-sa).elements())
print("rows of the written night with no equal row in the joined night:",len(onlya),"; rows of the joined night with no equal in the written:",len(onlyb))
open('only.written.jsonl','w').write("\n".join(sorted(onlya,key=lambda s:json.loads(s)['tick']))+"\n")
open('only.joined.jsonl','w').write("\n".join(sorted(onlyb,key=lambda s:json.loads(s)['tick']))+"\n")
ka=collections.Counter((json.loads(s)['id'],json.loads(s)['action']) for s in onlya)
kb=collections.Counter((json.loads(s)['id'],json.loads(s)['action']) for s in onlyb)
print("only in the written, by id/action:",dict(ka))
print("only in the joined, by id/action:",dict(kb))
