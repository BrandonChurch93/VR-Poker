# B7753 2 (i) to (iv): SUMS, nothing drawn, no test run, no copy opened. Pushed BEFORE it is run. READS, named: the tree's
# public/assets/men/donnie-head.<tier>.glb (through the tree's pipeline/mouth/glbio.py), my fit /dev/shm/s1/b7328/fit.npz,
# my kept masks (three npz), my kept stills of the 16 cells of b7743_table.after.reads.json, the copy's kept numbers
# (b7673_measure.reads.json).
# (i) PARTINGS of neck from chin. CHIN = the mouth-tone test's own points (paint_tone.py l.44, 45). NECK (mine) = skin
#     (part 0), rest y under -0.14, that the shape jawOpen moves by under 0.001. JAW = other skin under -0.10 that jawOpen
#     moves. Candidates, each a weight w of a position: D a LOWER plane, smoothstep 0 at y -0.145 to 1 at -0.165; A a TILTED
#     plane in y and z, searched so that 0 chin points have w over 0 at rest and the most neck points have w at 0.5 or over;
#     B the JAW'S OWN WEIGHT (the file holds no bone: the shape jawOpen's move stands for one): 1 where jawOpen moves the
#     point by under 0.0005, 0 from 0.002, times the y band -0.10 to -0.14. Counted on REST positions (which is what
#     lights.ts l.1388 hands the shader at rest AND at the laugh) and on DROPPED positions (rest + k * jawOpen, k 0.5 and 1).
# (ii) M = 0.554, 0.410, 0.299 at w = 1 on the carried means of the light's builder's box (his numbers, not cast by me),
#     through my tone both ways; and the chin's lum (lines 29, 31) under each parting that holds 0 chin points.
# (iii) the red from rest to the laugh: each state's rest cheek px, before tone, scaled to the laugh's measured level and
#     toned again: the red THAT ALONE gives, beside the laugh's measured red; and the px's red over green BEFORE tone.
# (iv) FORECAST by sum from the reach's own four stills (no px clip there): px before tone times new grade over the grade
#     as it stands, toned again. CHECK of the method: X2's grade forecast so, beside X2's measured cells. Then a GRID: red
#     1.20 to 1.92 by 0.02; green and blue 2.48 and 2.28 times s, s 1.00 to 1.10 by 0.01; the reach 5.0. KEPT: all four
#     line-48 margins at +0.010 or more (no thinner than the page's own). SCORE: |level - 1| + |red - 1| at film rest plus
#     |red - 1| at film laugh and at rough laugh (the copy is at rest: the laugh's level is not scored). Least score: THE ONE.
# usage: python3 -B b7753.sum.py <tree> <fit.npz> <out.json> MASKS=<npz,npz,npz>
import io, os, sys, json
import numpy as np
from PIL import Image
tree, fnpz, fout = sys.argv[1:4]; arg = dict(a.split("=", 1) for a in sys.argv[4:])
sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
W = np.array([0.2126, 0.7152, 0.0722]); M = np.array([0.554, 0.410, 0.299]); G0 = np.array([1.92, 2.48, 2.28])
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def picture(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def tex(g, b, pbr, uv):
    al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g["textures"][pbr["baseColorTexture"]["index"]]["source"]))).convert("RGB")).astype(float) / 255
    lin = np.where(al <= 0.04045, al / 12.92, ((al + 0.055) / 1.055) ** 2.4); H, Wd = lin.shape[:2]
    return lin[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1)]
box = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018]); out = {"what": "B7753 2 (i) to (iv): sums; nothing drawn, no test run", "partings": {}}
CH = {}
for tier in ("rough", "film"):
    g, b = glbio.load(os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb")); D = glbio.read_draw(g, b, "head"); A = D["attrs"]
    pbr = g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]
    paint = tex(g, b, pbr, A["TEXCOORD_0"]) * A["COLOR_0"][:, :3] * np.array((pbr.get("baseColorFactor") or [1, 1, 1, 1])[:3], float)
    P = A["POSITION"]; Nn = A["NORMAL"]; part = np.round(A["_PART"][:, 0]).astype(int)
    keep = 1 - ss(0.75, 1.15, np.linalg.norm((P - box[:3]) / box[3:], axis=1)); mask = ss(0.14, 0.26, paint @ W) * ss(0.03, 0.09, paint[:, 0] - paint[:, 2]) * (1 - keep)
    mid = np.abs(P[:, 0]) < 0.02; chin0 = (part == 0) & mid & (P[:, 1] < -0.118) & (P[:, 1] > -0.140); chin = chin0 & (P[:, 2] > P[chin0, 2].max() - 0.012)
    teeth = {}
    for name, node in (("upper", "teeth_upper"), ("lower", "teeth_lower")):
        T = glbio.read_draw(g, b, node); TA = T["attrs"]; tm = g["materials"][T["prim"]["material"]]["pbrMetallicRoughness"]
        tp = tex(g, b, tm, TA["TEXCOORD_0"]) * TA["COLOR_0"][:, :3] * np.array((tm.get("baseColorFactor") or [1, 1, 1, 1])[:3], float)
        TP = TA["POSITION"]; sel = (np.abs(TP[:, 0]) < 0.02) & (TP[:, 2] > TP[:, 2].max() - 0.006); teeth[name] = round(float(np.median(picture(tp[sel]) @ W)) * 255, 1)
    CH[tier] = (paint[chin], mask[chin], teeth)
    tn = (g["meshes"][g["nodes"][glbio.node_of(g, "head")[0]]["mesh"]].get("extras") or {}).get("targetNames") or []
    dJ = np.asarray(glbio.acc(g, b, D["prim"]["targets"][tn.index("jawOpen")]["POSITION"]), float).reshape(-1, 3); mv = np.abs(dJ).max(1)
    sk = part == 0; neck = sk & (P[:, 1] < -0.14) & (mv < 0.001); jaw = sk & (P[:, 1] < -0.10) & (mv >= 0.001) & ~chin
    wD = lambda Q: ss(-0.145, -0.165, Q[:, 1])
    best = None
    for deg in np.arange(0, 90.5, 1.0):
        n = np.array([0, np.cos(np.radians(deg)), np.sin(np.radians(deg))]); c = float((P[chin] @ n).min()) - 0.001
        wA_ = lambda Q, n=n, c=c: ss(c, c - 0.006, Q @ n); cnt = int((wA_(P[neck]) >= 0.5).sum())
        if best is None or cnt > best[0]: best = (cnt, deg, c, wA_)
    wA = best[3]; wB0 = (1 - ss(0.0005, 0.002, mv)) * ss(-0.10, -0.14, P[:, 1]); wB = lambda Q: wB0
    o = {"shapes on the node head": len(tn), "chin points": int(chin.sum()), "neck points (mine)": int(neck.sum()), "jaw points (mine)": int(jaw.sum()),
         "A's plane: degrees from y toward z, and its edge": [float(best[1]), round(best[2], 4)], "candidates": {}}
    for cn, wf in (("D, a lower plane in y (-0.145 to -0.165)", wD), ("A, a tilted plane in y and z", wA), ("B, jawOpen's own weight times the y band", wB)):
        r = {}
        for pn, Q in (("on REST positions (at rest; and at the laugh, by l.1388)", P), ("on DROPPED positions, jawOpen 0.5", P + 0.5 * dJ), ("on DROPPED positions, jawOpen 1", P + dJ)):
            w = wf(Q); r[pn] = {"chin points with w over 0": int((w[chin] > 0).sum()), "chin points with w at 0.5 or over": int((w[chin] >= 0.5).sum()), "neck points with w at 0.5 or over": int((w[neck] >= 0.5).sum()),
                               "jaw points with w at 0.5 or over": int((w[jaw] >= 0.5).sum()), "skin points facing front (normal z over 0.5) with w at 0.5 or over": int((sk & (Nn[:, 2] > 0.5) & (w >= 0.5)).sum())}
        o["candidates"][cn] = r; print(tier, cn, json.dumps(r))
    out["partings"][tier] = o; print(tier, {k: v for k, v in o.items() if k != "candidates"})
def margins(gr):
    r = []
    for tier in ("rough", "film"):
        p, m, t = CH[tier]; lum = float(np.median(picture(p * (1 + (np.array(gr) - 1) * m[:, None])) @ W)) * 255
        r += [t["upper"] / round(lum, 1) - 0.96, t["lower"] / round(lum, 1) - 0.96]
    return r
# tone both ways (b7610.driver.py's own lines)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
ns = {"np": np}; exec("\n".join(l for l in src[13:41] if l.startswith(("GAIN", "Min", "Mout", "def irrt", "    y = np.clip", "    return (-b", "rrt =", "backl =", "fwd ="))), ns); backl, fwd = ns["backl"], ns["fwd"]
# (ii)
out["M at w = 1 on the carried means of the light's builder's box"] = {}
for tier, rgb in (("rough", [176.7, 113.9, 83.5]), ("film", [175.3, 114.9, 85.5])):
    v = picture(fwd(backl(lin(np.array([rgb]))) * M))[0] * 255; out["M at w = 1 on the carried means of the light's builder's box"][tier] = {"carried": rgb, "by sum": [round(float(t), 1) for t in v], "the fall": [round(float(a - t), 1) for a, t in zip(rgb, v)]}
print(out["M at w = 1 on the carried means of the light's builder's box"])
# cells
MK = {}
for f in arg["MASKS"].split(","):
    z_ = np.load(f); MK.update({k: z_[k] for k in z_.files})
p3 = json.load(open("b7673_measure.reads.json"))["P3's own"]; T = json.load(open("b7743_table.after.reads.json"))["cells"]
PX = {}
for c in T:
    S = np.asarray(Image.open(c["still"]).convert("RGB")).astype(np.float64); PX[c["state"], c["tier"], c["pose"]] = {k: backl(lin(S[MK[c["sets"] + "." + k]])) for k in ("PATCH", "CHEEK")}
def rd3(pre):
    lc = fwd(pre["CHEEK"]).mean(0); a = float(pre["CHEEK"].mean(0) @ W); b_ = float(pre["PATCH"].mean(0) @ W)
    return [a / p3["CHEEK"]["level"], float(lc[0] / lc[1]) / p3["CHEEK"]["red over green"], b_ / a]
r3 = lambda v: [round(float(t), 3) for t in v]
# (iii)
out["the red from rest to the laugh"] = {}
for st in ("the page", "reach alone", "X2"):
    for tier in ("film", "rough"):
        a, l = PX[st, tier, "rest"], PX[st, tier, "laugh"]; ra, rl = rd3(a), rd3(l); sc = {k: v * (rl[0] / ra[0]) for k, v in a.items()}; rs = rd3(sc)
        ma, ml = a["CHEEK"].mean(0), l["CHEEK"].mean(0)
        o = {"rest: level, red": r3(ra[:2]), "laugh: level, red": r3(rl[:2]), "the rest px scaled to the laugh's level and toned: red": round(rs[1], 3), "red over green BEFORE tone: rest, laugh": r3([ma[0] / ma[1], ml[0] / ml[1]]), "each channel before tone, laugh over rest": r3(ml / ma)}
        out["the red from rest to the laugh"][st + ", " + tier] = o; print("(iii)", st, tier, o)
# (iv)
VIEWS = [("film", "rest"), ("rough", "rest"), ("film", "laugh"), ("rough", "laugh")]
def fc(gr):
    k = np.array(gr) / G0; return {v: rd3({s: PX["reach alone", v[0], v[1]][s] * k for s in ("PATCH", "CHEEK")}) for v in VIEWS}
chk = fc([1.728, 2.519, 2.316]); out["check of the method: X2 by sum from the reach's stills, beside X2 measured (level, red, P/C)"] = {}
for v in VIEWS:
    o = {"by sum": r3(chk[v]), "measured": r3(rd3(PX["X2", v[0], v[1]])), "sum less measured": r3(np.array(chk[v]) - np.array(rd3(PX["X2", v[0], v[1]])))}; out["check of the method: X2 by sum from the reach's stills, beside X2 measured (level, red, P/C)"][v[0] + " " + v[1]] = o; print("check", v, o)
rows = []
for r in np.arange(1.20, 1.921, 0.02):
    for s in np.arange(1.00, 1.101, 0.01):
        gr = [round(float(r), 3), round(2.48 * float(s), 3), round(2.28 * float(s), 3)]; mg = margins(gr)
        if min(mg) < 0.010 - 1e-9: continue
        f = fc(gr); sc = abs(f["film", "rest"][0] - 1) + abs(f["film", "rest"][1] - 1) + abs(f["film", "laugh"][1] - 1) + abs(f["rough", "laugh"][1] - 1); rows.append((sc, gr, mg, f))
rows.sort(key=lambda t: t[0]); out["grid: kept"] = len(rows); out["grid: the five least scores"] = []
for sc, gr, mg, f in rows[:5]:
    o = {"grade": gr, "score": round(sc, 3), "line 48 margins (rough upper, rough lower, film upper, film lower)": r3(mg), "by sum (level, red, P/C)": {v[0] + " " + v[1]: r3(f[v]) for v in VIEWS}}; out["grid: the five least scores"].append(o); print("grid", o)
for nm, gr in (("the reach as it stands in the stills", [1.92, 2.48, 2.28]),):
    print(nm, r3(margins(gr)), {v: r3(t) for v, t in fc(gr).items()})
json.dump(out, open(fout, "w"), indent=1)
