#!/usr/bin/env python3
"""between_rest_shape.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1, under ulimit -v 3000000). A READING by the files alone, named in
Report 213: no make, no draw, no bar moved, no file of the head or of the game written; it writes its print and two read files in /tmp.
The joined tip bfa3d3fa lays on Vince, between lines, presets.json's faces.rest less the brow names (src/faces/rest.ts, face.ts there);
face.ts there then puts the look's own value on every eye-look name, so of the sheet's seven the FIVE that reach the head are
mouthPressLeft 0.3, mouthPressRight 0.3, mouthFrownLeft 0.25, mouthFrownRight 0.3, vince_toothpickBite 0.5. My rest stills have none.
THE RECIPE, written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 11:03:36 AM MT):
 per tier, two poses on the placed head file: BARE = the page's own rest read /tmp/vh/pw/restb.<tier>.json (what my stills were drawn
  with); JOIN = the same read with the five weights above laid over it (written to /tmp/vh/pw/restj.<tier>.json; nothing else changed:
  the same place in the room, the same eyes). The raster is shade_sum.py's (8 x 8 cells a px, nearest wins; stick, body, room, light
  NOT drawn). Views: seat1 (70 degrees) and close (13.3 degrees). The map seat px -> close px is BARE's (thin), used for both poses, so
  a close column is the same column in both. Seat columns x 636..649; close rows from the map of seat row (the line's row - 2) to (the
  line's row + 3): the same region as lips_gap_mm.py.
 how far the head's points move, JOIN less BARE, in mm: over all points; over the points BARE draws inside the close region.
 per close column, at the px's middle across and 8 samples a px down, in each pose: the winner, its kind, its normal turned to the eye
  (up part u), its world point, its depth.
   THE TURN as in lips_gap_mm.py (the first sample, going down, from which u is 0 or more for 4 samples on end, after 8 samples on end
    with u under 0 have been met): its close row, its world height (mm), the depth step there (mm).
   UNDER = the count of samples on end with u under 0 that stand right before the turn (the file's stand-in for the dark run: Report 211
    read the dark ending where the surface turns up), in px and mm. If there is no turn: none.
   UNDER ALL = every sample of the column with u under 0, in mm. INSIDE = every sample whose winner is not skin of the face (kinds 3 to
    12), in mm, and which kinds.
 per seat column (the close columns whose middle the map puts in it), BARE beside JOIN: the count of columns with a turn; UNDER mean mm;
  UNDER ALL mean mm; INSIDE mean mm; the turn's close row; the turn's world height, JOIN less BARE (mm); the depth step, mean (mm).
 THE STAND-IN'S OWN CHECK, read first: on BARE, UNDER in mm by seat column beside the still's dark run in mm (Report 211's numbers, read
  again here from the close still by the same rule: the longest run of px with luma under 50 in the column).
 It gives SHAPE only: no lit number, no word, and it decides nothing. The stick is not drawn; what the bite does around it is not read."""
import sys, io, json, contextlib, numpy as np
from PIL import Image
SRC = open("/tmp/vh/eyew/eye_white_why.py").read(); W = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, re, json"):SRC.index("RS = {}; PW = {}; LIN = {}")], W)
raster, SEAT, CLOSE, STILL = W["raster"], W["SEAT"], W["CLOSE"], W["STILL"]
FIVE = {"mouthPressLeft": 0.3, "mouthPressRight": 0.3, "mouthFrownLeft": 0.25, "mouthFrownRight": 0.3, "vince_toothpickBite": 0.5}
LW = np.array([0.2126, 0.7152, 0.0722]); ROW = {"film": 366, "rough": 365}; BOX = "440,380,760,580"; SX0, SX1 = 636, 649; NS = 8
KN = {1: "S", 2: "S", 3: "B", 4: "B", 12: "B", 5: "T", 6: "T", 7: "G", 8: "O", 9: "L", 10: "X", 11: "E"}
def mean(v): return float(np.mean(v)) if len(v) else float("nan")
for t in ("film", "rough"):
    d = json.load(open("/tmp/vh/pw/restb.%s.json" % t)); was = {k: d["shapes"].get(k, 0) for k in FIVE}; d["shapes"] = dict(d["shapes"]); d["shapes"].update(FIVE); json.dump(d, open("/tmp/vh/pw/restj.%s.json" % t, "w"))
    print("== %s | BARE's weights of the five: %s | JOIN's shapes: %s" % (t, json.dumps(was), json.dumps(d["shapes"])), flush=True)
    Rs = raster(t, "restb", SEAT, "540,200,760,440"); S = Rs["S"]; sx = (Rs["X"] + Rs["x0b"]) / S; sy = (Rs["Y"] + Rs["y0b"]) / S; nH = Rs["nHead"]; del Rs
    RR = {}
    for pw in ("restb", "restj"): RR[pw] = raster(t, pw, CLOSE, BOX)
    R = RR["restb"]; cx = (R["X"] + R["x0b"]) / S; cy = (R["Y"] + R["y0b"]) / S
    n = min(len(sx), len(cx), nH); m = (sx[:n] >= 600) & (sx[:n] <= 690) & (sy[:n] >= 330) & (sy[:n] <= 400) & np.isfinite(cx[:n]) & np.isfinite(cy[:n]); a = np.stack([sx[:n][m], sy[:n][m]], 1); b = np.stack([cx[:n][m], cy[:n][m]], 1)
    rows = []
    for (x, y), (u, v) in zip(a, b): rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y, -u]); rows.append([0, 0, 0, x, y, 1, -v * x, -v * y, -v])
    Hm = np.linalg.svd(np.array(rows), full_matrices=False)[2][-1].reshape(3, 3); Hi = np.linalg.inv(Hm)
    def mp(x, y): p = Hm @ np.array([x, y, 1.0]); return p[0] / p[2], p[1] / p[2]
    def mpi(x, y): p = Hi @ np.array([x, y, 1.0]); return p[0] / p[2], p[1] / p[2]
    r = ROW[t]; gx0, gy0 = mp(SX0, r - 2); gx1, gy1 = mp(SX1 + 1, r + 4); X0, Y0, X1, Y1 = int(np.floor(gx0)), int(np.floor(gy0)), int(np.ceil(gx1)) - 1, int(np.ceil(gy1)) - 1
    bx0, by0, bx1, by1 = map(int, BOX.split(",")); assert bx0 <= X0 and by0 <= Y0 and X1 < bx1 and Y1 < by1, (X0, Y0, X1, Y1)
    mv = np.linalg.norm(RR["restj"]["Pw"][:nH] - R["Pw"][:nH], axis=1) * 1000.0; inr = np.isfinite(cx[:nH]) & (cx[:nH] >= X0) & (cx[:nH] <= X1 + 1) & (cy[:nH] >= Y0) & (cy[:nH] <= Y1 + 1)
    print("   close region x %d..%d y %d..%d | the head's %d points, JOIN less BARE: moved over 0.01 mm %d, the greatest %.2f mm, mean of the moved %.2f mm | the %d points BARE draws in the region: greatest %.2f mm, mean %.2f mm, middle %.2f mm | their mean move in the room's axes (x, y up, z) mm: %s" % (
        X0, X1, Y0, Y1, nH, int((mv > 0.01).sum()), mv.max(), mean(mv[mv > 0.01]), int(inr.sum()), mv[inr].max() if inr.any() else float("nan"), mean(mv[inr]), float(np.median(mv[inr])) if inr.any() else float("nan"),
        np.round((RR["restj"]["Pw"][:nH][inr] - R["Pw"][:nH][inr]).mean(0) * 1000.0, 2).tolist() if inr.any() else "-"), flush=True)
    Ac = np.asarray(Image.open(STILL[t, "close"]).convert("RGB")).astype(float); LUM = Ac @ LW; per = {}; MMs = {}
    for pw in ("restb", "restj"):
        R = RR[pw]; kind = R["kind"]; T = R["T"]; nT = min(len(T), len(kind)); T = T[:nT]; X = R["X"]; Y = R["Y"]; Z = R["Z"]; Pw = R["Pw"]; eye = np.asarray(R["eye"], float)[:3]
        xa, ya, xb, yb, xc, yc = X[T[:, 0]], Y[T[:, 0]], X[T[:, 1]], Y[T[:, 1]], X[T[:, 2]], Y[T[:, 2]]
        lo_x = np.minimum(np.minimum(xa, xb), xc); hi_x = np.maximum(np.maximum(xa, xb), xc); lo_y = np.minimum(np.minimum(ya, yb), yc); hi_y = np.maximum(np.maximum(ya, yb), yc)
        rx0 = X0 * S - R["x0b"]; rx1 = (X1 + 1) * S - R["x0b"]; ry0 = Y0 * S - R["y0b"]; ry1 = (Y1 + 1) * S - R["y0b"]
        near = np.nonzero((hi_x >= rx0) & (lo_x <= rx1) & (hi_y >= ry0) & (lo_y <= ry1) & np.isfinite(lo_x) & np.isfinite(hi_x) & np.isfinite(lo_y) & np.isfinite(hi_y))[0]
        A_, B_, C_ = T[near].T; den = (Y[B_] - Y[C_]) * (X[A_] - X[C_]) + (X[C_] - X[B_]) * (Y[A_] - Y[C_]); okd = abs(den) > 1e-12; den = np.where(okd, den, 1.0); KD = kind[near]
        NRM = np.cross(Pw[B_] - Pw[A_], Pw[C_] - Pw[A_]); NL = np.linalg.norm(NRM, axis=1); NRM = NRM / np.maximum(NL, 1e-18)[:, None]
        def column(xx):
            ys = Y0 + (np.arange((Y1 - Y0 + 1) * NS) + 0.5) / NS; px = (xx + 0.5) * S - R["x0b"]; py = ys * S - R["y0b"]
            la = ((Y[B_] - Y[C_])[None] * (px - X[C_])[None] + (X[C_] - X[B_])[None] * (py[:, None] - Y[C_][None])) / den[None]; lb = ((Y[C_] - Y[A_])[None] * (px - X[C_])[None] + (X[A_] - X[C_])[None] * (py[:, None] - Y[C_][None])) / den[None]; lc = 1 - la - lb
            hit = okd[None] & (la >= 0) & (lb >= 0) & (lc >= 0); z = 1.0 / np.where(hit, la / Z[A_][None] + lb / Z[B_][None] + lc / Z[C_][None], 1.0); z = np.where(hit, z, np.inf); w = z.argmin(1); has = np.isfinite(z[np.arange(len(ys)), w])
            i = np.arange(len(ys)); P = la[i, w][:, None] * Pw[A_[w]] + lb[i, w][:, None] * Pw[B_[w]] + lc[i, w][:, None] * Pw[C_[w]]; nn = NRM[w]; dd = ((eye[None] - P) * nn).sum(1); nn = np.where(dd[:, None] < 0, -nn, nn)
            return ys, has, np.where(has, nn[:, 1], np.nan), P, np.where(has, z[i, w], np.nan), np.where(has, KD[w], 0)
        cols = {xx: column(xx) for xx in range(X0, X1 + 1)}
        xa_, xb_ = X0 + 5, X0 + 25; pa = cols[xa_][3][NS // 2]; pb = cols[xb_][3][NS // 2]; va = pa - eye; vb = pb - eye; ang = np.arccos(np.clip(va @ vb / np.linalg.norm(va) / np.linalg.norm(vb), -1, 1)) / 20.0; MM = float(np.linalg.norm(va) * ang * 1000.0); MMs[pw] = MM
        print("   %s: triangles whose box touches the region %d of %d | mm a close px %.4f" % ("BARE" if pw == "restb" else "JOIN", len(near), nT, MM), flush=True)
        for xx in range(X0, X1 + 1):
            ys, has, u, P, z, kd = cols[xx]; turn = None; neg = 0; seen = False
            for i in range(len(ys) - 3):
                if seen and has[i:i + 4].all() and (u[i:i + 4] >= 0).all(): turn = i; break
                if has[i] and u[i] < 0:
                    neg += 1
                    if neg >= 8: seen = True
                else: neg = 0
            under = None
            if turn is not None:
                k = turn - 1; under = 0
                while k >= 0 and has[k] and u[k] < 0: under += 1; k -= 1
            ins = has & ~np.isin(kd, [1, 2]); dk = None
            if pw == "restb":
                lum = LUM[Y0:Y1 + 1, xx] < 50; best = 0; run = 0
                for q in lum:
                    run = run + 1 if q else 0; best = max(best, run)
                dk = best
            per[pw, xx] = dict(turn=None if turn is None else (float(ys[turn]), float(P[turn][1] * 1000.0), float((z[turn] - z[turn - 1]) * 1000.0) if turn > 0 and has[turn - 1] else float("nan")), under=under,
                               uall=int((has & (u < 0)).sum()), ins=int(ins.sum()), kinds="".join(sorted(set(KN.get(int(q), "?") for q in kd[ins]))), dark=dk, seat=int(np.floor(mpi(xx + 0.5, (Y0 + Y1 + 1) / 2.0)[0])))
        del cols
    MB, MJ = MMs["restb"], MMs["restj"]
    print("   THE STAND-IN'S CHECK on BARE: seat x | close columns | the still's dark run, mean mm | UNDER, mean mm (columns with a turn)")
    for sxx in range(SX0, SX1 + 1):
        L = [per["restb", xx] for xx in range(X0, X1 + 1) if per["restb", xx]["seat"] == sxx]; U = [q["under"] for q in L if q["under"] is not None]
        print("   x %d | %d | %.2f | %s (%d)" % (sxx, len(L), mean([q["dark"] for q in L]) * MB, ("%.2f" % (mean(U) / NS * MB)) if U else "none", len(U)))
    print("   BARE | JOIN by seat column: seat x | close columns | with a turn B, J | UNDER mm B, J | UNDER ALL mm B, J | INSIDE mm B, J (kinds B, J) | the turn's close row B, J | the turn's height JOIN less BARE mm | depth step mm B, J")
    for sxx in range(SX0, SX1 + 1):
        xs = [xx for xx in range(X0, X1 + 1) if per["restb", xx]["seat"] == sxx]; LB = [per["restb", xx] for xx in xs]; LJ = [per["restj", xx] for xx in xs]
        UB = [q["under"] for q in LB if q["under"] is not None]; UJ = [q["under"] for q in LJ if q["under"] is not None]; bo = [(p_["turn"], q_["turn"]) for p_, q_ in zip(LB, LJ) if p_["turn"] and q_["turn"]]
        f = lambda v, M: ("%.2f" % (mean(v) / NS * M)) if len(v) else "none"
        print("   x %d | %d | %d, %d | %s, %s | %.2f, %.2f | %.2f, %.2f (%s, %s) | %s, %s | %s | %s, %s" % (sxx, len(xs), len(UB), len(UJ), f(UB, MB), f(UJ, MJ), mean([q["uall"] for q in LB]) / NS * MB, mean([q["uall"] for q in LJ]) / NS * MJ,
              mean([q["ins"] for q in LB]) / NS * MB, mean([q["ins"] for q in LJ]) / NS * MJ, "".join(sorted(set("".join(q["kinds"] for q in LB)))) or "-", "".join(sorted(set("".join(q["kinds"] for q in LJ)))) or "-",
              ("%.2f" % mean([q["turn"][0] for q in LB if q["turn"]])) if UB else "none", ("%.2f" % mean([q["turn"][0] for q in LJ if q["turn"]])) if UJ else "none", ("%+.2f" % mean([j_[1] - b_[1] for b_, j_ in bo])) if bo else "-",
              ("%.2f" % np.nanmean([q["turn"][2] for q in LB if q["turn"]])) if UB else "none", ("%.2f" % np.nanmean([q["turn"][2] for q in LJ if q["turn"]])) if UJ else "none"))
    del RR, R
