#!/usr/bin/env python3
# sread_b6921.py (B6921 (2)): by sum. No page, no draw. Pushed before it runs.
# It reads out/print.json and out/stage_d_draw.out as pushed, and the arrays file the print names (under /dev/shm, unpushed; each kept
# array's sha256 is checked against the print's). It prints the rows (W1) to (W7) and (S1) to (S6) of WORDS_b6921.md beside what came.
#   - the lay's values are px5_b6832.py's own lines, taken by content from the pushed file (as dread_b6889.py takes them);
#   - `cover` is grid_b6873.py's own lines, taken by content from the pushed file.
# The lay's depth at a place, here: the nearest face covering the place among the faces the material's side draws (side 0: facing the eye).
# A place: still px (X, Y) plus the sample's (x, 1 - yUp), as dread_b6889.py's way 1. A stored depth d in metres: p[14] / (2 d - 1 + p[10]).
# STATED limits: the fill rule on a shared side is not modelled; sums are in 64-bit, the page's in 32-bit.
import hashlib, os, re, base64
here = os.path.dirname(os.path.abspath(__file__)); P5 = os.path.join(here, "..", "b6832", "px5_b6832.py"); SRC = open(P5, encoding="utf-8").read()
i0 = SRC.index("import json, struct, math, numpy as np"); i1 = SRC.index("yn = lambda b:"); assert 0 < i0 < i1
exec(SRC[i0:i1], globals())
G7 = os.path.join(here, "..", "b6873", "grid_b6873.py"); GSRC = open(G7, encoding="utf-8").read()
g0 = GSRC.index("area2 = lambda q:"); g1 = GSRC.index("def skin_at(eye, f, r, u, F, PX, PY, P):"); assert 0 < g0 < g1
exec(GSRC[g0:g1], globals())
np.seterr(all="ignore")
def say(s): print("sread_b6921.py | " + s)
sha = lambda x: hashlib.sha256(x).hexdigest()
hf = lambda ok: "HELD" if ok else "FELL"
RAW = open(os.path.join(here, "out", "print.json"), "rb").read(); DOC = json.loads(RAW); CELL = DOC["w6"][0]; DR = CELL["depthRead"]; O = DR["out"]; WR = CELL["withRead"]; HO = WR["out"]
STG = open(os.path.join(here, "out", "stage_d_draw.out"), encoding="utf-8").read()
say(f"the print: out/print.json (sha {sha(RAW)[:16]}); the lay: px5_b6832.py (sha {sha(SRC.encode())[:16]}); cover: grid_b6873.py (sha {sha(GSRC.encode())[:16]}); the cell {CELL['key']}, px {CELL['px']}")
# ---- (W1), (W2) ----
mrun = re.search(r"the run: exit (\d+) .*, (\d+) s\s*$", STG, re.M); ex = int(mrun.group(1)); secs = int(mrun.group(2)); roots = [int(x) for x in re.findall(r"root (\d+) MB", STG)]
say(f"(W1) the chain's line: exit {ex}, {secs} s; forecast exit 0, 256 s, band 245 to 290: {hf(ex == 0 and 245 <= secs <= 290)}")
stills = [CELL["plain"], DR["file"], CELL["watchRead"]["file"], WR["file"], CELL["back"]["file"]]; folder = os.path.dirname(CELL["plain"])
sizes = [os.path.getsize(x) if x and os.path.exists(x) else -1 for x in stills]; pngs = sorted(x for x in os.listdir(folder) if x.endswith(".png"))
w2 = (len(pngs) == 5, all(s > 0 for s in sizes), sum(sizes) < 8 * 1024 * 1024, folder == "/dev/shm/mi/b6921/draw", len(roots) >= 2 and abs(roots[0] - roots[-1]) <= 5)
say(f"(W2) png in {folder}: {len(pngs)}; the five stills' bytes {sizes}, together {sum(sizes)}; all files there {len(os.listdir(folder))}, together {sum(os.path.getsize(os.path.join(folder, x)) for x in os.listdir(folder))} bytes; root in the stage's print, first and last: {roots[0] if roots else None}, {roots[-1] if roots else None} MB: {hf(all(w2))}")
# ---- (W3) to (W7) ----
w3 = (CELL["plainSha256"].startswith("956c76b810ee62ef"), DR["theSameBytesAsThePlain"] is True, CELL["watchRead"]["theSameBytesAsThePlain"] is True, WR["theSameBytesAsThePlain"] is True, CELL["back"]["theSameBytesAsThePlain"] is True)
say(f"(W3) the plain's sha256 begins {CELL['plainSha256'][:16]}: {w3[0]}; the plain's bytes in the read still: {w3[1]}; the watch still: {w3[2]}; the with still: {w3[3]}; the still after: {w3[4]}: {hf(all(w3))}")
DRW = HO.get("draws") or []; w4 = (HO.get("theHooksAreBack") is True, not HO.get("errors"), HO.get("error") is None, len(DRW) == 1, HO.get("more") == 0)
say(f"(W4) the hooks are back: {HO.get('theHooksAreBack')}; errors {HO.get('errors')}; error {HO.get('error')}; draws of the head read {len(DRW)}, more {HO.get('more')}: {hf(all(w4))}")
D0 = DRW[0]; HD = D0["head"]; CAM = D0["camera"]; GEO = D0["geometry"]; MAT = D0["material"]; GLS = D0.get("gl") or {}; CNT = D0["counted"]
w5 = (HD["type"] == "Mesh", HD["isSkinnedMesh"] is False, D0.get("skeleton") is None)
say(f"(W5) the head: {HD['path']}; type {HD['type']}; a skinned mesh: {HD['isSkinnedMesh']}; skeleton {'none' if D0.get('skeleton') is None else str(len(D0['skeleton']['bones'])) + ' bones'}: {hf(all(w5))}")
PRJ = np.array(CAM["projectionMatrix"], float); PRD = np.array(O["cameraProjection"], float); w6 = float(np.abs(PRJ - PRD).max())
say(f"(W6) the projection at the head's draw in the with still against the depth read's: greatest difference {w6:.9f}; the camera's world matrix against the depth read's: {float(np.abs(np.array(CAM['matrixWorld'], float) - np.array(O['cameraWorld'], float)).max()):.9f}: {hf(w6 == 0)}")
ARR = WR["arrays"]; AF = json.load(open(WR["arraysFile"])); DT = {"Float32Array": "<f4", "Uint16Array": "<u2", "Uint32Array": "<u4", "Uint8Array": "u1"}
PA = {}; shaok = 0
for nm_, a_ in AF.items():
    if "base64" in a_:
        raw_ = base64.b64decode(a_["base64"]); shaok += int(sha(raw_) == ARR[nm_]["sha256"]); PA[nm_] = np.frombuffer(raw_, DT[a_["type"]])
w7 = ("position" in PA, "index" in PA, HO.get("arraysAreOfTheGeometryDrawn") is True, shaok == len(PA))
say(f"(W7) arrays named {len(AF)}; kept {len(PA)}; kept whose sha256 is the print's {shaok}; points kept: {w7[0]}; faces kept: {w7[1]}; the arrays are of the geometry drawn: {HO.get('arraysAreOfTheGeometryDrawn')}; that geometry is the head's own: {GEO['isTheHeads']}: {hf(all(w7))}")
# ---- what the page draws the head with ----
say(f"the geometry drawn: points {GEO['attributes']['position']['count']}; index {GEO['index']}; draw range {GEO['drawRange']}; groups {GEO['groups']}, group {GEO['group']}; shapes relative: {GEO['morphTargetsRelative']}; shape lists {GEO['morphAttributes']}; attributes {sorted(GEO['attributes'])}")
say(f"the renderer's count at the head's draw: triangles before {CNT['before']['triangles']}, after {CNT['after']['triangles']}: {CNT['after']['triangles'] - CNT['before']['triangles']} faces; calls {CNT['after']['calls'] - CNT['before']['calls']}; the GLB's head: points {len(R0)}, faces {len(TR)}")
say(f"the material: {MAT}")
say(f"GL state at the draw: {GLS}")
UN = {u_["name"]: u_["value"] for u_ in (D0.get("uniforms") or [])}; VS = D0.get("vertexShader") or {}
say(f"the program: uniforms active {D0.get('uniformsActive')}, read {len(UN)}; the vertex shader's text {VS.get('length')} characters, sha {str(VS.get('sha256'))[:16]}, file {os.path.basename(str(VS.get('file')))}")
MW = np.array(HD["matrixWorld"], float).reshape(4, 4).T; VI = np.array(CAM["matrixWorldInverse"], float).reshape(4, 4).T; PM = PRJ.reshape(4, 4).T; CWP = np.array(CAM["matrixWorld"], float).reshape(4, 4).T
if "modelViewMatrix" in UN and "projectionMatrix" in UN:
    say(f"the GL's own uniforms against the page's objects: modelViewMatrix against (camera inverse times head world): greatest difference {float(np.abs(np.array(UN['modelViewMatrix'], float).reshape(4, 4).T - VI @ MW).max()):.9f}; projectionMatrix against the camera's: {float(np.abs(np.array(UN['projectionMatrix'], float) - PRJ).max()):.9f}")
else: say(f"the GL's own uniforms: modelViewMatrix read: {'modelViewMatrix' in UN}; projectionMatrix read: {'projectionMatrix' in UN}")
WP = {k_: float(v_) for k_, v_ in HD["weights"].items()}; gw = [(k_, UN[f"morphTargetInfluences[{k_}]"]) for k_ in range(len(names)) if f"morphTargetInfluences[{k_}]" in UN]
say(f"the GL's shape weights read: {len(gw)} of {len(names)}; against the head's own by the GLB's order of names: greatest difference {max((abs(float(v_) - WP.get(names[k_], 0.0)) for k_, v_ in gw), default=float('nan')):.9f}; morphTargetBaseInfluence {UN.get('morphTargetBaseInfluence')}")
# ---- (S1) to (S4): the page's values against the lay's ----
WL = {n_: float(H20["weights"].get(n_, 0.0)) for n_ in names}; s1 = float(np.abs(MW - M20).max()); dM = MW - M20
say(f"(S1) the head's world matrix, the page's against the lay's (frame20_head.json): greatest difference of an element {s1:.9f}; of the place (m) {np.abs(dM[:3, 3]).max():.9f}; of the turning part {np.abs(dM[:3, :3]).max():.9f}; forecast under 0.000001: {hf(s1 < 1e-6)}")
allw = sorted(set(WP) | set(WL)); dw = sorted(((abs(WP.get(n_, 0.0) - WL.get(n_, 0.0)), n_) for n_ in allw), reverse=True); big = [x for x in dw if x[0] > 0.001]
say(f"(S2) shape weights: names on the page {len(WP)}, not 0 there {sum(1 for v_ in WP.values() if v_ != 0)}; names in the lay's file {len(H20['weights'])}, not 0 there {sum(1 for v_ in WL.values() if v_ != 0)}; names of the page not in the GLB {len(set(WP) - set(names))}; "
    f"differing by more than 0.001: {len(big)}; by more than 0.00006: {sum(1 for x in dw if x[0] > 0.00006)}; forecast one or more past 0.001: {hf(len(big) >= 1)}")
say("  the eight greatest differences [name, the page's, the lay's]: " + "; ".join(f"[{n_}, {WP.get(n_, 0.0):.6f}, {WL.get(n_, 0.0):.6f}]" for _, n_ in dw[:8]))
eyeL = EYES[CELL["cell"]]; fL, rL, uL = cam(eyeL); CWL = np.eye(4); CWL[:3, 0] = rL; CWL[:3, 1] = uL; CWL[:3, 2] = -fL; CWL[:3, 3] = eyeL; VL = np.linalg.inv(CWL)
PL_ = np.zeros((4, 4)); PL_[0, 0] = PL_[1, 1] = 1 / T70; PL_[2] = PM[2]; PL_[3, 2] = -1.0
s3a = float(np.abs(CWP - CWL).max()); s3b = max(abs(PM[0, 0] - 1 / T70), abs(PM[1, 1] - 1 / T70), abs(PM[0, 2]), abs(PM[1, 2]), abs(PM[3, 2] + 1))
say(f"(S3) the camera: the page's world matrix against the lay's (eye, aim, up): greatest difference of an element {s3a:.9f}; of the eye (m) {np.abs(CWP[:3, 3] - eyeL).max():.9f}; the projection's [0], [5] against 1 / tan(35 degrees), its [8], [9] against 0, its [11] against -1: greatest {s3b:.9f}; "
    f"view offset {CAM['view']}; viewport {GLS.get('viewport')}; forecast under 0.000001: {hf(s3a < 1e-6 and s3b < 1e-6)}")
PP_ = PA["position"].astype(float).reshape(-1, 3) if "position" in PA else None; TRP = PA["index"].astype(np.int64).reshape(-1, 3) if "index" in PA else None
samepts = PP_ is not None and PP_.shape == R0.shape; sametr = TRP is not None and TRP.shape == TR.shape and bool((TRP == TR).all())
dpt = float(np.abs(PP_ - R32.astype(float)).max()) if samepts else float("nan")
kept_sh = sorted(n_[6:] for n_ in PA if n_.startswith("shape ")); dsh = []
for n_ in kept_sh:
    if n_ in names:
        t_ = acc(p["targets"][names.index(n_)]["POSITION"], 3).astype(float); a_ = PA["shape " + n_].astype(float).reshape(-1, 3); dsh.append((float(np.abs(a_ - t_).max()) if a_.shape == t_.shape else float("inf"), n_))
s4 = (samepts, sametr, dpt == 0, len(dsh) == len(kept_sh), all(x[0] == 0 for x in dsh))
say(f"(S4) points: the page's {None if PP_ is None else len(PP_)}, the GLB's {len(R0)}; greatest difference of a coordinate {dpt:.9f}; faces: the page's {None if TRP is None else len(TRP)}, the GLB's {len(TR)}, the same lists: {sametr}; "
    f"shapes kept {len(kept_sh)}, found in the GLB by name {len(dsh)}, greatest difference of a coordinate {max((x[0] for x in dsh), default=float('nan')):.9f}: {hf(all(s4))}")
# ---- the lay, made by one sum with either side's values ----
def shape(src, n_):
    if src == "page" and ("shape " + n_) in PA: return PA["shape " + n_].astype(float).reshape(-1, 3), 0
    return acc(p["targets"][names.index(n_)]["POSITION"], 3).astype(float), (1 if src == "page" else 0)
def world(src_pts, wts, Mx):
    base = PP_ if src_pts == "page" else R0; mv = np.zeros_like(base); tot = 0.0; fb = 0
    for n_, w_ in wts.items():
        if w_ != 0 and n_ in names: a_, f_ = shape(src_pts, n_); mv += a_ * w_; tot += w_; fb += f_
    if not GEO["morphTargetsRelative"] and src_pts == "page": base = base * (1 - tot)
    return (base + mv) @ Mx[:3, :3].T + Mx[:3, 3], fb
def at(Vw, tr, Mx, Vm, Pm, eyepos, X, Y, PPx, side):
    h = np.c_[Vw, np.ones(len(Vw))] @ (Pm @ Vm).T; q = np.stack([W / 2 * (1 + h[:, 0] / h[:, 3]), W / 2 * (1 - h[:, 1] / h[:, 3])], 1); z = h[:, 3]
    a_, b_, c_ = Vw[tr[:, 0]], Vw[tr[:, 1]], Vw[tr[:, 2]]; sg = 1.0 if float(np.linalg.det(Mx[:3, :3])) > 0 else -1.0; Fc = ((np.cross(b_ - a_, c_ - a_) * (eyepos - a_)).sum(1) * sg) > 0
    QQ = q[tr]; ZZ = z[tr]; lo = QQ.min(1); hi = QQ.max(1)
    near = np.where((ZZ.min(1) > NEAR) & (hi[:, 0] >= X - 1) & (lo[:, 0] <= X + 2) & (hi[:, 1] >= Y - 1) & (lo[:, 1] <= Y + 2))[0]
    if not len(near): return np.full(len(PPx), np.nan), [-1] * len(PPx), [0] * len(PPx)
    ins, dep = cover(QQ[near], ZZ[near], PPx); drawn = Fc[near] if side == 0 else (~Fc[near] if side == 1 else np.ones(len(near), bool))
    zz = np.where(ins & drawn[None, :] & np.isfinite(dep), dep, np.inf); k_ = zz.argmin(1); best = zz.min(1)
    return np.where(np.isfinite(best), best, np.nan), [int(near[i_]) if np.isfinite(best[n_]) else -1 for n_, i_ in enumerate(k_)], [int((ins[n_] & np.isfinite(dep[n_])).sum()) for n_ in range(len(PPx))]
DP = O["depth"]; PXL = DP["px"]; BS = DP["bySample"]; HH = O["pages"]["size"][1]; met = lambda dd: PRD[14] / (2 * dd - 1 + PRD[10]); SIDE = MAT["side"]
def stored(n_): return np.array([met(s_["hi"][n_]) for s_ in BS])
def places(n_): xw, yw = PXL[n_]; X = int(xw); Y = int(HH - 1 - yw); return X, Y, np.array([[X + s_["x"], Y + (1 - s_["yUp"])] for s_ in BS], float)
X4, Y4, PP4 = places(4); assert [X4, Y4] == list(CELL["px"][0]); ST4 = stored(4)
say(f"the px ({X4}, {Y4}), frame 20, c1: stored by sample (m): " + ", ".join(f"{v_:.6f}" for v_ in ST4) + f"; the material's side {SIDE}")
VAL = {"lay": dict(pts="lay", wts=WL, M=M20, V=VL, P=PL_, eye=eyeL), "page": dict(pts="page" if samepts else "lay", wts=WP, M=MW, V=VI, P=PM, eye=CWP[:3, 3])}
def made(take):
    v_ = {k_: VAL["page" if k_ in take else "lay"][k_] for k_ in ("pts", "wts", "M")}; cs = "page" if "cam" in take else "lay"
    Vw, fb = world(v_["pts"], v_["wts"], v_["M"]); tr = TRP if (v_["pts"] == "page" and TRP is not None) else TR; return Vw, tr, v_["M"], VAL[cs]["V"], VAL[cs]["P"], VAL[cs]["eye"], fb
LAD = [("the lay as it stood (no value of the page's)", ()), ("the page's weights alone", ("wts",)), ("the page's head matrix alone", ("M",)), ("the page's camera alone", ("cam",)), ("the page's points and shapes alone", ("pts",)),
       ("ALL of the page's values (the lay made again)", ("wts", "M", "cam", "pts"))]
kind = lambda t_, tr: (KIND[t_] if tr is TR or sametr else "part not read") if t_ >= 0 else "no face"
res = {}
for nm_, take in LAD:
    try: Vw, tr, Mx, Vm, Pm, ey, fb = made(take); zz, fc, ncov = at(Vw, tr, Mx, Vm, Pm, ey, X4, Y4, PP4, SIDE); mm = (zz - ST4) * 1000; res[nm_] = (zz, fc, mm, tr)
    except Exception as e_: say(f"  {nm_}: NOT MADE: {type(e_).__name__}: {str(e_)[:200]}"); nanv = np.full(len(BS), np.nan); res[nm_] = (nanv, [-1] * len(BS), nanv, TR); continue
    say(f"  {nm_}: by sample [the lay's depth m, behind (+) or before (-) the stored mm, face, part, faces covering]: " + "; ".join(f"[{zz[s_]:.6f}, {mm[s_]:+.2f}, {fc[s_]}, {kind(fc[s_], tr)}, {ncov[s_]}]" for s_ in range(len(BS)))
        + (f"; shapes taken from the GLB because the page's were not kept: {fb}" if fb else ""))
zz, fc, mm, tr = res[LAD[-1][0]]
s5 = bool(np.isfinite(zz[3]) and abs(mm[3]) <= 1 and fc[3] >= 0)
say(f"(S5) the lay made again with the page's values, sample 4: {zz[3]:.6f} m against the stored {ST4[3]:.6f} m: {mm[3]:+.2f} mm; the face that holds it: {fc[3]} ({kind(fc[3], tr)}); forecast within 1 mm and a face named: {hf(s5)}")
w1 = int((np.abs(mm) <= 1).sum()); say(f"(S6) the lay made again: samples within 1 mm of the stored depth {w1} of {len(mm)}; within 0.1 mm {int((np.abs(mm) <= .1).sum())}; forecast 4 of 4: {hf(w1 == 4 and len(mm) == 4)}")
# ---- the 8 neighbours, the lay as it stood and made again ----
for nm_ in (LAD[0][0], LAD[-1][0]):
    take = dict(LAD)[nm_]; Vw, tr, Mx, Vm, Pm, ey, fb = made(take); allmm = []
    for n_ in range(9):
        if n_ == 4: continue
        X, Y, PPx = places(n_); z_, _, _ = at(Vw, tr, Mx, Vm, Pm, ey, X, Y, PPx, SIDE); allmm.append((z_ - stored(n_)) * 1000)
    allmm = np.concatenate(allmm); fin_ = np.isfinite(allmm)
    say(f"the 8 neighbours, {nm_}: samples {len(allmm)}; with a face there {int(fin_.sum())}; within 1 mm of the stored {int((np.abs(allmm[fin_]) <= 1).sum())}; within 0.1 mm {int((np.abs(allmm[fin_]) <= .1).sum())}; greatest |difference| {float(np.abs(allmm[fin_]).max()) if fin_.any() else float('nan'):.2f} mm")
