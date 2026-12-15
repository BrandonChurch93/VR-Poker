# B8020 4 (i): the head pair BEFORE the mouth, with scratch M's paint in place of its colour picture (the mouth's tool passes
# the picture's bytes through, so what it then builds is M with no dead bytes). Writes two files in OUT; types nothing else.
# usage: python3 -B b8020.pre.py TREE=<tree with pipeline/mouth> PRE=<dir of pre.{film,rough}.glb> M=<dir of M's scratch heads> OUT=<dir>
import sys, os, json, struct, hashlib
arg = dict(a.split("=", 1) for a in sys.argv[1:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
sha = lambda b: hashlib.sha256(b).hexdigest()
def pic(g, b):
    D = glbio.read_draw(g, b, "head"); return g["textures"][g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
for tier in ("film", "rough"):
    src = os.path.join(arg["PRE"], f"pre.{tier}.glb"); raw = open(src, "rb").read(); g, b = glbio.load(src)
    gm, bm = glbio.load(os.path.join(arg["M"], f"donnie-head.{tier}.scratch.glb")); new = bytes(glbio.image_bytes(gm, bm, pic(gm, bm))); ii = pic(g, b)
    assert g["images"][ii]["name"] == gm["images"][pic(gm, bm)]["name"] and g["images"][ii]["mimeType"] == gm["images"][pic(gm, bm)]["mimeType"]
    jl = struct.unpack("<I", raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl; bl = struct.unpack("<I", raw[bo:bo + 4])[0]; assert raw[bo + 4:bo + 8] == b"BIN\x00"
    BIN = raw[bo + 8:bo + 8 + bl]; tgt = J["images"][ii]["bufferView"]; assert sum(1 for im in J["images"] if im.get("bufferView") == tgt) == 1
    assert all(a.get("bufferView") != tgt for a in J["accessors"]); order = sorted(range(len(J["bufferViews"])), key=lambda i: (J["bufferViews"][i].get("byteOffset", 0), i)); OUTB = bytearray(); end = 0
    for i in order:
        v = J["bufferViews"][i]; o = v.get("byteOffset", 0); assert o >= end, "bufferViews overlap"; end = o + v["byteLength"]
        data = new if i == tgt else BIN[o:o + v["byteLength"]]; OUTB += b"\0" * ((-len(OUTB)) % 4); v["byteOffset"] = len(OUTB); v["byteLength"] = len(data); OUTB += data
    OUTB += b"\0" * ((-len(OUTB)) % 4); J["buffers"][0]["byteLength"] = len(OUTB); js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    glb = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(OUTB)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(OUTB)) + b"BIN\x00" + bytes(OUTB)
    os.makedirs(arg["OUT"], exist_ok=True); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    import numpy as np
    accs = sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))
    imgs = [sha(bytes(glbio.image_bytes(g, b, i))) == sha(bytes(glbio.image_bytes(g2, b2, i))) for i in range(len(g["images"]))]
    print(tier, "in", sha(raw)[:12], len(raw), "B; out", sha(glb)[:12], len(glb), "B; accessors the same", accs, "of", len(g["accessors"]), "; pictures the same", imgs, "; the new picture is M's", sha(bytes(glbio.image_bytes(g2, b2, ii))) == sha(new))
