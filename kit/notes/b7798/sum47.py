# 45.399's read (a), named and forecast there first. BY FILE, zero starts: the kept dump (24 nights on 0743e0b4).
# The top up's own stamped stacks: since less first, cut less since, known less first, by seat; the stack's number beside 1 + 4 nth (its world's way's first count, money.ts l.125).
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
tu=[r for r in rows if r['kind']=='top_up']
tops=set((r['seed'],r['seat'],r['first']) for r in tu)
pays=set((r['seed'],r['seat'],r['first']) for r in rows if r['kind'] in('ante','bet','call','raise'))
print('top up stamps',len(tu),'; top ups',len(tops),'; with no payment on the count',len(tops-pays),'; actions',dict(collections.Counter(r['action'] for r in tu)))
def tab(rs,f): return dict(sorted(collections.Counter(f(r)) .items(),key=lambda x:(x[0] is None,x[0]))) if False else dict(sorted(collections.Counter(f(r) for r in rs).items(),key=lambda x:(x[0] is None,x[0] if x[0] is not None else 0)))
for seat in('Donnie','Vince','Sal'):
    rs=[r for r in tu if r['seat']==seat]
    print(seat,': stamps',len(rs),'; since less first',tab(rs,lambda r:r['since']-r['first']),'; cut less since',tab(rs,lambda r:None if r['cut'] is None else r['cut']-r['since']),'; known less first',tab(rs,lambda r:r['known']-r['first']))
print('nth of the stamped',tab(tu,lambda r:r['nth']))
beg=collections.Counter()
for r in tu:
    if r['cut'] is None: beg['no cut']+=1
    else: beg['way begun by the cut' if r['first']+1+4*r['nth']<=r['cut'] else 'way begins after the cut']+=1
print(dict(beg))
late=[r['first']+1+4*r['nth']-r['cut'] for r in tu if r['cut'] is not None and r['first']+1+4*r['nth']>r['cut']]
print('of those after: counts from the cut to the way\'s first',min(late),'to',max(late))
# by top up (added before the paper; the same rows): the action's length as its stamps give it
bt=collections.defaultdict(set)
for r in tu: bt[(r['seed'],r['seat'],r['first'])].add(None if r['cut'] is None else r['cut']-r['since'])
print('top ups by the action\'s length in counts',dict(collections.Counter(tuple(sorted(v)) for v in bt.values())),'; by seat',{s:dict(collections.Counter(tuple(sorted(v)) for k,v in bt.items() if k[1]==s)) for s in('Donnie','Vince','Sal')})
