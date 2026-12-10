#!/usr/bin/env python3
"""
Carries a sleeve's cloth of OTHER COUNTS (more or fewer rings) from fresh builds into the hand files that stand, and
touches nothing else. swap_cloth.py carries a cloth whose counts stand and refuses any other; this is its twin for a
change of the cloth's rings.

  python3 pipeline/blender/hands/swap_cloth_rings.py --old <a fresh build by build_hands.py as it stood>
      --new <a fresh build by build_hands.py as it is> --into public/models/hands

Why a tool and not a fresh build: see swap_cloth.py (the standing files hold the intake's clay and its cut; the cloth
is build_hands.py's own, byte for byte, in the same order).

The cloth is the film tier's `<side>_denim_cuff_mesh`, whole, and in the rough tier's `<side>_hand_mesh` and
`<side>_hand_shadow_mesh` the points whose `_PART` says 1. In each mesh the cloth's points are one unbroken run of
the points and its triangles one unbroken run of the triangles. The new file holds, for every attribute of the mesh,
the standing points before the cloth's run, the new build's cloth, and the standing points after it; the triangles
likewise, the points after the cloth numbered on by the change of count.

The tool refuses to write when
  - the two fresh builds differ in anything but the cloth meshes' cloth (another mesh, a point that is not cloth, a
    triangle that is not cloth, a node, a skin, a material);
  - the standing cloth is not the old build's cloth, byte for byte in every attribute, or its triangles are not;
  - the cloth is not one unbroken run of a mesh's points and of its triangles, or a triangle joins cloth to
    something else, or an attribute's bytes are shared with another accessor, or a point's number would not fit
    the file's index type;
and it reads the file back after writing: every byte range that is not a cloth mesh's is as it lay, every point that
is not cloth is as it was in every attribute, the cloth is the new build's in every attribute, and the triangles that
are not cloth join the same points as before.

The counts in build.<tier>.json beside the files move by what the two fresh builds' own records differ by.
"""
import hashlib
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from swap_sheets import read, view_bytes, write  # noqa: E402
from swap_cloth import cloth_points, cloth_tris, meshes  # noqa: E402


def one_run(index, what, file, name):
    """The first and one past the last of a run of numbers that must be unbroken."""
    if len(index) == 0:
        raise SystemExit(f"{file}: {name}: no {what} of the cloth")
    if int(index[-1]) - int(index[0]) + 1 != len(index):
        raise SystemExit(f"{file}: {name}: the cloth's {what} are not one unbroken run")
    return int(index[0]), int(index[-1]) + 1


def main():
    opt = {}
    a = sys.argv[1:]
    for k in range(0, len(a), 2):
        opt[a[k].lstrip("-")] = a[k + 1]
    for file in sorted(os.listdir(opt["into"])):
        if not file.endswith(".glb"):
            continue
        side, level = file.split("-")[0], file.split(".")[-2]
        whole = level == "film"
        path = os.path.join(opt["into"], file)
        sj, sb = read(path)
        oj, ob = read(os.path.join(opt["old"], file))
        nj, nb = read(os.path.join(opt["new"], file))
        if len(sj["buffers"]) != 1:
            raise SystemExit(f"{file}: more than one buffer")
        S, O, N = meshes(sj, sb), meshes(oj, ob), meshes(nj, nb)
        cloth_names = [f"{side}_denim_cuff_mesh"] if whole else [f"{side}_hand_mesh", f"{side}_hand_shadow_mesh"]
        for name in cloth_names:
            if name not in S or name not in O or name not in N:
                raise SystemExit(f"{file}: no mesh named {name}")
        if sorted(O) != sorted(N):
            raise SystemExit(f"{file}: the two fresh builds do not hold the same meshes")

        # 1. the two fresh builds differ in nothing but the cloth meshes' cloth
        for name in O:
            o, n = O[name], N[name]
            if sorted(o["attrs"]) != sorted(n["attrs"]):
                raise SystemExit(f"{file}: {name} holds other attributes in the new build")
            if name not in cloth_names:
                for k in o["attrs"]:
                    if o["attrs"][k].tobytes() != n["attrs"][k].tobytes():
                        raise SystemExit(f"{file}: {name} {k} differs between the fresh builds")
                if o["tris"].tobytes() != n["tris"].tobytes():
                    raise SystemExit(f"{file}: {name}'s triangles differ between the fresh builds")
                continue
            co, cn = cloth_points(o, whole), cloth_points(n, whole)
            ro = np.ones(len(o["attrs"]["POSITION"]), dtype=bool)
            ro[co] = False
            rn = np.ones(len(n["attrs"]["POSITION"]), dtype=bool)
            rn[cn] = False
            for k in o["attrs"]:
                if o["attrs"][k].dtype != n["attrs"][k].dtype or o["attrs"][k][ro].tobytes() != n["attrs"][k][rn].tobytes():
                    raise SystemExit(f"{file}: {name} {k} differs between the fresh builds outside the cloth")
            to, tn = cloth_tris(o, co, name), cloth_tris(n, cn, name)
            keep_o = np.ones(len(o["tris"]), dtype=bool)
            keep_o[to] = False
            keep_n = np.ones(len(n["tris"]), dtype=bool)
            keep_n[tn] = False
            if (np.cumsum(ro)[o["tris"][keep_o]] != np.cumsum(rn)[n["tris"][keep_n]]).any() or keep_o.sum() != keep_n.sum():
                raise SystemExit(f"{file}: {name}: a triangle that is not cloth differs between the fresh builds")
        for key in ("nodes", "skins", "materials", "textures", "samplers", "scenes"):
            if json.dumps(oj.get(key), sort_keys=True) != json.dumps(nj.get(key), sort_keys=True):
                raise SystemExit(f"{file}: the fresh builds differ in {key}")

        views = [bytes(view_bytes(sj, sb, i)) for i in range(len(sj["bufferViews"]))]
        before = [hashlib.sha256(v).hexdigest() for v in views]
        may_change = set()
        said = []
        plan = {}
        for name in cloth_names:
            s, o, n = S[name], O[name], N[name]
            cs, co, cn = cloth_points(s, whole), cloth_points(o, whole), cloth_points(n, whole)
            if len(cs) != len(co):
                raise SystemExit(f"{file}: {name}: the cloth has {len(cs)} points standing, {len(co)} in the old build")
            # 2. the standing cloth is the old build's, byte for byte and in the same order, in every attribute
            for k in s["attrs"]:
                if k not in o["attrs"] or s["attrs"][k][cs].tobytes() != o["attrs"][k][co].tobytes():
                    raise SystemExit(f"{file}: {name}: the standing cloth's {k} is not the old build's")
            ts, to, tn = cloth_tris(s, cs, name), cloth_tris(o, co, name), cloth_tris(n, cn, name)
            if len(ts) != len(to):
                raise SystemExit(f"{file}: {name}: the cloth has {len(ts)} triangles standing, {len(to)} in the old build")
            rank_of_old = np.full(len(o["attrs"]["POSITION"]), -1, dtype=np.int64)
            rank_of_old[co] = np.arange(len(co))
            if (cs[rank_of_old[o["tris"][to]]] != s["tris"][ts]).any():
                raise SystemExit(f"{file}: {name}: the standing cloth's triangles are not the old build's")
            # 3. carry: every attribute of the cloth's points, and its triangles
            c0, c1 = one_run(cs, "points", file, name)
            t0, t1 = one_run(ts, "triangles", file, name)
            one_run(cn, "points in the new build", file, name)
            one_run(tn, "triangles in the new build", file, name)
            by = len(cn) - len(cs)
            rank_of_new = np.full(len(n["attrs"]["POSITION"]), -1, dtype=np.int64)
            rank_of_new[cn] = np.arange(len(cn))
            acc = s["accessors"]
            new_attrs = {}
            for k in s["attrs"]:
                if s["attrs"][k].dtype != n["attrs"][k].dtype or s["attrs"][k].shape[1] != n["attrs"][k].shape[1]:
                    raise SystemExit(f"{file}: {name}: {k} is of another kind in the new build")
                new_attrs[k] = np.concatenate([s["attrs"][k][:c0], n["attrs"][k][cn], s["attrs"][k][c1:]])
            count = len(new_attrs["POSITION"])
            on = lambda t: np.where(t >= c1, t.astype(np.int64) + by, t.astype(np.int64))  # noqa: E731
            new_tris = np.concatenate([on(s["tris"][:t0]), rank_of_new[n["tris"][tn]] + c0, on(s["tris"][t1:])])
            if new_tris.min() < 0 or new_tris.max() >= count or count - 1 > np.iinfo(s["tris"].dtype).max:
                raise SystemExit(f"{file}: {name}: a point's number does not fit the file's index type")
            new_tris = new_tris.astype(s["tris"].dtype)
            for key, data in list(new_attrs.items()) + [("indices", new_tris.reshape(-1, 1))]:
                view = sj["accessors"][acc[key]]["bufferView"]
                users = [i for i, x in enumerate(sj["accessors"]) if x.get("bufferView") == view]
                if users != [acc[key]]:
                    raise SystemExit(f"{file}: {name}: {key}'s bytes are shared with another accessor")
                views[view] = data.tobytes()
                sj["accessors"][acc[key]]["count"] = int(len(data))
                may_change.add(view)
            pa = sj["accessors"][acc["POSITION"]]
            pa["min"] = [float(x) for x in new_attrs["POSITION"].min(axis=0)]
            pa["max"] = [float(x) for x in new_attrs["POSITION"].max(axis=0)]
            plan[name] = (c0, c1, t0, t1, by, len(cn), len(tn))
            said.append(f"{name}: the cloth {len(cs)} points to {len(cn)} and {len(ts)} triangles to {len(tn)}; "
                        f"the mesh {len(s['attrs']['POSITION'])} points to {count} and {len(s['tris'])} triangles to {len(new_tris)}")

        was_bytes = os.path.getsize(path)
        total = write(path, sj, views)
        # 4. read back
        j2, b2 = read(path)
        after = [hashlib.sha256(view_bytes(j2, b2, i)).hexdigest() for i in range(len(j2["bufferViews"]))]
        changed = {i for i in range(len(before)) if before[i] != after[i]}
        if not changed <= may_change:
            raise SystemExit(f"{file}: a byte range that is not the cloth meshes' changed: {sorted(changed - may_change)}")
        back = meshes(j2, b2)
        if sorted(back) != sorted(S):
            raise SystemExit(f"{file}: the meshes read back are not the standing file's")
        for name in cloth_names:
            s, r, n = S[name], back[name], N[name]
            c0, c1, t0, t1, by, points, tris = plan[name]
            cn = cloth_points(n, whole)
            tn = cloth_tris(n, cn, name)
            for k in s["attrs"]:
                if r["attrs"][k][:c0].tobytes() != s["attrs"][k][:c0].tobytes() or r["attrs"][k][c0 + points:].tobytes() != s["attrs"][k][c1:].tobytes():
                    raise SystemExit(f"{file}: {name}: a point that is not cloth changed in {k}")
                if r["attrs"][k][c0:c0 + points].tobytes() != n["attrs"][k][cn].tobytes():
                    raise SystemExit(f"{file}: {name}: the cloth's {k} read back is not the new build's")
            back_to = lambda t: np.where(t >= c0 + points, t.astype(np.int64) - by, t.astype(np.int64))  # noqa: E731
            if (back_to(r["tris"][:t0]) != s["tris"][:t0]).any() or (back_to(r["tris"][t0 + tris:]) != s["tris"][t1:]).any():
                raise SystemExit(f"{file}: {name}: a triangle that is not cloth joins other points than before")
            if (r["tris"][t0:t0 + tris] - c0 != (n["tris"][tn] - int(cn[0]))).any():
                raise SystemExit(f"{file}: {name}: the cloth's triangles read back are not the new build's")

        # 5. the record beside the files: its counts move by what the two fresh builds' own records differ by
        manifest = os.path.join(opt["into"], f"build.{level}.json")
        m = json.load(open(manifest))
        mo = json.load(open(os.path.join(opt["old"], f"build.{level}.json")))
        mn = json.load(open(os.path.join(opt["new"], f"build.{level}.json")))
        by_file = lambda rec: next(h for h in rec["hands"] if os.path.basename(h["file"]) == file)  # noqa: E731
        hand, ho, hn = by_file(m), by_file(mo), by_file(mn)
        hand["bytes"] = total
        hand["kb"] = round(total / 1024.0, 1)
        hand["totalTris"] += hn["totalTris"] - ho["totalTris"]
        for group in ("perMesh", "parts"):
            if not hand.get(group):
                continue
            if sorted(ho[group]) != sorted(hn[group]):
                raise SystemExit(f"{file}: the fresh builds' records differ in the names of {group}")
            for key in hand[group]:
                if isinstance(hand[group][key], dict):
                    for field in hand[group][key]:
                        hand[group][key][field] += hn[group][key][field] - ho[group][key][field]
                else:
                    hand[group][key] += hn[group][key] - ho[group][key]
        with open(manifest, "w") as f:
            json.dump(m, f, indent=2)
            f.write("\n")
        print(f"{file}: {was_bytes} to {total} bytes; {len(before) - len(changed)} of {len(before)} byte ranges as they lay; " + "; ".join(said))


if __name__ == "__main__":
    main()
