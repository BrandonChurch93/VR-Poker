import gzip,re,collections
W="/tmp/gen/wr/fold9/"
def lines(f): return [re.sub(r"\x1b\[[0-9;]*m","",l).rstrip("\n") for l in gzip.open(W+f,"rt",errors="replace")]
N=lines("n.foldgo.log.gz"); B=lines("b.foldgo.log.gz")
def res(L): return "; ".join(x.strip() for x in L if re.search(r"^\s*(Test Files|Tests)\s",x))
print("build:",res(N)); print("base :",res(B))
for tag in ("NIGHT ","STAMP ","GO "):
    n=[x for x in N if x.startswith(tag)]; b=[x for x in B if x.startswith(tag)]
    cn=collections.Counter(n); cb=collections.Counter(b)
    onlyn=cn-cb; onlyb=cb-cn
    print(f"{tag.strip()}: build {len(n)} lines, base {len(b)}; only in build {sum(onlyn.values())}, only in base {sum(onlyb.values())}")
    if tag!="NIGHT ":
        by=collections.Counter(); 
        for x,c in onlyn.items():
            v=x.split(); by[("build",v[2],v[3] if tag=="STAMP " else "")]+=c
        for x,c in onlyb.items():
            v=x.split(); by[("base",v[2],v[3] if tag=="STAMP " else "")]+=c
        print("   by side, seat, kind:",sorted(by.items()))
# Sal's folds
for name,L in (("build",N),("base",B)):
    s=[x for x in L if x.startswith("STAMP ") and x.split()[2]=="Sal" and x.split()[3]=="fold"]
    roads=collections.Counter((x.split()[x.split().index("road")+1], x.split()[x.split().index("alone")+1]) for x in s)
    folds={(x.split()[1],x.split()[x.split().index("first")+1]) for x in s}
    print(f"{name}: Sal fold stamp lines {len(s)}, folds {len(folds)}, by (road, alone): {sorted(roads.items())}")
    g=[x for x in L if x.startswith("GO ") and x.split()[2]=="Sal"]
    print(f"{name}: Sal GO lines {len(g)}")
for x in list((collections.Counter(x for x in N if x.startswith('STAMP '))-collections.Counter(x for x in B if x.startswith('STAMP '))).keys())[:2]: print("  e.g. build only:",x[:200])
for x in list((collections.Counter(x for x in B if x.startswith('STAMP '))-collections.Counter(x for x in N if x.startswith('STAMP '))).keys())[:2]: print("  e.g. base only:",x[:200])
