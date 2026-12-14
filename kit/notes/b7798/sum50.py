# 45.405's sum (read 4), named and forecast there first. BY FILE, zero starts: my kept dump of Dec 11 (stamps of 24 nights on 0743e0b4, the list read).
# For each pot move at Sal's seat (sum36's pick): ALONE (since == first and known - first == 4) or not; and whether a piece of it is next stamped
# in a PAYMENT at Sal's seat (ante, bet, call, raise) before any piece of it is stamped in another pot move. Weak: takes that a man pays from what he last won.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
PAY=('ante','bet','call','raise')
byid=collections.defaultdict(list)
for r in rows: byid[(r['seed'],r['id'])].append(r)
for v in byid.values(): v.sort(key=lambda r:r['first'])
M=collections.OrderedDict()
for r in rows:
    if r['kind']=='pot': M.setdefault((r['seed'],r['seat'],r['first']),[]).append(r)
tab=collections.Counter(); seats=collections.Counter(); nxt=collections.Counter()
for (seed,seat,first),v in M.items():
    seats[seat]+=1
    if seat!='Sal': 
        # the same question for the men's seats, printed beside as a check of the road itself: a pot at Donnie's or Vince's seat is his own
        alone=False
    alone = v[0]['since']==first and v[0]['known']-first==4
    kinds=[]
    for c in v:
        after=[r for r in byid[(seed,c['id'])] if r['first']>first]
        kinds.append((after[0]['kind'],after[0]['seat']) if after else ('none',''))
    paid_here=sum(1 for k,s in kinds if k in PAY and s==seat)
    paid_other=sum(1 for k,s in kinds if k in PAY and s!=seat)
    if paid_here: what='a payment at this seat'
    elif paid_other: what='a payment at ANOTHER seat'
    elif all(k=='none' for k,s in kinds): what='no later stamp'
    else: what='no payment before the next pot'
    tab[(seat,'alone' if alone else 'not alone',what)]+=1
    for k,s in kinds: nxt[(seat,'alone' if alone else 'not alone',k,'here' if s==seat else ('' if not s else 'other'))]+=1
print('pot moves by seat',dict(seats))
for k in sorted(tab): print('  %-7s %-10s %-34s %d'%(k+(tab[k],)))
print('pieces, the next stamp of each (seat, alone, kind, where):')
for k in sorted(nxt): print('  %-7s %-10s %-10s %-6s %d'%(k+(nxt[k],)))
