#!/usr/bin/env python3
"""
Carries a change of the sleeve's cloth from fresh builds into the hand files that stand, and touches nothing else.

  python3 pipeline/blender/hands/swap_cloth.py --old <a fresh build by build_hands.py as it stood>
      --new <a fresh build by build_hands.py as it is> --into public/models/hands [--parts cloth,button]

Why: the files in public/models/hands are build_hands.py's, mended after it by pipeline/hands_intake/web.py and cut
again by recut.py (pipeline/hands_intake/INTAKE.md); a fresh build does not hold those two and gives other clay
(MEASURED Dec 6, 2026: 6,398 points on the left rough hand against the standing 6,687). The cloth is not touched by
either: its points in the standing files are, byte for byte and in the same order, those of a fresh build by the
script as it stood. So a change that is only the cloth's is carried over as the cloth's points, normals and
triangles, and every other byte range of the file is copied as it lies.

The cloth is the film tier's `<side>_denim_cuff_mesh`, whole, and in the rough tier's `<side>_hand_mesh` and
`<side>_hand_shadow_mesh` the points whose `_PART` says 1 (build_hands.py, PART_NUMBER).

`--parts cloth,button` carries the cuff's brass button with the cloth (the film tier's `<side>_cuff_button_mesh`,
whole; the rough tier's points whose `_PART` says 3): the button sits on the cloth and goes where its placket goes.
It is not touched by the intake's two steps either, and the same refusals hold for it. Where this text says "the
cloth" below, read "the parts carried". The default is the cloth alone.

`--parts nails` carries the nails' plates alone (the film tier's `<side>_hand_nails_mesh`, whole; the rough tier's
points whose `_PART` says 2). MEASURED Dec 10, 2026: the nails' mesh in the standing film files is byte for byte a
fresh build's; the intake's two steps do not touch it. The same refusals hold.

The tool refuses to write when
  - the two fresh builds differ in anything but the cloth's points, normals and triangles (the change is not only
    the cloth's: it needs the intake's steps again, not this tool);
  - the standing cloth is not the old build's cloth, byte for byte (the standing file is not this script's);
  - a triangle of a cloth mesh joins cloth to something else, or the counts of points or triangles differ;
and it reads the file back after writing: every byte range but the cloth meshes' points, normals and triangles is as
it lay, the cloth's points and normals are the new build's, and every point that is not cloth is as it was.
"""
import hashlib
import json
import os
import struct
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from swap_sheets import read, view_bytes, write  # noqa: E402

PART_NUMBER = {"cloth": 1, "button": 3, "nails": 2}
FILM_MESH = {"cloth": "{side}_denim_cuff_mesh", "button": "{side}_cuff_button_mesh", "nails": "{side}_hand_nails_mesh"}
CARRIED = ["cloth"]
COMPONENT = {5120: ("i1", 1), 5121: ("u1", 1), 5122: ("<i2", 2), 5123: ("<u2", 2), 5125: ("<u4", 4), 5126: ("<f4", 4)}
PER = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def array(j, b, i):
    a = j["accessors"][i]
    dtype, size = COMPONENT[a["componentType"]]
    per = PER[a["type"]]
    v = j["bufferViews"][a["bufferView"]]
    if "byteStride" in v or a.get("byteOffset", 0) != 0 or v["byteLength"] != a["count"] * size * per:
        raise SystemExit("an accessor does not own its whole byte range; this tool does not read such a file")
    o = v.get("byteOffset", 0)
    return np.frombuffer(b[o:o + v["byteLength"]], dtype=dtype).reshape(a["count"], per).copy()


def meshes(j, b):
    out = {}
    for m in j["meshes"]:
        if len(m["primitives"]) != 1:
            raise SystemExit(f"{m['name']}: more than one primitive")
        p = m["primitives"][0]
        out[m["name"]] = {
            "attrs": {k: array(j, b, i) for k, i in p["attributes"].items()},
            "tris": array(j, b, p["indices"]).reshape(-1, 3),
            "accessors": dict(p["attributes"], indices=p["indices"]),
        }
    return out


def cloth_points(mesh, whole):
    n = len(mesh["attrs"]["POSITION"])
    if whole:
        return np.arange(n)
    if "_PART" not in mesh["attrs"]:
        raise SystemExit("a rough hand's points do not say their part")
    return np.where(np.isin(np.round(mesh["attrs"]["_PART"][:, 0]), [PART_NUMBER[p] for p in CARRIED]))[0]


def cloth_tris(mesh, points, name):
    is_cloth = np.zeros(len(mesh["attrs"]["POSITION"]), dtype=bool)
    is_cloth[points] = True
    count = is_cloth[mesh["tris"]].sum(axis=1)
    if ((count != 0) & (count != 3)).any():
        raise SystemExit(f"{name}: a triangle joins cloth to something else")
    return np.where(count == 3)[0]


def main():
    opt = {}
    a = sys.argv[1:]
    for k in range(0, len(a), 2):
        opt[a[k].lstrip("-")] = a[k + 1]
    if "parts" in opt:
        CARRIED[:] = opt["parts"].split(",")
        if CARRIED != ["nails"] and ("cloth" not in CARRIED or "nails" in CARRIED or any(p not in PART_NUMBER for p in CARRIED)):
            raise SystemExit("--parts is cloth, or cloth,button, or nails")
    for file in sorted(os.listdir(opt["into"])):
        if not file.endswith(".glb"):
            continue
        side, level = file.split("-")[0], file.split(".")[-2]
        path = os.path.join(opt["into"], file)
        sj, sb = read(path)
        oj, ob = read(os.path.join(opt["old"], file))
        nj, nb = read(os.path.join(opt["new"], file))
        if len(sj["buffers"]) != 1:
            raise SystemExit(f"{file}: more than one buffer")
        S, O, N = meshes(sj, sb), meshes(oj, ob), meshes(nj, nb)
        cloth_names = [FILM_MESH[p].format(side=side) for p in CARRIED] if level == "film" else [f"{side}_hand_mesh", f"{side}_hand_shadow_mesh"]
        for name in cloth_names:
            if name not in S or name not in O or name not in N:
                raise SystemExit(f"{file}: no mesh named {name}")
        if sorted(O) != sorted(N):
            raise SystemExit(f"{file}: the two fresh builds do not hold the same meshes")

        # 1. the two fresh builds differ in nothing but the cloth's points, normals and triangles
        for name in O:
            o, n = O[name], N[name]
            if sorted(o["attrs"]) != sorted(n["attrs"]) or o["tris"].shape != n["tris"].shape:
                raise SystemExit(f"{file}: {name} has other counts in the new build")
            is_cloth = np.zeros(len(o["attrs"]["POSITION"]), dtype=bool)
            if name in cloth_names:
                is_cloth[cloth_points(o, level == "film")] = True
            for k in o["attrs"]:
                if o["attrs"][k].shape != n["attrs"][k].shape:
                    raise SystemExit(f"{file}: {name} {k} has another count in the new build")
                differs = (o["attrs"][k] != n["attrs"][k]).any(axis=1)
                if (differs & ~is_cloth).any() or (differs.any() and k not in ("POSITION", "NORMAL")):
                    raise SystemExit(f"{file}: {name} {k} differs between the fresh builds outside the cloth's points and normals")
            if name not in cloth_names and (o["tris"] != n["tris"]).any():
                raise SystemExit(f"{file}: {name}'s triangles differ between the fresh builds")
        for key in ("nodes", "skins", "materials", "textures", "samplers", "scenes"):
            if json.dumps(oj.get(key), sort_keys=True) != json.dumps(nj.get(key), sort_keys=True):
                raise SystemExit(f"{file}: the fresh builds differ in {key}")

        views = [bytes(view_bytes(sj, sb, i)) for i in range(len(sj["bufferViews"]))]
        before = [hashlib.sha256(v).hexdigest() for v in views]
        may_change = set()
        said = []
        for name in cloth_names:
            s, o, n = S[name], O[name], N[name]
            whole = level == "film"
            cs, co, cn = cloth_points(s, whole), cloth_points(o, whole), cloth_points(n, whole)
            if len(cs) != len(co) or len(co) != len(cn):
                raise SystemExit(f"{file}: {name}: the cloth has {len(cs)} points standing, {len(co)} old, {len(cn)} new")
            if len(cs) == 0:
                said.append(f"{name}: holds no point of {'+'.join(CARRIED)}, as it lay")
                continue
            # (the parts carried lie in the same order in all three: a point's rank among them says which point it is)
            if not whole:
                parts = [np.round(m["attrs"]["_PART"][c, 0]) for m, c in ((s, cs), (o, co), (n, cn))]
                if (parts[0] != parts[1]).any() or (parts[1] != parts[2]).any():
                    raise SystemExit(f"{file}: {name}: the parts carried do not lie in the same order in the three files")
            # 2. the standing cloth is the old build's, byte for byte and in the same order
            for k in s["attrs"]:
                if k not in o["attrs"] or s["attrs"][k][cs].tobytes() != o["attrs"][k][co].tobytes():
                    raise SystemExit(f"{file}: {name}: the standing cloth's {k} is not the old build's")
            ts, to, tn = cloth_tris(s, cs, name), cloth_tris(o, co, name), cloth_tris(n, cn, name)
            if len(ts) != len(tn) or len(to) != len(tn):
                raise SystemExit(f"{file}: {name}: the cloth has {len(ts)} triangles standing, {len(to)} old, {len(tn)} new")
            rank_of_new = np.full(len(n["attrs"]["POSITION"]), -1, dtype=np.int64)
            rank_of_new[cn] = np.arange(len(cn))
            rank_of_old = np.full(len(o["attrs"]["POSITION"]), -1, dtype=np.int64)
            rank_of_old[co] = np.arange(len(co))
            # the standing triangles are the old build's too, point for point by rank
            if (cs[rank_of_old[o["tris"][to]]] != s["tris"][ts]).any():
                raise SystemExit(f"{file}: {name}: the standing cloth's triangles are not the old build's")
            # 3. carry: points, normals, triangles
            moved = int(((s["attrs"]["POSITION"][cs] != n["attrs"]["POSITION"][cn]).any(axis=1)).sum())
            far = float(np.abs(s["attrs"]["POSITION"][cs] - n["attrs"]["POSITION"][cn]).max())
            new_pos = s["attrs"]["POSITION"].copy()
            new_pos[cs] = n["attrs"]["POSITION"][cn]
            new_nrm = s["attrs"]["NORMAL"].copy()
            new_nrm[cs] = n["attrs"]["NORMAL"][cn]
            new_tris = s["tris"].copy()
            new_tris[ts] = cs[rank_of_new[n["tris"][tn]]].astype(new_tris.dtype)
            turned = int((new_tris[ts] != s["tris"][ts]).any(axis=1).sum())
            acc = s["accessors"]
            for key, data in (("POSITION", new_pos), ("NORMAL", new_nrm), ("indices", new_tris.reshape(-1, 1))):
                view = sj["accessors"][acc[key]]["bufferView"]
                users = [i for i, x in enumerate(sj["accessors"]) if x.get("bufferView") == view]
                if users != [acc[key]]:
                    raise SystemExit(f"{file}: {name}: {key}'s bytes are shared with another accessor")
                if len(data.tobytes()) != len(views[view]):
                    raise SystemExit(f"{file}: {name}: {key} would change its length")
                views[view] = data.tobytes()
                may_change.add(view)
            pa = sj["accessors"][acc["POSITION"]]
            pa["min"] = [float(x) for x in new_pos.min(axis=0)]
            pa["max"] = [float(x) for x in new_pos.max(axis=0)]
            said.append(f"{name}: {len(cs)} carried points ({'+'.join(CARRIED)}) of {len(new_pos)}, {moved} moved (the farthest {far * 1000:.2f} mm), "
                        f"{len(ts)} cloth triangles of {len(new_tris)}, {turned} laid the other way across their quad")

        was_bytes = os.path.getsize(path)
        total = write(path, sj, views)
        # 4. read back
        j2, b2 = read(path)
        after = [hashlib.sha256(view_bytes(j2, b2, i)).hexdigest() for i in range(len(j2["bufferViews"]))]
        changed = {i for i in range(len(before)) if before[i] != after[i]}
        if not changed <= may_change:
            raise SystemExit(f"{file}: a byte range that is not the cloth's changed: {sorted(changed - may_change)}")
        back = meshes(j2, b2)
        for name in back:
            s, r = S[name], back[name]
            if name not in cloth_names:
                continue
            whole = level == "film"
            cs, cn = cloth_points(s, whole), cloth_points(N[name], whole)
            rest = np.ones(len(s["attrs"]["POSITION"]), dtype=bool)
            rest[cs] = False
            for k in ("POSITION", "NORMAL"):
                if r["attrs"][k][cs].tobytes() != N[name]["attrs"][k][cn].tobytes():
                    raise SystemExit(f"{file}: {name}: the cloth's {k} read back is not the new build's")
                if r["attrs"][k][rest].tobytes() != s["attrs"][k][rest].tobytes():
                    raise SystemExit(f"{file}: {name}: a point that is not cloth moved")
        if total != was_bytes:
            manifest = os.path.join(opt["into"], f"build.{level}.json")
            if os.path.exists(manifest):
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
