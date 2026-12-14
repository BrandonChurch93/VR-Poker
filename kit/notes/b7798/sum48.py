# 45.401's read, named and forecast there first. BY FILE, zero starts: the kept dump (24 nights on 0743e0b4).
# The stamp's kind against the action written on it; the rows outside my own pairing of kind and action.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
OWN={'ante':{'ante'},'bet':{'push a bet'},'call':{'call','match the keys'},'raise':{'raise'},'deal':{'deal','deal the draw','dealer draws'},'discard':{'ask for cards','dealer draws'},'fold':{'fold'},'pot':{'pull in the pot'},'gather':{'gather the cards'},'top_up':{'top up'},'take_back':{'take stacks back'}}
x=collections.defaultdict(collections.Counter)
for r in rows: x[r['kind']][r['action']]+=1
for k in x: print(k,sum(x[k].values()),dict(x[k].most_common()))
out=[r for r in rows if r['action'] not in OWN[r['kind']]]
print('outside the pairing',len(out),'; of them a payment written "top up"',sum(1 for r in out if r['action']=='top up'))
rest=[r for r in out if r['action']!='top up']
print('the rest',len(rest),'; by kind and action',dict(collections.Counter((r['kind'],r['action']) for r in rest).most_common()),'; by seat',dict(collections.Counter(r['seat'] for r in rest)))
print('  since less first',dict(sorted(collections.Counter(r['since']-r['first'] for r in rest).items())),'; known less first',dict(sorted(collections.Counter(r['known']-r['first'] for r in rest).items())))
mv=collections.Counter((r['seed'],r['seat'],r['kind'],r['first'],r['action']) for r in rest)
print('  moves',len(mv),'; in seeds',sorted(set(k[0] for k in mv)))
for k,n in sorted(mv.items())[:14]:
    r=[q for q in rest if (q['seed'],q['seat'],q['kind'],q['first'],q['action'])==k][0]
    print('   seed %d %s %s first %d by "%s": %d things; since %+d, known %+d, cut %s'%(k[0],k[1],k[2],k[3],k[4],n,r['since']-r['first'],r['known']-r['first'],None if r['cut'] is None else '%+d'%(r['cut']-r['first'])))
