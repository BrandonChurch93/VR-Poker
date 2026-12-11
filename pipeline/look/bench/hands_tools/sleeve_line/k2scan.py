import re,sys
for b in ("b1","b2"):
    n=0; parted=[]; zero=0; ins=0
    for l in open("/tmp/wp/fo44/placescloth.ad2d9f1e.%s.txt"%b,errors="replace"):
        m=re.match(r"PLACESCLOTH (\w+) place (\d+) (left|right) (\d+): ",l)
        if not m: continue
        inside=l.split("the cloth inside: ")[1].split("; glass.You: the least way")[0]
        for t in ("glass.You","whiskey_bottle"):
            w=re.search(re.escape(t)+r": the least way ([0-9.]+) mm at tick (\d+)",l)
            if not w: continue
            n+=1
            isin=re.search(r"(^|; )"+re.escape(t)+r" on (\d+) ticks \((\d+) to (\d+)\)",inside)
            z=float(w.group(1))==0.0
            zero+=z; ins+=bool(isin)
            if z!=bool(isin): parted.append((m.group(1),m.group(2),m.group(3),m.group(4),t,w.group(1),w.group(2),isin.group(0) if isin else "not inside"))
            elif isin and int(w.group(2))!=int(isin.group(3)): parted.append(("FIRST TICKS DIFFER",)+m.groups()+(t,w.group(2),isin.group(3)))
    print(b,"thing-starts",n,"way 0.00:",zero,"inside:",ins,"part by start or by first tick:",len(parted))
    for p in parted[:12]: print("  ",p)
