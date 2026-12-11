import re
from collections import defaultdict
u={}; order=[]
for l in open("/tmp/wp/fo49/read_table.md"):
    c=[x.strip() for x in l.strip().strip("|").split("|")]
    if len(c)!=6 or c[0] in("place","---"): continue
    ins=[] if c[3]=="nothing" else [w.split(" ")[0] for w in c[3].split("; ") if not re.search(r" 0 of ",w)]
    u[(c[0],c[1])]=ins
    if c[0] not in order: order.append(c[0])
clean=[k for k,v in u.items() if not v]
print("units",len(u),"; units with the cloth in nothing at or after the hold:",len(clean))
print("  right:",", ".join(k[0] for k in clean if k[1]=="right") or "none")
print("  left:",", ".join(k[0] for k in clean if k[1]=="left") or "none")
both=[p for p in order if (p,"right") in u and not u[(p,"right")] and not u[(p,"left")]]
print("places of both hands with the cloth in nothing with either hand:",", ".join(both) or "none")
t=defaultdict(list)
for k,v in u.items():
    for x in v: t[x].append(k[0]+" "+k[1])
for x in sorted(t): print(x,len(t[x]),"units:",", ".join(t[x]))
