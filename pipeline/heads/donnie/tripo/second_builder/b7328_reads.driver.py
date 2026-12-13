# B7328 3 (a), (b), (c): reads by file and from the stills held, no start. (a) where still A's deep red px of
# the first box read in the head's colour picture, through the FITTED throw of seat_px_to_colour_picture_by_fit
# (a MODEL, with its own check), and the pieces of those that still C did not change; (b) of the px C changed,
# how many left deep red and how many levels of G the others still want; (c) a FORECAST: one factor F on green
# and blue (linear light, red kept) on every texel under the box; the still's G taken as lin(G) times F to the
# power k, k measured on C's own px; the count left for each F, and the cheek's red over green against the
# forehead's at that F. Deep red: R - G at 60 or more and G under 100.0 (item 276's rule).
# usage: python3 b7328_reads.driver.py <head.glb> <scratch picture.png> <still A> <still C> <fit.npz> <out.json>
import io, json, struct, sys
import numpy as np
from PIL import Image
from scipy.ndimage import label
glb, scr, fa, fc, fnpz, out = sys.argv[1:7]
f = open(glb, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
hm = [m for m in g["meshes"] if m["name"] == "head"][0]["primitives"][0]
im = g["images"][g["textures"][g["materials"][hm["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; bv = g["bufferViews"][im["bufferView"]]
own = np.asarray(Image.open(io.BytesIO(f[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(np.float64)
new = np.asarray(Image.open(scr).convert("RGB")).astype(np.float64); S = own.shape[0]
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
srgb = lambda c: 255.0 * np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
A = np.asarray(Image.open(fa).convert("RGB")).astype(np.float64); C = np.asarray(Image.open(fc).convert("RGB")).astype(np.float64)
z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
u, v, hx, hy, hz, nz, nx, smp = [full(n) for n in ("u", "v", "x", "y", "z", "nz", "nx", "samples")]
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
box = np.zeros(A.shape[:2], bool); box[520:591, 940:1041] = True
dA = deep(A) & box; dC = deep(C) & box; differs = np.abs(C - A).max(2) > 0; skin = smp > 0
tc = np.clip((u * S).astype(int), 1, S - 2); tr = np.clip((v * S).astype(int), 1, S - 2)
def tex(pic):
    acc = np.zeros(A.shape[:2] + (3,))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): acc += pic[tr + dy, tc + dx]
    return acc / 9.0
tOwn = tex(own); tNew = tex(new); FOREHEAD = 2.4015
rog = lambda t: lin(t[..., 0]) / lin(t[..., 1]) / FOREHEAD
def where(m):
    m = m & skin
    if not m.any(): return None
    t = tOwn[m]
    return {"px": int(m.sum()), "texelColumns": [int(tc[m].min()), int(tc[m].max())], "texelRows": [int(tr[m].min()), int(tr[m].max())], "headX_mm": [round(float(hx[m].min() * 1000)), round(float(hx[m].max() * 1000))], "headY_mm": [round(float(hy[m].min() * 1000)), round(float(hy[m].max() * 1000))], "headZ_mm": [round(float(hz[m].min() * 1000)), round(float(hz[m].max() * 1000))], "meanHead_mm": [round(float(a[m].mean() * 1000)) for a in (hx, hy, hz)], "meanNormalXZ": [round(float(nx[m].mean()), 2), round(float(nz[m].mean()), 2)],
            "meanOwnTexel": [round(float(c), 1) for c in t.mean(0)], "redOverGreenTimesTheForeheads": round(float(lin(t[:, 0]).mean() / lin(t[:, 1]).mean() / FOREHEAD), 3), "meanStillA": [round(float(c), 1) for c in A[m].mean(0)]}
rep = {"fitCheck": json.load(open(fnpz.replace(".npz", ".json")))["check"], "a": {}, "b": {}, "c": {}}
reached = dA & differs; notr = dA & ~differs
rep["a"]["all"] = {"deepRedInA": int(dA.sum()), "onTheHeadsSkinByTheFit": int((dA & skin).sum()), "notOnTheHeadsSkinByTheFit": int((dA & ~skin).sum()), "where": where(dA)}
rep["a"]["reached"] = {"px": int(reached.sum()), "where": where(reached)}
rep["a"]["notReached"] = {"px": int(notr.sum()), "onSkin": int((notr & skin).sum()), "onSkinWhereTheScratchTexelChanged": int((notr & skin & (np.abs(tNew[..., 1] - tOwn[..., 1]) >= 0.5)).sum()), "where": where(notr)}
lab, n = label(notr, structure=np.ones((3, 3)))
sizes = np.bincount(lab.ravel())[1:]; order = np.argsort(-sizes)
rep["a"]["notReached"]["pieces"] = int(n); rep["a"]["notReached"]["sizes"] = [int(s) for s in sizes[order][:12]]; rep["a"]["notReached"]["piecesOf20OrMore"] = int((sizes >= 20).sum()); rep["a"]["notReached"]["pxInPiecesOf20OrMore"] = int(sizes[sizes >= 20].sum())
rep["a"]["notReached"]["largest"] = []
for i in order[:4]:
    m = lab == i + 1; ys, xs = np.nonzero(m)
    rep["a"]["notReached"]["largest"].append({"px": int(m.sum()), "stillColumns": [int(xs.min()), int(xs.max())], "stillRows": [int(ys.min()), int(ys.max())], "where": where(m)})
# (b)
need = lambda a: np.minimum(100.0 - a[..., 1], a[..., 0] - a[..., 1] - 59.0)
left = reached & ~dC; stay = reached & dC; nd = need(C)[stay]; rise = (C[..., 1] - A[..., 1])
rep["b"] = {"reached": int(reached.sum()), "leftDeepRed": int(left.sum()), "stayDeepRed": int(stay.sum()), "gRiseOnTheReachedMean": round(float(rise[reached].mean()), 2), "gRiseOnThoseThatLeft": round(float(rise[left].mean()), 2), "gRiseOnThoseThatStay": round(float(rise[stay].mean()), 2),
            "levelsOfGTheStayersStillWant": {"mean": round(float(nd.mean()), 1), "median": round(float(np.median(nd)), 1), "least": round(float(nd.min()), 1), "greatest": round(float(nd.max()), 1), "under4": int((nd < 4).sum()), "4to8": int(((nd >= 4) & (nd < 8)).sum()), "8to16": int(((nd >= 8) & (nd < 16)).sum()), "16orMore": int((nd >= 16).sum())},
            "levelsOfGAllOfAsDeepRedWant": {"mean": round(float(need(A)[dA].mean()), 1), "median": round(float(np.median(need(A)[dA])), 1), "greatest": round(float(need(A)[dA].max()), 1)}}
# (c): k measured on C's own px
Ftex = lin(tNew[..., 1]) / np.maximum(lin(tOwn[..., 1]), 1e-6); cal = skin & box & (Ftex > 1.08) & (A[..., 1] > 20)
lf = np.log(Ftex[cal]); ls = np.log(lin(C[..., 1][cal]) / lin(A[..., 1][cal])); k = float((lf * ls).sum() / (lf * lf).sum())
def count(F, per=None):
    Fp = per if per is not None else np.where(skin, F, 1.0)
    G2 = srgb(lin(A[..., 1]) * Fp ** k); B2 = A.copy(); B2[..., 1] = G2
    return int((deep(B2) & box).sum())
rep["c"]["k"] = round(k, 3); rep["c"]["pxKWasMeasuredOn"] = int(cal.sum())
rep["c"]["checkOfTheModelOnRunC"] = {"countByTheModelWithCsOwnTexelFactors": count(None, np.where(skin, Ftex, 1.0)), "measuredInC": int(dC.sum())}
cheek = where(dA)["redOverGreenTimesTheForeheads"]; tG = float(tOwn[dA & skin][:, 1].mean())
rep["c"]["forecast"] = [{"F": F, "deepRedLeftInTheFirstBox": count(F), "redOverGreenTimesTheForeheadsThere": round(cheek / F, 3), "meanTexelGThere": round(float(srgb(np.array(lin(np.array(tG)) * F))), 1)} for F in (1.0, 1.12, 1.19, 1.3, 1.4, 1.5, 1.75, 2.0, 2.5, 3.0)]
rep["c"]["foreheadTexel"] = [220.0, 148.4, 140.1]; rep["c"]["approvedCopy"] = {"cheeksRedOverGreenTimesTheForeheads": [1.128, 1.112]}
json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
