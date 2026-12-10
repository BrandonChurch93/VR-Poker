#!/usr/bin/env python3
"""b4read.py (b5771/WORDS_b4r.md and BARS_b4r.md, both pushed before this tool): the read of the rough VT95r 27ea6640 against the carried rough ad91a0d7
on ONE tree (b581e6db). No build, no draw, no file of a head changed; prints only. One step a run, each in its own process:
  o0        (O0) the widest speech: VT95r's stills against the carried rough's, px that differ at all, both sizes; the laugh's control (a still against itself)
  o1        (O1) bar4s.py's own print of each file (four runs, one after another), the eight counts of each
  o23       (O2), (O3) the laugh's peak, close and from the seat: px that differ; near row 6178's triangles or ELSEWHERE; darker and lighter px; what lies on
            the darker px by VT95r's lay; the base's THROUGH px and their colour on both stills
  o4        (O4) the rows of my list on rough: b5758/read103.py's steps p3s, black (laugh, both sizes) and lay, run as they stand with VT95r in the trial's
            place (its file and its stills lmB_r13, lmB_r70) by three replacements of names (its own folder's name is given to it as its file's); read103.py's own bars are NOT this read's: its exit is not used
  o5        the words' item 5: row 6178's step scaled in memory on the carried rough (no file written): bar 4's four counts at the laugh for each share
  x103 ...  (inner) read103.py with the three replacements, the rest of the command handed to it
This tool's own names end in _b4; bar4s.py is run in dicts of its own, so no older head can change them."""
import sys, os, re, io, math, hashlib, subprocess, contextlib, numpy as np
STEP_b4 = sys.argv[1]; HERE_b4 = os.path.dirname(os.path.abspath(__file__)); TR_b4 = os.path.abspath(f"{HERE_b4}/.."); LIT_b4 = "/dev/shm/mi/lit"; VH_b4 = "/dev/shm/mi/vh2"
BASE_b4 = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; V95_b4 = "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"; ROW_b4 = 6178; WL_b4 = np.array([0.2126, 0.7152, 0.0722])
def sha_b4(f): return hashlib.sha256(open(f, "rb").read()).hexdigest()
assert sha_b4(BASE_b4).startswith("ad91a0d7e99d875f") and sha_b4(V95_b4).startswith("27ea664055b077dc"), "not the two files"
def png_b4(who, fov, pose): return f"{LIT_b4}/{('lmB_r' if who == 'v95' else ('k5_c' if pose == 'laugh' else 'k3_c'))}{'13' if float(fov) < 20 else '70'}/vince_rough_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png"
def args_b4(glb, p): return ["bar4s.py", "x", glb, f"{VH_b4}/page_weights.{'laugh' if p == 'laugh' else 'rest'}.rough.placed.json", f"{LIT_b4}/shares_cull/{p}.rough.fitted.npz"] + (["asthestill"] if p == "laugh" else [])
def nums_b4(out):
    lines = [l for l in out.split("\n") if re.match(r"\s+(THROUGH:|PAST BACK:|at the seat's own size)", l)]; return [int(q) for l in lines for q in re.findall(r"(?:on|area on) (\d+) px", l)], lines
def where_b4(m): ys, xs = np.where(m); return f"x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}" if m.any() else "nowhere"
def rgb_b4(a): return "[" + ", ".join(f"{x:.0f}" for x in a) + "]"
print(f"b4read.py {' '.join(sys.argv[1:])}: VT95r {sha_b4(V95_b4)[:8]} against the carried rough {sha_b4(BASE_b4)[:8]}")
if STEP_b4 == "x103":
    s = open(f"{TR_b4}/b5758/read103.py").read()
    for old, new in (('"/dev/shm/mi/vt103/VT103r/vince-head.rough.glb"', repr(V95_b4)), ('"v103B_r"', '"lmB_r"'), ('"THE TRIAL: rough VT103r"', '"THE TRIAL: rough VT95r"')):
        assert s.count(old) == 1, old; s = s.replace(old, new)
    sys.argv = ["read103.py"] + sys.argv[2:]; exec(compile(s, "read103.py", "exec"), {"__name__": "__main__", "__file__": f"{TR_b4}/b5758/read103.py"}); sys.exit(0)
if STEP_b4 == "o0":
    from PIL import Image
    res = []
    for fov in (13.3, 70):
        f0, f1 = png_b4("base", fov, "wide"), png_b4("v95", fov, "wide"); a = np.asarray(Image.open(f0).convert("RGB")).astype(int); b = np.asarray(Image.open(f1).convert("RGB")).astype(int); n = int((np.abs(a - b).max(2) > 0).sum()); res.append(n)
        print(f"   the widest speech, {fov:g} degrees: the carried rough's {f0.split('/')[-2]} (sha256 {sha_b4(f0)[:16]}) against VT95r's {f1.split('/')[-2]} (sha256 {sha_b4(f1)[:16]}): px that differ at all {n} of {a.shape[0] * a.shape[1]}")
        f2 = png_b4("base", fov, "laugh"); c = np.asarray(Image.open(f2).convert("RGB")).astype(int); k = int((np.abs(c - c).max(2) > 0).sum()); res.append(k); f3 = png_b4("v95", fov, "laugh")
        print(f"   the laugh's peak, {fov:g} degrees, the control: {f2.split('/')[-2]} (sha256 {sha_b4(f2)[:16]}) against itself: {k} px; VT95r's still there is {f3.split('/')[-2]} (sha256 {sha_b4(f3)[:16]}), {Image.open(f3).size}")
    ok = not any(res); print(f"b4read.py o0: (O0) the pairs are one tree's: {res} (all 0 asked): {'MET' if ok else 'NOT MET'}"); sys.exit(0 if ok else 8)
if STEP_b4 == "o1":
    got = {}
    for tag, glb in (("the carried rough", BASE_b4), ("VT95r", V95_b4)):
        out = ""
        for nm, p in (("THE WIDEST SPEECH", "wide"), ("THE LAUGH'S PEAK", "laugh")):
            a = args_b4(glb, p); a[1] = f"{nm}; rough, {tag}"; out += subprocess.run([sys.executable] + a, cwd="/dev/shm/mi/bar4", capture_output=True, text=True).stdout
        n, lines = nums_b4(out); got[tag] = n
        for l in out.split("\n"):
            if l.startswith("====") or l in lines: print("   " + l.strip()[:230])
    ok0 = got["the carried rough"] == [0, 0, 0, 0, 16, 0, 3, 0]; ok1 = got["VT95r"] == [0] * 8
    print(f"b4read.py o1: (O1) bar 4's eight counts: the carried rough {got['the carried rough']} (the control: 0, 0, 0, 0, 16, 0, 3, 0 asked: {'right' if ok0 else 'WRONG'}); VT95r {got['VT95r']} (all 0 asked): {'MET' if ok0 and ok1 else 'NOT MET'}"); sys.exit(0)
if STEP_b4 == "o4":
    def run(extra, env=None):
        e = dict(os.environ); e.update(env or {}); r = subprocess.run([sys.executable, os.path.abspath(__file__), "x103"] + extra, capture_output=True, text=True, env=e, cwd="/dev/shm/mi")
        for l in r.stdout.split("\n"):
            if l.startswith("   ") or l.startswith("read103.py"): print("      " + l.strip()[:420])
        if r.returncode not in (0, 8): print("      STDERR: " + r.stderr[-600:]); sys.exit(3)
        return r.stdout
    o = run(["p3s"]); m = re.search(r"the trial (\d+) px .*?, the base (\d+); on the trial alone (\d+)", o); p3 = [int(q) for q in m.groups()]
    bl = []
    for fov in ("13.3", "70"): o = run(["black", "laugh", fov]); m = re.search(r"the trial (\d+), the base (\d+) \(no more", o); bl.append([int(q) for q in m.groups()])
    lay = []
    for env in ({"CONTROL": "1"}, {}): o = run(["lay"], env); m = re.search(r"by the lay: (\d+) px at the widest speech .*?, (\d+) px at the laugh's peak", o); lay.append([int(q) for q in m.groups()])
    ok = p3[0] <= p3[1] and all(a <= b for a, b in bl) and all(a <= b for a, b in zip(lay[1], lay[0]))
    print(f"b4read.py o4: (O4) VT95r no greater than the carried rough: (P3s) at the laugh from the seat {p3[0]} against {p3[1]} (on VT95r alone {p3[2]}); px of [0, 0, 0] in the mouth's field at the laugh, close {bl[0][0]} against {bl[0][1]}, seat {bl[1][0]} against {bl[1][1]}; (P6) by the lay, the widest speech {lay[1][0]} against {lay[0][0]}, the laugh's peak {lay[1][1]} against {lay[0][1]}: {'MET' if ok else 'NOT MET'} (the rows stay NOT MET by name above 0)"); sys.exit(0)
# ---- o23 and o5: bar4s.py's own head, run in dicts
from scipy import ndimage as ndi
from PIL import Image
SRC_b4 = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD_b4 = SRC_b4[:SRC_b4.index('print(f"==== {label}')]; KEY_b4 = 'P = M.posed(g, w);'; assert SRC_b4.count(KEY_b4) == 1 and HEAD_b4.count(KEY_b4) == 1; PATCH_b4 = 'P = M.posed(g, w); P = P + SHIFT;'; E8_b4 = np.ones((3, 3), bool)
def pose_b4(glb, shift=0.0): n = {"SHIFT": shift}; sys.argv = args_b4(glb, "laugh"); exec(HEAD_b4.replace(KEY_b4, PATCH_b4), n); return n
def full_b4(glb, shift, label):
    n = {"SHIFT": shift}; sys.argv = args_b4(glb, "laugh"); sys.argv[1] = label; buf = io.StringIO()
    with contextlib.redirect_stdout(buf): exec(SRC_b4.replace(KEY_b4, PATCH_b4), n)
    return buf.getvalue()
def xy_b4(n, fov, S=1, x0=0, y0=0): t = math.tan(math.radians(fov) / 2); return (n["v"] @ n["r"] / n["Z"] / (t * 1280 / 720) + 1) / 2 * 1280 * S - x0 * S, (1 - n["v"] @ n["u"] / n["Z"] / t) / 2 * 720 * S - y0 * S
def ztris_b4(n, fov, S, box, tris):
    """the least depth, along the eye's axis, of the named triangles on each cell of the box, whatever stands before them and whichever way they face"""
    x0, y0, x1, y1 = box; Hb, Wb = (y1 - y0 + 1) * S, (x1 - x0 + 1) * S; X, Y = xy_b4(n, fov, S, x0, y0); Z = n["Z"]; zt = np.full((Hb, Wb), 1e9); px, py = np.meshgrid(np.arange(Wb) + 0.5, np.arange(Hb) + 0.5)
    for ti in tris:
        a, b, c = n["T"][ti]; den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb; ins = (la >= 0) & (lb >= 0) & (lc >= 0)
        with np.errstate(divide="ignore", invalid="ignore"): z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c])
        ok = ins & (z < zt); zt[ok] = z[ok]
    return zt
def cells_b4(mask, S): return mask.reshape(mask.shape[0] // S, S, mask.shape[1] // S, S).sum((1, 3))
nb_b4 = pose_b4(BASE_b4); nv_b4 = pose_b4(V95_b4); TRIS_b4 = np.where((nb_b4["T"] == ROW_b4).any(1))[0]; assert (nb_b4["T"] == nv_b4["T"]).all(); dP_b4 = nv_b4["P"] - nb_b4["P"]; moved = np.where(np.abs(dP_b4).max(1) > 1e-9)[0]
print(f"   posed at the laugh by the files: rows whose place differs {moved.tolist()}; row {ROW_b4}: {np.linalg.norm(dP_b4[ROW_b4]) * 1000:.4f} mm, direction [{', '.join(f'{c:+.3f}' for c in dP_b4[ROW_b4] / max(np.linalg.norm(dP_b4[ROW_b4]), 1e-12))}]; triangles that hold row {ROW_b4}: {len(TRIS_b4)}: {TRIS_b4.tolist()}, kinds {sorted(set(nb_b4['kind'][TRIS_b4].tolist()))} (6 lining)")
def near_b4(fov):
    """px on which a triangle that holds the row is nearest by either file's lay at 16 cells a px; and the base's THROUGH cells (bar4s.py's own rule) on the same box"""
    xs, ys = [], []
    for n in (nb_b4, nv_b4): X, Y = xy_b4(n, fov); xs.append(X[n["T"][TRIS_b4]]); ys.append(Y[n["T"][TRIS_b4]])
    xs, ys = np.concatenate(xs).ravel(), np.concatenate(ys).ravel(); box = (max(int(np.floor(xs.min())) - 12, 0), max(int(np.floor(ys.min())) - 12, 0), min(int(np.ceil(xs.max())) + 12, 1279), min(int(np.ceil(ys.max())) + 12, 719)); m = np.zeros((720, 1280), bool); out = []
    for n in (nb_b4, nv_b4):
        K, tid, zf, zs, zb = n["draw"](fov, 4, box); c = cells_b4(np.isin(tid, TRIS_b4), 4); m[box[1]:box[3] + 1, box[0]:box[2] + 1] |= c > 0; tq = np.where(tid >= 0, tid, 0); thr = (tid >= 0) & n["insideT"][tq] & (zs < 1e8) & (zs - zf <= 0.015); out.append((cells_b4(thr, 4), int(c.sum()), int((c > 0).sum())))
    return box, m, out
if STEP_b4 == "o23":
    verdict = {}
    for fov, nm in ((13.3, "close"), (70, "from the seat")):
        box, m, out = near_b4(fov); al = ndi.binary_dilation(m, structure=E8_b4, iterations=3); f0, f1 = png_b4("base", fov, "laugh"), png_b4("v95", fov, "laugh"); W0 = np.asarray(Image.open(f0).convert("RGB")).astype(float); W1 = np.asarray(Image.open(f1).convert("RGB")).astype(float)
        dif = np.abs(W1 - W0).max(2); dm = dif > 2; el = dm & ~al; dL = W1 @ WL_b4 - W0 @ WL_b4; dk = dL < -2; lt = dL > 2; thr0 = np.zeros((720, 1280)); thr0[box[1]:box[3] + 1, box[0]:box[2] + 1] = out[0][0]; thr1 = out[1][0]
        print(f"==== the laugh's peak, {nm} ({fov:g} degrees): the carried rough's still {f0.split('/')[-2]}, VT95r's {f1.split('/')[-2]}")
        print(f"   the box of the row's triangles x {box[0]}..{box[2]}, y {box[1]}..{box[3]}; cells of them nearest: the carried rough {out[0][1]} on {out[0][2]} px, VT95r {out[1][1]} on {out[1][2]} px; px with such a cell by either lay {int(m.sum())}; within 3 px of one {int(al.sum())} ({where_b4(al)})")
        print(f"   the control of this tool's THROUGH: the carried rough {int((thr0 > 0).sum())} px ({int((thr0 >= 8).sum())} by half or more; {thr0.sum() / 16:.1f} px in area) at {where_b4(thr0 > 0)}; VT95r {int((thr1 > 0).sum())} px" + (" (bar4s.py's own print reads 16, 5 and 7.2 on the carried rough and 0 on VT95r)" if fov < 20 else " (at 16 cells a px here; bar4s.py's seat count is at 64 cells a px in its own box)"))
        print(f"   px that differ at all {int((dif > 0).sum())}; by over 2 of 255 in any byte {int(dm.sum())} ({where_b4(dm)}; greatest {dif.max():.0f}); of those within 3 px of a cell of the row's triangles {int((dm & al).sum())}; ELSEWHERE {int(el.sum())}" + (f" at {where_b4(el)}: " + ", ".join(f"({x}, {y}) by {dif[y, x]:.0f}" for y, x in list(zip(*np.where(el)))[:20]) if el.any() else ""))
        print(f"   in luminance: VT95r DARKER by over 2 on {int(dk.sum())} px ({where_b4(dk)}); lighter by over 2 on {int(lt.sum())} px ({where_b4(lt)}); darker px that are px of the carried rough's THROUGH {int((dk & (thr0 > 0)).sum())}; lighter px that are {int((lt & (thr0 > 0)).sum())}")
        ring = ndi.binary_dilation(thr0 > 0, structure=E8_b4, iterations=3) & ~(thr0 > 0) & ~dm; core = thr0 >= 8; lin = W0[core].mean(0) if core.any() else np.zeros(3)
        if (thr0 > 0).any(): print(f"   the carried rough's THROUGH px: on its own still mean {rgb_b4(W0[thr0 > 0].mean(0))}, the {int(core.sum())} by half or more {rgb_b4(lin)}; on VT95r's still the same px mean {rgb_b4(W1[thr0 > 0].mean(0))}; the {int(ring.sum())} px within 3 px of them that do not differ: mean {rgb_b4(W0[ring].mean(0))}")
        for y, x in list(zip(*np.where(dk)))[:24]:
            b1 = (x, y, x, y); S = 32; K, tid, zf, zs, zb = nv_b4["draw"](fov, S, b1); kc = ", ".join(f"{nv_b4['KN'][q]} {int((K == q).sum())}" for q in range(8) if (K == q).any()) or "nothing"; zt = ztris_b4(nv_b4, fov, S, b1, TRIS_b4); has = (zt < 1e8) & (zf < 1e8); gap = (zt - zf)[has] * 1000
            Kb, tb, zfb, zsb, zbb = nb_b4["draw"](fov, S, b1); ztb = ztris_b4(nb_b4, fov, S, b1, TRIS_b4); hb = (ztb < 1e8) & (zfb < 1e8); gb = (ztb - zfb)[hb] * 1000; d0 = lin - W0[y, x]; a = float((W1[y, x] - W0[y, x]) @ d0 / max(d0 @ d0, 1e-9)); res = np.abs(W1[y, x] - (W0[y, x] + a * d0)).max()
            print(f"   darker px ({x}, {y}): the carried rough {rgb_b4(W0[y, x])}, VT95r {rgb_b4(W1[y, x])}, luminance {dL[y, x]:+.1f}; within 3 px of the row's cells: {'yes' if al[y, x] else 'NO'}; VT95r's lay at 1,024 cells: {kc}; the row's triangles lie on {int(has.sum())} cells" + (f", behind the nearest by {gap.min():.2f} to {gap.max():.2f} mm (middle {np.median(gap):.2f}; within 0.1 mm {int((gap <= 0.1).sum())}, within 0.5 mm {int((gap <= 0.5).sum())})" if has.any() else "") + f"; on the carried rough's lay they lie on {int(hb.sum())} cells" + (f", {gb.min():+.2f} to {gb.max():+.2f} mm from the nearest" if hb.any() else "") + f"; as a share of the THROUGH px's colour laid over the carried rough's px: {a:.3f}, off by {res:.1f} of 255 at most")
        verdict[nm] = (int(el.sum()), int(dk.sum()))
    print(f"b4read.py o23: (O2) px that differ by over 2 ELSEWHERE: close {verdict['close'][0]}, seat {verdict['from the seat'][0]} (0 and 0 asked): {'MET' if verdict['close'][0] == 0 and verdict['from the seat'][0] == 0 else 'NOT MET'}")
    print(f"b4read.py o23: (O3) px DARKER on VT95r by over 2 in luminance: close {verdict['close'][1]}, seat {verdict['from the seat'][1]} (0 and 0 asked; forecast NOT MET close with 4, MET seat): {'MET' if verdict['close'][1] == 0 and verdict['from the seat'][1] == 0 else 'NOT MET'}"); sys.exit(0)
if STEP_b4 == "o5":
    f0, f1 = png_b4("base", 13.3, "laugh"), png_b4("v95", 13.3, "laugh"); dL = np.asarray(Image.open(f1).convert("RGB")).astype(float) @ WL_b4 - np.asarray(Image.open(f0).convert("RGB")).astype(float) @ WL_b4; dk = list(zip(*np.where(dL < -2)))[:24]
    print(f"   row {ROW_b4}'s step between the two files at the laugh: {np.linalg.norm(dP_b4[ROW_b4]) * 1000:.4f} mm; scaled in memory on the carried rough (the share 0 is the carried rough, 1 is VT95r's place); the darker px of the close stills read here: {len(dk)}")
    for s in (0.0, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.25, 1.5, 2.0):
        sh = np.zeros_like(dP_b4); sh[ROW_b4] = s * dP_b4[ROW_b4]; n4, lines = nums_b4(full_b4(BASE_b4, sh, f"share {s}")); n = pose_b4(BASE_b4, sh); same = float(np.abs(n["P"] - nv_b4["P"]).max()) * 1000 if s == 1.0 else None; g = []
        for y, x in dk:
            b1 = (x, y, x, y); K, tid, zf, zs, zb = n["draw"](13.3, 16, b1); zt = ztris_b4(n, 13.3, 16, b1, TRIS_b4); has = (zt < 1e8) & (zf < 1e8); g.append(((zt - zf)[has] * 1000).min() if has.any() else None)
        print(f"   share {s:.2f} ({s * np.linalg.norm(dP_b4[ROW_b4]) * 1000:.2f} mm): the laugh's four counts THROUGH {n4[0]}, PAST BACK {n4[1]}, at the seat's size {n4[2]} and {n4[3]}" + (f"; its places against VT95r's: {same:.6f} mm at most" if same is not None else "") + ("; on the darker px the row's triangles lie behind the nearest by at least (mm): " + ", ".join(f"({x}, {y}) " + (f"{q:.2f}" if q is not None else "not there") for (y, x), q in zip(dk, g)) if dk else ""))
    print("b4read.py o5: done (no bar; a share of 1 or less is no file but VT95r's own entry scaled; over 1 is a greater entry)"); sys.exit(0)
print("b4read.py: no such step"); sys.exit(2)
