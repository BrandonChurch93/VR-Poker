# sets.py: counts over places_forecast.txt (my own print), by script.
import re,collections
rows=[]
for l in open('/tmp/wp/fo45/places_forecast.txt'):
    m=re.match(r"^PLACE (\S+) (\d+) \[(-?[\d.]+), (-?[\d.]+)\] (\w+) hand: .*?(\(HELD[^)]*\))?; line .*?glass\.You ([-+][\d.]+); bottle ([-+][\d.]+); INSIDE BY BALLS: (.*?); under 14 mm: (.*)$",l)
    if m: rows.append(dict(o=m[1],n=int(m[2]),x=float(m[3]),hand=m[5],held=bool(m[6]),g=float(m[7]),b=float(m[8]),ins=m[9],near=m[10]))
print('rows',len(rows))
f=lambda L: ', '.join('%s %d'%(r['o'],r['n']) for r in L) or 'none'
for hand in ('right','left'):
    R=[r for r in rows if r['hand']==hand]
    own=[r for r in R if (r['x']>0)==(hand=='right')]; far=[r for r in R if (r['x']>0)!=(hand=='right')]
    for nm,L in (('on its own side',own),('across the middle',far)):
        out=[r for r in L if min(r['g'],r['b'])>=0]; out14=[r for r in L if min(r['g'],r['b'])>=14]
        ring=[r for r in L if re.search(r'(glass\.You|whiskey_bottle\S*) -[\d.]+ \(RINGS',r['ins'])]
        endonly=[r for r in L if min(r['g'],r['b'])<0 and r not in ring]
        clean=[r for r in L if r['ins']=='none']; clean14=[r for r in clean if r['near']=='none']
        print('%s hand, places %s: %d; held %d; balls out of glass.You and the bottle %d%s; by 14 mm or more %d%s; glass.You or the bottle inside at the RINGS %d, at an END alone %d%s; out of every thing read %d%s; by 14 mm or more %d%s'%(hand,nm,len(L),sum(r['held'] for r in L),len(out),' ('+f(out)+')' if len(out)<=6 else '',len(out14),' ('+f(out14)+')' if len(out14)<=6 else '',len(ring),len(endonly),' ('+f(endonly)+')' if endonly else '',len(clean),' ('+f(clean)+')' if len(clean)<=6 else '',len(clean14),' ('+f(clean14)+')' if len(clean14)<=6 else ''))
    c=collections.Counter()
    for r in R:
        for t in re.findall(r'(\S+?)(?:#\d+\[[^\]]*\])? -[\d.]+ \((RINGS|END)',r['ins']): c[t]+=1
    print('   %s hand, things inside by balls, places counted: %s'%(hand,', '.join('%s %s %d'%(k[0],k[1],n) for k,n in sorted(c.items()))))
