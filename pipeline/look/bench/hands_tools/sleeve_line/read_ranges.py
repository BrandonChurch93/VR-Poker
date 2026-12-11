import re
from collections import defaultdict
r=defaultdict(list)
for l in open("/tmp/wp/fo49/read_table.md"):
    c=[x.strip() for x in l.strip().strip("|").split("|")]
    if len(c)!=6 or c[0] in("place","---"): continue
    for w in re.finditer(r"(\S+) (\d+) of (\d+) \(([0-9.]+) to ([0-9.]+)\)",c[3]):
        r[(w.group(1),c[1])]+= [float(w.group(4)),float(w.group(5))]
for k in sorted(r): print(k, len(r[k])//2, "units", min(r[k]), "to", max(r[k]))
