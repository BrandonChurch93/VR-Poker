#!/usr/bin/env python3
"""read103.py (b5758/BARS_r6.md, pushed before this tool): the reads of the rough trial VT103r against its base, the carried rough ad91a0d7. One step a
run, each in its own process; exit 0 if the step's bar holds, 8 if not. b5718/read102.py's way, with the lesson of its two mends kept: this tool's own
names end in 103 (no older tool uses them), the command's words are kept at the top, and names_hold103() is called after every older head.
  lay                      (U1) the rule (P6) by the lay on the built file: the widest speech close 0 px apart from the row; the laugh's peak close 25 or fewer
  bar4 <bar4s.py's print>  (U6) the four counts of each pose on bar4s.py's own print of the built file, none greater than the base's of gate_r6.out
  u3 <pose> <fov>          (U3) one still against the base's still of the same view; pose wide or laugh; fov 13.3 or 70
  r1                       (U4) (R1) of b5648/rough/read98.py ((a), (b), (c), its own lines run as they stand) with the lay of the BASE's file in the place
                           of VT95r's: the base's own two patches, cores and rings; read on the base's still k3_c13 and on the trial's draw
  p3s                      (U5) (P3s) on rough at the laugh's peak from the seat: b5675/rough7.py's Seat and p3s as they stand; 7 px or fewer
  black <pose> <fov>       (U5) px of [0, 0, 0] in the mouth's field, b5700/black1.py's rule (field: a px with a cell of a part 1..6 by bar4s.py's own draw
                           at 8 x 8 cells a px; black: all three bytes 0): the trial's still no more than the base's. The box at the laugh is black1.py's
                           own (x 596..665, y 350..381 at 70 degrees, scaled about the middle by the angle); at the widest speech, where black1.py has
                           no box, the shares' own box of wide.rough.fitted.npz, scaled the same way. Each file's field is by its own lay.
The stills: the base's k3_c13, k3_c70 (the widest speech, in hand) and k5_c13, k5_c70 (the laugh's peak, drawn by base103.sh); the trial's v103B_r13, v103B_r70.
With CONTROL=1 in the environment the 'trial' is the base itself and its own stills (the control before the build). No build, no draw; no file changed."""
import sys, os, re, math, json, hashlib, numpy as np
ARGS103 = tuple(sys.argv); STEP103 = sys.argv[1]; HERE103 = os.path.dirname(os.path.abspath(__file__)); TR103 = os.path.abspath(f"{HERE103}/.."); CONTROL103 = os.environ.get("CONTROL") == "1"
BASE103 = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; TRIAL103 = BASE103 if CONTROL103 else "/dev/shm/mi/vt103/VT103r/vince-head.rough.glb"; ROWS103 = (6092, 6096, 6097, 6100, 6101, 6052, 6053, 6056, 6057, 6061)
assert hashlib.sha256(open(BASE103, "rb").read()).hexdigest().startswith("ad91a0d7e99d875f"), "not the carried rough"
TAGB103 = "THE BASE: the carried rough ad91a0d7"; TAGT103 = ("THE CONTROL: the carried rough against itself" if CONTROL103 else "THE TRIAL: rough VT103r") + f" {hashlib.sha256(open(TRIAL103, 'rb').read()).hexdigest()[:8]}"
_KEEP103 = (ARGS103, STEP103, HERE103, TR103, CONTROL103, BASE103, TRIAL103, ROWS103, TAGB103, TAGT103)
def names_hold103(): assert (ARGS103, STEP103, HERE103, TR103, CONTROL103, BASE103, TRIAL103, ROWS103, TAGB103, TAGT103) == _KEEP103, "an older tool's head changed one of this tool's names"
def png103(who, fov, pose): lbl = (("k5_c" if pose == "laugh" else "k3_c") if (who == "base" or CONTROL103) else "v103B_r"); return f"/dev/shm/mi/lit/{lbl}{'13' if float(fov) < 20 else '70'}/vince_rough_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png"
def sha103(f): return hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]
def end103(ok, what): print(f"read103.py {STEP103}: {what}: {'MET' if ok else 'NOT MET'}"); sys.exit(0 if ok else 8)
def args103(glb, p): return ["bar4s.py", "x", glb, f"/dev/shm/mi/vh2/page_weights.{'laugh' if p == 'laugh' else 'rest'}.rough.placed.json", f"/dev/shm/mi/lit/shares_cull/{p}.rough.fitted.npz"] + (["asthestill"] if p == "laugh" else [])
print(f"read103.py {' '.join(ARGS103[1:])}{' (CONTROL)' if CONTROL103 else ''}: {TAGT103}; the base the carried rough ad91a0d7")
if STEP103 == "bar4":
    base = [int(q) for m in re.findall(r"so the base's four counts, [^:]+: THROUGH (\d+), PAST BACK (\d+), at the seat's size (\d+) and (\d+)", open(f"{HERE103}/gate_r6.out").read()) for q in m]
    out = open(ARGS103[2]).read(); lines = [l for l in out.split("\n") if re.match(r"\s+(THROUGH:|PAST BACK:|at the seat's own size)", l)]; nums = [int(q) for l in lines for q in re.findall(r"(?:on|area on) (\d+) px", l)]
    for l in out.split("\n"):
        if l.startswith("====") or l in lines: print("   " + l.strip()[:250])
    end103(len(lines) == 6 and len(nums) == 8 and len(base) == 8 and all(x <= y for x, y in zip(nums, base)), f"(U6) bar 4 on the built file: lines read {len(lines)} of 6; the eight counts (the widest speech's four, then the laugh's four) {nums} against the base's of gate_r6.out {base} (none greater asked)")
if STEP103 in ("lay", "u3"):
    from scipy import ndimage as ndi
    P2_103 = f"{TR103}/b5700"; src103 = open(f"{P2_103}/pale2.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(P2_103)); exec(src103[:src103.index("STILLS = (")]); names_hold103()
    S103 = 4; CE103 = np.array([((i + 0.5) / S103, (j + 0.5) / S103) for j in range(S103) for i in range(S103)]); E8_103 = np.ones((3, 3), bool)
    def pose103(p): n = {}; sys.argv = args103(TRIAL103, p); exec(HEAD, n); return n
    def xy103(n, fov):
        t = math.tan(math.radians(float(fov) / 2)); globals()["T"] = n["T"]; globals()["Z"] = n["Z"]; return (n["v"] @ n["r"] / n["Z"] / (t * 1280 / 720) + 1) / 2 * 1280, (1 - n["v"] @ n["u"] / n["Z"] / t) / 2 * 720
if STEP103 == "lay":
    res = []
    for p, nm in (("wide", "the widest speech"), ("laugh", "the laugh's peak")):
        n = pose103(p); X, Y = xy103(n, 13.3); xa, ya, xb, yb = 300, 330, 980, 719; tid, zf = lay(X, Y, xa, ya, xb - xa + 1, yb - ya + 1, CE103); K = np.where(tid >= 0, n["kind"][np.where(tid >= 0, tid, 0)], -1); low = (K == 3).any(0); lab, ng = ndi.label(low, structure=E8_103); sz = np.bincount(lab.ravel())[1:]
        stray = low & (lab != (1 + int(sz.argmax()) if ng else 0)); res.append(int(stray.sum())); ys, xs = np.where(stray)
        print(f"   (U1) {nm}, close: px with a cell of the lower teeth {int(low.sum())} in {ng} groups; the row {int(sz.max()) if ng else 0} px; px apart from the row {int(stray.sum())}" + (f" at x {xs.min() + xa}..{xs.max() + xa}, y {ys.min() + ya}..{ys.max() + ya}" if stray.any() else ""))
    names_hold103(); end103(res[0] == 0 and res[1] <= 25, f"(U1) the rule (P6) on rough by the lay: {res[0]} px at the widest speech (0 asked; 151 on the base), {res[1]} px at the laugh's peak (25 or fewer asked; 25 on the base; above 0 it stays NOT MET by name)")
if STEP103 == "u3":
    from PIL import Image
    p, fov = ARGS103[2], ARGS103[3]; n = pose103(p); X, Y = xy103(n, fov); Tt = n["T"]; held = np.where(np.isin(Tt, ROWS103).any(1) & (n["kind"] == 4))[0]; hx, hy = X[Tt[held]], Y[Tt[held]]
    xa, ya, xb, yb = max(int(np.floor(hx.min())) - 4, 0), max(int(np.floor(hy.min())) - 4, 0), min(int(np.ceil(hx.max())) + 4, 1279), min(int(np.ceil(hy.max())) + 4, 719); al = np.zeros((720, 1280), bool); ncell = 0; m = np.zeros((720, 1280), bool)
    if xb >= xa and yb >= ya:
        tid, zf = lay(X, Y, xa, ya, xb - xa + 1, yb - ya + 1, CE103); cm = np.isin(tid, held); ncell = int(cm.sum()); m[ya:yb + 1, xa:xb + 1] = cm.any(0); al = ndi.binary_dilation(m, structure=E8_103, iterations=3)
    names_hold103(); f0, f1 = png103("base", fov, p), png103("trial", fov, p); W0 = np.asarray(Image.open(f0).convert("RGB")).astype(float); W1 = np.asarray(Image.open(f1).convert("RGB")).astype(float); dif = np.abs(W1 - W0).max(2); dm = dif > 2; el = dm & ~al
    def at(mk): return f" (x {np.where(mk)[1].min()}..{np.where(mk)[1].max()}, y {np.where(mk)[0].min()}..{np.where(mk)[0].max()}; greatest {dif[mk].max():.0f})" if mk.any() else ""
    print(f"   the base's still {f0}: sha256 {sha103(f0)}; the trial's {f1}: sha256 {sha103(f1)}")
    print(f"   gums triangles that hold one of the 10 rows: {len(held)}; their box on this still x {xa}..{xb}, y {ya}..{yb}; cells of them nearest by the trial's lay {ncell} ({ncell / 16:.1f} px in area) on {int(m.sum())} px; px within 3 px of such a cell {int(al.sum())}")
    print(f"   px of the 1280 x 720 still that differ at all {int((dif > 0).sum())}; by over 2 of 255 in any byte {int(dm.sum())}{at(dm)}; of those within 3 px of such a cell {int((dm & al).sum())}{at(dm & al)}; ELSEWHERE {int(el.sum())}{at(el)}")
    end103(not el.any(), f"(U3) {p}, {fov} degrees: px that differ by over 2 elsewhere {int(el.sum())} (0 asked); inside {int((dm & al).sum())}")
if STEP103 == "r1":
    s98_103 = open(f"{TR103}/b5648/rough/read98.py").read(); s98_103 = s98_103[s98_103.index("import sys, math, numpy"):s98_103.index("mode = sys.argv[1]")]; old103 = '"/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"'; assert s98_103.count(old103) == 1
    exec(s98_103.replace(old103, repr(BASE103))); names_hold103(); szs103 = [int(q.sum()) for q in patches]
    print(f"   the base's own lay (the carried rough, the widest speech, close): patches {len(patches)}, of {szs103} px, at " + "; ".join(where(q) for q in patches)); assert szs103 == [93, 58], "the base's patches are not the two of r6depth.out"
    b = r1(still("k3_c13"), TAGB103 + ", its own still k3_c13"); f1 = png103("trial", 13.3, "wide"); t = r1(np.asarray(Image.open(f1).convert("RGB")).astype(float), TAGT103 + f", its draw {f1.split('/')[-2]} (sha256 {sha103(f1)}), the SAME px, cores and rings")
    names_hold103(); end103(bool(t), f"(U4) (R1) on the base's own two patches: the base's still {'MET' if b else 'NOT MET'} (forecast NOT MET), the trial's draw {'MET' if t else 'NOT MET'} (MET asked)")
if STEP103 == "p3s":
    B75_103 = f"{TR103}/b5675"; s7_103 = open(f"{B75_103}/rough7.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(B75_103)); exec(s7_103[s7_103.index("import sys, os, math"):s7_103.index('print("rough7.py')]); names_hold103()
    def seat103(path, f):
        FILES["rough"] = path; a = Seat("rough", "laugh"); bx = a.box; a.F = np.asarray(Image.open(f).convert("RGB")).astype(float)[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; a.L = a.F @ WL; return a
    out103 = []
    for tag, path, f in ((TAGB103, BASE103, png103("base", 70, "laugh")), (TAGT103, TRIAL103, png103("trial", 70, "laugh"))):
        a = seat103(path, f); bx = a.box; linm, mark, ref, nj = p3s(a); ys, xs = np.where(mark); out103.append(mark)
        print(f"   {tag}, its still {f.split('/')[-2]} (sha256 {sha103(f)}): the box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}; all-lining px {int(linm.sum())}, not judged {nj}; pale px {int(mark.sum())}" + (f" at x {xs.min() + bx[0]}..{xs.max() + bx[0]}, y {ys.min() + bx[1]}..{ys.max() + bx[1]}: " + ", ".join(f"({x + bx[0]}, {y + bx[1]})" for y, x in zip(ys, xs)) if mark.any() else ""))
    names_hold103(); n0, n1 = int(out103[0].sum()), int(out103[1].sum()); end103(n1 <= 7, f"(U5) (P3s) on rough at the laugh's peak from the seat: the trial {n1} px (7 or fewer asked; it stays NOT MET by name above 0), the base {n0}; on the trial alone {int((out103[1] & ~out103[0]).sum())}")
if STEP103 == "black":
    from PIL import Image
    p, fov = ARGS103[2], float(ARGS103[3]); SRC103 = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD103 = SRC103[:SRC103.index('print(f"==== {label}')]; WL103 = np.array([0.2126, 0.7152, 0.0722])
    b70 = (596, 350, 665, 381) if p == "laugh" else tuple(int(q) for q in np.load("/dev/shm/mi/lit/shares_cull/wide.rough.fitted.npz")["box"]); f = math.tan(math.radians(35.0)) / math.tan(math.radians(fov / 2))
    bx = [max(int(math.floor(640 + (b70[0] - 640) * f)), 0), max(int(math.floor(360 + (b70[1] - 360) * f)), 0), min(int(math.ceil(640 + (b70[2] - 640) * f)), 1279), min(int(math.ceil(360 + (b70[3] - 360) * f)), 719)]; res = []
    for tag, glb, who in ((TAGB103, BASE103, "base"), (TAGT103, TRIAL103, "trial")):
        ns = {}; sys.argv = args103(glb, p); exec(HEAD103, ns); K, tid = ns["draw"](fov, 8, bx)[:2]; fn = png103(who, fov, p); F = np.asarray(Image.open(fn).convert("RGB")).astype(float)[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; L = F @ WL103
        sh = np.stack([(K == q).reshape(K.shape[0] // 8, 8, K.shape[1] // 8, 8).sum((1, 3)) for q in range(8)], 2); field = sh[:, :, 1:7].sum(2) > 0; zero = field & (F.max(2) == 0); dark = field & (L < 12); ys, xs = np.where(zero); res.append(int(zero.sum()))
        print(f"   {tag}, its still {fn.split('/')[-2]} (sha256 {sha103(fn)}): the box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]} (at 70 degrees x {b70[0]}..{b70[2]}, y {b70[1]}..{b70[3]}); the mouth's field {int(field.sum())} px; under luminance 12: {int(dark.sum())}; of [0, 0, 0]: {int(zero.sum())}" + (": " + ", ".join(f"({x + bx[0]}, {y + bx[1]})" for y, x in list(zip(ys, xs))[:12]) if zero.any() else "") + f"; of [0, 0, 0] in the whole box, field or not: {int((F.max(2) == 0).sum())}")
    names_hold103(); end103(res[1] <= res[0], f"(U5) px of [0, 0, 0] in the mouth's field, {p}, {fov:g} degrees: the trial {res[1]}, the base {res[0]} (no more than the base's asked)")
print("read103.py: no such step"); sys.exit(2)
