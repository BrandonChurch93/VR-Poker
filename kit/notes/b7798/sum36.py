# 45.355's count, named and forecast there first. BY FILE, zero starts: my kept dump of Dec 11 (the stamps of the nights on 0743e0b4, the list read).
# A row: seed, id, seat, kind, action, variant, since, first, known, cut, nth, of. It holds no "alone" key. By handsteps.ts l.421 to l.429 as on 8f1ae744
# (whether 0743e0b4's is the same: NOT READ, TAKEN): a pot written alone has since == first and known - first == the wait (4) or more; one he was doing
# has since = his action's start and known = the tick it was seen.
import json,collections,sys
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
print("rows",len(rows),"; seeds",len(set(r['seed'] for r in rows)),"; kinds",dict(collections.Counter(r['kind'] for r in rows)))
for kind in ("pot","take_back"):
    M=collections.OrderedDict()
    for r in rows:
        if r['kind']==kind: M.setdefault((r['seed'],r['seat'],r['first']),[]).append(r)
    mv=list(M.items())
    print(f"kind {kind}: moves {len(mv)}; pieces {sum(len(v) for k,v in mv)}; by seat {dict(collections.Counter(k[1] for k,v in mv))}")
    print("   by action written:",dict(collections.Counter(v[0]['action'] for k,v in mv)))
    print("   known - first:",dict(sorted(collections.Counter(v[0]['known']-k[2] for k,v in mv).items())))
    print("   since - first:",dict(sorted(collections.Counter(v[0]['since']-k[2] for k,v in mv).items())))
    print("   moves whose pieces differ in known:",sum(1 for k,v in mv if len(set(c['known'] for c in v))>1))
    al=[(k,v) for k,v in mv if v[0]['since']==k[2] and v[0]['known']-k[2]>=4]
    print(f"   since == first and known - first >= 4 (alone by the rule above): {len(al)} of {len(mv)}; by seat {dict(collections.Counter(k[1] for k,v in al))}; pieces in them {sorted(collections.Counter(len(v) for k,v in al).items())}")
    for k,v in al[:6]: print("      ",k,len(v),"pieces")
