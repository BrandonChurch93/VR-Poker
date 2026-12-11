"""upper_lip_read.py -- the read of upper_lip_words.txt (pushed before this tool existed): the rest-place part R = ulX * ulY * ulZ * ulGain of
the block of line 1498 of the export's lights.ts, run on the placed pair's own POSITION at each sample of the columns' rows of the close
view. ulDown and hfShadow are LEFT OUT (words). A read by files alone; it writes nothing; it rules nothing, moves no bar, calls no row met.
Usage: upper_lip_read.py rough|film (the close view; one tier a run). No line is cut."""
import sys
sys.dont_write_bytecode = True
tier_ = sys.argv[1]; assert tier_ in ("rough", "film"); sys.argv = [sys.argv[0], "close", tier_]
SRCP = "/tmp/vh/u1/page_steps_read.py"; S0 = open(SRCP).read(); PREP = S0[S0.index("import sys, os, json"):S0.index("\n# ---- (b) the row's own count")]; assert "ns = {}; old = sys.argv; sys.argv = [SRCF, tier]; exec(PRE2, ns); sys.argv = old" in PREP
LT = open("/tmp/vh/tip/src/world/lights.ts").read().split("\n"); U = LT[1497]
for piece in ("float ulAx = abs(vHeadRestPos.x);", "float ulCorner = smoothstep(0.024, 0.038, ulAx);", "float ulX = smoothstep(0.068, 0.042, ulAx);", "float ulYLo = mix(-0.092, -0.105, ulCorner);", "float ulYLoIn = mix(-0.080, -0.085, ulCorner);", "float ulY = smoothstep(ulYLo, ulYLoIn, vHeadRestPos.y) * smoothstep(-0.060, -0.068, vHeadRestPos.y);", "float ulZ = smoothstep(0.020, 0.048, vHeadRestPos.z);", "float ulGain = mix(0.340, 1.0, ulCorner);", "float ulMask = ulX * ulY * ulZ * ulDown * hfShadow * ulGain;"): assert piece in U, piece
assert "vHeadRestPos = position;" in LT[1387]
g = {"__name__": "psr"}; exec(PREP, g)          # page_steps_read.py's own lines (it prints its head line and its (a) line again)
np = g["np"]; view = g["view"]; tier = g["tier"]; Y1 = g["Y1"]; XA = g["XA"]; YA_ = g["YA_"]; NC = g["NC"]; ROWS = g["ROWS"]; time = g["time"]; resource = g["resource"]; T0 = g["T0"]
L2 = g["ns"]; L3 = L2["ns"]; S = L2["S"]; h = L2["h"]; w = L2["w"]; head = L2["head"]; va = L2["a"]; vb = L2["b"]; vc = L2["c"]; wa = L2["wa"]; wb = L2["wb"]; wc = L2["wc"]; ws = L2["ws"]; assert S == 8 and head.shape == (h * S, w * S) and va.shape == head.shape
P = np.asarray(L3["g"]["acc"](L3["at"]["POSITION"])).astype(float)
print("upper_lip_read.py close %s | the glb %s | (0) lines 1495 to 1499 of the export's src/world/lights.ts, whole:" % (tier, L2["glb"]))
for i in range(1494, 1499): print("    %d: %s" % (i + 1, LT[i]))
def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0); return t * t * (3.0 - 2.0 * t)
pc = [(wa * P[va, ch] + wb * P[vb, ch] + wc * P[vc, ch]) / ws for ch in range(3)]
ax = np.abs(pc[0]); cor = ss(0.024, 0.038, ax); ulx = ss(0.068, 0.042, ax); ylo = -0.092 + (-0.105 + 0.092) * cor; yin = -0.080 + (-0.085 + 0.080) * cor
tt = np.clip((pc[1] - ylo) / (yin - ylo), 0.0, 1.0); uly = tt * tt * (3.0 - 2.0 * tt) * ss(-0.060, -0.068, pc[1]); ulz = ss(0.020, 0.048, pc[2]); gain = 0.340 + (1.0 - 0.340) * cor
R = ulx * uly * ulz * gain
cnt = head.reshape(h, S, w, S).sum((1, 3)); dv = np.maximum(cnt, 1)
px = lambda v: np.where(cnt > 0, np.where(head, v, 0.0).reshape(h, S, w, S).sum((1, 3)) / dv, np.nan)
RP = px(R); YP = px(pc[1]); XP = px(pc[0]); ZP = px(pc[2]); CP = px(cor); del R, pc, ax, cor, ulx, ylo, yin, tt, uly, ulz, gain
KK = {}
for ln in open("/tmp/vh/u1/bdr_close_%s.out" % tier):
    if ln.startswith("    row "):
        f = ln.split("|")
        if len(f) == 3: KK[int(f[0].split()[1])] = float(f[1])
print("    rows of band_dark's output that hold k / k_s by row: %d%s" % (len(KK), (" (from %d to %d)" % (min(KK), max(KK))) if KK else " (none: printed as -)"))
col = np.arange(NC); y1 = np.array(Y1); nm = lambda v: float(np.nanmedian(v)); BW = {"rough": 8, "film": 7}[tier]; RR = [k for k in ROWS if -60 <= k <= 12]
print("(1) BY ROW from each column's own line px, close %s: row | rest y middle | rest z middle | rest x least and greatest over the columns | ulCorner middle | R middle | share of the row's px with R over 0.05 | k / k_s middle (band_dark)" % tier)
RM = {}
for k in RR:
    yy = y1 + k - YA_; r = RP[yy, col]; RM[k] = nm(r)
    print("    row %4d | %8.4f | %8.4f | %8.4f %8.4f | %.3f | %.3f | %.3f | %s" % (k, nm(YP[yy, col]), nm(ZP[yy, col]), float(np.nanmin(XP[yy, col])), float(np.nanmax(XP[yy, col])), nm(CP[yy, col]), RM[k], float(np.nanmean(r > 0.05)), ("%.3f" % KK[k]) if k in KK else "-"))
def edges(cs, name):
    rm = {k: nm(RP[(y1 + k - YA_)[cs], col[cs]]) for k in RR if k <= 0}; up = sorted(rm, reverse=True); top = max(rm.values())
    n1 = next((k for k in up if rm[k] > 0.05), None); n2 = next((k for k in up if top > 0 and rm[k] > 0.5 * top), None)
    print("    %s (%d columns; rest x of the line's px from %.4f to %.4f): the row nearest the line whose middle of R is over 0.05: %s | the row nearest the line whose middle is over half of the greatest row middle (%.3f): %s" % (name, len(col[cs]), float(np.nanmin(XP[(y1 - YA_)[cs], col[cs]])), float(np.nanmax(XP[(y1 - YA_)[cs], col[cs]])), "none in 60 px" if n1 is None else str(n1), top, "none" if n2 is None else str(n2)))
    return n1, rm
print("(2) THE EDGE over all %d columns, close %s (the lit still's band over the line by my earlier prints: %.1f px):" % (NC, tier, BW))
n1, rm = edges(slice(0, NC), "all columns")
print("(3) BY THIRDS OF THE COLUMNS, close %s:" % tier)
t3 = NC // 3
for nme, cs in (("left third", slice(0, t3)), ("middle third", slice(t3, 2 * t3)), ("right third", slice(2 * t3, NC))): edges(cs, nme)
band = [k for k in range(-BW, 0)]; inb = [k for k in band if rm[k] > 0.05]; above = [k for k in rm if k < -BW and rm[k] > 0.05]
if not inb and above: b = "L1: BY THE FILE'S NUMBERS THE ADDED LIGHT'S WRITTEN EDGE LIES OVER THE BAND: R's row middle is under 0.05 in the %d rows of the band (rows -%d to -1) and over 0.05 in %d rows above within 60 px (the nearest: row %d); how much of k's fall it gives is NOT measured (ulDown, hfShadow, uHeadFeltLamp left out): UNKNOWN" % (BW, BW, len(above), max(above))
elif inb: b = "L2: R's ROW MIDDLE IS OVER 0.05 WITHIN THE BAND's rows (%d of %d rows; nearest the line: row %d): the block reaches into the band; L1 is NOT so" % (len(inb), BW, max(inb))
elif not above and all(rm[k] <= 0.05 for k in rm): b = "L3: R's ROW MIDDLE IS UNDER 0.05 IN EVERY ROW from the line to 60 px over it: by the file's numbers the block does not reach the columns' rows"
else: b = "L4: another outcome: UNKNOWN"
print("L close %s: %s" % (tier, b))
print("ended; %.1f s; peak memory %.0f MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0))
