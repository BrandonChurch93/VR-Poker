import re, os, gzip, collections
S = {}; rows = []
for s in (2, 1987):
    for l in open(f"/tmp/gen/wr/fold9/nearback.s{s}.log", errors="replace"):
        l = re.sub(r'\x1b\[[0-9;]*m', '', l)
        m = re.match(r'SUM (\d+) (\d+) (\d+) (\w+) least ([\d.]+) inside (\d+) cut (\d+) hide (\d+) of (\d+) above (\d+) below (\d+)', l)
        if m:
            g = m.groups(); S[(g[3], int(g[0]), int(g[1]), int(g[2]))] = dict(least=float(g[4]), inside=int(g[5]), cut=int(g[6]), hide=int(g[7]), above=int(g[9]), below=int(g[10])); rows.append(l.strip())
with gzip.open("/tmp/gen/wr/fold9/nearback.rows.txt.gz.tmp", "wt") as f: f.write("\n".join(rows) + "\n")
os.replace("/tmp/gen/wr/fold9/nearback.rows.txt.gz.tmp", "/tmp/gen/wr/fold9/nearback.rows.txt.gz")
forms = ["B5", "B10", "B15", "B20", "B30", "B40", "L3", "L5", "L8", "L10", "L15", "L20"]
folds = sorted({(k[1], k[2]) for k in S}); seven = [f for f in folds if f[1] % 4 == 0]; rest = [f for f in folds if f[1] % 4 != 0]
out = [f"sum rows {len(S)}; folds {len(folds)} (seeds 2 and 1987), stamped on a whole step {len(seven)}, the others {len(rest)}; base at T1 on the 7 (read before): cut 52/51/50/52/21/65/50, inside 0/0/2/10/2/2/6"]
for fm in forms:
    c = [S[(fm, f[0], f[1], 0)] for f in seven]; r = [S[(fm, f[0], f[1], 0)] for f in rest]
    out.append(f"{fm} at T1: the 7: folds cut {sum(1 for x in c if x['cut'] > 0)}, inside on {sum(1 for x in c if x['inside'] > 0)}; cut by fold {' '.join(str(x['cut']) for x in c)}; inside {' '.join(str(x['inside']) for x in c)}; hide px {' '.join(str(x['hide']) for x in c)}; least mm {' '.join('%.2f' % x['least'] for x in c)}; above/below {' '.join('%d/%d' % (x['above'], x['below']) for x in c)} | the other {len(rest)}: folds cut {sum(1 for x in r if x['cut'] > 0)}, inside on {sum(1 for x in r if x['inside'] > 0)}")
out.append("the 7 in this order: " + ", ".join(f"{a}/{b}" for a, b in seven))
open("/tmp/gen/wr/fold9/nearback_read.out.txt.tmp", "w").write("\n".join(out) + "\n"); os.replace("/tmp/gen/wr/fold9/nearback_read.out.txt.tmp", "/tmp/gen/wr/fold9/nearback_read.out.txt")
