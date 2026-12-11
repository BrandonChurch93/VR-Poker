import re
N=lambda s: None if 'NONE' in s else int(s.split()[0])
by={}
for l in open('elbowcloth.ad2d9f1e.txt'):
    m=re.match(r"^ELBOWCLOTH (\S+) (\d+): .*SWUNG by the sum's (-?[\d.]+) deg \(out positive\) to 0 mm: .*?; by the sum's (-?[\d.]+) deg to 14 mm: .*THE CLOTH'S OWN least swing OUT \(to the player's right\): out of the glass at ([^,]+), 14 mm off at ([^;]+); IN \(toward the table's middle\): out at ([^,]+), 14 mm off at (.+)$",l)
    if not m: continue
    s0,s14=float(m[3]),float(m[4]); oo,ob,io,ib=N(m[5]),N(m[6]),N(m[7]),N(m[8])
    c0=oo if oo<=io else -io; c14=ob if ob<=ib else -ib
    by.setdefault(m[1],[]).append((s0,s14,c0,c14))
tot=0;w0=0;w14=0;same=0
for k,r in by.items():
    d0=[abs(c0)-abs(s0) for s0,s14,c0,c14 in r]; d14=[abs(c14)-abs(s14) for s0,s14,c0,c14 in r]
    sw=sum((c0>0)==(s0>0) and (c14>0)==(s14>0) for s0,s14,c0,c14 in r)
    print(k,len(r),'cloth less sum to out %.1f to %.1f deg; to 14 mm %.1f to %.1f deg; same way in %d'%(min(d0),max(d0),min(d14),max(d14),sw))
    tot+=len(r); w0+=sum(abs(x)<=4 for x in d0); w14+=sum(abs(x)<=4 for x in d14); same+=sw
print('ALL',tot,'within 4 deg to out in',w0,'to 14 mm in',w14,'same way in',same)
