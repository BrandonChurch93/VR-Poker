# skin_rows_curve_read.py -- the read of skin_rows_curve_words.txt (pushed before this tool): line 12's seat stills, the skin rows against
# the peak rows, each px of the kept still taken back through the page's colour step and tone curve, and q read at each stage. By files
# and kept stills alone: no make, no draw, no test, no bar; nothing written. Usage: skin_rows_curve_read.py rough|film (one tier a run),
# in the clone, under ulimit -v 3000000, python3 -B. SIZED (B5935 (1)): it carries skin_rows_read.py whole (its print: rough 0.7 s, peak
# 141 MB; film 1.2 s, 245 MB) and adds sums on 44 px. No line is cut. No word on how a still reads to the eye.
import sys, os, io, json, contextlib, subprocess, resource, time
import numpy as np
sys.dont_write_bytecode = True
tier = sys.argv[1]; assert tier in ("rough", "film"); CL = "/home/user/workspace/VR-Poker"; os.chdir(CL); t0 = time.time()
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
S0 = open("/tmp/vh/u1/page_steps_read.py").read(); STEPS = S0[S0.index("# ---- the page's steps, as the files write them"):S0.index("# ---- the still, the unlit drawn colour")]
i0 = STEPS.index("for s in ("); i1 = STEPS.index(": assert SM.count(s) == 1"); LINES = eval(STEPS[i0 + len("for s in "):i1]); assert len(LINES) == 15, len(LINES)
print("skin_rows_curve_read.py %s | page_steps_read.py blob %s | skin_rows_read.py blob %s" % (tier, blob("/tmp/vh/u1/page_steps_read.py"), blob("/tmp/vh/u2/skin_rows_read.py")))
print("== the page's last pass as each tree writes it (page_steps_read.py reads the clone's; the stills were drawn in the export):")
seen = []
for nm, t in (("my clone", CL), ("my game tree", "/tmp/vh/game"), ("the export", "/tmp/vh/tip")):
    L = json.load(open(t + "/config/look.json")); SM = open(t + "/src/core/sampler.ts").read(); v = (L["exposure"], L["toneCurve"], json.dumps(L["grade"]), all(SM.count(s) == 1 for s in LINES)); seen.append(v)
    print("   %s: config/look.json blob %s: exposure %s, toneCurve %s, grade %s | src/core/sampler.ts blob %s: the 15 lines each found once: %s" % (nm, blob(t + "/config/look.json"), v[0], v[1], v[2], blob(t + "/src/core/sampler.ts"), v[3]))
print("   the numbers and the 15 lines the same in the three: %s" % (seen[0] == seen[1] == seen[2] and seen[0][3]))
if not (seen[0] == seen[1] == seen[2] and seen[0][3]): print("STOPPED: the page's last pass is not the same in the clone and the export; nothing read."); sys.exit(2)
g = {"np": np, "json": json}; exec(STEPS, g); ungrade, uncurve, to_srgb, un_srgb, LW = (g[k] for k in "ungrade uncurve to_srgb un_srgb LW".split())
ns = {"__name__": "carried"}; old = sys.argv; sys.argv = ["x", tier]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open("/tmp/vh/u2/skin_rows_read.py").read(), "skin_rows_read.py", "exec"), ns)
sys.argv = old; im, rows, COLS, SKIN, PEAK, q = (ns[k] for k in "im rows COLS SKIN PEAK q".split()); so = o.getvalue().splitlines()
print("== skin_rows_read.py carried whole; its own first line and its line of the middles, as it prints them now:"); print("   | " + so[0]); print("   | " + [l for l in so if "THE MIDDLE OF THE" in l][0].strip())
def stages(px):
    px = np.asarray(px, float); c1 = ungrade(px[None, :])[0]; edge = bool(((px <= 0) | (px >= 255)).any()); out1 = bool(((c1 < 0) | (c1 > 1)).any())
    xl, ok = uncurve(np.clip(c1, 0.0, 1.0)[None, :]); xl = xl[0]; whole = bool(ok[0]) and not edge and not out1 and bool((xl > 0).all())
    return to_srgb(np.clip(c1, 0.0, 1.0)) * 255.0, to_srgb(np.clip(xl, 0.0, None)) * 255.0, xl, whole
print("== BY COLUMN, skin rows y %d..%d (mean of the px's q) and the still's peak row (the greatest q of y %d..%d). q = 100 x (R - G) / (R + G + B), each stage's colour written as sRGB." % (SKIN[0], SKIN[-1], PEAK[0], PEAK[-1]))
print("   x | peak row | peak less skin: D_unlit, D_before the curve, D_after the curve, D_still | parts of LEFT: before the curve, in the curve, in the colour step; LEFT | level before the curve (luminance): skin, peak | what the px has of light and grade, G/R and B/R (before the curve over the unlit, both linear): skin, peak")
tab = []; dropped = []; nwhole = 0; npx = 0
for x in COLS:
    pq = [q(im[y, x]) for y in PEAK]; py = PEAK[int(np.argmax(pq))]; ys = list(SKIN) + [py]; rec = {}; bad = []
    for y in ys:
        npx += 1; r = rows.get((x, y)); a, b, xl, whole = stages(im[y, x]); nwhole += whole
        if not r or not whole: bad.append((y, "no cell of the head" if not r else "not taken back whole")); continue
        un = np.asarray(r["unlit"], float); ul = un_srgb(un / 255.0); rt = xl / np.maximum(ul, 1e-9)
        rec[y] = (q(un), q(b), q(a), q(im[y, x]), float(xl @ LW), rt[1] / rt[0], rt[2] / rt[0])
    if bad: dropped.append((x, bad)); print("   %d | %d | DROPPED: %s" % (x, py, "; ".join("y %d %s" % b_ for b_ in bad))); continue
    sk = np.mean([rec[y] for y in SKIN], 0); pk = np.array(rec[py]); D = pk[:4] - sk[:4]; parts = (D[1] - D[0], D[2] - D[1], D[3] - D[2]); left = D[3] - D[0]
    tab.append(list(D) + list(parts) + [left, sk[4], pk[4], sk[5], sk[6], pk[5], pk[6]])
    print("   %d | %d | %+.2f, %+.2f, %+.2f, %+.2f | %+.2f, %+.2f, %+.2f; %+.2f | %.4f, %.4f | %.3f and %.3f, %.3f and %.3f" % (x, py, D[0], D[1], D[2], D[3], parts[0], parts[1], parts[2], left, sk[4], pk[4], sk[5], sk[6], pk[5], pk[6]))
print("   px read %d; taken back whole %d; columns dropped %d of %d" % (npx, nwhole, len(dropped), len(COLS)))
if tab:
    A = np.array(tab); md = np.median(A, 0); n = len(A)
    print("== THE MIDDLE OF THE %d COLUMNS (each number its own middle; the middles need not add up): D_unlit %+.2f | D_before %+.2f | D_after %+.2f | D_still %+.2f" % (n, md[0], md[1], md[2], md[3]))
    print("   parts of LEFT: BEFORE THE CURVE %+.2f | IN THE CURVE %+.2f | IN THE COLOUR STEP %+.2f | LEFT %+.2f | the means of the same: %+.2f, %+.2f, %+.2f; %+.2f (the means do add up)" % (md[4], md[5], md[6], md[7], A[:, 4].mean(), A[:, 5].mean(), A[:, 6].mean(), A[:, 7].mean()))
    hi = int((A[:, 9] > A[:, 8]).sum()); print("   the level before the curve: skin rows middle %.4f, peak row middle %.4f, peak over skin middle of the ratios %.3f; higher on the peak row in %d of %d columns" % (md[8], md[9], float(np.median(A[:, 9] / A[:, 8])), hi, n))
    print("   what the px has of light and grade: G/R skin %.3f, peak %.3f | B/R skin %.3f, peak %.3f (middles)" % (md[10], md[12], md[11], md[13]))
    big = int(np.argmax(np.abs(md[4:7]))); nm3 = ("BEFORE THE CURVE", "IN THE CURVE", "IN THE COLOUR STEP")
    print("V1 %s (the part before the curve within 0.5 of 0): %+.2f: %s" % (tier, md[4], "HELD" if abs(md[4]) <= 0.5 else "WRONG"))
    print("V2 %s (the part in the curve the greatest of the three, negative, -1.5 or lower): %+.2f; the greatest of the three by size is %s: %s" % (tier, md[5], nm3[big], "HELD" if (big == 1 and md[5] <= -1.5) else "WRONG"))
    print("V3 %s (the part in the colour step within 0.7 of 0): %+.2f: %s" % (tier, md[6], "HELD" if abs(md[6]) <= 0.7 else "WRONG"))
    print("V4 %s (the level before the curve higher on the peak row in 9 or more of the 11 columns): %d of %d: %s" % (tier, hi, n, "HELD" if (hi >= 9 and n == 11) else ("WRONG" if n == 11 else "NOT READ on 11 columns")))
print("NOT READ: the 28 columns of addenda Z and AI beyond these 11; which lamp or term of the light's file gives the level; anything of the close view. No bar. Line 12 stays as it reads.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
