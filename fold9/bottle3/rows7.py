import re,collections,gzip,sys
def read(f):
    T=None; sec=None; B=collections.defaultdict(dict); C=collections.defaultdict(lambda: collections.defaultdict(dict))
    for l in gzip.open(f,"rt"):
        m=re.match(r'TICK (\d+) (.*)',l)
        if m: T=int(m.group(1)); continue
        if T is None: continue
        if l.startswith('  BOTTLE'): sec=('B',); continue
        m=re.match(r'  CARD (\S+) part (\S+)',l)
        if m: sec=('C',m.group(1)); continue
        m=re.match(r'    (\w+): least ([\d.]+) mm to the surface.*inside the solid (\d+)',l)
        if m and sec and sec[0]=='B': B[T][m.group(1)]=(float(m.group(2)),int(m.group(3))); continue
        m=re.match(r"    (\w+): least ([\d.]+) mm to the card.s box; least ([\d.]+) mm to a corner of it; vertices inside the box (\d+); vertices over or under its outline \(square to its face\) (\d+)",l)
        if m and sec and sec[0]=='C': C[T][sec[1]][m.group(1)]=(float(m.group(2)),float(m.group(3)),int(m.group(4)),int(m.group(5)))
    return B,C
out=["DONNIE'S BOTTLE AND THE CARDS UNDER THE FORMS Da (shares 1,1,1,3/16,1/2,1/4,0,0) AND Db (1,1,1,3/16,1/8,1/16,0,0), against base and A2, BY SUM ON THE BASE 1713e7ab, all 7 of his folds of seeds 2, 3, 1987.",
"Each cell, a whole step from T1 to T1+28: the fingers' least distance to the bottle's surface mm / ticks with a finger vertex inside its solid / least distance to a card's box mm / finger vertices inside a card's box, summed / finger vertices over or under a card's outline, summed. 'none' = no bottle within 0.4 m or no tick read."]
worst=[]
for l in open("offs.Da.txt"):
    m=re.match(r"# seed (\d+) stamp (\d+) T1 (\d+) go ([\d.]+)",l)
    if not m: continue
    seed,stamp,t1,go=int(m.group(1)),int(m.group(2)),int(m.group(3)),m.group(4)
    out.append(f"seed {seed} stamp {stamp} T1 {t1} go {go} mm")
    res={}
    for k in ("base","A2","Da","Db"):
        import os
        fn=f"out.s{seed}.{k}.txt.gz" if k in ("Da","Db") else f"/tmp/gen/wr/fold8/bottle2/out.s{seed}.{k}.txt.gz"
        if not os.path.exists(fn): res[k]=[None]*8; out.append(f"   {k:4}: NOT YET"); continue
        B,C=read(fn); r=[]; res[k]=[]
        for n in range(8):
            ts=[t for t in range(t1+4*n,t1+4*n+4) if t in B]
            if not ts or not all(B[t] for t in ts): r.append("none"); res[k].append(None); continue
            bl=min(B[t][fg][0] for t in ts for fg in B[t]); ins=sum(1 for t in ts if any(B[t][fg][1]>0 for fg in B[t]))
            cs=[C[t][c][fg] for t in ts for c in C[t] for fg in C[t][c]]
            cl=f"{min(x[0] for x in cs):.2f}" if cs else "none"; cin=sum(x[2] for x in cs); cov=sum(x[3] for x in cs)
            r.append(f"{bl:.2f}/{ins}/{cl}/{cin}/{cov}"); res[k].append((bl,ins))
        out.append(f"   {k:4}: "+"  ".join(r))
    mins={k:(min(x[0] for x in res[k] if x) if any(res[k]) else None) for k in res}
    insd={k:(sum(x[1] for x in res[k] if x) if any(res[k]) else None) for k in res}
    out.append("   least over the fold: "+"; ".join(f"{k} {mins[k]:.2f} (ticks inside {insd[k]})" for k in res if mins[k] is not None))
    for k in ("Da","Db"):
        if mins[k] is None: continue
        nearer=[(n,res[k][n][0],res['base'][n][0]) for n in range(8) if res[k][n] and res['base'][n] and res[k][n][0]<res['base'][n][0]-0.005]
        out.append(f"   steps on which {k} stands nearer than the base: "+("; ".join(f"T1+{4*n} {a:.2f} against {b:.2f}" for n,a,b in nearer) or "none"))
    worst.append((seed,stamp,mins))
for k in ("base","A2","Da","Db"):
    v=[(m[k],sd,st) for sd,st,m in worst if m.get(k) is not None]
    if v: out.append(f"LEAST OVER ALL FOLDS READ, {k}: {min(v)[0]:.2f} mm (seed {min(v)[1]} stamp {min(v)[2]}), folds {len(v)}; by fold: "+"; ".join(f"{sd}/{st} {a:.2f}" for a,sd,st in v))
open(sys.argv[1],"w").write("\n".join(out)+"\n")
