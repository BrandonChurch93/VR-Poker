import re
holds=[]; n=0; bl=[]; gl=[]; under=0
for b in ("b1","b2","b3"):
    for l in open("/tmp/wp/fo44/placescloth.ad2d9f1e.%s.txt"%b,errors="replace"):
        m=re.match(r"PLACESCLOTH (\w+) place (\d+) (left|right) (\d+): ",l)
        if not m: continue
        n+=1
        h=re.search(r"held on tick (\d+)",l)
        if h: holds.append(int(h.group(1)))
        w=re.search(r"whiskey_bottle: the least way ([0-9.]+) mm at tick (\d+), under 14 mm on (\d+) of (\d+) ticks read, ([^;]*)",l)
        bl.append((float(w.group(1)),int(w.group(3)),m.group(1),m.group(2),m.group(3),w.group(5)))
        g=re.search(r"glass.You: the least way ([0-9.]+) mm at tick (\d+), under 14 mm on (\d+) of (\d+) ticks read, ([^;]*)",l)
        gl.append((float(g.group(1)),int(g.group(3)),m.group(1),m.group(2),m.group(3),g.group(5)))
print("starts",n,"held",len(holds),"hold tick",min(holds),"to",max(holds))
print("bottle: moved in",sum(1 for b in bl if b[5]!="did not move"),"; starts with it under 14 mm on any tick",sum(1 for b in bl if b[1]>0),"; units:",sorted(set((b[2],b[3],b[4]) for b in bl if b[1]>0)))
print("glass.You: moved in",sum(1 for b in gl if b[5]!="did not move"),"; starts with it under 14 mm on any tick",sum(1 for b in gl if b[1]>0),"; starts with least way 0.00:",sum(1 for b in gl if b[0]==0.0))
print("glass.You under 14 mm but least way over 0:",sorted(set((b[2],b[3],b[4]) for b in gl if b[1]>0 and b[0]>0)))
