"""box_reach_read.py -- the read of box_reach_words.txt (pushed before this tool existed): the mouth's box of the export's lights.ts (line 155,
edges 0.75 and 1.15) run on the placed pair's own POSITION at each sample of the columns' rows of the close view. A read by files alone; it
writes nothing; it rules nothing, moves no bar, calls no row met. Usage: box_reach_read.py rough|film (the close view; one tier a run). No line
is cut."""
import sys
sys.dont_write_bytecode = True
tier_ = sys.argv[1]; assert tier_ in ("rough", "film"); sys.argv = [sys.argv[0], "close", tier_]
SRCP = "/tmp/vh/u1/page_steps_read.py"; S0 = open(SRCP).read(); PREP = S0[S0.index("import sys, os, json"):S0.index("\n# ---- (b) the row's own count")]; assert "ns = {}; old = sys.argv; sys.argv = [SRCF, tier]; exec(PRE2, ns); sys.argv = old" in PREP
LT = open("/tmp/vh/tip/src/world/lights.ts").read().split("\n"); assert LT[154] == "    mouthBox: [0.0, -0.102, 0.010, 0.036, 0.012, 0.018]," and LT[140] == "  vince: {", (LT[154], LT[140])
assert "float hfMouthOut = smoothstep(0.75, 1.15, length(hfMouthD));" in LT[1503] and '"  float sgMouthKeep = 1.0 - smoothstep(0.75, 1.15, length(sgMouthD));",' in LT[1453] and "vHeadRestPos = position;" in LT[1387]
g = {"__name__": "psr"}; exec(PREP, g)          # page_steps_read.py's own lines (it prints its head line and its (a) line again)
np = g["np"]; view = g["view"]; tier = g["tier"]; Y1 = g["Y1"]; XA = g["XA"]; YA_ = g["YA_"]; NC = g["NC"]; ROWS = g["ROWS"]; med = g["med"]; time = g["time"]; resource = g["resource"]; T0 = g["T0"]
L2 = g["ns"]; L3 = L2["ns"]; S = L2["S"]; h = L2["h"]; w = L2["w"]; head = L2["head"]; va = L2["a"]; vb = L2["b"]; vc = L2["c"]; wa = L2["wa"]; wb = L2["wb"]; wc = L2["wc"]; ws = L2["ws"]; assert S == 8 and head.shape == (h * S, w * S) and va.shape == head.shape
raw = L3["g"]["acc"](L3["at"]["POSITION"]); P = np.asarray(raw).astype(float); nd = L3["h"]["node"]; used = np.unique(np.concatenate([va[head], vb[head], vc[head]]))
print("box_reach_read.py close %s | the glb %s | (0) POSITION: %d points, number kind %s; over all points x %.4f to %.4f, y %.4f to %.4f, z %.4f to %.4f | the head node's keys: %s | its translation %s, rotation %s, scale %s, matrix %s" % (tier, L2["glb"], len(P), raw.dtype, P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max(), P[:, 2].min(), P[:, 2].max(), sorted(nd.keys()), nd.get("translation", "not written"), nd.get("rotation", "not written"), nd.get("scale", "not written"), nd.get("matrix", "not written")))
print("    the points the samples of the picture's box use: %d; their x %.4f to %.4f, y %.4f to %.4f, z %.4f to %.4f | the box: centre (0.0, -0.102, 0.010), radii (0.036, 0.012, 0.018), edges 0.75 and 1.15" % (len(used), P[used, 0].min(), P[used, 0].max(), P[used, 1].min(), P[used, 1].max(), P[used, 2].min(), P[used, 2].max()))
CEN = (0.0, -0.102, 0.010); RAD = (0.036, 0.012, 0.018); d2 = np.zeros(head.shape); pm = []
cnt = head.reshape(h, S, w, S).sum((1, 3)); dv = np.maximum(cnt, 1)
for ch in range(3):
    pc = (wa * P[va, ch] + wb * P[vb, ch] + wc * P[vc, ch]) / ws; d2 += ((pc - CEN[ch]) / RAD[ch]) ** 2; pm.append(np.where(cnt > 0, np.where(head, pc, 0.0).reshape(h, S, w, S).sum((1, 3)) / dv, np.nan))
d = np.sqrt(d2); t = np.clip((d - 0.75) / (1.15 - 0.75), 0.0, 1.0); out = t * t * (3.0 - 2.0 * t)
OUT = np.where(cnt > 0, np.where(head, out, 0.0).reshape(h, S, w, S).sum((1, 3)) / dv, np.nan); DD = np.where(cnt > 0, np.where(head, d, 0.0).reshape(h, S, w, S).sum((1, 3)) / dv, np.nan)
MG = {}
for ln in open("/tmp/vh/u1/gsr_close_%s.out" % tier):
    if ln.startswith("   row "): f = ln.split("|"); MG[int(f[0].split()[1])] = float(f[2])
assert len(MG) == len(ROWS), (len(MG), len(ROWS))
col = np.arange(NC); y1 = np.array(Y1); nm = lambda v: float(np.nanmedian(v))
print("(1) BY ROW from each column's own line px, close %s: row | p's y middle | p's z middle | d middle | out (the box's term) middle | addendum Z's m_g middle for the row" % tier)
RM = {}
for k in ROWS:
    yy = y1 + k - YA_; RM[k] = nm(OUT[yy, col])
    if -30 <= k <= 30: print("    row %4d | %8.4f | %8.4f | %6.3f | %.3f | %.3f" % (k, nm(pm[1][yy, col]), nm(pm[2][yy, col]), nm(DD[yy, col]), RM[k], MG[k]))
allv = np.concatenate([OUT[y1 + k - YA_, col] for k in ROWS]); low = [k for k in ROWS if RM[k] < 0.99]
print("(2) OVER ALL ROWS %d to %d, close %s: px %d (without a head sample: %d) | px with out under 0.99: %d; under 0.50: %d | rows whose middle of out is under 0.99: %d%s | the least row middle of out %.3f" % (ROWS[0], ROWS[-1], tier, len(allv), int(np.isnan(allv).sum()), int((allv < 0.99).sum()), int((allv < 0.50).sum()), len(low), (" (first %d, last %d)" % (low[0], low[-1])) if low else "", min(RM.values())))
ly = pm[1][y1 - YA_, col]; lz = pm[2][y1 - YA_, col]
print("(3) THE LIPS' LINE, close %s: p's y on the line's own px over the %d columns: middle %.4f, least %.4f, greatest %.4f | p's z there: middle %.4f, least %.4f, greatest %.4f | the box's centre y -0.102, its reach in y 0.0138 (so y from %.4f to %.4f at the centre's x and z), centre z 0.010, reach in z %.4f" % (tier, NC, nm(ly), float(np.nanmin(ly)), float(np.nanmax(ly)), nm(lz), float(np.nanmin(lz)), float(np.nanmax(lz)), -0.102 - 0.0138, -0.102 + 0.0138, 0.018 * 1.15))
bad2 = [k for k in ROWS if RM[k] < 0.90 and MG[k] >= 0.95]
if not low: b = "B1: BY THE FILE'S NUMBERS THE MOUTH'S BOX DOES NOT REACH THE PX OF THE COLUMNS' ROWS, the lips' line among them; this agrees with addendum Z's whole grade there"
elif bad2: b = "B2: THE SUM AND ADDENDUM Z DO NOT AGREE in %d rows (first %d, last %d): the assumption or the model does not hold; which: UNKNOWN" % (len(bad2), bad2[0], bad2[-1])
else: b = "B3: another outcome: %d rows with a middle of out under 0.99 (first %d, last %d), none under 0.90 where m_g is 0.95 or more: UNKNOWN" % (len(low), low[0], low[-1])
print("B close %s: %s" % (tier, b))
print("ended; %.1f s; peak memory %.0f MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0))
