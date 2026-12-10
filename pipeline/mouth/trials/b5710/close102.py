#!/usr/bin/env python3
"""close102.py (b5710/WORDS_rows.md, pushed before this tool): (T1), (T2), (T2s) on film at the widest speech close: the base VT99f (v99B_f13) and the trial
VT101f (v101B_f13), by b5648/film/read99.py's own lay, rules and judge, run as they stand (its lines up to its own run). No build, no draw, no bar."""
import sys, os, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); F99 = f"{HERE}/../b5648/film"; src = open(f"{F99}/read99.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(F99)); exec(src[src.index("import sys, os, numpy"):src.index("mode = sys.argv[1]")])
V101 = "/dev/shm/mi/vt101/VT101f/vince-head.film.glb"; K0, tid0, sh0, T, KN = lay2(BASE, "wide"); px8 = p7mask(sh0)
print(f"close102.py (b5710/WORDS_rows.md): film, the widest speech, close 13.3 degrees, px x {box[0]}..{box[2]}, y {box[1]}..{box[3]}; today's (P7) px by read99.py's copy of the rule: {int(px8.sum())}")
K9, tid9, sh9, _, _ = lay2(NEW, "wide"); F9 = still("v99B_f13"); r9 = judge("THE BASE: film VT99f 8d1974f4, the lay of that file, its still v99B_f13", K9, sh9, lum(F9), px8)
K1, tid1, sh1, _, _ = lay2(V101, "wide"); F1 = still("v101B_f13"); r1 = judge("THE TRIAL: film VT101f 80d6a64d, the lay of that file, its still v101B_f13", K1, sh1, lum(F1), px8)
print(f"the two: (T1) the base {'MET' if r9[0] else 'NOT MET'}, the trial {'MET' if r1[0] else 'NOT MET'}; (T2) the base {'MET' if r9[1] else 'NOT MET'}, the trial {'MET' if r1[1] else 'NOT MET'}; (T2s) px outside: the base {r9[2]}, the trial {r1[2]}; cells whose nearest kind differs between the two lays {int((K9 != K1).sum())}; px of the box that differ between the two stills {int((np.abs(F9 - F1).max(2)[box[1]:box[3] + 1, box[0]:box[2] + 1] > 0).sum())}")
print("close102.py: done")
