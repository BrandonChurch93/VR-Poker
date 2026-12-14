# B7776 5: the bytes a second paint would cost, by sum in memory on the tree's heads and my scratch heads. Pushed BEFORE it is run.
# It writes only its json. usage: python3 -B b7776_5.bytes.py <tree> <dir of scratch heads> <out.json>
import io, os, sys, json
import numpy as np
from PIL import Image
tree, scr, fout = sys.argv[1:4]; sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
out = {"what": "B7776 5: bytes of a second paint, three ways; a sum in memory, nothing placed"}
for tier in ("film", "rough"):
    path = os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"); g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
    mat = g["materials"][D["prim"]["material"]]; ii = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; by = glbio.image_bytes(g, b, ii)
    im = Image.open(io.BytesIO(by)); a8 = np.asarray(im.convert("RGB")).copy()
    g2, b2 = glbio.load(os.path.join(scr, f"donnie-head.{tier}.scratch.glb")); by2 = glbio.image_bytes(g2, b2, ii); d8 = np.asarray(Image.open(io.BytesIO(by2)).convert("RGB")).copy()
    mv = np.abs(d8.astype(int) - a8.astype(int)).max(2) > (2 if tier == "film" else 0); ys, xs = np.nonzero(mv); x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    crop = Image.fromarray(d8[y0:y1 + 1, x0:x1 + 1]); enc = {}
    for q in (85, 92):
        bf = io.BytesIO(); crop.save(bf, "JPEG", quality=q); enc["jpeg %d" % q] = bf.tell()
    bf = io.BytesIO(); crop.save(bf, "PNG", optimize=True); enc["png"] = bf.tell()
    prim = D["prim"]; tg = prim.get("targets", [])
    out[tier] = {"the head file's bytes": os.path.getsize(path), "my scratch head's bytes": os.path.getsize(os.path.join(scr, f"donnie-head.{tier}.scratch.glb")),
        "pictures in the file, textures, materials": [len(g.get("images", [])), len(g.get("textures", [])), len(g.get("materials", []))], "the head material's keys": sorted(mat.keys()), "its pbr keys": sorted(mat["pbrMetallicRoughness"].keys()),
        "the colour picture: kind, size, bytes": [g["images"][ii].get("mimeType"), list(im.size), len(by)], "the scratch's colour picture bytes (a second whole picture, encoded as the first)": len(by2),
        "texels the first repaint moved; their least rectangle (cols, rows); its texels": [int(mv.sum()), [x0, x1], [y0, y1], int((x1 - x0 + 1) * (y1 - y0 + 1))], "that rectangle of the scratch paint, encoded: bytes": enc,
        "the head draw's attributes": sorted(At.keys()), "points": int(len(At["POSITION"])), "a colour per point: bytes at 3 a point, at 4": [int(len(At["POSITION"])) * 3, int(len(At["POSITION"])) * 4],
        "morph targets on the head draw; the keys they carry": [len(tg), sorted({k for t in tg for k in t.keys()})], "extensions used": g.get("extensionsUsed", [])}
    print(tier, json.dumps(out[tier]))
json.dump(out, open(fout, "w"), indent=1)
