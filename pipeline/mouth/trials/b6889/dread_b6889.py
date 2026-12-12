#!/usr/bin/env python3
# dread_b6889.py (B6889 (2)): the reader of the page run's print, by sum. No page, no draw, no make. Pushed before it runs.
# It reads out/print.json as pushed (the read `depthRead` of ddraw_b6889.mjs) and sets beside it the lay:
#   - the lay is px5_b6832.py's own lines, taken by content from the pushed file (as grid_b6873.py takes them) and run as they stand;
#   - `cover` and `skin_at` are grid_b6873.py's own lines, taken by content from the pushed file (from `area2 = lambda q:` to the line before
#     `def nearA(mmv, t):`).
# It prints the forecast rows (Q3) to (Q8) of WORDS_b6889.md beside what came, each count made here, none by hand.
# A stored depth d is carried to metres before the eye by the page's own projection p of the print: p[14] / (2 d - 1 + p[10]); the d is the `hi`
# of the halving (the stored depth lies above `lo` and at or under `hi`, two neighbouring 32-bit numbers).
# Two ways of setting a window px beside the still are read, both printed:
#   way 1: the window's row is H - 1 - the still's row, and a sample's height in the px is mirrored (y down = 1 - y up);
#   way 2: the window's row is the still's row, and a sample's height is taken as it is.
# The rows (Q7) and (Q8) are judged by way 1 (the paper's own rule), at the nine px of the print that way 1 sets on (472, 535) and its neighbours.
# STATED limits: the fill rule on a shared side is not modelled (a place on a side counts as covered); the skin's depth is the lay's exact one.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); P5 = os.path.join(here, "..", "b6832", "px5_b6832.py"); SRC = open(P5, encoding="utf-8").read()
i0 = SRC.index("import json, struct, math, numpy as np"); i1 = SRC.index("yn = lambda b:"); assert 0 < i0 < i1
exec(SRC[i0:i1], globals())
G7 = os.path.join(here, "..", "b6873", "grid_b6873.py"); GSRC = open(G7, encoding="utf-8").read()
assert GSRC.count("area2 = lambda q:") == 1 and GSRC.count("def nearA(mmv, t):") == 1
g0 = GSRC.index("area2 = lambda q:"); g1 = GSRC.index("def nearA(mmv, t):"); assert 0 < g0 < g1
exec(GSRC[g0:g1], globals())
np.seterr(all="ignore")
def say(s): print("dread_b6889.py | " + s)
sha = lambda x: hashlib.sha256(x).hexdigest()[:16]
PRINT = os.path.join(here, "out", "print.json"); RAW = open(PRINT, "rb").read(); DOC = json.loads(RAW); CELL = DOC["w6"][0]; DR = CELL["depthRead"]; O = DR["out"]
say(f"the print: out/print.json (sha {sha(RAW)}); the lay: px5_b6832.py (sha {sha(SRC.encode())}), its characters {i0} to {i1}; cover and skin_at: grid_b6873.py (sha {sha(GSRC.encode())}), its characters {g0} to {g1}")
hf = lambda ok: "HELD" if ok else "FELL"
# ---- the run's own facts ----
say(f"the run: {DOC['seconds']} s by the drawer; error {DOC.get('error')}; the cell {CELL['key']}, px {CELL['px']}; the read still {DR['seconds']} s, {O.get('milliseconds')} ms in the head's draw; error in the read: {O.get('error')}; restore error: {O.get('restoreError')}")
q3 = (DOC["instant"]["f"] == 46, CELL["plainSha256"].startswith("956c76b810ee62ef"), DR["theSameBytesAsThePlain"] is True, CELL["back"]["theSameBytesAsThePlain"] is True)
say(f"(Q3) the instant frame {DOC['instant']['f']}; the plain's sha256 begins {CELL['plainSha256'][:16]} (the still on hand: 956c76b810ee62ef): {q3[1]}; the read still has the plain's bytes: {q3[2]}; the still after has the plain's bytes: {q3[3]}: {hf(all(q3))}")
BUF = O["buffer"]; SB = O["stateBack"]; errs = [O.get("errorBefore"), O.get("errorAtTheEnd"), O.get("errorAfterTheStateWasPutBack")]
q4 = (BUF["depth"] == "renderbuffer", BUF["depthInfo"]["samples"] == 4, SB["read"] == SB["theSame"] and not SB["differ"], all(e == 0 for e in errs))
say(f"(Q4) the buffer at the head's draw: depth a {BUF['depth']}, {BUF['depthInfo']['formatName']}, {BUF['depthInfo']['samples']} samples, {BUF['depthInfo']['width']} by {BUF['depthInfo']['height']}; colour a {BUF['color0']}"
    + (f", {BUF['color0Info']['formatName']}, {BUF['color0Info']['samples']} samples" if "color0Info" in BUF else "") + f"; stencil {BUF['stencil']}; the state read before {SB['read']}, the same after {SB['theSame']}, differing {SB['differ']}; "
    f"GL error before, at the end, after: {errs}; the depth mask was false at the page's depth: {O['depth']['theMaskWasFalse']}; logarithmic depth {O['capabilities']['logarithmicDepthBuffer']}; depth range at the draw {O['stateAtTheDraw']['depthRange']}: {hf(all(q4))}")
# ---- (Q5) the sample places ----
PG = O["pages"]; SM = O["small"]; PL = PG["places"]; MADE = [(.375, .125), (.875, .375), (.125, .625), (.625, .875)]
isin = lambda x, y, S: any(abs(x - a) < 1e-9 and abs(y - c) < 1e-9 for a, c in S)
n_one = sum(1 for s in PL if s["samples"] == 1); n_alone = sum(1 for c in PG["eachRectAlone"] if c == 1)
n_win = sum(1 for s in PL if isin(s["x"], s["yUp"], MADE)); n_mirr = sum(1 for s in PL if isin(s["x"], 1 - s["yDownAsInAStill"], MADE)); n_made = sum(1 for s in PL if isin(s["x"], s["yDownAsInAStill"], MADE))
say("the sample places at the page's px " + str(PG["px"]) + " (window: x right, y up): " + "; ".join(f"({s['x']:.3f}, {s['yUp']:.3f}), in a still's terms ({s['x']:.3f}, {s['yDownAsInAStill']:.3f})" for s in PL)
    + f"; raw values read: {PG['raw']}; each rect alone holds {PG['eachRectAlone']}, all together {PG['allRects']}; the small buffer's: " + "; ".join(f"({s['x']:.3f}, {s['yUp']:.3f})" for s in SM["places"]))
q5 = (len(PL) == 4, n_one == 4, n_alone == 4, PG["theSameTableAsTheSmallBuffers"] is True, n_win == 4, n_mirr == 4)
say(f"(Q5) places found {len(PL)}; of one sample each {n_one}; each alone in its rect {n_alone}; the table at the page's px is the small buffer's: {PG['theSameTableAsTheSmallBuffers']}; in the window's terms a MADE place: {n_win} of {len(PL)}; "
    f"in a still's terms a MADE place mirrored top to bottom: {n_mirr} of {len(PL)}; in a still's terms a MADE place as it stands: {n_made} of {len(PL)}: {hf(all(q5))}")
# ---- (Q6) the control ----
CT6 = SM["control"]; n6 = sum(1 for w, rd in zip(CT6["written"], CT6["read"]) if abs(rd["hi"] - w) <= 1e-6)
say("(Q6) the control, written and read back (lo, hi): " + "; ".join(f"{w} ({rd['lo']:.10f}, {rd['hi']:.10f})" for w, rd in zip(CT6["written"], CT6["read"])) + f"; within 0.000001: {n6} of {len(CT6['written'])}: {hf(n6 == 4 and len(CT6['written']) == 4)}")
# ---- the lay at frame 20, c1 ----
ent = [e for e in PXS if e[5] == 20]; assert len(ent) == 1; cell, PX0, PY0, tri0, pc0, fr0 = ent[0]; assert [PX0, PY0] == list(CELL["px"][0]) and cell == CELL["cell"]
setlay(fr0); eye = EYES[cell]; f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0
CW = O["cameraWorld"]; PRJ = O["cameraProjection"]; HH = PG["size"][1]; met = lambda dd: PRJ[14] / (2 * dd - 1 + PRJ[10])
say(f"the lay: frame {fr0}, {cell}, the eye {eye.tolist()}; the page's camera at the read still {[round(x, 6) for x in CW[12:15]]}: {float(np.linalg.norm(np.array(CW[12:15]) - eye)) * 1000:.4f} mm apart; "
    f"the page's projection [0], [5], [10], [14]: {PRJ[0]:.6f}, {PRJ[5]:.6f}, {PRJ[10]:.6f}, {PRJ[14]:.6f}; the lay's 1 / tan(35 degrees): {1 / T70:.6f}; the buffer's height {HH}")
DP = O["depth"]; PXL = DP["px"]; BS = DP["bySample"]; assert len(PXL) == 18
chk = max(abs(met(s["hi"][n]) - s["metresBeforeTheEye"][n]) for s in BS for n in range(len(PXL)))
say(f"check: metres by this reader's sum against the drawer's own print over {len(BS) * len(PXL)} reads: greatest difference {chk * 1000:.6f} mm; the halving's last step in mm, greatest: "
    f"{max(abs(met(s['hi'][n]) - met(s['lo'][n])) for s in BS for n in range(len(PXL))) * 1000:.6f}")
WAYS = [("way 1 (the window's row is H - 1 - the still's row; a sample's height mirrored)", lambda yw: HH - 1 - yw, lambda yu: 1 - yu),
        ("way 2 (the window's row is the still's row; a sample's height as it is)", lambda yw: yw, lambda yu: yu)]
res = {}
for wn, (wname, frow, fsub) in enumerate(WAYS):
    say(f"== {wname} ==")
    for n, (xw, yw) in enumerate(PXL):
        X = int(xw); Y = int(frow(yw)); PP = np.array([[X + s["x"], Y + fsub(s["yUp"])] for s in BS], float); ZS, nsk = skin_at(eye, f, r, u, F, X, Y, PP)
        st = np.array([met(s["hi"][n]) for s in BS]); mm = (ZS - st) * 1000; res[(wn, n)] = (X, Y, PP, ZS, st, mm)
        say(f"  window px ({xw}, {yw}) = still px ({X}, {Y}), block {'A' if n < 9 else 'B'}{' (the middle px of its block)' if n in (4, 13) else ''}: by sample [stored m, the lay's skin m, the stored before (+) or behind (-) the skin mm]: "
            + "; ".join(f"[{st[k_]:.6f}, {ZS[k_]:.6f}, {mm[k_]:+.2f}]" for k_ in range(len(BS))))
    for blk, rng_ in (("A (window rows about H - 1 - 535)", range(0, 9)), ("B (window rows about 535)", range(9, 18))):
        allmm = np.concatenate([res[(wn, n)][5] for n in rng_]); fin = np.isfinite(allmm)
        say(f"  block {blk}: samples {len(allmm)}; with a skin in the lay there {int(fin.sum())}; within 1 mm of the lay's skin {int((np.abs(allmm[fin]) <= 1).sum())}; within 0.1 mm {int((np.abs(allmm[fin]) <= .1).sum())}; "
            f"more than 5 mm from it {int((np.abs(allmm[fin]) > 5).sum())}; greatest |difference| {float(np.abs(allmm[fin]).max()) if fin.any() else float('nan'):.2f} mm")
# ---- (Q7), (Q8) by way 1 ----
X, Y, PP, ZS, st, mm = res[(0, 4)]; assert (X, Y) == (PX0, PY0)
w1 = int((np.abs(mm) <= 1).sum()); o5 = int((np.abs(mm) > 5).sum())
say(f"(Q7) at the px ({X}, {Y}), way 1: samples within 1 mm of the lay's skin at the sample's place {w1} of {len(mm)}; more than 5 mm from it {o5} of {len(mm)}; forecast 3 and 1: {hf(w1 == 3 and o5 == 1)}")
nb = np.concatenate([res[(0, n)][5] for n in range(9) if n != 4]); nb1 = int((np.abs(nb) <= 1).sum())
say(f"(Q8) at the 8 neighbours, way 1: samples within 1 mm of the lay's skin {nb1} of {len(nb)}; greatest |difference| {float(np.nanmax(np.abs(nb))):.2f} mm; forecast 32 of 32: {hf(nb1 == 32 and len(nb) == 32)}")
# ---- the samples of the px that do not hold the skin's depth: what the lay has there (way 1) ----
qa, za = proj(eye, f, r, u, A); qb, zb = proj(eye, f, r, u, B); qc, zc = proj(eye, f, r, u, C); QQ = np.stack([qa, qb, qc], 1); ZZ = np.stack([za, zb, zc], 1); lo_ = QQ.min(1); hi_ = QQ.max(1)
near = np.where((ZZ.min(1) > NEAR) & (hi_[:, 0] >= X - 1) & (lo_[:, 0] <= X + 2) & (hi_[:, 1] >= Y - 1) & (lo_[:, 1] <= Y + 2))[0]
say(f"faces of the head (any part, facing or not) whose box comes within 1 px of the px ({X}, {Y}): {len(near)}; by part: " + ", ".join(f"{KIND[t_]} {int((KIND[near] == KIND[t_]).sum())}" for t_ in sorted(set(near[np.unique(KIND[near], return_index=True)[1]].tolist()))))
for s_ in range(len(BS)):
    place = PP[s_:s_ + 1]; odd = not (abs(mm[s_]) <= 1)
    say(f"  sample {s_ + 1} at ({BS[s_]['x']:.3f}, {1 - BS[s_]['yUp']:.3f}) of the px in a still's terms: stored {st[s_]:.6f} m; the lay's skin {ZS[s_]:.6f} m; the stored is {abs(mm[s_]):.2f} mm {'before' if mm[s_] > 0 else 'behind'} the skin" + ("  <-- not the skin's depth" if odd else ""))
    for gname, g in (("as the lay holds them", None), ("moved to 1/16 px", 16)):
        qq = QQ[near] if g is None else np.round(QQ[near] * g) / g; ins, dep = cover(qq, ZZ[near], place); ins = ins[0]; dep = dep[0]
        cov = [(float(dep[i_]), int(near[i_])) for i_ in range(len(near)) if ins[i_] and np.isfinite(dep[i_])]; cov.sort()
        say(f"    corners {gname}: faces covering the place {len(cov)}: " + "; ".join(f"{t_} {KIND[t_]}{'' if F[t_] else ' (turned away)'} {z_:.6f} m ({(z_ - st[s_]) * 1000:+.2f} mm from the stored)" for z_, t_ in cov[:10]))
        if odd:
            pl_ = [(abs(float(dep[i_]) - st[s_]) * 1000, int(near[i_]), bool(ins[i_]), float(segd(place, qq[i_], qq[i_][[1, 2, 0]]).min())) for i_ in range(len(near)) if np.isfinite(dep[i_]) and abs(float(dep[i_]) - st[s_]) * 1000 <= 1.0]; pl_.sort(key=lambda v_: v_[3])
            say(f"    corners {gname}: faces within 1 px whose PLANE, carried to the place, is within 1 mm of the stored depth: {len(pl_)}: "
                + "; ".join(f"{t_} {KIND[t_]}{'' if F[t_] else ' (turned away)'} {dm_:.2f} mm off, {'covers the place' if c_ else f'its outline {ds_:.3f} px from the place'}" for dm_, t_, c_, ds_ in pl_[:10]))
