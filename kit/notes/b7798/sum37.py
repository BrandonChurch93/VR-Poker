# 45.366 (5): BY FILE, zero starts: my kept dump of Dec 11 (stamps of the nights on 0743e0b4, the list read), seeds 2 and 5 (the seeds of tests/table.loosesteps.test.ts, l.46, and
# tests/table.twonights.test.ts, l.28, l.29): the pot moves, those alone by the stamp (since == first, known - first >= 4), those whose man's action begins 1 to 3 counts after
# the first tick (the print's other alone case at Donnie's seat), and the pieces of the largest.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
for seed in (2,5):
    M=collections.OrderedDict()
    for r in rows:
        if r['kind']=='pot' and r['seed']==seed: M.setdefault((r['seat'],r['first']),[]).append(r)
    mv=list(M.items())
    al=[(k,v) for k,v in mv if v[0]['since']==k[1] and v[0]['known']-k[1]>=4]
    late=[(k,v) for k,v in mv if 1<=v[0]['since']-k[1]<=3]
    print(f"seed {seed}: pots {len(mv)} by seat {dict(collections.Counter(k[0] for k,v in mv))}; alone by the stamp {len(al)} (seats {dict(collections.Counter(k[0] for k,v in al))}, pieces {sorted(len(v) for k,v in al)}); action begun 1 to 3 counts late {len(late)} (seats {dict(collections.Counter(k[0] for k,v in late))}, pieces {sorted(len(v) for k,v in late)}); first alone by the stamp at tick {al[0][0][1] if al else None}")
