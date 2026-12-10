import gzip,re,collections
G=collections.defaultdict(lambda: collections.defaultdict(list)); st=None; short=[]; cutl=[]; folds=collections.defaultdict(set); acts=collections.Counter(); res=[]
for n in "ab":
    for l in gzip.open(f"/tmp/gen/wr/fold9/discardd.{n}.log.gz","rt",errors="replace"):
        l=re.sub(r"\x1b\[[0-9;]*m","",l).rstrip()
        if l.startswith("SHORT "): short.append(l)
        if re.search(r"Test Files|Tests ",l): res.append(l.strip())
        m=re.search(r"seed (\d+): of Vince's (\d+) folds, the folds on which a card's face cuts a triangle of his left hand on a tick \(the most on a tick\): (.*)",l)
        if m: cutl.append(f"seed {m.group(1)}, {m.group(2)} discards: cut on {m.group(3)[:200]}")
        m=re.search(r"fold stamped (\d+) \(T1 (\d+), his action there (.+?) since (\d+)\)",l)
        if m:
            st=int(m.group(1)); a=int(m.group(4))-st; acts[(m.group(3), "on the stamp" if st%4==0 else "after the stamp", a)]+=1
        m=re.match(r"\s+T1\+(\d+): least ([\d.]+) mm \((\S+), tick (\d+)\); inside (\d+).*?the most on a tick (\d+)",l)
        if m and st is not None:
            g="on the stamp" if st%4==0 else "after the stamp"
            G[g][int(m.group(1))].append((float(m.group(2)),int(m.group(5)),int(m.group(6)),st)); folds[g].add(st)
for x in res: print(x)
print("SHORT lines:",len(short)); [print("  ",x[:160]) for x in short[:6]]
for x in cutl: print(x)
print("his action at T1 (name, group, action since less the stamp): count:",sorted(acts.items()))
for g in ("on the stamp","after the stamp"):
    print(f"Donnie's discards {g}: {len(folds[g])}")
    for k in sorted(G[g]):
        xs=G[g][k]; print(f"   T1+{k}: least {min(x[0] for x in xs):.2f} to {max(x[0] for x in xs):.2f} mm; inside {sum(x[1] for x in xs)}; discards with a cut {sum(1 for x in xs if x[2]>0)} (most triangles on a tick {max(x[2] for x in xs)})")
