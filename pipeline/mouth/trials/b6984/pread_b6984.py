#!/usr/bin/env python3
# pread_b6984.py (B6984 (1) and (2); WORDS_C5_b6984.md pushed first; pushed before it runs). By file, no page: it reads the print of the ONE
# start of C5 (/dev/shm/mi/b6984/draw/print.json, its log and exit, the stage's print) and b6956's pushed print, and prints rows (P1) to (P6)
# of the words' forecast, each HELD or FELL, with the numbers. It names no cause.
import json, os, re, glob, sys
here = os.path.dirname(os.path.abspath(__file__)); S = "/dev/shm/mi/b6984"; D = S + "/draw"
p = json.load(open(D + "/print.json")); old = json.load(open(os.path.join(here, "..", "b6956", "out", "print.json")))
c = p["w6"][0]; o = c["depthRead"]["out"]; c5 = o.get("c5") or {}; oo = old["w6"][0]["depthRead"]["out"]
pr = o["cameraProjection"]; metres = lambda d: pr[14] / (2 * d - 1 + pr[10])
def row(name, ok, forecast, came): print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {forecast} | came: {came}")
# (P1)
ex = open(D + "/exit").read().strip(); st = open(S + "/stage_d_draw.out", encoding="utf-8", errors="replace").read()
m = re.search(r"the run: exit (\d+) .*?, (\d+) s", st); secs = int(m.group(2)) if m else -1
roots = [int(x) for x in re.findall(r"(?:before the page run|after the run)[^\n]*?root (\d+) MB", st)]
pngs = len(glob.glob(D + "/*.png")); same = [k for k in ("depthRead", "watchRead", "withRead", "gpuRead", "cornerRead", "back") if c[k].get("theSameBytesAsThePlain") is True]
errs = {"before": o.get("errorBefore"), "atTheEnd": o.get("errorAtTheEnd"), "afterTheStateWasPutBack": o.get("errorAfterTheStateWasPutBack"), "afterTheCounts": c5.get("errorAfterTheCounts"), "afterTheFalls": c5.get("errorAfterTheFalls")}
sb = o.get("stateBack") or {}
row("P1", ex == "0" and 0 <= secs <= 328 and pngs == 7 and len(same) == 6 and sb.get("differ") == [] and all(v == 0 for v in errs.values()) and not o.get("error") and not c5.get("error") and len(roots) == 2 and roots[0] == roots[1],
    "exit 0; 262 s, bound 328 s; 7 stills, each the plain's bytes; state put back; GL errors 0; root the same",
    f"exit {ex}; {secs} s; {pngs} stills, {len(same)} of 6 after the plain with the plain's bytes; state read {sb.get('read')}, the same {sb.get('theSame')}; GL errors {errs}; the hook's error {o.get('error')}; C5's error {c5.get('error')}; root {roots}; the read took {o.get('milliseconds')} ms in the head's draw (b6956: {oo.get('milliseconds')})")
if not c5.get("counts"): print("C5's block left no counts; rows (P2) to (P5) NOT READ"); sys.exit(1)
px = c5["px"]; by = o["depth"]["bySample"]; print(f"the nine px (window, y up): {px}; the one depth {c5['z']} = {metres(c5['z']):.6f} m; the mask false after the counts {c5.get('theMaskWasFalseAfterTheCounts')}, after the falls {c5.get('theMaskWasFalseAfterTheFalls')}")
print("the halving at px 4, by sample (x, y up): " + "; ".join(f"({s['x']}, {s['yUp']}) lo {s['lo'][4]:.8f} hi {s['hi'][4]:.8f} = {metres(s['hi'][4]):.6f} m" for s in by))
# (P2)
W = [(r["shown"]["whole"], r["cover"]["whole"]) for r in c5["counts"]]
row("P2", W[4] == (3, 4) and all(w == (4, 4) for n, w in enumerate(W) if n != 4), "whole px at 0.9562: 3 of 4 at (472, 544); 4 of 4 at the eight; cover 4 of 4 at all nine", f"shown, by px: {[w[0] for w in W]}; cover: {[w[1] for w in W]}")
# (P3)
r4 = c5["counts"][4]; sh = r4["shown"]; cv = r4["cover"]; Q = ["lowerLeft", "lowerRight", "upperLeft", "upperRight"]
row("P3", [sh[k] for k in ("left", "right", "lower", "upper")] == [2, 1, 2, 1] and [sh[q] for q in Q] == [1, 1, 1, 0],
    "at (472, 544): left 2, right 1, lower 2, upper 1; quarters lower left 1, lower right 1, upper left 1, upper right 0",
    f"shown: left {sh['left']}, right {sh['right']}, lower {sh['lower']}, upper {sh['upper']}; quarters {dict((q, sh[q]) for q in Q)}; cover: halves {[cv[k] for k in ('left', 'right', 'lower', 'upper')]}, quarters {[cv[q] for q in Q]}")
dark = [q for q in Q if cv[q] - sh[q] > 0]; print(f"   the quarter(s) of (472, 544) with a sample that stays dark at 0.9562: {dark}; the table has sample 4 at x 0.625, y up 0.875 (upperRight); the mirrored x would be upperLeft")
print("   cover by quarter at the nine px: " + "; ".join(str([r['cover'][q] for q in Q]) for r in c5["counts"])); print("   raw bytes at px 4 (cover, shown): " + str(r4["raw"]))
# (P4)
tq = lambda x, y: ("lower" if y < 0.5 else "upper") + ("Left" if x < 0.5 else "Right"); ok4 = 0; off = []
for f in c5["falls"]:
    d = [a - b for a, b in zip(f["atLo"], f["atHi"])]; fell = [q for q, v in zip(f["quarters"], d) if v != 0]; t = tq(f["x"], f["yUp"])
    if fell == [t] and sum(d) == 1: ok4 += 1
    else: off.append((f["px"], f["sample"], t, fell, d))
row("P4", ok4 == 36 and len(c5["falls"]) == 36, "beside the paper: the quarter that falls by one between lo and hi is the table's quarter for that sample, 36 of 36", f"{ok4} of {len(c5['falls'])}; not so: {off[:8]}")
f4 = [f for f in c5["falls"] if f["px"] == px[4]]; print("   at (472, 544), by sample: " + "; ".join(f"sample {f['sample'] + 1} ({f['x']}, {f['yUp']}): at lo {f['atLo']}, at hi {f['atHi']}" for f in f4) + f"; quarters in the order {Q}")
# (P5)
cp = c5.get("copy") or {}; vals = cp.get("values"); STEP = 1 / (2 ** 24 - 1)
if not vals or cp.get("error"): row("P5", False, "the copy comes with no GL error; each of the nine px's value is one of its four halving values within 2 steps", f"NOT READ: {cp.get('error')}; {dict((k, v) for k, v in cp.items() if k not in ('values', 'metresBeforeTheEye'))}")
else:
    hit = []; 
    for n, (x, y) in enumerate(px):
        v = vals[(x - cp["box"][0]) + 5 * (y - cp["box"][1])]; ds = [abs(v - s["hi"][n]) / STEP for s in by]; k = min(range(len(ds)), key=lambda i: ds[i]); hit.append((k + 1, round(ds[k], 2), v))
    e = (cp.get("errorAfterTheCopy"), cp.get("errorAfterTheRead"))
    row("P5", e == (0, 0) and all(h[1] <= 2 for h in hit), "the copy comes with no GL error; each of the nine px's value is one of its four halving values within 2 steps of a 24-bit depth; which of the four not forecast",
        f"GL errors {e}; the mask false at the copy {cp.get('theMaskWasFalseAtTheCopy')}; by px (nearest sample, steps off): {[(h[0], h[1]) for h in hit]}")
    print(f"   the copy at (472, 544): {hit[4][2]:.8f} = {metres(hit[4][2]):.6f} m; all 25 values, rows from the foot: {[round(v, 8) for v in vals]}")
# (P6)
sm = sum(1 for k in range(4) for n in range(18) if by[k]["hi"][n] == oo["depth"]["bySample"][k]["hi"][n])
row("P6", sm == 72, "the halving gives b6956's numbers again: 72 of 72 the same hi", f"{sm} of 72; the places {'the same' if [(s['x'], s['yUp']) for s in by] == [(s['x'], s['yUp']) for s in oo['depth']['bySample']] else 'NOT the same'} as b6956's")
