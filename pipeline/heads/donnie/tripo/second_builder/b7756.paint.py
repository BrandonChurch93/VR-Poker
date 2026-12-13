# B7756: IS THE CHEEK'S BLOTCH IN THE HEAD'S OWN PAINT? READS, named: the tree's public/assets/men/donnie-head.film.glb
# (through the tree's own pipeline/mouth/glbio.py), my fit /dev/shm/s1/b7328/fit.npz (the head's rest x, y, z and the
# paint's u, v at each px of film at rest), my kept mask asFilmRest.CHEEK and .PATCH, my kept still of the page, film at
# rest. It starts nothing, runs no test, opens no copy, writes nothing in the tree. Pushed BEFORE it is run.
# RULE, before the sum: the paint at a px = the texture at the fit's (u, v), linear (the points' colour is reported by its
# least and most over the skin's points and is NOT laid on the px). Which way v runs is taken as the way whose paint
# green agrees more with the still's green over the face's px (both r printed). Then: paint's red over green, median, in
# CHEEK, in PATCH, on the face's other skin px; the reddest tenth of the face's px by the paint: what share lies in CHEEK
# and where on his skull (rest x, y, z); r between the paint's red over green and the still's red over green over the
# face's px; the grade's mask (lights.ts l.1463, mouth keep left out) in CHEEK and outside. The blotch IS IN THE PAINT
# if CHEEK's median paint red over green stands 1.05 or more times the other skin's; NOT if under 1.02; between, UNSURE.
# usage: python3 -B b7756.paint.py <tree> <fit.npz> <masks.npz> <still.png> <out.json> <outdir for two looks>
import io, os, sys, json
import numpy as np
from PIL import Image
tree, fnpz, fmask, fstill, fout, odir = sys.argv[1:7]
sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
W = np.array([0.2126, 0.7152, 0.0722])
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
g, b = glbio.load(os.path.join(tree, "public/assets/men/donnie-head.film.glb")); D = glbio.read_draw(g, b, "head"); A = D["attrs"]
mat = g["materials"][D["prim"]["material"]]; pbr = mat["pbrMetallicRoughness"]
al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g["textures"][pbr["baseColorTexture"]["index"]]["source"]))).convert("RGB")).astype(float) / 255
lin = np.where(al <= 0.04045, al / 12.92, ((al + 0.055) / 1.055) ** 2.4); H, Wd = lin.shape[:2]
part = np.round(A["_PART"][:, 0]).astype(int); col = A["COLOR_0"][:, :3][part == 0]
z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]; S = np.asarray(Image.open(fstill).convert("RGB")).astype(float)
def full(name):
    a = np.zeros(S.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
u, v, X, Y, Z = (full(k) for k in ("u", "v", "x", "y", "z")); smp = full("samples") > 0
mk = np.load(fmask); CH = mk["asFilmRest.CHEEK"] & smp; PA = mk["asFilmRest.PATCH"] & smp; other = smp & ~mk["asFilmRest.CHEEK"] & ~mk["asFilmRest.PATCH"]
def at(vv):
    return lin[np.clip((vv * H).astype(int), 0, H - 1), np.clip((u * Wd).astype(int), 0, Wd - 1)]
sg = S[..., 1][smp]; rr = {}
for nm, vv in (("v as stored", v), ("1 less v", 1 - v)):
    rr[nm] = float(np.corrcoef(at(vv)[..., 1][smp], sg)[0, 1])
way = max(rr, key=rr.get); P = at(v if way == "v as stored" else 1 - v); rg = P[..., 0] / np.maximum(P[..., 1], 1e-4)
srg = S[..., 0] / np.maximum(S[..., 1], 1.0); med = lambda m: round(float(np.median(rg[m])), 3)
skin = smp & (ss(0.14, 0.26, P @ W) * ss(0.03, 0.09, P[..., 0] - P[..., 2]) > 0.5); oth = other & skin
top = skin & (rg >= np.quantile(rg[skin], 0.9)); q = lambda a: [round(float(t), 4) for t in np.quantile(a, [0.1, 0.5, 0.9])]
mask = ss(0.14, 0.26, P @ W) * ss(0.03, 0.09, P[..., 0] - P[..., 2])
ratio = med(CH & skin) / med(oth)
out = {"what": "B7756: the head's paint under my cheek box, film at rest; nothing drawn, no test run", "the node head's material": mat.get("name"),
       "the paint's picture": [int(Wd), int(H)], "the points' colour over the skin's points: least, most (r, g, b)": [[round(float(t), 3) for t in col.min(0)], [round(float(t), 3) for t in col.max(0)]],
       "r of the paint's green with the still's green over the face's px": {k: round(t, 3) for k, t in rr.items()}, "way taken": way,
       "px": {"the fit's face px": int(smp.sum()), "of them skin by the grade's mask over 0.5": int(skin.sum()), "CHEEK": int((CH & skin).sum()), "PATCH": int((PA & skin).sum()), "other skin": int(oth.sum())},
       "paint's red over green, median": {"CHEEK": med(CH & skin), "PATCH": med(PA & skin), "the face's other skin": med(oth), "CHEEK over other": round(ratio, 3)},
       "paint's red over green on other skin: tenth, median, nine tenths": q(rg[oth]), "in CHEEK": q(rg[CH & skin]),
       "the still's red over green, median (picture numbers, after tone)": {"CHEEK": round(float(np.median(srg[CH & skin])), 3), "PATCH": round(float(np.median(srg[PA & skin])), 3), "other skin": round(float(np.median(srg[oth])), 3)},
       "the reddest tenth of the skin px by the paint": {"px": int(top.sum()), "share in CHEEK": round(float((top & CH).sum() / top.sum()), 3), "CHEEK's share of all skin px": round(float((CH & skin).sum() / skin.sum()), 3),
                                                         "rest x: tenth, median, nine tenths": q(X[top]), "rest y": q(Y[top]), "rest z": q(Z[top])},
       "my CHEEK box on his skull: rest x, y, z (tenth, median, nine tenths)": [q(X[CH]), q(Y[CH]), q(Z[CH])],
       "r, the paint's red over green with the still's red over green, over skin px": round(float(np.corrcoef(rg[skin], srg[skin])[0, 1]), 3),
       "the grade's mask, median": {"CHEEK": round(float(np.median(mask[CH])), 3), "other skin": round(float(np.median(mask[oth])), 3)},
       "by the rule": "IN THE PAINT" if ratio >= 1.05 else ("NOT IN THE PAINT" if ratio < 1.02 else "UNSURE")}
json.dump(out, open(fout, "w"), indent=1); print(json.dumps(out, indent=1))
os.makedirs(odir, exist_ok=True); r0, r1, c0, c1 = Y0, Y1 + 1, C0, C1 + 1
lo, hi = np.quantile(rg[skin], [0.02, 0.98]); m = np.clip((rg - lo) / (hi - lo), 0, 1); pic = np.stack([m, m * 0, 1 - m], -1) * skin[..., None]
pair = np.concatenate([S[r0:r1, c0:c1] / 255, pic[r0:r1, c0:c1]], 1); im = Image.fromarray((pair * 255).astype(np.uint8)); im.resize((im.width * 2, im.height * 2), Image.NEAREST).save(os.path.join(odir, "paint_beside_still.png"))
