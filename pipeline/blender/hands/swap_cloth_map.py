#!/usr/bin/env python3
"""
Carries the sleeve's cloth whole from fresh builds into the hand files that stand: its points with everything a point
holds (place, normal, picture place, part, bones and weights) and its triangles, where the number of points changes.

  python3 pipeline/blender/hands/swap_cloth_map.py --old <a fresh build by build_hands.py as it stood>
      --new <a fresh build by build_hands.py as it is> --into public/models/hands

Why a second tool beside swap_cloth.py: that one carries a change of the cloth's shape (points, normals, triangles)
and refuses when a count or a picture place differs. A change of the cloth's map does both: where the picture's strip
starts again on a ring (ruling B4473, 2) the ring's points hold two picture places, so the built file holds them
twice. The reason for carrying at all is swap_cloth.py's: the files that stand are build_hands.py's, mended after it by
pipeline/hands_intake/web.py and cut again by recut.py, and a fresh build gives other clay (MEASURED Dec 8, 2026 on
this machine: 7,212 and 7,218 triangles of clay on the rough hands of a fresh build against the standing 6,834 and
6,842). The cloth is not touched by either step.

The cloth is the film tier's `<side>_denim_cuff_mesh`, whole, and in the rough tier's `<side>_hand_mesh` and
`<side>_hand_shadow_mesh` the points whose `_PART` says 1. A picture that changes with the map is carried by
swap_sheets.py, not here.

The tool refuses to write when
  - the two fresh builds differ in anything but the cloth (any other mesh, any point or triangle of a rough hand that
    is not cloth, the bones, the materials);
  - the standing cloth is not the old build's cloth, byte for byte and in the same order, triangles too;
  - the cloth's points or its triangles do not lie in one run in a mesh, or a triangle joins cloth to something else;
and it reads the file back after writing: every byte range but the cloth meshes' own is as it lay, every point that
is not cloth holds what it held, every triangle that is not cloth joins the points it joined, and the cloth is the
new build's.
"""
import hashlib
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from swap_cloth import array, cloth_points, cloth_tris, meshes  # noqa: E402
from swap_sheets import read, view_bytes, write  # noqa: E402


def one_run(index, what):
    if len(index) == 0 or (index != np.arange(index[0], index[0] + len(index))).any():
        raise SystemExit(f"{what} do not lie in one run")
    return int(index[0]), len(index)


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

        # 1. the two fresh builds differ in nothing but the cloth
        for name in O:
            o, n = O[name], N[name]
            if sorted(o["attrs"]) != sorted(n["attrs"]):
                raise SystemExit(f"{file}: {name} holds other things a point in the new build")
            if name in cloth_names:
                co, cn = cloth_points(o, whole), cloth_points(n, whole)
                rest_o = np.ones(len(o["attrs"]["POSITION"]), dtype=bool)
                rest_o[co] = False
                rest_n = np.ones(len(n["attrs"]["POSITION"]), dtype=bool)
                rest_n[cn] = False
                for k in o["attrs"]:
                    if o["attrs"][k][rest_o].tobytes() != n["attrs"][k][rest_n].tobytes():
                        raise SystemExit(f"{file}: {name} {k} differs between the fresh builds outside the cloth")
                to, tn = cloth_tris(o, co, name), cloth_tris(n, cn, name)
                keep_o = np.ones(len(o["tris"]), dtype=bool)
                keep_o[to] = False
                keep_n = np.ones(len(n["tris"]), dtype=bool)
                keep_n[tn] = False
                rank_o, rank_n = np.cumsum(rest_o) - 1, np.cumsum(rest_n) - 1
                if rank_o[o["tris"][keep_o]].tobytes() != rank_n[n["tris"][keep_n]].tobytes():
                    raise SystemExit(f"{file}: {name}'s triangles differ between the fresh builds outside the cloth")
            else:
                for k in o["attrs"]:
                    if o["attrs"][k].tobytes() != n["attrs"][k].tobytes():
                        raise SystemExit(f"{file}: {name} {k} differs between the fresh builds")
                if o["tris"].tobytes() != n["tris"].tobytes():
                    raise SystemExit(f"{file}: {name}'s triangles differ between the fresh builds")
        for key in ("nodes", "skins", "materials", "textures", "samplers", "scenes"):
            if json.dumps(oj.get(key), sort_keys=True) != json.dumps(nj.get(key), sort_keys=True):
                raise SystemExit(f"{file}: the fresh builds differ in {key}")

        views = [bytes(view_bytes(sj, sb, i)) for i in range(len(sj["bufferViews"]))]
        before = [hashlib.sha256(v).hexdigest() for v in views]
        may_change = set()
        said = []
        laid = {}
        for name in cloth_names:
            s, o, n = S[name], O[name], N[name]
            cs, co, cn = cloth_points(s, whole), cloth_points(o, whole), cloth_points(n, whole)
            # 2. the standing cloth is the old build's, byte for byte and in the same order, triangles too
            if len(cs) != len(co):
                raise SystemExit(f"{file}: {name}: the cloth has {len(cs)} points standing, {len(co)} in the old build")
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
            # 3. carry: the cloth's run of points and its run of triangles are taken out and the new build's put in
            at, had = one_run(cs, f"{file}: {name}: the standing cloth's points")
            one_run(cn, f"{file}: {name}: the new build's cloth's points")
            t_at, t_had = one_run(ts, f"{file}: {name}: the standing cloth's triangles")
            one_run(tn, f"{file}: {name}: the new build's cloth's triangles")
            more = len(cn) - had
            acc = s["accessors"]
            new = {}
            for k in s["attrs"]:
                if s["attrs"][k].dtype != n["attrs"][k].dtype or s["attrs"][k].shape[1] != n["attrs"][k].shape[1]:
                    raise SystemExit(f"{file}: {name}: {k} is kept another way in the new build")
                new[k] = np.concatenate([s["attrs"][k][:at], n["attrs"][k][cn], s["attrs"][k][at + had:]])
            def moved(tris):  # a point after the cloth's run stands `more` places on
                return np.where(tris >= at + had, tris.astype(np.int64) + more, tris.astype(np.int64))
            cloth_new = (n["tris"][tn].astype(np.int64) - int(cn[0])) + at
            tris = np.concatenate([moved(s["tris"][:t_at]), cloth_new, moved(s["tris"][t_at + t_had:])])
            if tris.max() >= len(new["POSITION"]) or tris.max() > np.iinfo(s["tris"].dtype).max:
                raise SystemExit(f"{file}: {name}: a triangle names a point the file cannot hold")
            new["indices"] = tris.astype(s["tris"].dtype).reshape(-1, 1)
            for key, data in new.items():
                accessor = sj["accessors"][acc[key]]
                view = accessor["bufferView"]
                users = [i for i, x in enumerate(sj["accessors"]) if x.get("bufferView") == view]
                if users != [acc[key]]:
                    raise SystemExit(f"{file}: {name}: {key}'s bytes are shared with another accessor")
                views[view] = data.tobytes()
                may_change.add(view)
                accessor["count"] = int(data.shape[0])
                if "min" in accessor and key != "indices":
                    accessor["min"] = [float(x) for x in data.min(axis=0)]
                    accessor["max"] = [float(x) for x in data.max(axis=0)]
                elif "min" in accessor:
                    accessor["min"], accessor["max"] = [int(data.min())], [int(data.max())]
            uv_moved = "TEXCOORD_0" in s["attrs"]
            laid[name] = (at, had, len(cn), t_at, t_had, len(tn))
            said.append(f"{name}: the cloth's {had} points to {len(cn)} (of {len(s['attrs']['POSITION'])} to {len(new['POSITION'])}), "
                        f"its {t_had} triangles to {len(tn)} (of {len(s['tris'])} to {len(tris)})" + ("" if uv_moved else ", no picture places"))

        was_bytes = os.path.getsize(path)
        total = write(path, sj, views)
        # 4. read back
        j2, b2 = read(path)
        after = [hashlib.sha256(view_bytes(j2, b2, i)).hexdigest() for i in range(len(j2["bufferViews"]))]
        changed = {i for i in range(len(before)) if before[i] != after[i]}
        if not changed <= may_change:
            raise SystemExit(f"{file}: a byte range that is not the cloth's changed: {sorted(changed - may_change)}")
        back = meshes(j2, b2)
        for name in cloth_names:
            s, r, n = S[name], back[name], N[name]
            at, had, has, t_at, t_had, t_has = laid[name]
            cn, tn = cloth_points(n, whole), cloth_tris(n, cloth_points(n, whole), name)
            cr = cloth_points(r, whole)
            if len(cr) != has or cr[0] != at:
                raise SystemExit(f"{file}: {name}: the cloth read back is not where it was put")
            for k in s["attrs"]:
                if r["attrs"][k][cr].tobytes() != n["attrs"][k][cn].tobytes():
                    raise SystemExit(f"{file}: {name}: the cloth's {k} read back is not the new build's")
                if r["attrs"][k][:at].tobytes() != s["attrs"][k][:at].tobytes() or r["attrs"][k][at + has:].tobytes() != s["attrs"][k][at + had:].tobytes():
                    raise SystemExit(f"{file}: {name}: a point that is not cloth holds another {k}")
            # a triangle that is not cloth joins the same points: by what they hold, not by their number
            for part_s, part_r in ((s["tris"][:t_at], r["tris"][:t_at]), (s["tris"][t_at + t_had:], r["tris"][t_at + t_has:])):
                if s["attrs"]["POSITION"][part_s].tobytes() != r["attrs"]["POSITION"][part_r].tobytes():
                    raise SystemExit(f"{file}: {name}: a triangle that is not cloth joins other points")
            if r["attrs"]["POSITION"][r["tris"][t_at:t_at + t_has]].tobytes() != n["attrs"]["POSITION"][n["tris"][tn]].tobytes():
                raise SystemExit(f"{file}: {name}: the cloth's triangles read back are not the new build's")
        manifest = os.path.join(opt["into"], f"build.{level}.json")
        if total != was_bytes and os.path.exists(manifest):
            m = json.load(open(manifest))
            for hand in m["hands"]:
                if os.path.basename(hand["file"]) == file:
                    hand["bytes"] = total
                    hand["kb"] = round(total / 1024.0, 1)
            with open(manifest, "w") as f:
                json.dump(m, f, indent=2)
                f.write("\n")
        print(f"{file}: {was_bytes} to {total} bytes; {len(before) - len(changed)} of {len(before)} byte ranges as they lay; " + "; ".join(said))


if __name__ == "__main__":
    main()
