import gzip,re,collections,math,os,sys
W="/tmp/gen/wr/fold9/"
def lines(f):
    if not os.path.exists(W+f): return None
    return [re.sub(r"\x1b\[[0-9;]*m","",l).rstrip("\n") for l in gzip.open(W+f,"rt",errors="replace")]
def res(L): return "; ".join(x.strip() for x in L if re.search(r"^\s*(Test Files|Tests)\s",x))
# ---- 1. the folds' go
L=lines("n.foldgo.log.gz")
if L:
    print("== foldgo (NARROW build a643823a; Vince, Donnie and Sal joined, Sal's giver registered; no man drawn):",res(L))
    for x in L:
        if x.startswith("NIGHT "): print("  ",x)
    C=collections.defaultdict(dict)
    for x in L:
        if not x.startswith("GO "): continue
        v=x.split(); i=v.index("p")
        C[(int(v[1]),v[2],int(v[3]),v[5])][int(v[4])]=dict(part=v[6],p=tuple(float(a) for a in v[i+1:i+4]),known=v[v.index("known")+1],man=v[v.index("man")+1],since=int(v[-1]) if v[-1]!="none" else None)
    F=collections.defaultdict(list)
    for (sd,seat,first,card),d in C.items():
        fs=[r["since"] for r in d.values() if r["man"].startswith("fold")]
        act=max(fs) if fs else None
        fast=next((t for t in sorted(d) if t-1 in d and math.dist(d[t]["p"],d[t-1]["p"])>30),None)
        known=next((int(r["known"]) for r in d.values() if r["known"]!="none"),None)
        parts="".join({"stands":"s","goes":"g","rides":"r","landed":"l","thing":"w"}[d[t]["part"]] for t in sorted(d))
        firstg=next((t for t in sorted(d) if d[t]["part"]=="goes"),None)
        g2=math.dist(d[firstg]["p"],d[firstg+1]["p"]) if firstg is not None and firstg+1 in d else None
        g4=math.dist(d[firstg]["p"],d[firstg+4]["p"]) if firstg is not None and firstg+4 in d else None
        F[(seat,sd,first)].append(dict(card=card,act=act,fast=fast,known=known,parts=parts,firstg=firstg,g2=g2,g4=g4,dts=(min(d),max(d))))
    for seat in ("Vince","Donnie","Sal"):
        fl={k:v for k,v in F.items() if k[0]==seat}
        cards=sum(len(v) for v in fl.values())
        one=sum(1 for (s_,sd,first),v in fl.items() if all(r["act"] is not None and r["known"]==r["act"] for r in v))
        tog=sum(1 for v in fl.values() for r in v if r["act"] is not None and r["fast"] is not None and first_ok(r) ) if False else None
        together=sum(1 for (s_,sd,first),v in fl.items() for r in v if r["act"] is not None and r["fast"]==r["act"]-first+1)
        foldsall=sum(1 for (s_,sd,first),v in fl.items() if all(r["act"] is not None and r["fast"]==r["act"]-first+1 for r in v))
        print(f"  {seat}: folds {len(fl)}, cards {cards}; folds whose action is written on the tick his fold's action begins (mvKnown = action since): {one} of {len(fl)}; cards whose first step over 30 mm is on action since + 1: {together} of {cards}; folds with every card so: {foldsall} of {len(fl)}")
        print(f"     by ticks from the stamp to his action's start: {sorted(collections.Counter((v[0]['act']-first) if v[0]['act'] is not None else None for (s_,sd,first),v in fl.items()).items(), key=str)}")
        print(f"     a card's parts over the ticks read (s stands, g goes, r rides, l landed, w where the world has it), by count of cards: {sorted(collections.Counter((r['act']-k[2] if r['act'] is not None else None, r['parts']) for k,v in fl.items() for r in v).items(), key=str)[:14]}")
        gg=sum(1 for k,v in fl.items() for r in v if r["act"] is not None and r["firstg"]==r["act"]-k[2]+1)
        gf=sum(1 for k,v in fl.items() if all(r["act"] is not None and r["firstg"]==r["act"]-k[2]+1 for r in v))
        same=sum(1 for k,v in fl.items() if len({r["fast"] for r in v})==1 and len({r["firstg"] for r in v})==1)
        print(f"     ticks read, counted from the stamp (first, last): {sorted(collections.Counter(r['dts'] for v in fl.values() for r in v).items())}")
        print(f"     BY PART: cards first drawn going on action since + 1: {gg} of {cards}; folds with every card so: {gf} of {len(fl)}; folds whose cards all first go and first step over 30 mm on one tick: {same} of {len(fl)}")
        for a_ in sorted({r['act']-k[2] for k,v in fl.items() for r in v if r['act'] is not None}):
            xs=[r for k,v in fl.items() for r in v if r['act'] is not None and r['act']-k[2]==a_ and r['g2'] is not None]
            if xs: print(f"       action since = stamp+{a_}: {len(xs)} cards; the step after the first tick drawn going {min(r['g2'] for r in xs):.1f} to {max(r['g2'] for r in xs):.1f} mm; the way over the 4 ticks after it {min(r['g4'] for r in xs if r['g4'] is not None):.1f} to {max(r['g4'] for r in xs if r['g4'] is not None):.1f} mm")
        odd=[(k[1],k[2],r["card"],r["act"],r["fast"],r["known"]) for k,v in fl.items() for r in v if not (r["act"] is not None and r["fast"]==r["act"]-k[2]+1)]
        if odd: print(f"     cards not so ({len(odd)}), first 8 (seed, stamp, card, action since, first long step from the stamp, known): {odd[:8]}")
    # ---- 2. the moves that differ
    def stamps(Ls):
        M={}
        for x in Ls:
            if x.startswith("STAMP "):
                v=x.split(); g=lambda k: v[v.index(k)+1]
                M[(int(v[1]),v[2],v[3],v[4],int(g("first")),int(g("nth")),v[v.index("read")-0+1] if False else 0, x.split(" first ")[0])]=None
        return M
    def rows(Ls):
        R={}
        n=collections.Counter()
        for x in Ls:
            if x.startswith("STAMP "):
                v=x.split(); g=lambda k: v[v.index(k)+1]
                key=(int(v[1]),v[2],v[3],v[4],int(g("first")),int(g("nth")),int(g("of")))
                n[key]+=1
                R[key+(n[key],)]=(g("known"),g("since"),g("alone"),g("road"))
        return R
    base=rows((lines("stampall.a.log.gz") or [])+(lines("stampall.b.log.gz") or []))
    new=rows(L)
    for seats,label in ((("Vince","Donnie"),"Vince and Donnie"),(("Sal",),"Sal (base probe had NO giver of his: not like for like)")):
        b={k:v for k,v in base.items() if k[1] in seats}; n={k:v for k,v in new.items() if k[1] in seats}
        only_b=set(b)-set(n); only_n=set(n)-set(b); diff=[k for k in b if k in n and b[k]!=n[k]]
        mv=collections.Counter((k[0],k[1],k[2],k[4]) for k in diff)
        how=collections.Counter((k[1],k[2],b[k][3],n[k][3],"known,since,alone same" if b[k][:3]==n[k][:3] else "other fields differ") for k in diff)
        print(f"== moves that differ, build against bfa3d3fa, {label}: stamped things base {len(b)}, build {len(n)}; in one and not the other {len(only_b)}/{len(only_n)}; things that differ {len(diff)} in {len(mv)} moves")
        print("     how (seat, kind, road on base, road on build, the rest): things:",sorted(how.items()))
        print("     the moves, by seat and kind:",sorted(collections.Counter((k[1],k[2]) for k in mv).items()))
    sal=collections.defaultdict(list)
    for k,v in new.items():
        if k[1]=="Sal" and k[2]=="fold": sal[(k[0],k[4])].append((int(v[0])-k[4],v[3]))
    print("== Sal's folds on the build, his giver registered (ticks written after the stamp, road): moves:",sorted(collections.Counter((min(a for a,_ in v),"+".join(sorted({r for _,r in v}))) for v in sal.values()).items()))
    allroads=collections.Counter((k[2],v[3]) for k,v in new.items() if k[1]=="Sal")
    print("   Sal's stamped things on the build by kind and road:",sorted(allroads.items()))
# ---- 3. the discards
for who,pre in (("Vince","discard"),("Donnie","discardd")):
    for n in "ab":
        b=lines(f"{pre}.{n}.log.gz"); a=lines(f"n.{pre}_{n}.log.gz")
        if not a: print(f"== {who}'s discards lane {n}: not read yet"); continue
        keep=lambda Ls: [x for x in Ls if x.startswith("MEASURED") or x.startswith("  T1+") or x.startswith("SHORT")]
        kb,ka=keep(b),keep(a)
        print(f"== {who}'s discards, lane {n}: {res(a)}; printed lines base {len(kb)}, build {len(ka)}, the same {sum(1 for x,y in zip(kb,ka) if x==y)}; inside lines over 0: {sum(1 for x in ka if re.search(r'; inside [1-9]',x))}; cut lines over 0: {sum(1 for x in ka if re.search(r'the most on a tick [1-9]',x))}")
# ---- 4. Donnie's folds by the fold row's reading
a=lines("n.foldd.log.gz")
if a:
    print("== Donnie's 7 folds by the fold row's reading, both hands (build):",res(a))
    st=None; G=collections.defaultdict(lambda: collections.defaultdict(list))
    for x in a:
        m=re.search(r"fold stamped (\d+)",x)
        if m: st=int(m.group(1))
        m=re.match(r"\s+T1\+(\d+): least ([\d.]+) mm \((\S+), tick (\d+)\); inside (\d+).*?the most on a tick (\d+)",x)
        if m and st: G["on the stamp" if st%4==0 else "after the stamp"][int(m.group(1))].append((float(m.group(2)),int(m.group(5)),int(m.group(6)),st))
    for g in G:
        print(f"   {g}: folds {len({x[3] for k in G[g] for x in G[g][k]})}: "+"; ".join(f"T1+{k} least {min(x[0] for x in G[g][k]):.2f}-{max(x[0] for x in G[g][k]):.2f} inside {sum(x[1] for x in G[g][k])} cut {sum(1 for x in G[g][k] if x[2]>0)}" for k in sorted(G[g])))
# ---- 5. Vince's row
a=lines("n.row.men.foldcardvince.test.ts.two.log.gz")
if a:
    print("== tests/men.foldcardvince on the build (two lanes):",res(a))
    b=[re.sub(r"\x1b\[[0-9;]*m","",l).rstrip("\n") for l in open(W+"fcv.tip.clean.txt")]
    keep=lambda Ls: [x for x in Ls if x.startswith("MEASURED") or x.startswith("  T1+")]
    kb,ka=keep(b),keep(a)
    print(f"   printed lines base {len(kb)}, build {len(ka)}, the same {sum(1 for x,y in zip(kb,ka) if x==y)}; inside over 0 on {sum(1 for x in ka if re.search(r'; inside [1-9]',x))} lines; cut over 0 on {sum(1 for x in ka if re.search(r'the most on a tick [1-9]',x))} lines")
    for x in ka:
        if "the folds on which a card's face cuts" in x: print("   ",x[x.index("seed"):][:230])
    st=None; G=collections.defaultdict(lambda: collections.defaultdict(list))
    for x in ka:
        m=re.search(r"fold stamped (\d+)",x)
        if m: st=int(m.group(1))
        m=re.match(r"\s+T1\+(\d+): least ([\d.]+) mm",x)
        if m and st: G[(-st)%4][int(m.group(1))].append(float(m.group(2)))
    for g in sorted(G): print(f"   action since = stamp+{g}: "+"; ".join(f"T1+{k} least {min(G[g][k]):.2f}-{max(G[g][k]):.2f}" for k in sorted(G[g])[:5]))
