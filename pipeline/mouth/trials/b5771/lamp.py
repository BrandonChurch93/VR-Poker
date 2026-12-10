#!/usr/bin/env python3
"""lamp.py (b5771/WORDS_lamp.md at 84bf55a8; the lead's B5778 (2)): ONE sum by files on VT95r's darker px. No draw, no build, no file changed; prints only.
The question: does the straight line from the skin's place on each darker px to the lamp meet one of the ten triangles that hold row 6178, on VT95r
27ea6640 and not on the carried rough ad91a0d7?
SAID BEFOREHAND: a line that meets a triangle says "could be its shadow" and no more. The sum knows neither three's shadow pass (a one-sided part is
drawn by its far side) nor its biases, nor the bulb's place at the still's tick (the page's state in hand holds no swing): the bulb is taken at rest
and at eight places 0.10 m and 0.25 m off it in x and z, a bound of mine, STATED, not the frame's place.
Part A reads, by name, from src and config of tree b581e6db in the scratch clone (GIT_NO_LAZY_FETCH=1: nothing is fetched; a missing blob stops the
tool): which lights cast on rough, where the bulb hangs, and whether the head's shape is drawn into the lamp's shadow picture on rough.
Part B is the sum. Skin's place: the middle of each of 256 cells of the px on the nearest SHOWING SKIN (bar4s.py's own draw, zs), VT95r's lay for
the darker px (the skin's rows are the same in both files). Also from the place moved 12 mm along the skin's normal toward the eye's side (the
tree's shadowNormalBias 0.012), printed apart. Controls: the 15 lighter px (the streak's) and 20 px of plain skin beside that do not differ.
This tool's own names end in _lp; bar4s.py runs in dicts of its own."""
import sys, os, re, math, json, hashlib, subprocess, numpy as np
from PIL import Image
C_lp = "/dev/shm/c79"; TREE_lp = "b581e6db7d37679ff6d6a1959c96f95dabb93501"; LIT_lp = "/dev/shm/mi/lit"; VH_lp = "/dev/shm/mi/vh2"; ROW_lp = 6178; WL_lp = np.array([0.2126, 0.7152, 0.0722])
BASE_lp = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; V95_lp = "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"
def sha_lp(f): return hashlib.sha256(open(f, "rb").read()).hexdigest()
assert sha_lp(BASE_lp).startswith("ad91a0d7e99d875f") and sha_lp(V95_lp).startswith("27ea664055b077dc"), "not the two files"
def blob_lp(path):
    e = dict(os.environ); e["GIT_NO_LAZY_FETCH"] = "1"; r = subprocess.run(["git", "-C", C_lp, "show", f"{TREE_lp}:{path}"], capture_output=True, text=True, env=e)
    if r.returncode: print(f"STOPPED: the scratch clone does not hold {path} of the tree (nothing fetched): {r.stderr.strip()[:160]}"); sys.exit(4)
    return r.stdout
def line_lp(path, pat):
    for i, l in enumerate(blob_lp(path).split("\n"), 1):
        if re.search(pat, l): return f"{path}:{i}: {l.strip()[:170]}"
    return f"{path}: NO LINE matches {pat!r}"
print(f"lamp.py: VT95r {sha_lp(V95_lp)[:8]} against the carried rough {sha_lp(BASE_lp)[:8]}; the tree {TREE_lp[:8]} read by name in {C_lp} (no fetch)")
print("A. by the tree's files:")
for path, pat in (("src/faces/headcast.ts", r"^export const isHeadOrEye"), ("src/faces/headcast.ts", r"if \(tier !== \"rough\" \|\| cast\) return marked"), ("src/faces/headcast.ts", r"^\s+mesh\.castShadow = false;"), ("src/faces/headcast.ts", r"^export const HEADS_CAST"), ("src/faces/head.ts", r"roughHeadCastsNone\(gltf\.scene"),
                  ("src/world/lights.ts", r"^\s+lamp\.castShadow = true;"), ("src/world/lights.ts", r"const menCast = "), ("src/world/lights.ts", r"wide\.castShadow = "), ("src/world/lights.ts", r"lamp\.position\.set\(now\.bulb"), ("src/world/lights.ts", r"const lampShadowPx = "),
                  ("src/scenes/room/layout.ts", r"^\s+pivot: \[0, shell\.ceiling, 0\]"), ("src/scenes/room/layout.ts", r"^\s+ceiling: "), ("src/scenes/room/layout.ts", r"^\s+rimY: 1\.53"), ("src/scenes/room/layout.ts", r"^\s+bulbAboveRim: 0\.08"), ("src/scenes/room/layout.ts", r"^\s+maxSwing: "), ("src/capture/api.ts", r"shadowMap\.type")):
    print("   " + line_lp(path, pat))
lk = json.loads(blob_lp("config/look.json"))["lightGroups"]["lamp"]; print("   config/look.json lightGroups.lamp: " + ", ".join(f"{k} {lk.get(k)}" for k in ("sourceRadiusM", "shadowBias", "shadowNormalBias", "shadowMapPx", "angleDegrees", "reachM")))
dl = open("/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5288/tongue/drawlit94c.sh").read(); pb = open(f"{C_lp}/pipeline/mouth/proofb29.mjs").read()
print(f"   the draws' script drawlit94c.sh: the word headsCast stands in it {dl.count('headsCast')} times, --noshadow {dl.count('--noshadow')} times; the page's tool proofb29.mjs: headsCast {pb.count('headsCast')} times")
gj = json.loads(open(BASE_lp, "rb").read()[20:20 + int.from_bytes(open(BASE_lp, "rb").read()[12:16], "little")]); print(f"   the carried rough's shapes by name: {[m.get('name') for m in gj['meshes']]}; the ten triangles are of the shape 'head' (bar4s.py lays that shape alone)")
BULB_lp = np.array([0.0, 1.53 + 0.08, 0.0]); print(f"   so the bulb at rest hangs at {BULB_lp.tolist()} in the room (rimY + bulbAboveRim over the pivot's x and z)")
SRC_lp = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD_lp = SRC_lp[:SRC_lp.index('print(f"==== {label}')]
def pose_lp(glb): n = {}; sys.argv = ["bar4s.py", "x", glb, f"{VH_lp}/page_weights.laugh.rough.placed.json", f"{LIT_lp}/shares_cull/laugh.rough.fitted.npz", "asthestill"]; exec(HEAD_lp, n); return n
nb_lp = pose_lp(BASE_lp); nv_lp = pose_lp(V95_lp); TRIS_lp = np.where((nb_lp["T"] == ROW_lp).any(1))[0]; assert len(TRIS_lp) == 10 and (nb_lp["T"] == nv_lp["T"]).all()
st = json.load(open(f"{VH_lp}/page_weights.laugh.rough.placed.json"))["state"]; print(f"   the page's state in hand at the still: {st} (no swing of the lamp in it)")
print(f"B. the sum. The head's middle in the room {[round(float(c), 3) for c in nv_lp['Pw'].mean(0)]}; from it the bulb at rest lies {np.linalg.norm(BULB_lp - nv_lp['Pw'].mean(0)):.3f} m off; row {ROW_lp} in the room: carried {[round(float(c), 4) for c in nb_lp['Pw'][ROW_lp]]}, VT95r {[round(float(c), 4) for c in nv_lp['Pw'][ROW_lp]]}")
LAMPS_lp = [("at rest", BULB_lp)] + [(f"{d:+.2f} m in {ax}", BULB_lp + np.array([d if ax == "x" else 0, 0, d if ax == "z" else 0])) for d in (0.10, -0.10, 0.25, -0.25) for ax in ("x", "z")]
def places_lp(n, fov, x, y, S=16):
    """the room's place of the showing skin on each cell of px (x, y), and the skin's normal there turned to the eye's side"""
    K, tid, zf, zs, zb = n["draw"](fov, S, (x, y, x, y)); t = math.tan(math.radians(fov) / 2); cx, cy = np.meshgrid(x + (np.arange(S) + 0.5) / S, y + (np.arange(S) + 0.5) / S); ok = zs < 1e8
    sx = (cx / 1280 * 2 - 1) * t * 1280 / 720; sy = (1 - cy / 720 * 2) * t; d = n["f"][None, None] + sx[..., None] * n["r"] + sy[..., None] * n["u"]; P = n["eye"] + d * zs[..., None]
    out = []
    for j, i in zip(*np.where(ok)):
        nn = None
        if K[j, i] == 0:
            a, b, c = n["Pw"][n["T"][tid[j, i]]]; nn = np.cross(b - a, c - a); nn /= max(np.linalg.norm(nn), 1e-12); nn = nn if nn @ (n["eye"] - P[j, i]) > 0 else -nn
        out.append((P[j, i], nn, int(K[j, i])))
    return out
LS_lp = np.array([L for _, L in LAMPS_lp])
def meets_lp(n, Ps):
    """for each start and each bulb place: which of the ten triangles the line meets (either face), how far from the start in mm, and whether the triangle's front faces the lamp"""
    A, B, Cc = (n["Pw"][n["T"][TRIS_lp]][:, k] for k in range(3)); e1, e2 = B - A, Cc - A; d = LS_lp[None, :, None, :] - Ps[:, None, None, :]; h = np.cross(d, e2[None, None]); det = (e1[None, None] * h).sum(-1); s = Ps[:, None, None, :] - A[None, None]
    with np.errstate(divide="ignore", invalid="ignore"):
        uu = (s * h).sum(-1) / det; q = np.cross(s, e1[None, None]); vv = (d * q).sum(-1) / det; tt = (e2[None, None] * q).sum(-1) / det
    hit = (np.abs(det) > 1e-15) & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 1e-9) & (tt < 1); return hit, tt * np.linalg.norm(d, axis=-1) * 1000, (np.cross(e1, e2)[None, None] * d).sum(-1) > 0
def px_lp(fov, x, y, tag):
    pl = places_lp(nv_lp, fov, x, y); res = {}; withn = [q for q in pl if q[1] is not None]
    for who, n in (("VT95r", nv_lp), ("carried", nb_lp)):
        for onm, Ps in (("skin", np.array([q[0] for q in pl]).reshape(-1, 3)), ("12mm", np.array([q[0] + 0.012 * q[1] for q in withn]).reshape(-1, 3))):
            if not len(Ps): res[(who, onm)] = (np.zeros(len(LAMPS_lp), int), [], None, 0); continue
            hit, dist, front = meets_lp(n, Ps); res[(who, onm)] = (hit.any(2).sum(0), [int(TRIS_lp[k]) for k in np.where(hit.any((0, 1)))[0]], (float(dist[hit].min()), float(dist[hit].max())) if hit.any() else None, int((hit & front).sum()), int(hit.sum()))
    kinds = sorted(set(k for _, _, k in pl))
    def s(key): r = res[key]; h, tr, dm = r[0], r[1], r[2]; return f"at rest {h[0]}, at the eight other places {h[1:].tolist()}" + (f" (triangles {tr}, {dm[0]:.1f} to {dm[1]:.1f} mm from the start, the front to the lamp on {r[3]} of {r[4]} meetings)" if dm else "")
    print(f"   {tag} px ({x}, {y}), {fov:g} degrees: a front of showing skin on {len(pl)} of 256 cells (the nearest front's kinds there {kinds}; the skin itself nearest on {len(withn)}, the cells used for the 12 mm start); cells whose line to the bulb meets one of the ten: VT95r {s(('VT95r', 'skin'))}; carried {s(('carried', 'skin'))}; from 12 mm off the skin: VT95r {s(('VT95r', '12mm'))}; carried {s(('carried', '12mm'))}")
    return res
W0 = np.asarray(Image.open(f"{LIT_lp}/k5_c13/vince_rough_cam_laugh.png").convert("RGB")).astype(float); W1 = np.asarray(Image.open(f"{LIT_lp}/lmB_r13/vince_rough_cam_laugh.png").convert("RGB")).astype(float); dL = W1 @ WL_lp - W0 @ WL_lp; dif = np.abs(W1 - W0).max(2)
dark = [(int(x), int(y)) for y, x in zip(*np.where(dL < -2))]; light = [(int(x), int(y)) for y, x in zip(*np.where(dL > 2))]; print(f"   the close stills: VT95r darker by over 2 in luminance on {len(dark)} px, lighter on {len(light)} px (b4read.py read 4 and 15)")
plain = [(x, y) for y in range(364, 392) for x in range(745, 766) if dif[y, x] == 0 and 3 <= min(max(abs(x - a), abs(y - b)) for a, b in dark + light) <= 5][::6][:20]
print(f"   nine bulb places: {[nm for nm, _ in LAMPS_lp]}; 256 cells a px; a count is of cells")
tot = {"dark": [0, 0], "light": [0, 0], "plain": [0, 0]}
for tag, lst in (("DARKER", dark), ("lighter (the streak's)", light), ("plain skin beside", plain)):
    for x, y in lst:
        r = px_lp(13.3, x, y, tag); k = "dark" if tag == "DARKER" else ("light" if tag.startswith("lighter") else "plain"); tot[k][0] += int(r[("VT95r", "skin")][0].sum() + r[("VT95r", "12mm")][0].sum()); tot[k][1] += int(r[("carried", "skin")][0].sum() + r[("carried", "12mm")][0].sum())
S0 = np.asarray(Image.open(f"{LIT_lp}/k5_c70/vince_rough_cam_laugh.png").convert("RGB")).astype(float); S1 = np.asarray(Image.open(f"{LIT_lp}/lmB_r70/vince_rough_cam_laugh.png").convert("RGB")).astype(float); dS = S1 @ WL_lp - S0 @ WL_lp; sd = [(int(x), int(y)) for y, x in zip(*np.where(dS < -2))]; seat = [0, 0]
for x, y in sd: r = px_lp(70, x, y, "DARKER, from the seat"); seat[0] += int(r[("VT95r", "skin")][0].sum() + r[("VT95r", "12mm")][0].sum()); seat[1] += int(r[("carried", "skin")][0].sum() + r[("carried", "12mm")][0].sum())
only = (tot["dark"][0] > 0 and tot["dark"][1] == 0) or (seat[0] > 0 and seat[1] == 0)
print(f"lamp.py: lines that meet one of the ten triangles, summed over the nine bulb places and both starts: the 4 darker close px: VT95r {tot['dark'][0]}, carried {tot['dark'][1]}; the {len(sd)} darker seat px: VT95r {seat[0]}, carried {seat[1]}; the 15 lighter px: VT95r {tot['light'][0]}, carried {tot['light'][1]}; the {len(plain)} plain px: VT95r {tot['plain'][0]}, carried {tot['plain'][1]}")
print(f"lamp.py: a line from a darker px meets one of the ten on VT95r and none on the carried rough: {'YES' if only else 'NO'} (a line that meets says 'could be its shadow' and no more; part A says whether the head's shape is in the lamp's shadow picture on rough at all)")
