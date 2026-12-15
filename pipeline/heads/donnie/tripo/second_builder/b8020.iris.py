# B8020 4 (iii), mend 5: HIS IRIS. On film his eye draws a wide black pupil in a bright red-brown ring; on rough a plum disc. The approved
# pictures show a dark brown iris with the pupil barely apart from it. The eye's colour is the eyeballs' own point colours (COLOR_0 of
# eyeball_L and eyeball_R, 16-bit, material donnie_clay_eye); no picture and no shape is touched. A point is the iris when its green is
# under EDGE (the whites start at 0.315; the page's white fill starts at 0.22, so an iris green under 0.22 takes no fill) and it is not
# the black pupil (sum under 0.05, kept). Its new colour is IRIS times clamp(old green / 0.17, 0.5, 1): the rings near the pupil stay
# a little darker. The bytes are written in place: every other byte of the file is the same. Types nothing in a tree.
# usage: python3 -B b8020.iris.py <out.json> TREE=<tree with pipeline/mouth> IN=<dir of donnie-head.{film,rough}.glb> OUT=<dir> IRIS=0.26,0.17,0.15 [EDGE=0.30] [SUFFIX=.scratch]
import os, sys, json, struct, hashlib
import numpy as np
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
sha = lambda b: hashlib.sha256(b).hexdigest()[:12]
IRIS = np.array([float(x) for x in arg["IRIS"].split(",")]); EDGE = float(arg.get("EDGE", "0.30")); SUF = arg.get("SUFFIX", ""); assert IRIS[1] < 0.22
os.makedirs(arg["OUT"], exist_ok=True); out = {"what": "B8020 4 (iii) mend 5: the iris's colour, the eyeballs' point colours only", "IRIS": IRIS.tolist(), "EDGE": EDGE, "tiers": {}}
for tier in ("film", "rough"):
    path = os.path.join(arg["IN"], f"donnie-head.{tier}.glb"); raw = bytearray(open(path, "rb").read()); g, b = glbio.load(path)
    jl = struct.unpack("<I", raw[12:16])[0]; bin0 = 20 + jl + 8; assert raw[20 + jl + 4:20 + jl + 8] == b"BIN\x00"; rec = {"in": [sha(raw), len(raw)], "eyes": {}}; done = set()
    for m in g["meshes"]:
        if m.get("name") not in ("eyeball_L", "eyeball_R"): continue
        assert len(m["primitives"]) == 1; ai = m["primitives"][0]["attributes"]["COLOR_0"]; a = g["accessors"][ai]; v = g["bufferViews"][a["bufferView"]]
        assert a["componentType"] == 5123 and a["type"] == "VEC4" and a.get("normalized") and v.get("byteStride") in (None, 8) and ai not in done; done.add(ai)
        assert g["materials"][m["primitives"][0]["material"]]["name"] == "donnie_clay_eye"
        o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); n = a["count"]; u = np.frombuffer(bytes(raw[o:o + 8 * n]), dtype="<u2").reshape(n, 4).copy(); c = u[:, :3] / 65535.0
        iris = (c[:, 1] < EDGE) & (c.sum(1) >= 0.05); k = np.clip(c[:, 1] / 0.17, 0.5, 1.0); new = c.copy(); new[iris] = IRIS[None, :] * k[iris, None]
        u2 = u.copy(); u2[:, :3] = np.round(new * 65535).astype(np.uint16); raw[o:o + 8 * n] = u2.astype("<u2").tobytes()
        rec["eyes"][m["name"]] = {"points": int(n), "the black pupil kept": int((c.sum(1) < 0.05).sum()), "iris points painted": int(iris.sum()), "whites kept": int((c[:, 1] >= EDGE).sum()),
                                  "iris colours before": sorted({tuple(np.round(x, 3)) for x in c[iris]}), "after": sorted({tuple(np.round(x, 3)) for x in new[iris]}), "greatest iris green after": round(float(new[iris, 1].max()), 3)}
    assert len(done) == 2
    dst = os.path.join(arg["OUT"], f"donnie-head.{tier}{SUF}.glb"); open(dst, "wb").write(bytes(raw)); g2, b2 = glbio.load(dst); assert len(g2["accessors"]) == len(g["accessors"])
    same = sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))
    pics = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g.get("images", [])))]
    rec.update({"out": [sha(raw), len(raw)], "accessors the same": [same, len(g["accessors"])], "pictures the same": pics}); out["tiers"][tier] = rec
    print(tier, "in", rec["in"], "out", rec["out"], "accessors the same", same, "of", len(g["accessors"]), "pictures the same", all(pics), {k: (e["iris points painted"], e["the black pupil kept"], e["whites kept"]) for k, e in rec["eyes"].items()})
json.dump(out, open(fout, "w"), indent=1, default=lambda x: list(x))
