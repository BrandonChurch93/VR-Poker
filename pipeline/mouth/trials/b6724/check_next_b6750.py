#!/usr/bin/env python3
# check_next_b6750.py (run from the root of the tree; by file, no page, no draw): sets the numbers that NEXT_b6750.md
# quotes beside the pushed prints they come from, and says for each whether the paper holds it and the print gives
# it. Pushed before it is run (B6724 (2)). It checks numbers already read; it names no cause and moves no bar.
import json, re, subprocess, sys
from pathlib import Path

T = Path("pipeline/mouth/trials")
paper = (T / "b6724/NEXT_b6750.md").read_text()
flat = " ".join(paper.split())
A = json.loads((T / "b6724/out/a/print.json").read_text()); B = json.loads((T / "b6724/out/b/print.json").read_text())
la = (T / "b6724/out/a/log.txt").read_text(); lb = (T / "b6724/out/b/log.txt").read_text()
bad = 0
def row(what, in_paper, from_print, ok):
    global bad
    good = bool(ok) and all(s in flat for s in in_paper)
    bad += 0 if good else 1
    print(f"check_next_b6750.py | {'OK ' if good else 'NOT'} | {what}: the paper holds {in_paper}: {all(s in flat for s in in_paper)}; the print gives {from_print}")

cells = {c["n"]: c for k in A["cams"] for c in A["cams"][k]["cells"]}
mmA = [f"{(cells[n]['laysSkinM'] - cells[n]['nearestLevelWithGreenM']) * 1000:.2f}" for n in (1, 2, 3, 4)]
row("read A, mm before the lay's skin, cells 1 to 4", ["12.25, 15.07, 15.85 or more, and 13.19 mm"], mmA, mmA == ["12.25", "15.07", "15.85", "13.19"] and cells[3]["farthestLevelWithoutGreenM"] is None)
tri = {k[:2]: [c["triangle"] for c in A["cams"][k]["cells"] if c["n"] <= 4] for k in A["cams"]}
row("the named triangles of cells 1 to 4", ["c2: 9462; c3: 8765, 8772, 11358"], tri, tri["c2"] == [9462] and tri["c3"] == [8765, 8772, 11358] and tri["c4"] == [])
ic = A["indexCheck"]["indexCount"]
row("the head's triangles", ["12,646 triangles"], f"index count {ic}, a third {ic / 3}", ic == 3 * 12646)
row("the head's children", ["its three children"], A["before"], A["before"]["childrenOfTheHead"] == 3)
cb = {c["n"]: c for k in B["cams"] for c in B["cams"][k]["cells"]}
w4 = [next(z["whole"] for z in cb[n]["fixed"] if z["mmBefore"] == 4) for n in (1, 2, 3, 4)]
row("read B, the whole colour 4 mm before the skin, cells 1 to 4", ["the px does not take the pane's whole colour"], w4, w4 == [False] * 4)
nA = sum(len(A["cams"][k]["stills"]) for k in A["cams"]); nB = sum(len(B["cams"][k]["stills"]) for k in B["cams"])
row("the stills of A and B", ["326.7 s in A (33 stills)", "334.0 s in B (36 stills)"], [nA, nB], nA == 33 and nB == 36)
t = [bool(re.search(r"^\[230\.4 s\] the parts' own lists", la, re.M)), bool(re.search(r"^\[326\.7 s\] c4_draws_seat: step 8 ", la, re.M)),
     bool(re.search(r"^\[232\.9 s\] c2_seat_r20: the plain still 3\.55 s", lb, re.M)), bool(re.search(r"^\[334\.0 s\] CELL 6 RESULT", lb, re.M))]   # the line after B's last still
per = [round((326.7 - 230.4) / 33, 2), round((334.0 - (232.9 - 3.55)) / 36, 2)]
row("the logs' times", ["230.4 s", "232.9 s after 3.55 s", "326.7 s", "334.0 s", "about 2.9 s a still"], f"lines found {t}; seconds a still {per}", all(t) and all(2.85 <= p <= 2.95 for p in per))
est = [round(230 + 18 * p) for p in per] + [round(230 + 10 * p) for p in per]
row("the forecast of the cost", ["275 to 295 s", "255 to 270 s"], f"230 s and 18 stills: {est[:2]} s; and 10 stills: {est[2:]} s", all(275 <= e <= 295 for e in est[:2]) and all(255 <= e <= 270 for e in est[2:]))
ls = subprocess.run(["git", "ls-tree", "-l", "d60d09f49", "stills/mouth1/"], capture_output=True, text=True).stdout.splitlines()   # the commit pushed to stills/mouth1 for B6750 (3)
sizes = [int(l.split()[3]) for l in ls if "/b6724" in l]
mb = [min(sizes) / 1e6, max(sizes) / 1e6] if sizes else [0, 0]
row("the stills' sizes (the twelve of b6724 on stills/mouth1, as the local ref holds it)", ["1.49 to 1.56 MB", "About 27 MB", "15 MB", "about 1.5 MB for each still"],
    f"{len(sizes)} files, {mb[0]:.3f} to {mb[1]:.3f} MB; 18 of them {18 * mb[0]:.1f} to {18 * mb[1]:.1f} MB; 10 of them {10 * mb[0]:.1f} to {10 * mb[1]:.1f} MB",
    len(sizes) == 12 and 1.485 <= mb[0] and mb[1] <= 1.56 and 26.5 <= 18 * mb[0] and 18 * mb[1] <= 28.5 and 14.5 <= 10 * mb[0] and 10 * mb[1] <= 15.6)
r1 = (T / "b6696/out/r1.out").read_text(); sh = [float(x) for x in re.findall(r"the grade NOT undone: ([0-9.]+)", r1)]
row("the paint's share at the six px (r1.out)", ["0.342 to 0.484"], sh, len(sh) == 6 and min(sh) == 0.342 and max(sh) == 0.484)
r97 = " ".join((T / "b6697/RESULT_b6697.md").read_text().split())
row("the px of the whole still moved by the triangle alone (RESULT_b6697.md)", ["moves 1, 4 and 1 px of the whole still at c2, c3 and c4"], "c2 1, c3 4, c4 1 as RESULT_b6697.md has it", "c2 1 (1 triangle(s) painted); c3 4 (4 triangle(s) painted); c4 1 (1 triangle(s) painted)" in r97)
n19 = " ".join((T / "b6697/NEXT_b6719.md").read_text().split())
row("b6697's seconds a still (NEXT_b6719.md)", ["2.84 to 3.79 s a still"], "single stills 2.84 to 3.79 s", "single stills 2.84 to 3.79 s" in n19)
print(f"check_next_b6750.py | checks that did not hold: {bad}")
sys.exit(1 if bad else 0)
