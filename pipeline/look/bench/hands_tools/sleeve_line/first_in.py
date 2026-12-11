import re
from collections import defaultdict
g=defaultdict(list)
for b in ("b1","b2","b3"):
    for l in open("/tmp/wp/fo44/placescloth.ad2d9f1e.%s.txt"%b,errors="replace"):
        m=re.match(r"PLACESCLOTH (\w+) place (\d+) (left|right) (\d+): ",l)
        if not m: continue
        h=int(re.search(r"held on tick (\d+)",l).group(1))
        inside=l.split("the cloth inside: ")[1].split("; glass.You: the least way")[0]
        for a in re.finditer(r"(\S+) on (\d+) ticks \((\d+) to (\d+)\)",inside): g[a.group(1)].append(h-int(a.group(3)))
for k in sorted(g): print(k,len(g[k]),"starts; the first tick with the cloth in it is",min(g[k]),"to",max(g[k]),"ticks before the hold; at or after the hold in",sum(1 for x in g[k] if x<=0))
