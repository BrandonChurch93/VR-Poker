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
    kinds = {"chinSkin": chin,
             "upperTeethFront": (part == 1) & mid & (P[:, 2] > P[part == 1, 2].max() - 0.006),
             "lowerTeethFront": (part == 2) & mid & (P[:, 2] > P[part == 2, 2].max() - 0.006),
             "tongue": part == 3, "gums": part == 4, "hollow": part == 5}
    out = {}
    for name, sel in kinds.items():
        out[name] = {"points": int(sel.sum()),
                     "paintLum": round(float(np.median(paint[sel] @ W)), 4),
                     "drawnLum": round(float(np.median(drawn[sel] @ W)), 4),
                     "drawnPictureLum": round(float(np.median(picture(drawn[sel]) @ W)) * 255, 1),
                     "gradeShare": round(float(np.median(mask[sel])), 3), "insideTheBox": round(float(np.median(keep[sel])), 3)}
    print(json.dumps(out))


main()
