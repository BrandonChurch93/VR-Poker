# line16_rule_read2.py -- the SECOND FORM of line16_rule_read.py (line16_before_words.txt, pushed before it): the film path is its one word; colours print plain; the point place printed. Carries BY TEXT the rule lines of lip_shade.py's
# one() (from "raw = bytearray(" to the line that begins "    f = np.ones(n)") and none of its writing lines; reads the placed film
# only ("rb"); makes no file. Usage: in the clone, (ulimit -v 3000000; python3 -B line16_rule_read.py). No line is cut.
import sys, os, json, struct, hashlib, subprocess, resource, time
import numpy as np
sys.dont_write_bytecode = True
t0 = time.time(); F = sys.argv[1] if len(sys.argv) > 1 else "public/assets/men/vince-head.film.glb"; LS = "pipeline/heads/vince/tripo/lip_shade.py"; TJ = "pipeline/heads/vince/tripo/tripo.json"; PT = 5830
blob = lambda p: subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
txt = open(LS).read().split("\n"); i0 = [i for i, l in enumerate(txt) if l.startswith("    raw = bytearray(")]; i1 = [i for i, l in enumerate(txt) if l.startswith("    f = np.ones(n)")]; assert len(i0) == 1 and len(i1) == 1 and i0[0] < i1[0]
body = "\n".join(l[4:] for l in txt[i0[0]:i1[0] + 1]); assert "open(dst" not in body and ".write(" not in body and "wb" not in body, "a writing line is in the carried text"
C = json.load(open(TJ))["fit"]["lipShade"]; DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
print("line16_rule_read.py | %s blob %s | %s blob %s, its lines %d to %d carried (%d lines; none writes) | %s blob %s | fit.lipShade: %s" % (F, blob(F), LS, blob(LS), i0[0] + 1, i1[0] + 1, i1[0] - i0[0] + 1, TJ, blob(TJ), json.dumps({k: v for k, v in C.items() if k != "note"})))
ns = {"np": np, "json": json, "struct": struct, "src": F, "tier": "film", "C": C, "DT": DT, "W": W}; exec(body, ns)
P, part, J, sb, kept, line, f, tris, n = (ns[k] for k in "P part J sb kept line f tris n".split()); o, ac = ns["where"](ns["pr"]["attributes"]["COLOR_0"]); col = np.frombuffer(bytes(ns["raw"]), "u1", n * 4, o).reshape(-1, 4)[:, :3].astype(int)
S = f != 1.0; print("== the rule on the placed film: points %d | sb %d | kept %d | the line's own (of sb, not kept) %d | S (the rule gives the factor %s) %d" % (n, int(sb.sum()), int(kept.sum()), int((line & sb & ~kept).sum()), C["factor"], int(S.sum())))
nb = sorted(set(int(i) for i in tris[(tris == PT).any(1)].ravel()) - {PT})
print("== (1) point %d and the %d other points of its triangles: index | in sb | _PART | jawOpen's move in y, thousandths (limit %.1f) | |x| thousandths (limit %.1f) | kept | the line's own | the rule gives | colour in the placed film" % (PT, len(nb), C["goesWithTheJawUnderM"] * 1000, C["keepLowerMiddleWithinM"] * 1000))
for i in [PT] + nb: print("   %d | %s | %d | %+.3f | %.2f | %s | %s | %s | %s" % (i, bool(sb[i]), part[i], J[i, 1] * 1000, abs(P[i, 0]) * 1000, bool(kept[i]), bool(line[i]), ("the factor" if S[i] else "1"), tuple(int(v) for v in col[i])))
sh = lambda c: tuple(int(v) for v in np.round(np.array(c) * C["factor"]).astype(np.uint8))
print("   point %d: place in the file axes, thousandths: %s | points of the mesh %d" % (PT, ", ".join("%+.2f" % (v * 1000) for v in P[PT]), n))
print("W1 (5830 in sb, _PART 0, in S): %s" % ("HELD" if (sb[PT] and part[PT] == 0 and S[PT]) else "WRONG"))
jy = J[PT, 1] * 1000; print("W2 (not kept because its move in y is not under the limit; |x| within; the move between -4.0 and -2.0): move %+.3f, |x| %.2f, kept %s: %s" % (jy, abs(P[PT, 0]) * 1000, bool(kept[PT]), "HELD" if (not kept[PT] and abs(P[PT, 0]) < C["keepLowerMiddleWithinM"] and J[PT, 1] >= C["goesWithTheJawUnderM"] and -4.0 <= jy <= -2.0) else "WRONG"))
q = 27805; print("W3 (5830 not the line's own; 27805 kept or the line's own): 5830 line %s; 27805 in sb %s, kept %s, line %s: %s" % (bool(line[PT]), bool(sb[q]), bool(kept[q]), bool(line[q]), "HELD" if (not line[PT] and (kept[q] or line[q])) else "WRONG"))
u, cnt = np.unique(col[S], axis=0, return_counts=True); print("== (2) colours of S's %d points in the placed film (colour: count | what the factor would make of it):" % int(S.sum()))
for uu, cc in zip(u, cnt): print("   %s: %d | %s%s" % (tuple(int(v) for v in uu), cc, sh(uu), "" if sh(uu) != tuple(int(v) for v in uu) else " (the same: no change)"))
two = ((col == (13, 4, 4)).all(1) | (col == (20, 20, 20)).all(1)); n2 = int((S & two).sum()); print("   of S at (13, 4, 4) or (20, 20, 20): %d | points at those two colours NOT in S: %d | points of S at another colour: %d: %s" % (n2, int((two & ~S).sum()), int((S & ~two).sum()), sorted(int(i) for i in np.where(S & ~two)[0])[:40]))
print("W4 (S 423 or more; 422 of them at the two colours): S %d, %d: %s" % (int(S.sum()), n2, "HELD" if (S.sum() >= 423 and n2 == 422) else "WRONG"))
print("NOT READ: which commit's tool or numbers made the placed film's colours (my history is shallow); the rough. No file made. No bar. Line 16 stays as it reads.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
