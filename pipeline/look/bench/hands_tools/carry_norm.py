# A carry of hands_unit_twentyfive's for the rim trial (scratch 715dcc3f), committed beside it by ruling B5756 (2): the nails' NORMALS alone from a fresh build into
# the standing file. Where the fresh build orders the nails' points otherwise, each point is found by its place and its
# place on the picture (the pairs are one to one or the carry stops). Nothing but NORMAL bytes is written.
#   python3 carry_norm.py OLD_DIR NEW_DIR INTO_DIR   (OLD = the fresh build of what stands; it must match INTO)
import json, struct, sys, os
import numpy as np
def load(p):
    b = bytearray(open(p, "rb").read()); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(bytes(b[20:20 + n])); o = 20 + n; return b, j, o + 8
def span(j, i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; assert "byteStride" not in v or v["byteStride"] in (None, 0, {"VEC3": 12, "VEC2": 8}.get(a["type"]))
    n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]; dt = {5126: "<f4", 5123: "<u2", 5125: "<u4", 5121: "u1"}[a["componentType"]]
    return v.get("byteOffset", 0) + a.get("byteOffset", 0), a["count"], n, dt
def get(b, base, j, i):
    o, c, n, dt = span(j, i); return np.frombuffer(bytes(b[base + o: base + o + c * n * np.dtype(dt).itemsize]), dt).reshape(c, n)
old, new, into = sys.argv[1:4]
for f in sorted(x for x in os.listdir(new) if x.endswith(".glb")):
    bo, jo, so = load(f"{old}/{f}"); bn, jn, sn = load(f"{new}/{f}"); bi, ji, si = load(f"{into}/{f}"); wrote = 0; moved = 0
    assert [m["name"] for m in jn["meshes"]] == [m["name"] for m in ji["meshes"]] == [m["name"] for m in jo["meshes"]]
    for mo, mn, mi in zip(jo["meshes"], jn["meshes"], ji["meshes"]):
        for po, pn, pi in zip(mo["primitives"], mn["primitives"], mi["primitives"]):
            Ao, An, Ai = po["attributes"], pn["attributes"], pi["attributes"]
            if "TEXCOORD_0" not in An: continue
            Po, Uo, No = (get(bo, so, jo, Ao[k]) for k in ("POSITION", "TEXCOORD_0", "NORMAL")); Pn, Un, Nn = (get(bn, sn, jn, An[k]) for k in ("POSITION", "TEXCOORD_0", "NORMAL")); Pi, Ui, Ni = (get(bi, si, ji, Ai[k]) for k in ("POSITION", "TEXCOORD_0", "NORMAL"))
            if len(Pn) == len(Po) and np.array_equal(Pn, Po) and np.array_equal(Un, Uo) and np.array_equal(Nn, No): continue
            assert len(Po) == len(Pn) and ("_PART" in Ai or len(Pi) == len(Po)), (mn["name"], len(Pi), len(Po), len(Pn))
            part = get(bi, si, ji, Ai["_PART"]).ravel() if "_PART" in Ai else None; partn = get(bn, sn, jn, An["_PART"]).ravel() if "_PART" in An else None
            if part is not None:
                parto = get(bo, so, jo, Ao["_PART"]).ravel(); nl = part == 2; nlo = parto == 2; nln = partn == 2; assert nl.sum() == nlo.sum() == nln.sum() and np.array_equal(nlo, nln), mn["name"] + ": the nails' points sit elsewhere"
                assert np.array_equal(Pi[nl], Po[nlo]) and np.array_equal(Ui[nl], Uo[nlo]) and np.array_equal(Ni[nl], No[nlo]), mn["name"] + ": the standing nails are not the old fresh build's"
                assert np.array_equal(Pn[~nln], Po[~nlo]) and np.abs(Nn[~nln] - No[~nlo]).max() < 1e-3 and np.array_equal(Un[~nln], Uo[~nlo]), mn["name"] + ": the fresh builds differ outside the nails"
                print(f"{f}: outside the nails the fresh builds' normals differ at {int((np.abs(Nn[~nln] - No[~nlo]).max(1) > 0).sum())} points by at most {np.abs(Nn[~nln] - No[~nlo]).max():.1e} (not carried)")
                full = Ni.copy(); idx = np.where(nl)[0]; Pi, Ui, Ni, Pn, Un, Nn = Pi[nl], Ui[nl], Ni[nl], Pn[nln], Un[nln], Nn[nln]; part = partn = None
            else:
                assert "nails" in mn["name"], mn["name"] + ": the fresh builds differ on a mesh that is not the nails'"
                assert np.array_equal(Pi, Po) and np.array_equal(Ui, Uo) and np.array_equal(Ni, No), mn["name"] + ": the standing file is not the old fresh build here"
                full = None
            key = lambda P, U, pt: [tuple(np.round(np.r_[p, u], 6)) + ((int(pt[i]),) if pt is not None else ()) for i, (p, u) in enumerate(zip(P, U))]
            ki, kn = key(Pi, Ui, part), key(Pn, Un, partn)
            if np.array_equal(Pn, Pi) and np.array_equal(Un, Ui): out = Nn.copy(); how = "same order"
            else:
                where = {}
                for i, k in enumerate(kn): where.setdefault(k, []).append(i)
                out = Ni.copy(); amb = 0
                for i, k in enumerate(ki):
                    c = where.get(k); assert c, (mn["name"], "a point of the standing file is not in the fresh build", k)
                    if len(c) == 1: out[i] = Nn[c[0]]
                    else:
                        ns = Nn[c]; d = np.linalg.norm(ns - Ni[i], axis=1)
                        if d.min() > 1e-6: amb += 1
                        out[i] = ns[int(np.argmin(d))]
                how = f"found by place and picture place, {amb} of them among twins that all differ"
            ch = np.where(np.abs(out - Ni).max(axis=1) > 0)[0]
            if full is not None: full[idx] = out; towrite = full
            else: towrite = out
            o, c, n, dt = span(ji, Ai["NORMAL"]); assert c == len(towrite); bi[si + o: si + o + c * 12] = towrite.astype("<f4").tobytes(); wrote += 1; moved += len(ch)
            print(f"{f}: {mn['name']}: {len(ch)} of {len(Pi)} points take a new normal ({how}); largest turn {np.degrees(np.arccos(np.clip((out[ch] * Ni[ch]).sum(1), -1, 1))).max():.1f} degrees")
    if wrote: open(f"{into}/{f}", "wb").write(bytes(bi))
    else: print(f"{f}: nothing differs")
