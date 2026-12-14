# 45.538 (b): the most stacks the men's payments send to the pot in a hand, on the kept dump. Writes nothing but its print.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
for k in ('ante','pot','gather'):
    r=next(x for x in rows if x['kind']==k); print('keys of a',k,'row:',sorted(r.keys()), {a:r[a] for a in list(r)[:9]})
by=collections.defaultdict(list)
for r in rows: by[r['seed']].append(r)
pay=('ante','bet','call','raise'); hands=[]; potrows=[]
for s,rs in by.items():
    rs.sort(key=lambda r:r['first']); acc=0; last=None
    pot=collections.Counter(r['first'] for r in rs if r['kind']=='pot')
    potrows+=list(pot.values())
    firsts=sorted(pot)
    i=0
    for r in rs:
        while i<len(firsts) and r['first']>=firsts[i]:
            hands.append(acc); acc=0; i+=1
        if r['kind'] in pay: acc+=1
    if acc: hands.append(acc)
def show(n,v):
    v=sorted(v); print(f"{n}: {len(v)}; least {v[0]}, middle {v[len(v)//2]}, 95th in 100 {v[len(v)*95//100]}, greatest {v[-1]}; over 15: {sum(x>15 for x in v)}, over 34: {sum(x>34 for x in v)}, over 45: {sum(x>45 for x in v)}")
print('seeds',len(by))
show("men's payment pieces between two pot takings (a hand)",hands)
show("rows of kind pot at one first count (a pot's pieces as taken)",potrows)
print('sum of payments',sum(hands),'; sum of pot rows',sum(potrows))
