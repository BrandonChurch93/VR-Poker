#!/usr/bin/env python3
"""lit122.py (WORDS_lit122.md beside this file, pushed before the first run): B5617 (3)'s lit half. From VT96f's stills and a case's green bytes a row, the
tongue's px made over cell by cell through the page's grade; the check is VT97f's stills at the real bytes of x 0.96. No fit, no draw."""
import sys, json, struct, numpy as np
from PIL import Image
L = "/dev/shm/mi/lit"; box = (300, 330, 980, 719); S = 4; M96 = "/dev/shm/mi/vt96/made/vince-head.film.glb"; F97 = "/dev/shm/mi/vt97/VT97f/vince-head.film.glb"
SH = (0.995, 0.99, 0.985, 0.98, 0.975, 0.97, 0.965, 0.96, 0.955, 0.95, 0.94, 0.93, 0.92, 0.91, 0.90, 0.88, 0.85, 0.80)
REC = {"B": (1.6355, 0.9865, 7951), "A": (1.6306, 0.9850, 8970)}
def col(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]; pr = [x for x in j['meshes'] if x.get('name') == 'head'][0]['primitives'][0]
    a = j['accessors'][pr['attributes']['COLOR_0']]; v = j['bufferViews'][a['bufferView']]; assert a['componentType'] == 5121 and not v.get('byteStride'); nc = 4 if a['type'] == 'VEC4' else 3
    return np.frombuffer(bn, 'u1', count=a['count'] * nc, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, nc)[:, 1].astype(float)
g96, g97 = col(M96), col(F97)
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}
sys.argv = ["bar4s.py", "x", M96, "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", f"{L}/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns)
K, tid = ns["draw"](13.3, S, box)[:2]; T = ns["T"]; v, r, u, Z = ns["v"], ns["r"], ns["u"], ns["Z"]; import math
t = math.tan(math.radians(13.3) / 2); X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 * S - box[0] * S; Y = (1 - v @ u / Z / t) / 2 * 720 * S - box[1] * S
ys, xs = np.where(K == 5); tri = T[tid[ys, xs]]; a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]; px, py = xs + 0.5, ys + 0.5
den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]); la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
W = np.stack([la / Z[a], lb / Z[b], lc / Z[c]], 1); W = W / W.sum(1, keepdims=True); assert W.min() > -1e-6, W.min()
tgrows = np.unique(tri); assert (g96[tgrows] > 0).all()
H, Wd = K.shape[0] // S, K.shape[1] // S; f = np.zeros((H, Wd)); np.add.at(f, (ys // S, xs // S), 1 / 16.0); base = (W * g96[tri]).sum(1)
def share_px(gnew):
    q = (W * gnew[tri]).sum(1) / base; s = np.zeros((H, Wd)); np.add.at(s, (ys // S, xs // S), q / 16.0); return 1 - f + s  # 1 - f + f x mean q
tg = np.load("/dev/shm/mi/b5601/tg.vt96f.npy"); assert tg.shape == (H, Wd)
MI = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]]); MO = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
GAIN = np.array([1.13, 0.93, 0.93]); a_, c_, d_, e_, g_ = 0.0245786, 0.000090537, 0.983729, 0.4329510, 0.238081
def fit(x): return (x * (x + a_) - c_) / (x * (d_ * x + e_) + g_)
def unfit(y): A = 1 - d_ * y; B = a_ - e_ * y; C = -(c_ + g_ * y); return (-B + np.sqrt(np.maximum(B * B - 4 * A * C, 0))) / (2 * A)
def to_srgb(x): return np.where(x >= 0.0031308, 1.055 * np.power(np.maximum(x, 0), 1 / 2.4) - 0.055, x * 12.92)
def from_srgb(s): return np.where(s >= 0.04045, np.power((s + 0.055) / 1.055, 2.4), s / 12.92)
def back(P): x = from_srgb(P / 255.0) / GAIN; y = x @ np.linalg.inv(MO).T; return (unfit(np.clip(y, 0, 0.999)) @ np.linalg.inv(MI).T) * 0.6
def fwd(Xl): x = np.clip(fit((Xl / 0.6) @ MI.T) @ MO.T, 0, 1) * GAIN; return np.round(np.clip(to_srgb(np.clip(x, 0, 1)), 0, 1) * 255)
def read(F):
    rg = F[..., 0] / np.maximum(F[..., 1], 1); num = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1); m = tg & (rg >= 1.55) & (rg <= 2.60)
    r_, nm, n2 = float(np.median(rg[m])), float(np.median(num[m])), float(np.median(num[tg])); return int(m.sum()), r_, nm, n2, (r_ >= 1.637 and 0.462 <= nm <= 0.694 and n2 <= 0.55)
def still(lab): return np.asarray(Image.open(f"{L}/{lab}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]
def lay(F0, X0, gnew):
    sp = share_px(gnew); Xn = X0.copy(); Xn[..., 1] = X0[..., 1] * sp; return np.where((np.abs(sp - 1) > 1e-12)[..., None], fwd(Xn), F0)
print(f"lit122.py (WORDS_lit122.md): the lay's tongue cells {len(ys)} on {int((f > 0).sum())} px; the mask (T1) reads with {int(tg.sum())} px; rows of the tongue with a cell {len(tgrows)}")
ok_all = True; ST = {}
for k_, lab in (("B", "the base tree b581e6db"), ("A", "the light's tree 2b6474c1")):
    F0, F1 = still(f"lm{k_}_f13"), still(f"v97{k_}_f13"); X0 = back(F0); rt = np.abs(fwd(X0) - F0)[tg].max(); ST[k_] = (F0, X0)
    n1, r1, nm1, n21, _ = read(F1); gr1 = F1[tg][:, 1].mean() / F0[tg][:, 1].mean(); n0, r0, _, _, _ = read(F0)
    same = (round(r1, 4), round(gr1, 4), n1) == REC[k_]
    Fm = lay(F0, X0, g97); nm_, rm, nmm, n2m, _ = read(Fm); grm = Fm[tg][:, 1].mean() / F0[tg][:, 1].mean()
    c1, c2, c3 = abs(rm - r1) <= 0.004, abs(grm - gr1) <= 0.003, abs(nm_ - n1) <= 0.03 * n1; ok_all &= bool(same and c1 and c2 and c3)
    d = np.abs(Fm - F1)[tg]; d0 = np.abs(F0 - F1)[tg]
    print(f"==== {lab}: the grade backward then forward gives VT96f's still back within {rt:.0f} of 255 on the mask's px; VT96f's still reads line 1 {r0:.4f} on {n0} px")
    print(f"the stills: VT97f line 1 {r1:.4f} on {n1} px, mean lit green over VT96f's x {gr1:.4f}; as recorded {REC[k_]}: {'yes' if same else 'NO: STOPPED'}")
    print(f"the sum at the real bytes of x 0.96: line 1 {rm:.4f} on {nm_} px, mean lit green x {grm:.4f}, the number's middle {nmm:.4f}, line 2 {n2m:.4f}")
    print(f"(L1) |{rm:.4f} - {r1:.4f}| = {abs(rm - r1):.4f} (0.004 or less): {'MET' if c1 else 'NOT MET'}; (L2) |{grm:.4f} - {gr1:.4f}| = {abs(grm - gr1):.4f} (0.003 or less): {'MET' if c2 else 'NOT MET'}; (L3) |{nm_} - {n1}| = {abs(nm_ - n1)} ({0.03 * n1:.0f} or less): {'MET' if c3 else 'NOT MET'}")
    print(f"beside, no bar: on the mask's px the sum's still against VT97f's: green off by 0: {int((d[:, 1] == 0).sum())}, by 1: {int((d[:, 1] == 1).sum())}, by 2 or more: {int((d[:, 1] >= 2).sum())} (greatest {d[:, 1].max():.0f}); VT96f's own still against VT97f's: by 0: {int((d0[:, 1] == 0).sum())}, by 1: {int((d0[:, 1] == 1).sum())}, by 2 or more: {int((d0[:, 1] >= 2).sum())}; red off by 1 or more between the two stills: {int((d0[:, 0] >= 1).sum())} px, blue: {int((d0[:, 2] >= 1).sum())} px (the sum moves neither)")
if not ok_all:
    print("THE CHECK: NOT MET. The table is not printed; the lit half stays UNKNOWN; stopped."); sys.exit(4)
print("THE CHECK: all six MET. The table (a forecast by sum, not a read; no share is chosen):")
lo, hi = np.maximum(g96 - .5, 0), g96 + .5
for i in tgrows:
    vs = np.linspace(lo[i], hi[i], 20001); okv = np.round(.96 * vs) == g97[i]; lo[i], hi[i] = vs[okv].min(), vs[okv].max()
for s in SH:
    for case, edge in (("greater", hi), ("lesser", lo)):
        gn = g96.copy(); gn[tgrows] = np.round(s * edge[tgrows]); line = f"x {s:.3f}, every row at its {case} byte:"
        for k_ in ("B", "A"):
            n, r_, nm, n2, ins = read(lay(*ST[k_], gn)); line += f" {'base' if k_ == 'B' else 'the light'}: line 1 {r_:.4f} on {n} px, the number {nm:.4f}, line 2 {n2:.4f}, {'inside' if ins else 'NOT inside'};"
        print(line)
