# B7748 1 (ii), (iii): READS, named: the tree's public/assets/men/donnie-head.<tier>.glb (through the tree's own
# pipeline/mouth/glbio.py), my fit /dev/shm/s1/b7328/fit.npz (the head's rest x, y, z at each px of film at rest), my kept
# masks and four kept stills of film at rest. It starts nothing, draws nothing, runs no test, opens no copy. Pushed BEFORE
# it is run. SUMS: (a) pipeline/mouth/paint_tone.py's own lines 31 to 73, written out again here (not run as the test runs
# it), under each grade: the chin's picture lum, each teeth row over it, the margin to 0.96 (test line 48) and the grade's
# share less 0.9 (line 47). (b) the light's builder's reckoned multiplier M = 0.55, 0.41, 0.30 at weight
# w = smoothstep from 0 at y = -0.10 to 1 at y = -0.14 of the head's REST y: where it falls on the head's draw (by y band,
# by where the point faces), on the test's own chin points, on my boxes' px, and what it would do to my readings if laid on
# the px before tone (px * (1 + (M - 1) * w): his sheen and the lamps' own colour are NOT in this sum).
# (c) jawOpen at 1: how far the chin's points drop, and w if it were read on the DROPPED y and not the rest y.
# usage: python3 -B b7748.neck.py <tree> <fit.npz> <out.json> MASKS=<npz> READS=<json> STILLS=<name=path,...>
import io, os, sys, json
import numpy as np
from PIL import Image
tree, fnpz, fout = sys.argv[1:4]; arg = dict(a.split("=", 1) for a in sys.argv[4:])
sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
W = np.array([0.2126, 0.7152, 0.0722]); M = np.array([0.55, 0.41, 0.30])
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
wy = lambda y: ss(-0.10, -0.14, y)
def picture(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def tex(g, b, pbr, uv):
    al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g["textures"][pbr["baseColorTexture"]["index"]]["source"]))).convert("RGB")).astype(float) / 255
    lin = np.where(al <= 0.04045, al / 12.92, ((al + 0.055) / 1.055) ** 2.4); H, Wd = lin.shape[:2]
    return lin[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1)]
GR = {"the page and the reach (1.92, 2.48, 2.28)": [1.92, 2.48, 2.28], "X2 (1.728, 2.519, 2.316)": [1.728, 2.519, 2.316], "X1 (1.728, 2.678, 2.462)": [1.728, 2.678, 2.462], "the red at 1.401 (1.401, 2.48, 2.28)": [1.401, 2.48, 2.28]}
box = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018]); out = {"what": "B7748 1 (ii), (iii): sums by file; nothing drawn, no test run", "tiers": {}}
for tier in ("rough", "film"):
    g, b = glbio.load(os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb")); D = glbio.read_draw(g, b, "head"); A = D["attrs"]
    mat = g["materials"][D["prim"]["material"]]; pbr = mat["pbrMetallicRoughness"]
    paint = tex(g, b, pbr, A["TEXCOORD_0"]) * A["COLOR_0"][:, :3] * np.array((pbr.get("baseColorFactor") or [1, 1, 1, 1])[:3], float)
    P = A["POSITION"]; Nn = A["NORMAL"]; part = np.round(A["_PART"][:, 0]).astype(int)
    keep = 1 - ss(0.75, 1.15, np.linalg.norm((P - box[:3]) / box[3:], axis=1)); mask = ss(0.14, 0.26, paint @ W) * ss(0.03, 0.09, paint[:, 0] - paint[:, 2]) * (1 - keep)
    mid = np.abs(P[:, 0]) < 0.02; chin0 = (part == 0) & mid & (P[:, 1] < -0.118) & (P[:, 1] > -0.140); chin = chin0 & (P[:, 2] > P[chin0, 2].max() - 0.012)
    teeth = {}
    for name, node in (("upper", "teeth_upper"), ("lower", "teeth_lower")):
        T = glbio.read_draw(g, b, node); TA = T["attrs"]; tm = g["materials"][T["prim"]["material"]]["pbrMetallicRoughness"]
        tp = tex(g, b, tm, TA["TEXCOORD_0"]) * TA["COLOR_0"][:, :3] * np.array((tm.get("baseColorFactor") or [1, 1, 1, 1])[:3], float)
        TP = TA["POSITION"]; sel = (np.abs(TP[:, 0]) < 0.02) & (TP[:, 2] > TP[:, 2].max() - 0.006); teeth[name] = round(float(np.median(picture(tp[sel]) @ W)) * 255, 1)
    w = wy(P[:, 1]); o = {"nodes with a mesh": [n.get("name") for n in g["nodes"] if n.get("mesh") is not None], "the node head's material": mat.get("name"), "its points": int(len(P)), "its y, least and most": [round(float(P[:, 1].min()), 4), round(float(P[:, 1].max()), 4)],
         "parts (_PART: count)": {str(k): int((part == k).sum()) for k in np.unique(part)}, "teeth picture lum (upper, lower)": teeth,
         "the test's chin points": {"points": int(chin.sum()), "y least, most": [round(float(P[chin, 1].min()), 4), round(float(P[chin, 1].max()), 4)], "the grade's share (median of the mask)": round(float(np.median(mask[chin])), 3),
                                    "w on them: least, median, most": [round(float(v), 3) for v in (w[chin].min(), np.median(w[chin]), w[chin].max())]}, "grades": {}}
    for gn, gr in GR.items():
        drawn = paint * (1 + (np.array(gr) - 1) * mask[:, None]); lum = round(float(np.median(picture(drawn[chin]) @ W)) * 255, 1)
        dm = drawn * (1 + (M - 1) * w[:, None]); lumM = round(float(np.median(picture(dm[chin]) @ W)) * 255, 1)
        o["grades"][gn] = {"chin's picture lum": lum, "upper over chin": round(teeth["upper"] / lum, 3), "lower over chin": round(teeth["lower"] / lum, 3), "margin to 0.96, upper": round(teeth["upper"] / lum - 0.96, 3), "margin to 0.96, lower": round(teeth["lower"] / lum - 0.96, 3),
                           "with M laid on the chin's points (the test's file knows no M)": {"chin's picture lum": lumM, "upper over chin": round(teeth["upper"] / lumM, 3), "lower over chin": round(teeth["lower"] / lumM, 3)}}
        print(tier, gn, o["grades"][gn])
    sk = part == 0; band = sk & (P[:, 1] <= -0.10) & (P[:, 1] >= -0.14); below = sk & (P[:, 1] < -0.14); above = sk & (P[:, 1] > -0.10)
    def faces(sel):
        n = Nn[sel]; return {"points": int(sel.sum()), "facing down (normal y under -0.5)": int((n[:, 1] < -0.5).sum()), "facing front (normal z over 0.5)": int((n[:, 2] > 0.5).sum()), "other": int(((n[:, 1] >= -0.5) & (n[:, 2] <= 0.5)).sum()),
                             "z least, most": [round(float(P[sel, 2].min()), 4), round(float(P[sel, 2].max()), 4)] if sel.any() else None}
    o["skin points by rest y"] = {"over -0.10 (w = 0)": faces(above), "from -0.10 to -0.14 (w from 0 to 1)": faces(band), "under -0.14 (w = 1)": faces(below)}
    tn = (g["meshes"][g["nodes"][glbio.node_of(g, "head")[0]]["mesh"]].get("extras") or {}).get("targetNames") or []
    if "jawOpen" in tn:
        dP = np.asarray(glbio.acc(g, b, D["prim"]["targets"][tn.index("jawOpen")]["POSITION"]), float).reshape(-1, 3); dy = dP[:, 1]
        o["jawOpen at 1"] = {"the chin points' drop in y: least, median, most": [round(float(v), 4) for v in (dy[chin].min(), np.median(dy[chin]), dy[chin].max())],
                             "skin points under -0.14: moved over 0.001": int((np.abs(dP[below]).max(1) > 0.001).sum()), "of": int(below.sum()),
                             "skin points over -0.10 that drop under -0.10": int((above & (P[:, 1] + dy < -0.10)).sum()),
                             "w on the chin points if read on the DROPPED y: least, median, most": [round(float(v), 3) for v in (wy(P[chin, 1] + dy[chin]).min(), np.median(wy(P[chin, 1] + dy[chin])), wy(P[chin, 1] + dy[chin]).max())]}
    print(tier, {k: v for k, v in o.items() if k != "grades"}); out["tiers"][tier] = o
# my boxes, film at rest
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name, shape):
    a = np.zeros(shape); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
ns = {"np": np}; exec("\n".join(l for l in src[13:41] if l.startswith(("GAIN", "Min", "Mout", "def irrt", "    y = np.clip", "    return (-b", "rrt =", "backl =", "fwd ="))), ns); backl, fwd = ns["backl"], ns["fwd"]
mk = np.load(arg["MASKS"]); p3 = json.load(open(arg["READS"]))["P3's own"]; out["my boxes, film at rest"] = {}
for nm, path in (s.split("=", 1) for s in arg["STILLS"].split(",")):
    S = np.asarray(Image.open(path).convert("RGB")).astype(np.float64); Y = full("y", S.shape[:2]); smp = full("samples", S.shape[:2]) > 0
    o = {}
    for k in ("PATCH", "CHEEK"):
        m = mk["asFilmRest." + k]; yy = Y[m]; ww = wy(yy) * (smp[m]); pre = backl(lin(S[m])); pre2 = pre * (1 + (M - 1) * ww[:, None])
        def rdg(p):
            l = fwd(p).mean(0); return [round(float(p.mean(0) @ W) / p3[k]["level"], 3), round(float(l[0] / l[1]) / p3[k]["red over green"], 3)]
        o[k] = {"px": int(m.sum()), "px with a fitted rest y": int(smp[m].sum()), "rest y least, median, most": [round(float(v), 4) for v in (yy[smp[m]].min(), np.median(yy[smp[m]]), yy[smp[m]].max())], "px with w over 0": int((ww > 0).sum()), "px with w at 0.5 or over": int((ww >= 0.5).sum()),
                "level, red over the copy's by this sum, no M": rdg(pre), "with M": rdg(pre2)}
    if nm == "page":
        sy = Y[smp]; out["the face's skin px from the seat, film at rest (the fit's)"] = {"px": int(smp.sum()), "with rest y from -0.10 to -0.14": int(((sy <= -0.10) & (sy >= -0.14)).sum()), "with rest y under -0.14": int((sy < -0.14).sum()), "rest y least, most": [round(float(sy.min()), 4), round(float(sy.max()), 4)]}
        print(out["the face's skin px from the seat, film at rest (the fit's)"])
    out["my boxes, film at rest"][nm] = o; print(nm, o)
json.dump(out, open(fout, "w"), indent=1)
