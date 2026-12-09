import io, json, struct, sys, numpy as np
from PIL import Image
d = np.load("/dev/shm/vh/pt/ex2.npz"); O, TC, WL, VC, kind, op, FL = [d[k] for k in ("O", "TC", "WL", "VC", "kind", "op", "FL")]
raw = open("/dev/shm/vh/pairs/x/vince-head.film.glb", "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
bv = G["bufferViews"][[i for i in G["images"] if i["name"] == "his_colour"][0]["bufferView"]]; NP = np.asarray(Image.open(io.BytesIO(raw[b0 + bv["byteOffset"]:b0 + bv["byteOffset"] + bv["byteLength"]])).convert("RGB")).astype(float); H, Wd = NP.shape[:2]
def tex(uv):
    x = np.clip(uv[..., 0] * Wd - 0.5, 0, Wd - 1.001); y = np.clip(uv[..., 1] * H - 0.5, 0, H - 1.001); xi = x.astype(int); yi = y.astype(int); fx = (x - xi)[..., None]; fy = (y - yi)[..., None]
    return (NP[yi, xi] * (1 - fx) + NP[yi, xi + 1] * fx) * (1 - fy) + (NP[yi + 1, xi] * (1 - fx) + NP[yi + 1, xi + 1] * fx) * fy
ok = ~np.isnan(O[..., 0]) & (kind == 0) & (TC >= 0) & (TC <= 1); TX = np.zeros(FL.shape); TX[ok] = tex(O[ok]) * VC[ok]
# smooth px only: flat still's local range small
from numpy.lib.stride_tricks import sliding_window_view as sw
def feats(t):
    r, g, b = (t / 255.0).T; return np.stack([np.ones_like(r), r, g, b, r * r, g * g, b * b, r * g, r * b, g * b], 1)
for sh in ((0, 0), (0, 1), (0, -1), (1, 0), (-1, 0)):
    F = np.roll(FL, sh, (0, 1)); m = ok.copy(); m[:2] = m[-2:] = False; m[:, :2] = m[:, -2:] = False
    A = feats(TX[m]); co, res, *_ = np.linalg.lstsq(A, F[m] / 255.0, rcond=None); e = (A @ co - F[m] / 255.0) * 255
    print("shift", sh, "px", m.sum(), "resid rms by channel", np.sqrt((e ** 2).mean(0)).round(2), "p95 abs", np.percentile(np.abs(e), 95, axis=0).round(1))
m = ok; A = feats(TX[m]); co = np.linalg.lstsq(A, FL[m] / 255.0, rcond=None)[0]
for t in ((215, 128, 118), (202, 114, 105), (190, 103, 95), (190, 110, 102), (202, 117, 108), (180, 100, 94)):
    print(t, (feats(np.array([t], float)) @ co * 255).round(1))
print("texel range of fit R %d-%d G %d-%d" % (TX[m][:, 0].min(), TX[m][:, 0].max(), TX[m][:, 1].min(), TX[m][:, 1].max()))
# strip px residual by line weight
s = ~np.isnan(O[..., 0]) & (TC == 1) & np.isin(kind, [0, 1, 6]); T2 = tex(O[s]) * VC[s]; e = feats(T2) @ co * 255 - FL[s]
for a, b in ((0, .2), (.2, .4), (.4, .6), (.6, .8), (.8, 1.01)):
    k = (WL[s] >= a) & (WL[s] < b); print("strip w %.1f-%.1f: %4d px, forecast-less-still mean %s, rms %s" % (a, b, k.sum(), e[k].mean(0).round(1), np.sqrt((e[k] ** 2).mean(0)).round(1)))
