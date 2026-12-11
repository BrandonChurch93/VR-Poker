# way_by_record.py: BY RECORD alone (undercloth.ad2d9f1e.txt, the right arm's cloth read at place 1; no number
# read again, nothing ran): when the cloth came to stand inside glass.You against the tick of the hold.
import re,collections
rows=[]; other=collections.Counter()
for l in open('/tmp/wp/fo19/undercloth.ad2d9f1e.txt'):
    m=re.match(r"^UNDERCLOTH (\S+) (\d+): (held on tick (\d+)|never held); (glass\.You [^;]*); the cloth inside: (.*)$",l)
    if not m: continue
    g=re.search(r"glass\.You on (\d+) ticks \((\d+) to (\d+)\), the most under its top ([\d.]+) mm at tick (\d+)",m[6])
    if not g: other[(m[1],'never held' if not m[4] else 'held',m[5],m[6][:40])]+=1; continue
    rows.append(dict(o=m[1],seed=m[2],hold=int(m[4]) if m[4] else None,n=int(g[1]),first=int(g[2]),last=int(g[3]),deep=float(g[4]),dt=int(g[5]),gl=m[5]))
print('starts with the cloth inside glass.You:',len(rows),'; held',sum(r['hold'] is not None for r in rows),'; never held',sum(r['hold'] is None for r in rows))
print('starts without:',sum(other.values()),dict(other))
rg=lambda a: '%d to %d'%(min(a),max(a))
H=[r for r in rows if r['hold'] is not None]; N=[r for r in rows if r['hold'] is None]
print('unbroken (ticks = last - first + 1) in %d of %d'%(sum(r['n']==r['last']-r['first']+1 for r in rows),len(rows)))
print('ALL %d: the first tick inside %s; the tick of the deepest %s'%(len(rows),rg([r['first'] for r in rows]),rg([r['dt'] for r in rows])))
print('HELD %d: the hold on tick %s; the first tick inside is %s ticks BEFORE the hold; the deepest is %s ticks before the hold (before it in %d of %d); the last tick inside is %s ticks after the hold'%(len(H),rg([r['hold'] for r in H]),rg([r['hold']-r['first'] for r in H]),rg([r['hold']-r['dt'] for r in H]),sum(r['dt']<r['hold'] for r in H),len(H),rg([r['last']-r['hold'] for r in H])))
print('NEVER HELD %d: inside on ticks %s to %s (%s ticks)'%(len(N),rg([r['first'] for r in N]),rg([r['last'] for r in N]),rg([r['n'] for r in N])))
for o in ('bottle_rocket','dice','darts','quarters','flare'):
    h=[r for r in H if r['o']==o]; n=[r for r in N if r['o']==o]
    print('  %s: held %d, never held %d; first inside %s; hold %s; deepest tick %s; last less hold %s'%(o,len(h),len(n),rg([r['first'] for r in h+n]),rg([r['hold'] for r in h]) if h else '-',rg([r['dt'] for r in h+n]),rg([r['last']-r['hold'] for r in h]) if h else '-'))
mv=[]
for l in open('/tmp/wp/fo19/undercloth.ad2d9f1e.txt'):
    m=re.match(r"^UNDERCLOTH (\S+) (\d+): (held on tick (\d+)|never held); glass\.You moved on tick (\d+)",l)
    if m: mv.append((m[1],m[2],int(m[4]) if m[4] else None,int(m[5])))
print('GLASS.YOU MOVED in %d starts, on tick %s; held in %d of them, the move %s ticks before the hold; by order: %s'%(len(mv),rg([r[3] for r in mv]),sum(r[2] is not None for r in mv),rg([r[2]-r[3] for r in mv if r[2] is not None]),dict(collections.Counter(r[0] for r in mv))))
# BY FILE (src/hands/sources/scripted.ts 462 to 480, config/showcase.json): after the reach the hand waits
# holdBeforeGrabSeconds (0.05 to 0.2 s: 3 to 12 ticks at 60) and then closes over 6 ticks, the hold asked with
# the closing. So the reach ends 3 to 18 ticks before the hold; a tick more than 18 before the hold is on the way.
b=[r['hold']-r['first'] for r in H]; d=[r['hold']-r['dt'] for r in H]
print('BY FILE AND RECORD, %d held: the first tick inside is more than 18 ticks before the hold (surely on the way) in %d; 3 to 18 before (the way or the grasp pose, not told apart) in %d; the deepest tick is more than 18 before the hold in %d, 3 to 18 before in %d, under 3 in %d'%(len(H),sum(v>18 for v in b),sum(3<=v<=18 for v in b),sum(v>18 for v in d),sum(3<=v<=18 for v in d),sum(v<3 for v in d)))
