"""The tone of a head's paint as the page draws it, before any lamp: the head's colour picture at each point's uv,
times the point's colour, times the skin grade where the page's own mask and mouth box let the grade through
(src/world/lights.ts, the block "world.lights:headSkinGrade": the mask is smoothstep(0.14, 0.26, lum) x
smoothstep(0.03, 0.09, r - b) x (1 - keep), keep = 1 - smoothstep(0.75, 1.15, |(restPos - centre) / radii|)).
Prints one line of JSON: for the chin's skin, the front of each row of teeth, the tongue, the gums and the hollow, the
median lum of the paint and of the paint as drawn, linear and as a picture holds it (sRGB, each channel cut at 1).

  python3 pipeline/mouth/paint_tone.py <head.glb> <gradeR> <gradeG> <gradeB> <cx> <cy> <cz> <rx> <ry> <rz>
"""
import io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
import glbio

W = np.array([0.2126, 0.7152, 0.0722])


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def picture(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def main():
    glb = sys.argv[1]; grade = np.array(sys.argv[2:5], float); box = np.array(sys.argv[5:11], float)
    g, b = glbio.load(glb); D = glbio.read_draw(g, b, "head"); A = D["attrs"]
    mat = g["materials"][D["prim"]["material"]]; pbr = mat["pbrMetallicRoughness"]
    al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g["textures"][pbr["baseColorTexture"]["index"]]["source"]))).convert("RGB")).astype(float) / 255
    lin = np.where(al <= 0.04045, al / 12.92, ((al + 0.055) / 1.055) ** 2.4)
    uv = A["TEXCOORD_0"]; H, Wd = lin.shape[:2]
    paint = lin[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1)]
    paint = paint * A["COLOR_0"][:, :3] * np.array((pbr.get("baseColorFactor") or [1, 1, 1, 1])[:3], float)
    P = A["POSITION"]; part = np.round(A["_PART"][:, 0]).astype(int)
    keep = 1 - ss(0.75, 1.15, np.linalg.norm((P - box[:3]) / box[3:], axis=1))
    mask = ss(0.14, 0.26, paint @ W) * ss(0.03, 0.09, paint[:, 0] - paint[:, 2]) * (1 - keep)
    drawn = paint * (1 + (grade - 1) * mask[:, None])
    mid = np.abs(P[:, 0]) < 0.02
    chin0 = (part == 0) & mid & (P[:, 1] < -0.118) & (P[:, 1] > -0.140)
    chin = chin0 & (P[:, 2] > P[chin0, 2].max() - 0.012)
    kinds = {"chinSkin": chin, "tongue": part == 3, "gums": part == 4, "hollow": part == 5}
    out = {}

    def tell(name, paint_, drawn_, mask_, keep_, sel):
        out[name] = {"points": int(sel.sum()),
                     "paintLum": round(float(np.median(paint_[sel] @ W)), 4),
                     "drawnLum": round(float(np.median(drawn_[sel] @ W)), 4),
                     "drawnPictureLum": round(float(np.median(picture(drawn_[sel]) @ W)) * 255, 1),
                     "gradeShare": round(float(np.median(mask_[sel])), 3), "insideTheBox": round(float(np.median(keep_[sel])), 3)}

    for name, sel in kinds.items():
        tell(name, paint, drawn, mask, keep, sel)
    for k, name, node in ((1, "upperTeethFront", "teeth_upper"), (2, "lowerTeethFront", "teeth_lower")):
        row = None  # the row's points inside a draw of both rows, told by the mark _PART; None: the draw holds the one row alone
        if glbio.node_of(g, node)[1] is None and glbio.node_of(g, "teeth")[1] is not None:
            # both rows as ONE draw named teeth (pipeline/mouth/teeth_nodes.py --one): the row is found by the mark _PART that
            # the draw's points carry (1 upper, 2 lower), not by a draw's name (B5905 (2))
            node, row = "teeth", k
        elif glbio.node_of(g, node)[1] is None:
            # the row inside the head's draw, told by _PART: under the head's shader, the grade where the mask lets it
            sel = (part == k) & mid & (P[:, 2] > P[part == k, 2].max() - 0.006)
            tell(name, paint, drawn, mask, keep, sel); out[name]["drawnBy"] = "the head's draw"
            continue
        # the row as a draw of its own (pipeline/mouth/teeth_nodes.py): the page's skin grade is laid on the material of
        # meshes named head alone, so no grade reaches it; its paint is its own picture's texel times its points' colour
        T = glbio.read_draw(g, b, node); TA = T["attrs"]; tm = g["materials"][T["prim"]["material"]]["pbrMetallicRoughness"]
        tl = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g["textures"][tm["baseColorTexture"]["index"]]["source"]))).convert("RGB")).astype(float) / 255
        tlin = np.where(tl <= 0.04045, tl / 12.92, ((tl + 0.055) / 1.055) ** 2.4); th, tw = tlin.shape[:2]
        tp = tlin[np.clip((TA["TEXCOORD_0"][:, 1] * th).astype(int), 0, th - 1), np.clip((TA["TEXCOORD_0"][:, 0] * tw).astype(int), 0, tw - 1)]
        tp = tp * TA["COLOR_0"][:, :3] * np.array((tm.get("baseColorFactor") or [1, 1, 1, 1])[:3], float)
        TP = TA["POSITION"]; own = np.ones(len(TP), bool) if row is None else np.round(TA["_PART"][:, 0]).astype(int) == row
        sel = own & (np.abs(TP[:, 0]) < 0.02) & (TP[:, 2] > TP[own, 2].max() - 0.006)
        none = np.zeros(len(TP))
        tell(name, tp, tp, none, 1 - ss(0.75, 1.15, np.linalg.norm((TP - box[:3]) / box[3:], axis=1)), sel); out[name]["drawnBy"] = node if row is None else "%s, its points marked _PART %d" % (node, row)
    print(json.dumps(out))


main()
