"""normal_terms_read.py -- the read of normal_terms_words.txt (pushed before this tool existed): by row of the columns of the close view, the
world normal's y of the placed pair (the pose's world matrix on the glb's NORMAL), dot(N, toFelt), hfFelt, hfDownCap and F = hfFelt * hfDownCap
as line 1504 and lines 141 to 156 of the export's lights.ts write them, beside k / k_s of band_dark. A read by files alone; it writes nothing;
it rules nothing, moves no bar, calls no row met. Usage: normal_terms_read.py rough|film (one tier a run). No line is cut."""
import sys
sys.dont_write_bytecode = True
tier_ = sys.argv[1]; assert tier_ in ("rough", "film"); sys.argv = [sys.argv[0], "close", tier_]
SRCP = "/tmp/vh/u1/page_steps_read.py"; S0 = open(SRCP).read(); PREP = S0[S0.index("import sys, os, json"):S0.index("\n# ---- (b) the row's own count")]; assert "ns = {}; old = sys.argv; sys.argv = [SRCF, tier]; exec(PRE2, ns); sys.argv = old" in PREP
LT = open("/tmp/vh/tip/src/world/lights.ts").read().split("\n")
assert LT[140] == "  vince: {" and LT[146] == "    feltLo: -0.24," and LT[147] == "    feltHi: 0.52," and LT[150] == "    downCap: 0.42," and LT[153] == "    feltFloor: 0.55,", LT[140:156]
assert "smoothstep(-0.10, -0.70, hfN.y)" in LT[1503] and "vec3 hfToFelt = normalize(vec3(0.0, 0.72, 0.0) - vHeadFeltWorldPos);" in LT[1503] and "vHeadFeltWorldNormal = normalize(mat3(modelMatrix) * objectNormal);" in LT[1387]
g = {"__name__": "psr"}; exec(PREP, g)          # page_steps_read.py's own lines (it prints its head line and its (a) line again)
np = g["np"]; tier = g["tier"]; Y1 = g["Y1"]; YA_ = g["YA_"]; NC = g["NC"]; ROWS = g["ROWS"]; time = g["time"]; resource = g["resource"]; T0 = g["T0"]
L2 = g["ns"]; L3 = L2["ns"]; S = L2["S"]; h = L2["h"]; w = L2["w"]; head = L2["head"]; va = L2["a"]; vb = L2["b"]; vc = L2["c"]; wa = L2["wa"]; wb = L2["wb"]; wc = L2["wc"]; ws = L2["ws"]; assert S == 8 and head.shape == (h * S, w * S) and va.shape == head.shape
at = L3["at"]; pr = L3["pr"]; Mw = L3["Mw"]; Pw = L3["Pw"]; nH = L3["nHead"]; tg = pr.get("targets", []); assert "NORMAL" in at, sorted(at)
Nr = np.asarray(L3["g"]["acc"](at["NORMAL"])).astype(float); assert Nr.shape == (nH, 3), (Nr.shape, nH)
R3 = Mw[:3, :3]; Nw = Nr @ R3.T; Nw /= np.maximum(np.linalg.norm(Nw, axis=1), 1e-12)[:, None]; NW = np.zeros((len(Pw), 3)); NW[:nH] = Nw
print("normal_terms_read.py close %s | the glb %s | (0) the glb holds NORMAL: yes, %d normals, number kind %s | shape targets: %d, of them holding NORMAL: %d (their change of the normal is LEFT OUT) | the pose's world matrix, lengths of its three columns: %.4f %.4f %.4f; its place %.4f %.4f %.4f | the pose %s" % (tier, L2["glb"], len(Nr), L3["g"]["acc"](at["NORMAL"]).dtype, len(tg), sum(1 for t in tg if "NORMAL" in t), np.linalg.norm(R3[:, 0]), np.linalg.norm(R3[:, 1]), np.linalg.norm(R3[:, 2]), Mw[0, 3], Mw[1, 3], Mw[2, 3], L2.get("pose", "(name not kept)")))
print("    lines 141 to 156 of the export's src/world/lights.ts, whole:")
for i in range(140, 156): print("    %d: %s" % (i + 1, LT[i]))
def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0); return t * t * (3.0 - 2.0 * t)
mix3 = lambda A, ch: (wa * A[va, ch] + wb * A[vb, ch] + wc * A[vc, ch]) / ws
n = [mix3(NW, ch) for ch in range(3)]; ln = np.maximum(np.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2), 1e-12); n = [c / ln for c in n]; del ln
p = [mix3(Pw, ch) for ch in range(3)]; tf = [0.0 - p[0], 0.72 - p[1], 0.0 - p[2]]; lt = np.maximum(np.sqrt(tf[0] ** 2 + tf[1] ** 2 + tf[2] ** 2), 1e-12); dotv = (n[0] * tf[0] + n[1] * tf[1] + n[2] * tf[2]) / lt; del tf, lt, p
felt = 0.55 + (1.0 - 0.55) * ss(-0.24, 0.52, dotv); down = 1.0 - 0.42 * ss(-0.10, -0.70, n[1]); F = felt * down
e1 = [Pw[vb, ch] - Pw[va, ch] for ch in range(3)]; e2 = [Pw[vc, ch] - Pw[va, ch] for ch in range(3)]
cx = e1[1] * e2[2] - e1[2] * e2[1]; cy = e1[2] * e2[0] - e1[0] * e2[2]; cz = e1[0] * e2[1] - e1[1] * e2[0]; gy = cy / np.maximum(np.sqrt(cx ** 2 + cy ** 2 + cz ** 2), 1e-12); del e1, e2, cx, cy, cz
cnt = head.reshape(h, S, w, S).sum((1, 3)); dv = np.maximum(cnt, 1)
px = lambda v: np.where(cnt > 0, np.where(head, v, 0.0).reshape(h, S, w, S).sum((1, 3)) / dv, np.nan)
NY = px(n[1]); GY = px(gy); DT = px(dotv); FE = px(felt); DO = px(down); FF = px(F); del n, gy, dotv, felt, down, F
KK = {}
for l_ in open("/tmp/vh/u1/bdr_close_%s.out" % tier):
    if l_.startswith("    row "):
        f = l_.split("|")
        if len(f) == 3: KK[int(f[0].split()[1])] = float(f[1])
col = np.arange(NC); y1 = np.array(Y1); nm = lambda v: float(np.nanmedian(v)); BW = {"rough": 8, "film": 7}[tier]; RR = [k for k in ROWS if -30 <= k <= 12]
print("(1) BY ROW from each column's own line px, close %s: row | N's y middle | the y of my own normal from the posed world triangles, middle | dot(N, toFelt) middle | hfFelt middle | hfDownCap middle | F = hfFelt * hfDownCap middle | k / k_s middle (band_dark; - where it holds no such row)" % tier)
RN = {}; RF = {}
for k in RR:
    yy = y1 + k - YA_; RN[k] = nm(NY[yy, col]); RF[k] = nm(FF[yy, col])
    print("    row %4d | %7.3f | %7.3f | %7.3f | %.3f | %.3f | %.3f | %s" % (k, RN[k], nm(GY[yy, col]), nm(DT[yy, col]), nm(FE[yy, col]), nm(DO[yy, col]), RF[k], ("%.3f" % KK[k]) if k in KK else "-"))
rows = [k for k in range(-30, 0) if k in KK]; assert len(rows) == 30, len(rows)
def rho(x, y):
    rx = np.argsort(np.argsort(np.array(x))).astype(float); ry = np.argsort(np.argsort(np.array(y))).astype(float); return float(np.corrcoef(rx, ry)[0, 1])
rn = rho([RN[k] for k in rows], [KK[k] for k in rows]); rf = rho([RF[k] for k in rows], [KK[k] for k in rows])
nb = float(np.median([RN[k] for k in range(-BW, 0)])); nu = float(np.median([RN[k] for k in range(-30, -20)])); df = nu - nb
print("(2) OVER ROWS -30 to -1, close %s: the rank correlation of N's y with k / k_s: %.3f | of F with k / k_s: %.3f | N's y by the middle over the band's %d rows (rows -%d to -1): %.3f; over rows -30 to -21: %.3f; the upper less the band: %.3f | F at row -6 against F at row -30: %.3f; k / k_s at row -6 against row -30: %.3f" % (tier, rn, rf, BW, BW, nb, nu, df, RF[-6] / RF[-30], KK[-6] / KK[-30]))
if rn >= 0.80 and df >= 0.15: b = "N1: BY THE FILES' NUMBERS THE HEAD'S OWN FORM TURNS DOWNWARD TOWARD THE LINE IN THE ROWS WHERE k FALLS (rank correlation %.3f, 0.80 or more; N's y lower in the band by %.3f, 0.15 or more); which written term gives how much of the fall (the lamps' own shade is not run): UNKNOWN" % (rn, df)
elif rn < 0.50 or df < 0.05: b = "N2: THE NORMAL'S y DOES NOT FALL WITH k THERE by the files' numbers (rank correlation %.3f; difference %.3f); what gives k's fall: UNKNOWN" % (rn, df)
else: b = "N3: BETWEEN THE TWO (rank correlation %.3f; difference %.3f): UNKNOWN" % (rn, df)
print("N close %s: %s" % (tier, b))
print("ended; %.1f s; peak memory %.0f MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0))
