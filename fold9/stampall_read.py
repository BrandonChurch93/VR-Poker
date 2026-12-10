import gzip,re,collections
rows=[]; nights=[]
for n in "ab":
    for l in gzip.open(f"/tmp/gen/wr/fold9/stampall.{n}.log.gz","rt",errors="replace"):
        l=re.sub(r"\x1b\[[0-9;]*m","",l).strip()
        if l.startswith("NIGHT "): nights.append(l)
        if not l.startswith("STAMP "): continue
        v=l.split(); g=lambda k: v[v.index(k)+1]
        rows.append(dict(seed=int(v[1]),seat=v[2],kind=v[3],thing=v[4],first=int(g("first")),known=int(g("known")),since=int(g("since")),alone=g("alone"),nth=int(g("nth")),road=g("road")))
for x in nights: print(x)
print("stamped things read:",len(rows))
# moves: one per seed, seat, kind, first
M=collections.defaultdict(list)
for r in rows: M[(r["seed"],r["seat"],r["kind"],r["first"])].append(r)
print("moves (a seed, a seat, a kind, a stamp):",len(M))
T=collections.defaultdict(lambda: collections.Counter()); TH=collections.defaultdict(lambda: collections.Counter())
for (sd,seat,kind,first),rs in M.items():
    k=min(r["known"] for r in rs)-first
    roads="+".join(sorted({r["road"] for r in rs}))
    T[(seat,kind)][(k,roads)]+=1; TH[(seat,kind)][(k,roads)]+=len(rs)
for (seat,kind) in sorted(T):
    print(f"{seat} {kind}: moves {sum(T[(seat,kind)].values())}: "+"; ".join(f"written {k} ticks after the stamp, road {roads}: {n} moves ({TH[(seat,kind)][(k,roads)]} things)" for (k,roads),n in sorted(T[(seat,kind)].items())))
# self-check: Vince's folds
vf=sorted((sd,f) for (sd,seat,kind,f) in M if seat=="Vince" and kind=="fold")
print("Vince's folds read:",len(vf),"on the stamp (known = first):",sum(1 for (sd,seat,kind,f),rs in M.items() if seat=="Vince" and kind=="fold" and min(r["known"] for r in rs)==f))
print("road world, by seat and kind (moves):",sorted(collections.Counter((seat,kind) for (sd,seat,kind,f),rs in M.items() if any(r["road"]=="world" for r in rs)).items()))
print("road world with known over first (moves):",sum(1 for (sd,seat,kind,f),rs in M.items() if any(r["road"]=="world" and r["known"]>f for r in rs)))
print("known = first and road not world (moves), by seat, kind, road:",sorted(collections.Counter((seat,kind,"+".join(sorted({r["road"] for r in rs}))) for (sd,seat,kind,f),rs in M.items() if min(r["known"] for r in rs)==f and not any(r["road"]=="world" for r in rs)).items()))
