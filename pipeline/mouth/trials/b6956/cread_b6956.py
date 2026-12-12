#!/usr/bin/env python3
# cread_b6956.py (B6956 (3)): a reader, by file, no page, no draw. Pushed before it runs.
# It reads out/print.json, out/exit and out/stage_d_draw.out of the one page start (as pushed at 15bca66cd), b6921's pushed print, and the two
# arrays files this print names (under /dev/shm, unpushed; each array's sha256 is checked against the print's). It prints rows (K1) to (K9) of
# WORDS_b6956.md, each with what was forecast and what came. It judges nothing past the rows and names no cause.
#   - (K1) to (K6), (K9): from the print.
#   - (K7), (K8): the lay is sread_b6921.py's own lines, taken by content from the pushed file (from its imports to the line before its 8
#     neighbours) and run on THIS run's print and this run's with still's arrays. Those lines print as they do there; each is marked here as
#     b6921's reader's line, and the HELD or FELL in them belongs to b6921's rows, not to this paper's.
#   - the lay set against the GPU's corners is "ALL of the page's values" (weights, head matrix, camera, points and shapes of this run).
#   - a corner of the GPU: gl_Position (x, y, z, w) as taken. Its px: (W/2 (1 + x/w), W/2 (1 - y/w)); its metres before the eye: w. The same
#     as the lay's own line in `at`.
#   - (K7) is judged: 0 corners with a px distance over 0.01 or a depth apart over 0.01 mm. (K8) is judged: face 1545 at sample 4 and each of
#     the four differences within 0.01 mm of the forecast's.
#   - facing, from the GPU's corners alone: the sign of the face's area in x/w, y/w (y up), turned by the sign of the head matrix as three
#     does (WebGLRenderer: frontFaceCW where the world matrix's determinant is under 0). The count of faces whose facing differs from the
#     lay's own (made from world places) is printed.
# STATED limits, as sread_b6921.py's: the fill rule on a shared side is not modelled; sums here are in 64-bit, the GPU's in 32-bit.
import json, os, re, hashlib, base64, sys
HERE = os.path.dirname(os.path.abspath(__file__)); o = lambda n: os.path.join(HERE, "out", n)
J = json.load(open(o("print.json"))); K = json.load(open(os.path.join(HERE, "..", "b6921", "out", "print.json")))
me = lambda s: print("cread_b6956.py | " + s)
me(f"the print sha256 begins {hashlib.sha256(open(o('print.json'), 'rb').read()).hexdigest()[:16]}; cells {len(J['w6'])}")
c = J["w6"][0]; g = c["cornerRead"]; q = g["out"]; k = K["w6"][0]; t = q["take"]
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
draw = open(o("stage_d_draw.out")).read(); m = re.search(r"the run: exit (\d+) .*?, (\d+) s\n", draw); f = re.search(r"files: (\d+), png (\d+), (\d+) MB", draw)
ex = open(o("exit")).read().strip(); secs = int(m.group(2)); begun = [int(x) for x in re.findall(r"^\[(\d+) s\] the \w+ still:", draw, re.M)]
row("K1", ex == "0" and m.group(1) == "0" and secs <= 326 and max(begun) <= 300, "one start, exit 0, 261 s; bound 326 s; no cell begun past 300 s",
    f"exit {ex}, {secs} s by the chain; the drawer's own clock {J.get('seconds')} s; the stills' lines at {begun} s; error in the print: {J.get('error')}")
row("K2", f.group(2) == "7" and g["theSameBytesAsThePlain"] is True and g["sha256"].startswith("956c76b810ee62ef") and q["draws"] == 1 and q["more"] == 0 and q["theHookIsBack"] is True and q["errors"] == [],
    "7 stills; the corner still's bytes the plain's (sha256 begins 956c76b810ee62ef); draws of the head read 1; the hook back; errors 0",
    f"png {f.group(2)} (files {f.group(1)}, {f.group(3)} MB); the corner still's bytes the plain's: {g['theSameBytesAsThePlain']}, sha256 begins {g['sha256'][:16]}; draws read {q['draws']}, more {q['more']}; the hook back {q['theHookIsBack']}; errors {len(q['errors'])}")
u = t["uniforms"]; p_ = t["path"]
row("K3", t["vertexCompiles"] is True and t["fragmentCompiles"] is True and t["links"] is True and u["notCopied"] == [] and p_["names"] == 73 and p_["theSame"] == 73 and p_["other"] == [],
    "both texts compile, it links; uniforms not copied 0; the path's read back the same 73 of 73",
    f"vertex text compiles {t['vertexCompiles']}, fragment text compiles {t['fragmentCompiles']}, links {t['links']}; uniforms {u['names']} names, {u['copied']} copied, not copied {u['notCopied']}; the path's the same {p_['theSame']} of {p_['names']}, other {p_['other']}")
me(f"      the take, more: points {t['points']}; the vertex text {t['vertexTextLength']} characters; attributes [name, the head's place, the read's place] {t['attributes']}, at other places {t['attributesAtOtherPlaces']}; taken {t['taken']}; a take object bound before: {not t['takeObjectWasNone']}; a take active before: {t['takeWasActive']}")
A = g["arrays"]; B = k["withRead"]["arrays"]; fa = q["face"]; fs = q["faceSet"]; ix = A["index"]
row("K4", fa["bufferBytes"] == 75876 and fs["differ"] == 0 and fs["set"] == 37938 and fs["entriesOfTheBuffer"] == 37938 and ix["sha256"].startswith("6d806c7fbf90c8f4") and ix["sha256"] == B["index"]["sha256"],
    "75,876 bytes; entries other than the page's index array 0 of 37,938; sha256 begins 6d806c7fbf90c8f4 (b6921's)",
    f"{fa['bufferBytes']} bytes; other {fs['differ']} of {fs['set']} (the page's {fs['entriesOfThePage']}, the buffer's {fs['entriesOfTheBuffer']}); sha256 begins {ix['sha256'][:16]}; b6921's print's index begins {B['index']['sha256'][:16]}")
cs = q["cornerSet"]
row("K5", cs["taken"] == 7439 and cs["finite"] == 7439 and cs["wOver0"] == 7439 and cs["allZero"] is False, "corners taken 7,439 of 7,439, each with a w over 0", f"taken {cs['taken']}, finite {cs['finite']}, w over 0 {cs['wOver0']}, all zero {cs['allZero']}")
sb = q["stateBack"]; errs = [q["errorAfterTheFaceList"], t["errorAfterTheCopy"], t["errorAfterTheDraw"], t["errorAfterTheTake"], q["errorAtTheEnd"], q["errorAfterTheStateWasPutBack"]]
row("K6", sb["differ"] == [] and sb["read"] == sb["theSame"] and all(e == 0 for e in errs), "GL state not back 0; GL errors 0",
    f"state read {sb['read']}, the same after {sb['theSame']}, differ {sb['differ']}; GL errors at the six asks {errs}; {q['milliseconds']} ms in the head's draw")
d = c["depthRead"]["out"]["depth"]["bySample"]; e = k["depthRead"]["out"]["depth"]["bySample"]; four = [b["metresBeforeTheEye"][4] for b in d]; allsame = all(b["metresBeforeTheEye"] == a["metresBeforeTheEye"] for a, b in zip(e, d)) and len(d) == len(e)
row("K9", four == [1.129952, 1.131229, 1.128937, 1.108955], "the stored depth at the four samples: 1.129952, 1.131229, 1.128937, 1.108955 m", f"{four}; every px of every sample as b6921's print: {allsame}")
wa = c["withRead"]["arrays"]; me(f"also: the with still's arrays here against b6921's by sha256: {sum(1 for n, v in wa.items() if v['kept'] and v['sha256'] == B[n]['sha256'])} of {sum(1 for v in wa.values() if v['kept'])} kept; the gpu still's bytes the plain's: {c['gpuRead']['theSameBytesAsThePlain']}; the still after the plain's bytes: {c['back']['theSameBytesAsThePlain']}")
sys.stdout.flush()
# The names this reader needs past the lay's lines are kept here under names of its own (mended after the first run fell: the lay's lines took A and ix).
C56 = dict(g=g, ixsha=ix["sha256"], csha=A["corners"]["sha256"], row=row, me=me)
# ---- the lay: sread_b6921.py's own lines, on this run's print ----
SP = os.path.join(HERE, "..", "b6921", "sread_b6921.py"); SS = open(SP, encoding="utf-8").read()
a0 = SS.index("import hashlib, os, re, base64"); a1 = SS.index("# ---- the 8 neighbours"); assert 0 < a0 < a1
PART = SS[a0:a1]; old = 'print("sread_b6921.py | " + s)'; assert PART.count(old) == 1
PART = PART.replace(old, 'print("  [b6921\'s reader\'s line on this print; its HELD or FELL is of b6921\'s rows] " + s)')
me(f"the lay: sread_b6921.py, {len(PART.splitlines())} of its {len(SS.splitlines())} lines by content (sha256 of the file begins {hashlib.sha256(SS.encode()).hexdigest()[:16]}), run on this run's print:")
exec(compile(PART, SP, "exec"), globals())
sys.stdout.flush()
g = C56["g"]; row = C56["row"]; me = C56["me"]
# ---- the GPU's own corners and face list, by file ----
CF = json.load(open(g["arraysFile"])); rawi = base64.b64decode(CF["index"]["base64"]); rawc = base64.b64decode(CF["corners"]["base64"])
okf = (hashlib.sha256(rawi).hexdigest() == C56["ixsha"], hashlib.sha256(rawc).hexdigest() == C56["csha"])
GI = np.frombuffer(rawi, "<u2").astype(np.int64).reshape(-1, 3); GC = np.frombuffer(rawc, "<f4").astype(float).reshape(-1, 4)
me(f"the corner arrays file {g['arraysFile']}: the face list {len(rawi)} bytes, sha256 the print's: {okf[0]}; the corners {len(rawc)} bytes, sha256 the print's: {okf[1]}; faces {len(GI)}, corners {len(GC)}; w over 0 by this reader's count: {int((GC[:, 3] > 0).sum())}; "
   f"the GPU's face list against the with still's index array: other {int((GI != TRP).sum()) if TRP is not None and TRP.shape == GI.shape else 'not set'}; against the GLB's: other {int((GI != TR).sum()) if TR.shape == GI.shape else 'not set'}")
ALL = LAD[-1][1]; Vw, tr, Mx, Vm, Pm, ey, fb = made(ALL)
h = np.c_[Vw, np.ones(len(Vw))] @ (Pm @ Vm).T; QL = np.stack([W / 2 * (1 + h[:, 0] / h[:, 3]), W / 2 * (1 - h[:, 1] / h[:, 3])], 1); ZL = h[:, 3]
QG = np.stack([W / 2 * (1 + GC[:, 0] / GC[:, 3]), W / 2 * (1 - GC[:, 1] / GC[:, 3])], 1); ZG = GC[:, 3]
dpx = np.sqrt(((QG - QL) ** 2).sum(1)); dmm = np.abs(ZG - ZL) * 1000; dclip = np.abs(GC - h).max(0); over = int(((dpx > 0.01) | (dmm > 0.01)).sum()); wst = int(np.argmax(dpx)); wsz = int(np.argmax(dmm))
row("K7", len(GC) == len(Vw) == 7439 and over == 0 and all(okf), "corners more than 0.01 px or 0.01 mm from the lay's: 0 of 7,439",
    f"{over} of {len(GC)}; greatest px distance {dpx.max():.6f} (point {wst}, the GPU's px ({QG[wst, 0]:.4f}, {QG[wst, 1]:.4f}), the lay's ({QL[wst, 0]:.4f}, {QL[wst, 1]:.4f})); greatest depth apart {dmm.max():.6f} mm (point {wsz}); over 0.001 px: {int((dpx > 0.001).sum())}; over 0.001 mm: {int((dmm > 0.001).sum())}")
me(f"      the corners, more: greatest difference in clip x, y, z, w: {', '.join(f'{v:.9f}' for v in dclip)}; the lay is made with: {LAD[-1][0]}; shapes taken from the GLB there: {fb}; the px of the GPU's corners run x {QG[:, 0].min():.1f} to {QG[:, 0].max():.1f}, y {QG[:, 1].min():.1f} to {QG[:, 1].max():.1f}; metres {ZG.min():.4f} to {ZG.max():.4f}")
# ---- the faces laid from the GPU's corners and the GPU's face list ----
sg = 1.0 if float(np.linalg.det(Mx[:3, :3])) > 0 else -1.0
def facing_q(Cc, tri):
    n = Cc[:, :2] / Cc[:, 3:4]; a_, b_, c_ = n[tri[:, 0]], n[tri[:, 1]], n[tri[:, 2]]; return (((b_[:, 0] - a_[:, 0]) * (c_[:, 1] - a_[:, 1]) - (c_[:, 0] - a_[:, 0]) * (b_[:, 1] - a_[:, 1])) * sg) > 0
def at_q(Q, Z, Fc, tri, X, Y, PPx, side):
    QQ = Q[tri]; ZZ = Z[tri]; lo = QQ.min(1); hi = QQ.max(1)
    near = np.where((ZZ.min(1) > NEAR) & (hi[:, 0] >= X - 1) & (lo[:, 0] <= X + 2) & (hi[:, 1] >= Y - 1) & (lo[:, 1] <= Y + 2))[0]
    if not len(near): return np.full(len(PPx), np.nan), [-1] * len(PPx), [0] * len(PPx)
    ins, dep = cover(QQ[near], ZZ[near], PPx); drawn = Fc[near] if side == 0 else (~Fc[near] if side == 1 else np.ones(len(near), bool))
    zz = np.where(ins & drawn[None, :] & np.isfinite(dep), dep, np.inf); k_ = zz.argmin(1); best = zz.min(1)
    return np.where(np.isfinite(best), best, np.nan), [int(near[i_]) if np.isfinite(best[n_]) else -1 for n_, i_ in enumerate(k_)], [int((ins[n_] & np.isfinite(dep[n_])).sum()) for n_ in range(len(PPx))]
a_, b_, c_ = Vw[tr[:, 0]], Vw[tr[:, 1]], Vw[tr[:, 2]]; FL = ((np.cross(b_ - a_, c_ - a_) * (ey - a_)).sum(1) * sg) > 0; FG = facing_q(GC, GI)
zl0, fl0, _ = at(Vw, tr, Mx, Vm, Pm, ey, X4, Y4, PP4, SIDE); zl1, fl1, _ = at_q(QL, ZL, FL, tr, X4, Y4, PP4, SIDE)
me(f"this reader's own lay of faces from px and metres (at_q) against sread's `at`, both on the lay's values, at the four samples: depths the same {bool(np.array_equal(zl0, zl1, equal_nan=True))}, faces the same {fl0 == fl1}")
me(f"facing: faces facing the eye by the lay's world places {int(FL.sum())} of {len(FL)}; by the GPU's corners {int(FG.sum())} of {len(FG)}; faces whose facing differs {int((FL != FG).sum()) if FL.shape == FG.shape else 'not set'}; the head matrix's sign {sg:+.0f}; the material's side {SIDE}")
zg, fg, ncov = at_q(QG, ZG, FG, GI, X4, Y4, PP4, SIDE); mm = (zg - ST4) * 1000; FORE = [0.51, -2.17, 2.00, 20.30]
knd = lambda t_: (KIND[t_] if (TR.shape == GI.shape and bool((GI == TR).all())) else "part not read") if t_ >= 0 else "no face"
k8 = bool(fg[3] == 1545 and abs(zg[3] - 1.129250) < 0.0000015 and all(np.isfinite(mm)) and all(abs(mm[i_] - FORE[i_]) <= 0.01 for i_ in range(4)))
row("K8", k8, "the faces laid from the GPU's corners at sample 4: 1.129250 m, face 1545, 20.30 mm behind the stored; samples 1 to 3: +0.51, -2.17, +2.00 mm",
    "by sample [the GPU's corners' depth m, behind (+) or before (-) the stored mm, face, part, faces covering]: " + "; ".join(f"[{zg[s_]:.6f}, {mm[s_]:+.4f}, {fg[s_]}, {knd(fg[s_])}, {ncov[s_]}]" for s_ in range(len(mm))))
me(f"      beside it, the lay made with all of the page's values, by sample [m, mm, face]: " + "; ".join(f"[{zl0[s_]:.6f}, {(zl0[s_] - ST4[s_]) * 1000:+.4f}, {fl0[s_]}]" for s_ in range(len(zl0))) + f"; the stored: " + ", ".join(f"{v_:.6f}" for v_ in ST4))
tri4 = GI[fg[3]] if fg[3] >= 0 else None
if tri4 is not None: me(f"      the face at sample 4 from the GPU's list: {fg[3]}, its points {tri4.tolist()}; their px and metres from the GPU's corners: " + "; ".join(f"({QG[v_, 0]:.4f}, {QG[v_, 1]:.4f}, {ZG[v_]:.6f})" for v_ in tri4) + f"; the sample's place ({PP4[3, 0]:.4f}, {PP4[3, 1]:.4f})")
# ---- all nine px of the depth read, 36 samples, from the GPU's corners ----
allmm = []; per = []
for n_ in range(9):
    X, Y, PPx = places(n_); z_, f_, _ = at_q(QG, ZG, FG, GI, X, Y, PPx, SIDE); m_ = (z_ - stored(n_)) * 1000; allmm.append(m_); per.append(f"({X}, {Y}): " + ", ".join(f"{v_:+.2f}" for v_ in m_))
allmm = np.concatenate(allmm); fin_ = np.isfinite(allmm)
me(f"the nine px of the depth read, the faces laid from the GPU's corners against the stored, mm by sample: " + "; ".join(per))
me(f"  samples {len(allmm)}; with a face there {int(fin_.sum())}; within 1 mm of the stored {int((np.abs(allmm[fin_]) <= 1).sum())}; within 0.1 mm {int((np.abs(allmm[fin_]) <= .1).sum())}; greatest |difference| {float(np.abs(allmm[fin_]).max()) if fin_.any() else float('nan'):.2f} mm")
