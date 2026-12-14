# 45.444's read, named and forecast there first. The kept dump of a night on 0743e0b4 (scratch; no new start). BY THE DUMP, one road.
import json,collections
rows=[json.loads(l) for l in open('/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl')]
keys=collections.Counter(k for r in rows for k in r); print('rows',len(rows),'; keys',dict(keys))
print('seeds',sorted(set(r['seed'] for r in rows)),'; kinds',dict(collections.Counter(r['kind'] for r in rows)))
tb=[r for r in rows if r['kind']=='take_back']
print('take_back rows',len(tb),'; alone',sum(1 for r in tb if r.get('alone')),'; by seat',dict(collections.Counter(r['seat'] for r in tb)))
print('by action',dict(collections.Counter(r['action'] for r in tb)))
# one stamp = one thing on one first
st={}
for r in tb: st.setdefault((r['seed'],r['id'],r['first']),r)
print('stamps (seed, thing, first)',len(st),'; moves (seed, seat, first)',len(set((r['seed'],r['seat'],r['first']) for r in tb)))
c=collections.Counter(); late=collections.Counter(); ks=collections.Counter(); ss=collections.Counter()
for r in st.values():
    a=r['action']; c[(r['seat'],a)]+=1
    ks[r['known']-r['first']]+=1; ss['before first-1' if r['since']<r['first']-1 else 'first-1 or later']+=1
    if r['since']<r['first']-1: late[(r['seat'],a)]+=1
print('stamps by seat and action',dict((f'{k[0]}: {k[1]}',v) for k,v in c.items()))
print('known less first',dict(sorted(ks.items())))
print('action began',dict(ss))
print('those begun before first-1, by seat and action',dict((f'{k[0]}: {k[1]}',v) for k,v in late.items()))
d=sorted(r['first']-r['since'] for r in st.values() if r['since']<r['first']-1)
if d: print('counts his action was already old at first: least',d[0],'median',d[len(d)//2],'most',d[-1])
cut=[r['cut']-r['first'] for r in st.values() if r.get('cut') is not None]
print('cut written',len(cut),'of',len(st),('; cut less first: least %d median %d most %d'%(min(cut),sorted(cut)[len(cut)//2],max(cut))) if cut else '')
