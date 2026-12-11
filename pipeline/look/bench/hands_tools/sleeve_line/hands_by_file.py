# hands_by_file.py: BY FILE alone (my own print places_by_file.txt, made from src/scenes/table/serve-places.json and
# config/showcase.json): for each list, which shoulder each place lies nearer. Nothing ran in the game.
import re,collections
rows=collections.OrderedDict(); cur=None
for l in open('/tmp/wp/fo41/places_by_file.txt'):
    m=re.match(r"^LIST (\S+):",l)
    if m: cur=m[1]; rows[cur]=[]; continue
    m=re.match(r"^  place (\d+) \[([-\d.]+), ([-\d.]+)\].*from the right shoulder ([\d.]+) mm, from the left ([\d.]+) mm",l)
    if m and cur: rows[cur].append((int(m[1]),float(m[2]),float(m[3]),float(m[4]),float(m[5])))
rg=lambda a: '%.1f to %.1f'%(min(a),max(a)) if a else 'none'
tot=[0,0,0]
for k,v in rows.items():
    R=[r for r in v if r[3]<r[4]]; L=[r for r in v if r[4]<r[3]]; E=[r for r in v if r[3]==r[4]]
    tot[0]+=len(R); tot[1]+=len(L); tot[2]+=len(E)
    print('LIST %s, %d places: nearer the RIGHT shoulder %d (places %s), by %s mm; nearer the LEFT %d (places %s), by %s mm; equal %d; place 1 [%g, %g]: right %.1f, left %.1f mm'%(k,len(v),len(R),', '.join(str(r[0]) for r in R) or '-',rg([r[4]-r[3] for r in R]),len(L),', '.join(str(r[0]) for r in L) or '-',rg([r[3]-r[4] for r in L]),len(E),v[0][1],v[0][2],v[0][3],v[0][4]))
    print('   x under 0 (his left of the middle line): %d; the nearer shoulder is the one on the place own side in %d of %d'%(sum(r[1]<0 for r in v),sum((r[1]>0)==(r[3]<r[4]) for r in v if r[1]!=0),sum(r[1]!=0 for r in v)))
print('ALL: %d places; nearer the right %d, the left %d, equal %d'%(sum(tot),tot[0],tot[1],tot[2]))
