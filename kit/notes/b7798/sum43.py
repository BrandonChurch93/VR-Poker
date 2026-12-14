# 45.384's read (4), named and forecast there first. BY FILE, zero starts: my kept dump (24 nights on 0743e0b4, the list read).
# For each top_up move: its seat, its pieces stamped, "of", and the same seat's stamped payments (ante, bet, call, raise) within 80 counts before or after: the count apart and the kind.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
M=collections.OrderedDict()
for r in rows: M.setdefault((r['seed'],r['seat'],r['kind'],r['first']),[]).append(r)
tops=[k for k in M if k[2]=='top_up']
pay=[k for k in M if k[2] in('ante','bet','call','raise')]
print('top_up moves',len(tops),'; by seat',dict(collections.Counter(k[1] for k in tops)),'; seeds',sorted(set(k[0] for k in tops)))
apart=collections.Counter(); kinds=collections.Counter(); none=0; pieces=collections.Counter()
keys=sorted(set(x for v in M.values() for r in v for x in r if x.startswith('mv') or x in('action','alone','known','since','cut')))
for k in tops:
    near=[p for p in pay if p[0]==k[0] and p[1]==k[1] and abs(p[3]-k[3])<=80]
    if not near: none+=1
    for p in near: apart[p[3]-k[3]]+=1; kinds[p[2]]+=1; pieces[len(M[p])]+=1
print('with no payment of the seat within 80 counts',none,'; counts apart (payment less top up)',dict(sorted(apart.items())),'; kinds',dict(kinds),'; the payment\'s pieces',dict(sorted(pieces.items())))
print('a row\'s fields',sorted(rows[0].keys()))
ex=tops[0]; print('first top up',ex,'of',M[ex][0].get('of'),'pieces stamped',len(M[ex]))
for f in ('action','alone'):
    if f in rows[0]:
        print('top_up rows by',f,dict(collections.Counter(str(r.get(f)) for k in tops for r in M[k])))
        print('payment rows within 80 by',f,dict(collections.Counter(str(r.get(f)) for k in tops for p in pay if p[0]==k[0] and p[1]==k[1] and abs(p[3]-k[3])<=80 for r in M[p])))
