# e78.py: B5801 (2): E7 second half (the cuts over the bar, by the probe's own count) and E8 (the null row):
# the scratch build's 4,620 cuts beside ff16c96a's, rough and film.
import json,gzip
P=['hand_R','hand_L','hold R','hold L']
def load(p):
    o=gzip.open(p,'rt') if p.endswith('.gz') else open(p)
    return {r['label']:r['steps'] for r in json.load(o)}
for tier,base in (('rough','/tmp/k/b5748/pos.build3.json'),('film','/tmp/k/b5760f/pos.ff.film.json.gz')):
    a=load(f'/tmp/k/b5760f/pos.em.{tier}.json'); b=load(base)
    print('==',tier,'cuts',len(a),len(b),'same labels',set(a)==set(b))
    print('  ',open(f'/tmp/k/b5760f/pos.em.{tier}.count.txt').readline().strip())
    for name,pick in (('not after "look at his cards"',lambda l: not l.startswith('"look at his cards"')),('after "look at his cards"',lambda l: l.startswith('"look at his cards"'))):
        n=tot=0; worst=(0,'')
        for l in a:
            if not pick(l): continue
            tot+=1; d=0
            for sa,sb in zip(a[l],b[l]):
                for p in P:
                    d=max(d,max(abs(u-v) for u,v in zip(sa['pos'][p],sb['pos'][p])))
            if d>0.001: n+=1
            if d>worst[0]: worst=(d,l)
        print(f'   {name}: {n} of {tot} cuts with a place more than 0.001 mm apart; most {worst[0]:.4f} mm on an axis ({worst[1]})')
    for nm,d in (('ff16c96a',b),('build',a)):
        for p in P:
            best=(0,'',0)
            for l,st in d.items():
                for s in st:
                    v=s['mm'].get(p,0)
                    if v>best[0]: best=(v,l,int(s['step']))
            print(f'   {nm} {p}: largest step {best[0]:.2f} mm at cut{best[2]:+d} of {best[1]}')
