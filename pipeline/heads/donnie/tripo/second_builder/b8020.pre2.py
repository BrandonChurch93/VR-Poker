# B8020 4 (iii): the head pair BEFORE the mouth with EVERY picture that differs in M's scratch heads laid in by its name (b8020.pre.py
# lays in the face's colour picture alone; the hair's colour mend changes the hair's picture on film too). The mouth's tool passes the
# pictures' bytes through, so what pipeline/mouth/build.sh then builds is M. Writes two files in OUT; types nothing else.
# usage: python3 -B b8020.pre2.py TREE=<tree with pipeline/mouth> PRE=<dir of pre.{film,rough}.glb> M=<dir of M's scratch heads> OUT=<dir>
import sys, os, json, struct, hashlib
import numpy as np
arg = dict(a.split("=", 1) for a in sys.argv[1:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
sha = lambda b: hashlib.sha256(b).hexdigest()
def swap(raw, new):
    jl = struct.unpack("<I", raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl; bl = struct.unpack("<I", raw[bo:bo + 4])[0]; assert raw[bo + 4:bo + 8] == b"BIN\x00"; BIN = raw[bo + 8:bo + 8 + bl]
    tg = {J["images"][i]["bufferView"]: by for i, by in new.items()}; assert len(tg) == len(new)
    for t in tg: assert sum(1 for x in J["images"] if x.get("bufferView") == t) == 1 and all(x.get("bufferView") != t for x in J["accessors"])
    O = bytearray(); end = 0
    for i in sorted(range(len(J["bufferViews"])), key=lambda i: (J["bufferViews"][i].get("byteOffset", 0), i)):
        v = J["bufferViews"][i]; o0 = v.get("byteOffset", 0); assert o0 >= end; end = o0 + v["byteLength"]; data = tg[i] if i in tg else BIN[o0:o0 + v["byteLength"]]
        O += b"\0" * ((-len(O)) % 4); v["byteOffset"] = len(O); v["byteLength"] = len(data); O += data
    O += b"\0" * ((-len(O)) % 4); J["buffers"][0]["byteLength"] = len(O); js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    return b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(O)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(O)) + b"BIN\x00" + bytes(O)
os.makedirs(arg["OUT"], exist_ok=True)
for tier in ("film", "rough"):
    src = os.path.join(arg["PRE"], f"pre.{tier}.glb"); raw = open(src, "rb").read(); g, b = glbio.load(src); gm, bm = glbio.load(os.path.join(arg["M"], f"donnie-head.{tier}.scratch.glb"))
    mine = {x["name"]: i for i, x in enumerate(g["images"])}; theirs = {x["name"]: i for i, x in enumerate(gm["images"])}; assert len(mine) == len(g["images"]) and set(mine) <= set(theirs), (sorted(mine), sorted(theirs))
    new = {i: bytes(glbio.image_bytes(gm, bm, theirs[n])) for n, i in mine.items() if bytes(glbio.image_bytes(gm, bm, theirs[n])) != bytes(glbio.image_bytes(g, b, i))}
    for i in new: assert g["images"][i]["mimeType"] == gm["images"][theirs[g["images"][i]["name"]]]["mimeType"]
    glb = swap(raw, new); dst = os.path.join(arg["OUT"], f"donnie-head.{tier}.glb"); open(dst, "wb").write(glb); g2, b2 = glbio.load(dst)
    same = sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))
    print(tier, "in", sha(raw)[:12], len(raw), "B; out", sha(glb)[:12], len(glb), "B; accessors the same", same, "of", len(g["accessors"]), "; pictures laid in", [g["images"][i]["name"] for i in new],
          "; every picture now M's", all(bytes(glbio.image_bytes(g2, b2, i)) == bytes(glbio.image_bytes(gm, bm, theirs[n])) for n, i in mine.items()))
