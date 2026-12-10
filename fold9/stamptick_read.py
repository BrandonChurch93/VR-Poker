import collections,re
R=collections.defaultdict(list); T=collections.defaultdict(lambda: collections.Counter()); out=[]
for l in open("/tmp/gen/wr/fold9/stamptick.clean.txt"):
    v=l.split()
    if l.startswith("ACARD "):
        R[(v[1],int(v[2]))].append((int(v[3]),v[4],v[5],float(v[8])))
    elif l.startswith("FCUT "):
        T[(v[1],int(v[3]),int(v[4])-int(v[3]),v[2])][v[6]]+=int(v[7])
    elif l.startswith("STICKS "): out.append(l.strip())
for (seed,stamp),rs in sorted(R.items()):
    parts=[]
    for dt in sorted({r[0] for r in rs}):
        rr=[r for r in rs if r[0]==dt]; how=collections.Counter(r[2] for r in rr)
        cut=T.get((seed,stamp,dt,"CUT"),{}); ins=T.get((seed,stamp,dt,"IN"),{})
        parts.append(f"stamp+{dt}: cards {len(rr)} {dict(how)} y {min(r[3] for r in rr):.1f}..{max(r[3] for r in rr):.1f}, cut {sum(cut.values())} {dict(cut) if cut else ''} inside {sum(ins.values())}")
    out.append(f"seed {seed} stamp {stamp}: "+"; ".join(parts))
for l in open("/tmp/gen/wr/fold9/stamptick.clean.txt"):
    m=re.match(r"  T1\+0: (least [\d.]+ mm \(\S+, tick \d+\); inside \d+; over or under an outline, above in the room \d+, below \d+; triangles of his left hand a card's face cuts, the most on a tick \d+)",l)
    if m: out.append("  ROW (the 4 ticks from the stamp) "+m.group(1))
open("/tmp/gen/wr/fold9/stamptick.out.txt","w").write("\n".join(out)+"\n")
