# B8020 4 (iii), mend 16: HIS IRIS DRAWS AS A NEAR BLACK DISC. Read on the approved front picture (F3, rest), along the eye's own row from the
# pupil's middle, in parts of the distance between the eyes: the pupil is L 10 to 11 out to 0.04, the iris L 19 to 27 from there to 0.08, then
# the white. In the game the whole disc is L 11 to 13 on rough, and on film a black pupil (L 1) in a ring of L 12 to 15. The eye's colour is
# the eyeballs' own point colours (COLOR_0 of eyeball_L and eyeball_R, material donnie_clay_eye), and the page lights that material little:
# an iris of twice the colour draws 1.2 times as light. The page's own fill for his whites (src/world/lights.ts, not touched here) reaches a
# point by its green: none at 0.22, all at 0.34. An iris ring whose green lies a little over 0.22 takes a small share of that fill and draws
# as a lit brown ring; the pupil and the rings beside it stay under 0.22 and stay dark.
#   a point is iris when its green is under EDGE (the whites start at 0.315); its ring is its distance from the iris's own axis (the line
#   from the ball's middle through the iris's own middle point);
#   an iris point farther than RP from the axis takes the colour IRIS (IRIS_FILM, IRIS_ROUGH give a tier its own);
#   one within RIMW of the iris's own greatest distance takes LIMB when that is given: the iris's dark rim, as the approved eye has (its green under 0.22: no fill);
#   one at RP or nearer is the pupil: it takes PUPIL when that is given, else it keeps its colour (film's is black, rough's a dark point).
# The bytes are written in place: every other byte of the file is the same. No picture, no shape. Types nothing in a tree.
# usage: python3 -B b8020.irislit.py <out.json> TREE=<tree with pipeline/mouth> IN=<dir of donnie-head.{film,rough}.glb> OUT=<dir> IRIS=0.34,0.232,0.30
#        [IRIS_FILM=r,g,b] [IRIS_ROUGH=r,g,b] [PUPIL=r,g,b] [RP=0.00475] [LIMB=r,g,b] [RIMW=0.00025] [EDGE=0.30] [SUFFIX=.scratch] [TIERS=film,rough]
import os, sys, json, struct, hashlib
import numpy as np
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
sha = lambda b: hashlib.sha256(b).hexdigest()[:12]; v3 = lambda s: np.array([float(x) for x in s.split(",")])
EDGE = float(arg.get("EDGE", "0.30")); RP = float(arg.get("RP", "0.00475")); PUPIL = v3(arg["PUPIL"]) if arg.get("PUPIL") else None; SUF = arg.get("SUFFIX", ""); LIMB = v3(arg["LIMB"]) if arg.get("LIMB") else None; RIMW = float(arg.get("RIMW", "0.00025")); assert LIMB is None or LIMB[1] < 0.22
IR = {t: v3(arg.get("IRIS_" + t.upper(), arg["IRIS"])) for t in ("film", "rough")}
assert all(c[1] < 0.28 and c[1] < EDGE for c in IR.values()) and (PUPIL is None or PUPIL[1] < 0.22)       # the ring stays far under the whites; the pupil takes no fill
os.makedirs(arg["OUT"], exist_ok=True); out = {"what": "B8020 4 (iii) mend 16: the iris ring's colour, the eyeballs' point colours only", "IRIS": {t: c.tolist() for t, c in IR.items()}, "PUPIL": None if PUPIL is None else PUPIL.tolist(), "RP": RP, "LIMB": None if LIMB is None else LIMB.tolist(), "RIMW": RIMW, "EDGE": EDGE, "tiers": {}}
for tier in arg.get("TIERS", "film,rough").split(","):
    path = os.path.join(arg["IN"], f"donnie-head.{tier}.glb"); raw = bytearray(open(path, "rb").read()); g, b = glbio.load(path)
    jl = struct.unpack("<I", raw[12:16])[0]; bin0 = 20 + jl + 8; assert raw[20 + jl + 4:20 + jl + 8] == b"BIN\x00"; rec = {"in": [sha(raw), len(raw)], "eyes": {}}; done = set()
    for m in g["meshes"]:
        if m.get("name") not in ("eyeball_L", "eyeball_R"): continue
        assert len(m["primitives"]) == 1; ai = m["primitives"][0]["attributes"]["COLOR_0"]; a = g["accessors"][ai]; v = g["bufferViews"][a["bufferView"]]
        assert a["componentType"] == 5123 and a["type"] == "VEC4" and a.get("normalized") and v.get("byteStride") in (None, 8) and ai not in done; done.add(ai)
        assert g["materials"][m["primitives"][0]["material"]]["name"] == "donnie_clay_eye"
        o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); n = a["count"]; u = np.frombuffer(bytes(raw[o:o + 8 * n]), dtype="<u2").reshape(n, 4).copy(); c = u[:, :3] / 65535.0
        pa = m["primitives"][0]["attributes"]["POSITION"]; P = np.asarray(glbio.acc(g, b, pa)).reshape(-1, 3).astype(np.float64); assert len(P) == n
        iris = c[:, 1] < EDGE; ax = P[iris].mean(0); ax /= np.linalg.norm(ax); ax = P[iris][np.argmax(P[iris] @ ax)]; ax = ax / np.linalg.norm(ax); r = np.linalg.norm(P - (P @ ax)[:, None] * ax[None, :], axis=1); front = P @ ax > 0
        iris = iris & front; ring = iris & (r > RP); pup = iris & ~ring; new = c.copy(); new[ring] = IR[tier][None, :]; RL = r[iris].max() - RIMW
        if LIMB is not None: new[ring & (r > RL)] = LIMB[None, :]
        if PUPIL is not None: new[pup] = PUPIL[None, :]
        ch = ring | (pup if PUPIL is not None else np.zeros(n, bool)); u2 = u.copy(); u2[ch, :3] = np.round(new[ch] * 65535).astype(np.uint16); raw[o:o + 8 * n] = u2.astype("<u2").tobytes()
        rec["eyes"][m["name"]] = {"points": int(n), "pupil points": int(pup.sum()), "ring points painted": int(ring.sum()), "rim points": int((ring & (r > RL)).sum()) if LIMB is not None else 0, "whites kept": int((c[:, 1] >= EDGE).sum()), "the ring's distances from the axis, mm": [round(float(r[ring].min()) * 1000, 2), round(float(r[ring].max()) * 1000, 2)],
                                  "the pupil's greatest distance, mm": round(float(r[pup].max()) * 1000, 2), "iris colours before": sorted({tuple(np.round(x, 3)) for x in c[iris]}), "after": sorted({tuple(np.round(x, 3)) for x in new[iris]}), "greatest iris green after": round(float(new[iris, 1].max()), 4)}
    assert len(done) == 2
    dst = os.path.join(arg["OUT"], f"donnie-head.{tier}{SUF}.glb"); open(dst, "wb").write(bytes(raw)); g2, b2 = glbio.load(dst); assert len(g2["accessors"]) == len(g["accessors"])
    same = sum(np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i))) for i in range(len(g["accessors"])))
    pics = [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g.get("images", [])))]
    rec.update({"out": [sha(raw), len(raw)], "accessors the same": [same, len(g["accessors"])], "pictures the same": pics}); out["tiers"][tier] = rec
    print(tier, "in", rec["in"], "out", rec["out"], "accessors the same", same, "of", len(g["accessors"]), "pictures the same", all(pics), {k: (e["ring points painted"], e["pupil points"], e["rim points"], e["whites kept"], e["the ring's distances from the axis, mm"], e["the pupil's greatest distance, mm"]) for k, e in rec["eyes"].items()})
json.dump(out, open(fout, "w"), indent=1, default=lambda x: list(x))
