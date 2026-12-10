import collections, math
R=collections.defaultdict(dict)
for n in "ab":
    for l in open(f"/tmp/gen/wr/fold9/stampwhy.{n}.clean.txt"):
        if not l.startswith("ACARD "): continue
        v=l.split(); i=v.index("p")
        R[(int(v[1]),int(v[2]),v[4])][int(v[3])]=(tuple(float(x) for x in v[i+1:i+4]), v[5], v[v.index("part")+1], int(v[-1]), v[v.index("mvKnown")+1], v[v.index("mvNth")+1])
G=collections.defaultdict(list)
for (sd,st,c),d in sorted(R.items()):
    act=max(x[3] for x in d.values())   # the fold's action since
    a=act-st
    d0=d[min(d)][0]
    far=lambda t: math.dist(d[t][0],d0) if t in d else None
    # first tick whose step from the tick before is over 30 mm
    fast=next((t for t in sorted(d) if t-1 in d and math.dist(d[t][0],d[t-1][0])>30),None)
    G[st%4].append(dict(sd=sd,st=st,c=c,a=a,nth=d[min(d)][5],fast=fast,s=[far(a+4*k) for k in range(4)],known=d[max(d)][4]))
for g in (0,3,2,1):
    rs=G[g]; folds=sorted({(r["sd"],r["st"]) for r in rs})
    print(f"stamp%4 {g}: folds {len(folds)}, cards {len(rs)}; action since = stamp+{sorted({r['a'] for r in rs})}; mvKnown-stamp {sorted({int(r['known'])-r['st'] for r in rs})}")
    print("   first tick a card steps over 30 mm, less 4 ticks for each card before it in the fold (-1: none in the 12 ticks), counted from the stamp:", sorted(collections.Counter(-1 if r["fast"] is None else r["fast"]-4*int(r["nth"]) for r in rs).items()), " counted from his action's start:", sorted(collections.Counter(-99 if r["fast"] is None else r["fast"]-4*int(r["nth"])-r["a"] for r in rs).items()))
    for k in range(4):
        xs=[r["s"][k] for r in rs if r["s"][k] is not None]
        if xs: print(f"   action's step {k} (action since +{4*k}): a card's way from its place on stamp+1, mm: {min(xs):.1f} to {max(xs):.1f} ({len(xs)} cards)")
        else: print(f"   action's step {k}: outside the 12 ticks read")
