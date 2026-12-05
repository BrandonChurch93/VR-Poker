"""Re-wind the triangles of a hair piece whose winding opposes their points' normals (B1081 (1)); no point moves.

    python3 tripo_hair_rewind.py --in <folder of pieces> --out <folder> --name donnie --tier rough [--cutRimBehind -0.02 --suffix .norim]

A triangle is OPPOSED when the normal its winding gives (the cross of its two sides, counter-clockwise seen from the front) points against
the mean of its three points' normals. The body is the triangles before `trianglesBeforeTheRim`; the rim is the strip turned in under the
cut edge. Body triangles that are opposed get their second and third points changed over; the rim is counted apart and left as it is.
--cutRimBehind z (a trial, B1081 (2)): the rim's triangles whose middle lies behind z (the file's frame, units) are left out of the
triangle list; their points stay in the file, unused, so that no point's number changes. The body's triangles keep their numbers (the rim's
come after them); the .rewind.json lists the numbers and points of the ones left out.
Writes <name>_hair.<tier><suffix>.npz (same keys), .glb (the same file with only its index bytes changed when no triangle is left out;
otherwise the same views packed again) and .rewind.json. Needs numpy only.
"""
import sys, json, struct, hashlib
import numpy as np


def opposed(co, no, tri):
    co = np.asarray(co, float); no = np.asarray(no, float)
    w = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]])
    return (w * no[tri].sum(1)).sum(1) < 0, w


def against_neighbours(co, tri):
    """edges (points welded by place) that two triangles run along in the same direction: the two do not agree which side is the front"""
    _, inv = np.unique(np.round(np.asarray(co, float), 6), axis=0, return_inverse=True); t = inv.ravel()[tri]
    e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = e[e[:, 0] != e[:, 1]]
    _, c = np.unique(e, axis=0, return_counts=True); return int((c > 1).sum())


def rewind(co, no, tri, before_rim):
    tri = np.array(tri).reshape(-1, 3); opp, _ = opposed(co, no, tri); body = np.flatnonzero(opp[:before_rim])
    new = tri.copy(); new[body] = new[body][:, [0, 2, 1]]; return new, body, int(opp[before_rim:].sum())


def glb_parts(b):
    l = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + l]); o = 20 + l; n = struct.unpack("<I", b[o:o + 4])[0]; return j, o + 8, n


def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()


if __name__ == "__main__":
    a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); stem = "/%s_hair.%s" % (arg["--name"], arg["--tier"]); src = arg["--in"] + stem; dst = arg["--out"] + stem + arg.get("--suffix", "")
    z = dict(np.load(src + ".npz")); co, no = z["co"], z["no"]; tri = z["tri"].reshape(-1, 3); r = int(z["trianglesBeforeTheRim"])
    opp0, w0 = opposed(co, no, tri); new, body, rim_opp = rewind(co, no, tri, r); cut = None
    if "--cutRimBehind" in arg:
        zc = float(arg["--cutRimBehind"]); mid = np.asarray(co, float)[new].mean(1)[:, 2]; cut = np.flatnonzero((np.arange(len(new)) >= r) & (mid < zc))
        new = np.delete(new, cut, axis=0)
    opp1, _ = opposed(co, no, new)
    b = bytearray(open(src + ".glb", "rb").read()); j, bin0, binlen = glb_parts(b); acc = j["accessors"][j["meshes"][0]["primitives"][0]["indices"]]; bv = j["bufferViews"][acc["bufferView"]]
    dt = {5123: "<u2", 5125: "<u4"}[acc["componentType"]]; o = bin0 + bv.get("byteOffset", 0)
    had = np.frombuffer(bytes(b[o:o + acc["count"] * np.dtype(dt).itemsize]), dt).reshape(-1, 3)
    assert np.array_equal(had, tri), "the glb's triangles are not the npz's"
    raw = new.astype(dt).tobytes()
    if cut is None:
        b[o:o + len(raw)] = raw; out = bytes(b)
    else:   # the views packed again in their order, the index view the shorter one
        chunks, off = [], 0
        for k, v in enumerate(j["bufferViews"]):
            d = raw if k == acc["bufferView"] else bytes(b[bin0 + v.get("byteOffset", 0): bin0 + v.get("byteOffset", 0) + v["byteLength"]])
            v["byteOffset"] = off; v["byteLength"] = len(d); d += b"\0" * (-len(d) % 4); chunks.append(d); off += len(d)
        acc["count"] = int(new.size); bin_ = b"".join(chunks); j["buffers"][0]["byteLength"] = len(bin_)
        js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
        out = struct.pack("<4sII", b"glTF", 2, 20 + len(js) + 8 + len(bin_)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(bin_), b"BIN\0") + bin_
    open(dst + ".glb", "wb").write(out)
    z2 = dict(z); z2["tri"] = new.astype(z["tri"].dtype).reshape(z["tri"].shape if cut is None else (-1, 3)); np.savez(dst + ".npz", **z2)
    # read back what was written
    zb = np.load(dst + ".npz"); bb = open(dst + ".glb", "rb").read(); jb, bo, _ = glb_parts(bb); ab = jb["accessors"][jb["meshes"][0]["primitives"][0]["indices"]]; vb = jb["bufferViews"][ab["bufferView"]]
    got = np.frombuffer(bb[bo + vb.get("byteOffset", 0): bo + vb.get("byteOffset", 0) + ab["count"] * np.dtype(dt).itemsize], dt).reshape(-1, 3)
    same_points = all(np.array_equal(zb[k], z[k]) for k in z if k != "tri")
    views_same = all(bb[bo + jb["bufferViews"][k].get("byteOffset", 0):][:jb["bufferViews"][k]["byteLength"]] == bytes(b[bin0 + (glb_parts(open(src + ".glb", "rb").read())[0]["bufferViews"][k].get("byteOffset", 0)):][:jb["bufferViews"][k]["byteLength"]]) for k in range(len(jb["bufferViews"])) if k != ab["bufferView"])
    kept = np.delete(tri, cut, axis=0) if cut is not None else tri
    mm = float(arg.get("--mm", 0)); area = np.linalg.norm(w0, axis=1) / 2
    rec = dict(piece=stem[1:] + arg.get("--suffix", ""), points=int(len(co)), triangles=int(len(new)), trianglesBeforeTheRim=r,
               before=dict(opposedInTheBody=int(opp0[:r].sum()), opposedInTheRim=int(opp0[r:].sum()), trianglesOfTheRim=int(len(tri) - r), edgesRunTheSameWayByTwoTriangles=against_neighbours(co, tri)),
               after=dict(opposedInTheBody=int(opp1[:r].sum()), opposedInTheRim=int(opp1[r:].sum()), trianglesOfTheRim=int(len(new) - r), edgesRunTheSameWayByTwoTriangles=against_neighbours(co, new)),
               rewound=[dict(triangle=int(t), was=[int(v) for v in tri[t]], now=[int(v) for v in new[t]] if cut is None else [int(v) for v in tri[t][[0, 2, 1]]], middle=[round(float(v), 4) for v in np.asarray(co, float)[tri[t]].mean(0)],
                             **({"mm2": round(float(area[t]) * mm * mm, 2)} if mm else {})) for t in body],
               rimTrianglesLeftOut=None if cut is None else dict(behindZ=float(arg["--cutRimBehind"]), triangles=int(len(cut)), pointsLeftUnused=int(len(np.setdiff1d(np.arange(len(co)), new.ravel()))),
                                                                         numbersInTheListBefore=[int(v) for v in cut], theirPoints=[[int(v) for v in tri[t]] for t in cut]),
               readBack=dict(glbTrianglesAreTheNpz=bool(np.array_equal(got, zb["tri"].reshape(-1, 3))), everyOtherKeyOfTheNpzUnchanged=bool(same_points), everyOtherViewOfTheGlbUnchanged=bool(views_same),
                             sameTrianglesAsSetsOfPoints=bool(np.array_equal(np.sort(np.sort(kept, 1), 0), np.sort(np.sort(new, 1), 0)))),
               sha256=dict(before=dict(glb=sha(src + ".glb"), npz=sha(src + ".npz")), after=dict(glb=sha(dst + ".glb"), npz=sha(dst + ".npz"))))
    json.dump(rec, open(dst + ".rewind.json", "w"), indent=1); print(json.dumps({k: rec[k] for k in ("piece", "before", "after", "rimTrianglesLeftOut", "readBack")}))
