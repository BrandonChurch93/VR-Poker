"""brow_colour.py <rough file> [<film file>]: a print, no draw, no bar: the colour picture's texels and the points' colour (COLOR_0) over the
patch between the eyes against its ring (the box and the ring are rough_brow_normal.py's). Writes nothing."""
import sys, io, os, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, sys.argv[2] if False else '.')
from PIL import Image
import importlib.util
spec = importlib.util.spec_from_file_location("rbn_mod", "rough_brow_normal.py"); src = open("rough_brow_normal.py").read().rsplit("\nmain()", 1)[0]; R = {"__file__": os.path.abspath("rough_brow_normal.py")}; exec(compile(src, "rough_brow_normal.py", "exec"), R)
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
for p in sys.argv[1:]:
    L = R["lay"](p); n = L["n"]; raw, G, b0 = R["parts"](p); ii = G["textures"][G["materials"][0]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]; im = G["images"][ii]
    C = np.asarray(Image.open(io.BytesIO(R["view"](raw, G, b0, im["bufferView"]))).convert("RGB")).astype(float); k = C.shape[0] // L["W"]; pm = np.kron(L["pmask"], np.ones((k, k), bool)); rm = np.kron(L["rmask"] & ~L["pmask"], np.ones((k, k), bool))
    print("%s: colour picture %s %s %d by %d; patch texels %d, ring texels %d" % (p, im.get("name"), im["mimeType"], C.shape[1], C.shape[0], int(pm.sum()), int(rm.sum())))
    print("   colour picture: patch mean rgb %s Lum %.1f sd %.1f; ring mean rgb %s Lum %.1f sd %.1f; patch - ring %+.1f Lum; whole picture's most frequent texel %s" % (C[pm].mean(0).round(1), lum(C[pm]).mean(), lum(C[pm]).std(), C[rm].mean(0).round(1), lum(C[rm]).mean(), lum(C[rm]).std(), lum(C[pm]).mean() - lum(C[rm]).mean(), [int(v) for v in max(zip(*np.unique(C.reshape(-1, 3), axis=0, return_counts=True)), key=lambda t: t[1])[0]]))
    col = n.get("COLOR_0"); tri = n["tri"]; pp = np.unique(tri[L["ts"]]); rp = np.setdiff1d(np.unique(tri[L["rs"]]), pp)
    if col is not None:
        c = col[:, :3]; print("   COLOR_0 (as stored, 0..1): patch's %d points mean %s Lum %.3f sd %.3f; ring's %d points mean %s Lum %.3f sd %.3f; patch over ring %.3f" % (len(pp), c[pp].mean(0).round(3), lum(c[pp]).mean(), lum(c[pp]).std(), len(rp), c[rp].mean(0).round(3), lum(c[rp]).mean(), lum(c[rp]).std(), lum(c[pp]).mean() / lum(c[rp]).mean()))
    part = None
    try:
        import struct
        M = {m["name"]: m for m in G["meshes"]}; ai = M["head"]["primitives"][0]["attributes"]["_PART"]; jb = raw[b0:]; part = R["NP"].acc(G, jb, ai)[:, 0]
        print("   _PART of the triangles (greatest of the three corners): patch %s; ring %s" % (dict(zip(*[x.tolist() for x in np.unique(part[tri[L["ts"]]].max(1), return_counts=True)])), dict(zip(*[x.tolist() for x in np.unique(part[tri[L["rs"]]].max(1), return_counts=True)]))))
    except Exception as e: print("   _PART unread:", e)
    Nn = n["NORMAL"]; print("   the points' own normals: patch mean %s (z toward the face's front), ring mean %s; share of patch points with normal y over 0.3: %.3f, ring %.3f" % (Nn[pp].mean(0).round(3), Nn[rp].mean(0).round(3), (Nn[pp][:, 1] > 0.3).mean(), (Nn[rp][:, 1] > 0.3).mean()))
