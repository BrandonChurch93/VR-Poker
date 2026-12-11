import re
from collections import defaultdict
g=defaultdict(list)
for l in open("/tmp/wp/fo44/placescloth.ad2d9f1e.b2.txt",errors="replace"):
    m=re.match(r"PLACESCLOTH (\w+) place (\d+) (left|right) (\d+): ",l)
    if not m: continue
    h=int(re.search(r"held on tick (\d+)",l).group(1))
    t=l.split("other standing things that MOVED (not read after): ")[1].strip()
    for a in re.finditer(r"(\S+) on tick (\d+) \((BEFORE|AFTER|[A-Z ]+) the hold; ([0-9.]+) mm",t):
        g[(m.group(1),m.group(2),m.group(3),a.group(1),a.group(3))].append((float(a.group(4)),h-int(a.group(2))))
for k,v in g.items(): print("MOVED",k,len(v),"starts; mm from its place at the last tick read",min(x[0] for x in v),"to",max(x[0] for x in v),"; ticks before the hold",min(x[1] for x in v),"to",max(x[1] for x in v))
print("groups",len(g))
