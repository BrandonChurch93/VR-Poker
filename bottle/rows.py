import re,collections
rows={5:range(27695,27699),7:range(27699,27703),8:range(27703,27707),9:range(27707,27711)}
def read(f):
    T=None; sec=None; B=collections.defaultdict(dict); C=collections.defaultdict(lambda: collections.defaultdict(dict)); W={}
    for l in open(f):
        m=re.match(r'TICK (\d+) (.*)',l)
        if m: T=int(m.group(1)); continue
        if T is None: continue
        if l.startswith('  WRISTS'): W[T]=l.strip(); continue
        if l.startswith('  BOTTLE'): sec=('B',); continue
        m=re.match(r'  CARD (\S+) part (\S+)',l)
        if m: sec=('C',m.group(1)); continue
        m=re.match(r'    (\w+): least ([\d.]+) mm to the surface.*inside the solid (\d+)',l)
        if m and sec[0]=='B': B[T][m.group(1)]=(float(m.group(2)),int(m.group(3))); continue
        m=re.match(r'    (\w+): least ([\d.]+) mm to the card.s box; least ([\d.]+) mm to a corner of it; vertices inside the box (\d+); vertices over or under its outline \(square to its face\) (\d+)',l)
        if m and sec[0]=='C': C[T][sec[1]][m.group(1)]=(float(m.group(2)),float(m.group(3)),int(m.group(4)),int(m.group(5)))
    return B,C
for name,f in (('LINE (37413905)','out.h19n.txt'),('FOLD TRIAL (0e57a428)','out.h19f.txt')):
    B,C=read(f)
    print(name)
    for r,ts in rows.items():
        print(' row',r,'ticks',ts[0],'to',ts[-1])
        for fg in ('thumb','index','middle','ring','pinky'):
            per=[B[t][fg][0] for t in ts]; ins=sum(1 for t in ts if B[t][fg][1]>0)
            cl=[min(C[t][c][fg][0] for c in C[t]) for t in ts]; cc=[min(C[t][c][fg][1] for c in C[t]) for t in ts]
            ci=sum(1 for t in ts if any(C[t][c][fg][2]>0 for c in C[t])); co=sum(1 for t in ts if any(C[t][c][fg][3]>0 for c in C[t]))
            print('   %-6s bottle: by tick %s mm, least %.2f, ticks inside %d | cards: by tick %s mm, least %.2f; to a corner least %.2f; ticks inside a card %d; ticks with a vertex square over or under a card %d'%(fg,' '.join('%.2f'%x for x in per),min(per),ins,' '.join('%.2f'%x for x in cl),min(cl),min(cc),ci,co))
        allb=min(B[t][fg][0] for t in ts for fg in B[t]); insany=sum(1 for t in ts if any(B[t][fg][1]>0 for fg in B[t]))
        allc=min(C[t][c][fg][0] for t in ts for c in C[t] for fg in C[t][c])
        print('   ALL    bottle least %.2f mm, ticks with a finger vertex inside %d of %d; cards least %.2f mm'%(allb,insany,len(ts),allc))
