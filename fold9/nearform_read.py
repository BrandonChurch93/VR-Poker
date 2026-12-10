import re, os, gzip
S = {}; rows = []
for man in ("Vince", "Donnie"):
    for s in (3, 2, 1987):
        for l in open(f"nearform.{man}.s{s}.log", errors="replace"):
            l = re.sub(r'\x1b\[[0-9;]*m', '', l)
            m = re.match(r'SUM (\d+) (\d+) (\d+) (\w+) least ([\d.]+) inside (\d+) cut (\d+) hide (\d+) of (\d+) above (\d+) below (\d+)', l)
            if m:
                g = m.groups(); S[(g[3], int(g[0]), int(g[1]), int(g[2]))] = dict(least=float(g[4]), inside=int(g[5]), cut=int(g[6]), hide=int(g[7]), above=int(g[9]), below=int(g[10])); rows.append(l.strip())
with gzip.open("nearform.rows.txt.gz.tmp", "wt") as f: f.write("\n".join(rows) + "\n")
os.replace("nearform.rows.txt.gz.tmp", "nearform.rows.txt.gz")
B = {}
for s in (3, 2, 1987):
    for l in open(f"nearallbase.s{s}.log", errors="replace"):
        l = re.sub(r'\x1b\[[0-9;]*m', '', l)
        m = re.search(r'NEAR (\d+) (\w+) (\d+) (\S+) step (\d+) ticks (\d+) least ([\d.]+) inside (\d+) cut (\d+) hide (\d+) of (\d+) above (\d+) below (\d+)', l)
        if m:
            g = m.groups(); B[(g[1], int(g[0]), int(g[2]), int(g[4]))] = dict(least=float(g[6]), inside=int(g[7]), cut=int(g[8]), hide=int(g[9]))
out = [f"sum rows {len(S)}; base drawn rows {len(B)}"]
for form, man in (("Va", "Vince"), ("Vb", "Vince"), ("Da", "Donnie"), ("Db", "Donnie")):
    folds = sorted({(k[1], k[2]) for k in S if k[0] == form})
    out.append(f"FORM {form} ({man}): folds {len(folds)}, rows {sum(1 for k in S if k[0]==form)}")
    newcut = []; tot = 0
    for st in range(8):
        cut = [f for f in folds if S[(form, f[0], f[1], st)]["cut"] > 0]; ins = [f for f in folds if S[(form, f[0], f[1], st)]["inside"] > 0]
        bcut = [f for f in folds if B[(man, f[0], f[1], st)]["cut"] > 0]; bins = [f for f in folds if B[(man, f[0], f[1], st)]["inside"] > 0]
        nc = [f for f in cut if f not in bcut]; ni = [f for f in ins if f not in bins]
        for f in nc: newcut.append((st, f, S[(form, f[0], f[1], st)]["cut"]))
        mc = max([S[(form, f[0], f[1], st)]["cut"] for f in folds]); mi = max([S[(form, f[0], f[1], st)]["inside"] for f in folds]); mh = max([S[(form, f[0], f[1], st)]["hide"] for f in folds])
        bc = max([B[(man, f[0], f[1], st)]["cut"] for f in folds]); bi = max([B[(man, f[0], f[1], st)]["inside"] for f in folds]); bh = max([B[(man, f[0], f[1], st)]["hide"] for f in folds])
        lst = min([S[(form, f[0], f[1], st)]["least"] for f in folds]); bl = min([B[(man, f[0], f[1], st)]["least"] for f in folds])
        diff = sum(1 for f in folds if (S[(form, f[0], f[1], st)]["cut"], S[(form, f[0], f[1], st)]["inside"]) != (B[(man, f[0], f[1], st)]["cut"], B[(man, f[0], f[1], st)]["inside"]))
        out.append(f"  step {st} (T1+{4*st}): form folds cut {len(cut)} inside {len(ins)} most cut {mc} inside {mi} hide {mh} px least {lst:.2f} mm | base folds cut {len(bcut)} inside {len(bins)} most cut {bc} inside {bi} hide {bh} px least {bl:.2f} mm | folds cut the base leaves uncut {len(nc)}; folds inside the base leaves 0 {len(ni)}; folds whose cut or inside differs from base {diff}")
    out.append(f"  FOLDS CUT THAT THE BASE LEAVES UNCUT, all steps: {len(newcut)}: " + "; ".join(f"step {a} seed {b[0]} stamp {b[1]} cut {c}" for a, b, c in newcut))
open("nearform_read.out.txt.tmp", "w").write("\n".join(out) + "\n"); os.replace("nearform_read.out.txt.tmp", "nearform_read.out.txt")
