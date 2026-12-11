import re
holds=[]; mv=[]; never=0; n=0; bl=[]
for l in open("/tmp/wp/fo44/placescloth.ad2d9f1e.b2.txt",errors="replace"):
    m=re.match(r"PLACESCLOTH (\w+) place (\d+) (left|right) (\d+): ",l)
    if not m: continue
    n+=1
    h=re.search(r"held on tick (\d+)",l)
    if h: holds.append(int(h.group(1)))
    else: never+=1
    t=l.split("other standing things that MOVED (not read after): ")[1].strip()
    if t!="none":
        for a in re.finditer(r"(\S+) by ([0-9.]+) mm.*?tick (\d+)",t): mv.append((m.group(1),m.group(2),m.group(3),a.group(1),float(a.group(2)),int(a.group(3)),int(h.group(1)) if h else None))
    for t2 in ("glass.You","whiskey_bottle"):
        w=re.search(re.escape(t2)+r": the least way ([0-9.]+) mm at tick (\d+), under 14 mm on (\d+) of (\d+) ticks read, (did not move|[^;]*)",l)
        if w and w.group(5)!="did not move": print("WATCHED MOVED",m.groups(),t2,w.group(5)[:80])
        if w and t2=="whiskey_bottle": bl.append((float(w.group(1)),int(w.group(3)),m.group(1),m.group(2),m.group(3)))
print("starts",n,"never held",never,"hold tick",min(holds),"to",max(holds))
print("bottle least way, least 3:",sorted(bl)[:3],"starts with the bottle under 14 mm on any tick:",sum(1 for b in bl if b[1]>0))
from collections import defaultdict
g=defaultdict(list)
for a in mv: g[(a[0],a[1],a[2],a[3])].append(a)
for k,v in g.items(): print("MOVED",k,len(v),"starts; mm",min(x[4] for x in v),"to",max(x[4] for x in v),"; ticks before the hold",min(x[6]-x[5] for x in v),"to",max(x[6]-x[5] for x in v))
