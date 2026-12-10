# the creases across the fingers' joints: the copy of H3's open palm (fingers upright) by a walk down each finger, and ours by the file's own pictures. A read, never committed.
import sys, io, numpy as np
sys.dont_write_bytecode = True
from PIL import Image
from scipy import ndimage
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
box = (100, 400, 660, 990); a = np.asarray(Image.open("/tmp/wp/leftcuff/ap/H3.png").convert("RGB").crop(box)).astype(float); L = lin(a); Y = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
ai = a.astype(int); skin = ndimage.binary_opening((ai[..., 0] > ai[..., 2] + 25) & (ai[..., 0] > ai[..., 1] + 10) & (ai[..., 1] > ai[..., 2]), iterations=2)
# the four fingers of the copy: centre columns and tip / foot rows from shape_read (span 330 px)
F = (("little", 75, 151, 289), ("ring", 156, 75, 261), ("middle", 243, 36, 259), ("first", 334, 74, 259))
for name, cx, tip, foot in F:
    prof = []; rows = range(tip + 12, foot + 40)
    for y in rows:
        xs = np.nonzero(skin[y, cx - 45:cx + 45])[0] + cx - 45
        if len(xs) < 20: prof.append(np.nan); continue
        # the run that holds the finger's centre column
        l = r = cx
        while l > 0 and skin[y, l - 1]: l -= 1
        while r < skin.shape[1] - 1 and skin[y, r + 1]: r += 1
        w = r - l + 1; q = max(4, w // 4); mid = (l + r) // 2; prof.append(Y[y, mid - q:mid + q + 1].mean())
    p = np.array(prof); ref = ndimage.median_filter(np.nan_to_num(p, nan=np.nanmedian(p)), size=41); rel = p / ref - 1; dips = []
    lab, k = ndimage.label(rel < -0.04)
    for i in range(1, k + 1):
        idx = np.nonzero(lab == i)[0]; dips.append((float(rel[idx].min()), (rows[idx[np.argmin(rel[idx])]] - tip) / (foot - tip), len(idx)))
    print(f"copy of H3, the {name} finger: rows walked {len(p)}; dips of 4 in 100 or more under the light round them: {len(dips)}: " + "; ".join(f"{-d * 100:.0f} in 100 at {pos:.2f} of the length from the tip, {n} rows" for d, pos, n in dips))
# ours: the file's occlusion picture, lines a 14th darker than the square of 2 mm round them and 3 mm or longer
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/blender/hands")
from swap_sheets import read, view_bytes
for f, pic, mm in (("left-hand.film", "clay_shade", 291.6 / 1024), ("right-hand.film", "clay_shade", 291.6 / 1024), ("left-hand.rough", "left_skin_shade", None)):
    j, b = read(f"/tmp/wp/nail/old/{f}.glb"); im = next(i for i in j["images"] if i["name"] == pic); p = np.asarray(Image.open(io.BytesIO(view_bytes(j, b, im["bufferView"]))).convert("L")).astype(float)
    if mm is None: mm = 291.6 / p.shape[1] * (720 / 1280) / (720 / 1280)  # the rough skin picture lies over the same place: its width over the skin's width
    s = max(3, int(round(2.0 / mm)) | 1); ref = ndimage.median_filter(p, size=s); v = (p < 0.93 * ref) & (ref > 20); lab, k = ndimage.label(v, np.ones((3, 3))); n = 0; longest = 0.0; out = []
    for i, o in enumerate(ndimage.find_objects(lab)):
        Lmm = max(o[0].stop - o[0].start, o[1].stop - o[1].start) * mm; longest = max(longest, Lmm)
        if Lmm >= 3.0: n += 1; m = lab[o] == i + 1; out.append((Lmm, int(m.sum()), 1 - float(np.median((p[o] / np.maximum(ref[o], 1))[m]))))
    out.sort(reverse=True); print(f"ours, {f}, {pic} {p.shape[1]} by {p.shape[0]}, a texel {mm:.3f} mm: texels a 14th darker than the 2 mm round them {int(v.sum())}; lines of 3 mm or longer {n}: " + "; ".join(f"{a_:.1f} mm, {c} texels, {d:.2f} darker" for a_, c, d in out[:12]))
# a walk down the thumb, palm's side: dips of light across it. A read, never committed.
import numpy as np
from PIL import Image
from scipy import ndimage
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def walk(name, path, A, B, w):
    a = np.asarray(Image.open(path).convert("RGB")).astype(float); L = lin(a); Y = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
    A = np.array(A, float); B = np.array(B, float); n = int(np.hypot(*(B - A))); d = (B - A) / n; pd = np.array([-d[1], d[0]]); q = int(round(0.04 * w)); prof = []
    for i in range(n):
        c = A + d * i; pts = [c + pd * k for k in range(-q, q + 1)]; prof.append(np.mean([Y[int(round(p[1])), int(round(p[0]))] for p in pts]))
    p = np.array(prof); s = int(round(0.11 * w)) | 1; ref = ndimage.median_filter(p, size=s, mode="nearest"); rel = p / ref - 1; lab, k = ndimage.label(rel < -0.04); dips = []
    for i in range(1, k + 1):
        idx = np.nonzero(lab == i)[0]; dips.append((-float(rel[idx].min()) * 100, idx[np.argmin(rel[idx])] / n, len(idx)))
    print(f"{name}: {n} px walked ({n / w:.2f} of the hand's width); dips of 4 in 100 or more: {len(dips)}" + (": " + "; ".join(f"{d:.0f} in 100 at {pos:.2f} of the walk, {c} px" for d, pos, c in dips) if dips else "") + f"; the walk's least against the light round it {rel.min() * 100:+.1f} in 100")
walk("copy of H3, the open palm's thumb", "/tmp/wp/leftcuff/ap/H3.png", (100 + 470, 400 + 312), (100 + 385, 400 + 395), 360)
for t in ("film", "rough"): walk(f"ours, {t}, frame 1500, the fan's hand's thumb", f"/tmp/wp/nail/before_{t}_1500.png", (2088, 775), (2200, 855), 300)
# drawn lines on the hand's back: px a 14th darker than the middle light of the square a 25th of the hand's width round them,
# joined into lines at least a 20th of the hand's width long, inside the skin (its edge let go by a 25th). A read, never committed.
import numpy as np
from PIL import Image
from scipy import ndimage
def lin(c): c = np.asarray(c) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def Yrgb(path, box): a = np.asarray(Image.open(path).convert("RGB").crop(box)).astype(float); L = lin(a); return 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2], a
def read(name, Y, skin, w, box, save=None):
    s = max(5, int(round(w / 25)) | 1); inner = ndimage.binary_erosion(skin, iterations=s); ref = ndimage.median_filter(Y, size=s); v = inner & (Y < 0.93 * ref); lab, k = ndimage.label(v, np.ones((3, 3))); rows = []; keep = np.zeros_like(v)
    for i, o in enumerate(ndimage.find_objects(lab)):
        h, ww = o[0].stop - o[0].start, o[1].stop - o[1].start; L = max(h, ww)
        if L >= 0.05 * w:
            m = lab[o] == i + 1; depth = 1 - np.median((Y[o] / ref[o])[m]); rows.append((L / w, int(m.sum()), box[0] + (o[1].start + o[1].stop) // 2, box[1] + (o[0].start + o[0].stop) // 2, depth)); keep[o] |= m
    rows.sort(reverse=True); print(f"{name}: skin px {int(skin.sum())}, inside {int(inner.sum())}; px a 14th darker {int(v.sum())} ({v.sum() / max(inner.sum(), 1):.4f} of the inside); lines a 20th of the hand's width or longer: {len(rows)}; their px {int(keep.sum())} ({keep.sum() / max(inner.sum(), 1):.4f})")
    for r in rows[:14]: print(f"     length {r[0]:.2f} of the hand's width, {r[1]} px, at ({r[2]}, {r[3]}), {r[4]:.2f} darker")
    if save: Image.fromarray((np.where(keep, 255, np.where(inner, 90, 0))).astype(np.uint8)).save(save)
# the copy of H4, the first hand: its back
box = (150, 500, 850, 1000); Y, a = Yrgb("/tmp/wp/leftcuff/ap/H4.png", box); a = a.astype(int); skin = (a[..., 0] > a[..., 2] + 25) & (a[..., 0] > a[..., 1] + 10) & (a[..., 1] > a[..., 2]); skin[:, 560:] = False; skin = ndimage.binary_opening(skin, iterations=2)
read("copy of H4, the first hand's back", Y, skin, 360, box, "lines_h4.png")
for t in ("film", "rough"):
    for nm, box in (("the left hand at rest", (950, 880, 1350, 1160)), ("the right hand at rest", (1400, 880, 1800, 1160))):
        Y, _ = Yrgb(f"/tmp/wp/nail/before_{t}_400.png", box); Yb, _ = Yrgb("/tmp/wp/nail/before_film_400.png", box); sh, _ = Yrgb("/tmp/wp/grain/s_probe/shade_film_400.png", box)
        read(f"ours, {t}, frame 400, {nm}", Y, sh < 0.985 * Yb, 220, box, f"lines_{t}_{nm.split()[1]}.png")
# the occlusion picture along the thumb's palm side, by the file: film and rough. A read, never committed.
import sys, io, json, struct, numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/blender/hands")
from swap_sheets import read, view_bytes
from PIL import Image
CT = {5126: ("f", 4), 5123: ("H", 2), 5125: ("I", 4), 5121: ("B", 1)}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
t = -1.0; base = np.array([t * 0.026, -0.012, -0.014]); d = np.array([t * 0.60, -0.18, -0.78]); d /= np.linalg.norm(d); up = np.array([0.0, 1.0, 0.0]); e1 = np.cross(d, up); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1)
for tier in ("film", "rough"):
    path = f"/tmp/wp/nail/old/right-hand.{tier}.glb"; j, b = read(path); raw = open(path, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; bin0 = 20 + n + 8
    def acc(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; ty, sz = CT[a["componentType"]]; c = NC[a["type"]]; o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride", sz * c)
        out = np.array([struct.unpack_from("<" + ty * c, raw, o + k * st) for k in range(a["count"])], float)
        if a.get("normalized"): out /= {5123: 65535.0, 5121: 255.0}[a["componentType"]]
        return out
    for m in j["meshes"]:
        for pr in m["primitives"]:
            mat = j["materials"][pr["material"]]; occ = mat.get("occlusionTexture")
            if "clay" not in m["name"] and "clay" not in mat["name"] and tier == "film": continue
            if occ is None: continue
            im = j["images"][j["textures"][occ["index"]]["source"]]; tc = occ.get("texCoord", 0)
            if "skin_shade" not in im["name"] and im["name"] != "clay_shade": continue
            P = acc(pr["attributes"]["POSITION"]); UV = acc(pr["attributes"][f"TEXCOORD_{tc}"]); pic = np.asarray(Image.open(io.BytesIO(view_bytes(j, b, im["bufferView"]))).convert("L")).astype(float); H, W = pic.shape
            tr = (occ.get("extensions") or {}).get("KHR_texture_transform")
            print(f"{tier}: mesh {m['name']}, material {mat['name']}, picture {im['name']} {W} by {H}, texCoord {tc}, transform {tr}, attributes {sorted(pr['attributes'])}, points {len(P)}")
            rel = P - base; s = rel @ d; a = rel @ e1; c = rel @ e2; sel = (np.abs(a) < 0.004) & (c > 0.002) & (np.hypot(a, c) < 0.02) & (s > 0.036) & (s < 0.082)
            u = UV[sel, 0]; v = UV[sel, 1]
            if tr: u = u * tr["scale"][0] + tr["offset"][0]; v = v * tr["scale"][1] + tr["offset"][1]
            x = np.clip((u % 1.0) * W, 0, W - 1).astype(int); y = np.clip((v % 1.0) * H, 0, H - 1).astype(int); val = pic[y, x]; out = []
            for s0 in np.arange(0.038, 0.082, 0.004):
                mm_ = (s[sel] >= s0) & (s[sel] < s0 + 0.004)
                if mm_.sum(): out.append(f"{1000 * s0:.0f} mm: {np.median(val[mm_]):.0f} (least {val[mm_].min():.0f}, {int(mm_.sum())} points)")
            print("   the picture's value along the thumb's palm side, from the first joint: " + "; ".join(out)); print(f"   the picture's place of these points: x {x.min()} to {x.max()}, y {y.min()} to {y.max()}")
