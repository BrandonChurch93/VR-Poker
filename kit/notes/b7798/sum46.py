# 45.397's read (3), named and forecast there first. BY FILE, zero starts: the kept dump (24 nights on 0743e0b4).
# For each seed the first top up's count, its seat, the payment's kind and pieces on that count, and the top ups in the night. (Run inline at 12:33 PM; this is the same text, saved after.)
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
tu={}; pay=collections.defaultdict(list); n=collections.Counter()
for r in rows:
    k=(r['seed'],r['seat'],r['first'])
    if r['kind']=='top_up':
        if k not in tu: n[r['seed']]+=1
        tu.setdefault(k,0); tu[k]+=1
    elif r['kind'] in('ante','bet','call','raise'): pay[k].append(r)
first={}
for (seed,seat,t) in sorted(tu,key=lambda k:k[2]):
    first.setdefault(seed,(t,seat,pay[(seed,seat,t)][0]['kind'],len(pay[(seed,seat,t)])))
for s in sorted(first,key=lambda s:first[s][0]): print('seed',s,'first top up at count',first[s][0],first[s][1],'with his',first[s][2],'of',first[s][3],'; top ups in the night',n[s])
