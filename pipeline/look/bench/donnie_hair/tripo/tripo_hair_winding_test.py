"""Test (B1081 (1)): no body triangle of a hair piece has a winding that opposes its points' normals; the rim's are counted apart.

    python3 tripo_hair_winding_test.py [--pieces <folder> --out <json>]

First a made-up shell (an octahedron with two triangles wound the wrong way, and a rim strip) to show the count finds them and the
re-winding clears them. Then, with --pieces, the six pieces by name (donnie, vince, sal; film, rough): npz and glb hold the same triangles,
0 opposed in the body, the rim's opposed count named. The pieces are not in git, so without --pieces only the made-up shell is tested.
Exit 1 on any failure. Needs numpy only.
"""
import sys, os, json, struct, hashlib
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tripo_hair_rewind import opposed, rewind, glb_parts

fails = []


def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what); fails.append(what) if not ok else None


co = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float); no = co.copy()
tri = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]])
check(int(opposed(co, no, tri)[0].sum()) == 0, "made-up shell: none opposed as made")
bad = tri.copy(); bad[[1, 6]] = bad[[1, 6]][:, [0, 2, 1]]; bad = np.r_[bad, [[0, 4, 2]]]   # the last stands for a rim triangle, opposed
check(np.flatnonzero(opposed(co, no, bad)[0]).tolist() == [1, 6, 8], "made-up shell: the two turned body triangles and the rim's one are found")
new, body, rim = rewind(co, no, bad, 8)
check(body.tolist() == [1, 6] and rim == 1 and np.array_equal(new[:8], tri) and np.array_equal(new[8], bad[8]), "made-up shell: re-winding clears the body's two, leaves the rim's one, moves nothing else")

a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); rows = {}
if "--pieces" in arg:
    for name in ("donnie", "vince", "sal"):
        for tier in ("film", "rough"):
            p = "%s/%s_hair.%s" % (arg["--pieces"], name, tier); z = np.load(p + ".npz"); t = z["tri"].reshape(-1, 3); r = int(z["trianglesBeforeTheRim"]); opp, _ = opposed(z["co"], z["no"], t)
            b = open(p + ".glb", "rb").read(); j, bo, _ = glb_parts(b); pr = j["meshes"][0]["primitives"][0]; ac = j["accessors"][pr["indices"]]; v = j["bufferViews"][ac["bufferView"]]; dt = {5123: "<u2", 5125: "<u4"}[ac["componentType"]]
            g = np.frombuffer(b[bo + v.get("byteOffset", 0):][:ac["count"] * np.dtype(dt).itemsize], dt).reshape(-1, 3)
            pa = j["accessors"][pr["attributes"]["POSITION"]]; pv = j["bufferViews"][pa["bufferView"]]; gp = np.frombuffer(b[bo + pv.get("byteOffset", 0):][:pa["count"] * 12], "<f4").reshape(-1, 3)
            na = j["accessors"][pr["attributes"]["NORMAL"]]; nv = j["bufferViews"][na["bufferView"]]; gn = np.frombuffer(b[bo + nv.get("byteOffset", 0):][:na["count"] * 12], "<f4").reshape(-1, 3)
            gopp, _ = opposed(gp, gn, g)
            check(np.array_equal(g, t), "%s %s: the glb's triangles are the npz's" % (name, tier))
            check(int(opp[:r].sum()) == 0 and int(gopp[:r].sum()) == 0, "%s %s: 0 opposed triangles in the body of %d (npz and glb)" % (name, tier, r))
            rows[name + "." + tier] = dict(trianglesOfTheBody=r, opposedInTheBody=int(opp[:r].sum()), trianglesOfTheRim=int(len(t) - r), opposedInTheRim_notChanged=int(opp[r:].sum()),
                                           sha256=dict(glb=hashlib.sha256(b).hexdigest(), npz=hashlib.sha256(open(p + ".npz", "rb").read()).hexdigest()))
            print("     %s %s: rim %d triangles, %d of them opposed (the turned-in half, left as it is)" % (name, tier, len(t) - r, int(opp[r:].sum())))
    if "--out" in arg: json.dump(dict(what="B1081 (1): windings against the points' normals, each piece as it stands in --pieces", failures=fails, pieces=rows), open(arg["--out"], "w"), indent=1)
print("FAILED %d" % len(fails) if fails else "PASSED"); sys.exit(1 if fails else 0)
