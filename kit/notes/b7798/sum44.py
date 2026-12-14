# 45.386's read (5), named and forecast there first (and in 45.387). BY FILE, zero starts: my kept dump (24 nights on the standing 0743e0b4).
# The stacks of the 63 payments on the count of a top up, and of the payments not at one: known less first, since less first, cut less first; the action written.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
tops=set((r['seed'],r['seat'],r['first']) for r in rows if r['kind']=='top_up')
pay=[r for r in rows if r['kind'] in('ante','bet','call','raise')]
at=[r for r in pay if (r['seed'],r['seat'],r['first']) in tops]; off=[r for r in pay if (r['seed'],r['seat'],r['first']) not in tops]
def d(rs,f): return dict(sorted(collections.Counter((None if r.get(f) is None else r[f]-r['first']) for r in rs).items(),key=lambda x:(x[0] is None,x[0])))
def band(rs,f,w=8):
    c=collections.Counter()
    for r in rs:
        v=r.get(f); c['none' if v is None else '%d..%d'%((v-r['first'])//w*w,(v-r['first'])//w*w+w-1)]+=1
    return dict(c)
for name,rs in(('AT a top up',at),('NOT at a top up',off)):
    print(name,': stacks',len(rs),'; moves',len(set((r['seed'],r['seat'],r['kind'],r['first']) for r in rs)))
    print('  action',dict(collections.Counter(r['action'] for r in rs).most_common(8)))
    print('  known less first',d(rs,'known'))
    print('  since less first, by eights',band(rs,'since'))
    print('  cut less first, by eights',band(rs,'cut'))
# the same seat's next stamped rows after a payment at a top up: the first count on which a row of that seat carries a paying action that began after the top up
pa=('ante','call','raise','push a bet','bet','call the ante')
nxt=collections.Counter()
bys=collections.defaultdict(list)
for r in rows: bys[(r['seed'],r['seat'])].append(r)
for (seed,seat,first) in sorted(tops):
    later=[r['since']-first for r in bys[(seed,seat)] if r['since'] is not None and r['since']>first and r['action']!='top up']
    nxt['none' if not later else '%d..%d'%(min(later)//20*20,min(later)//20*20+19)]+=1
print('after each of the 63: his next other action written on a stamp begins, counts after the top up, by twenties',dict(nxt))
print('the actions in the dump',dict(collections.Counter(r['action'] for r in rows).most_common(20)))
