"""The two rows of teeth as draws of their own, named teeth_upper and teeth_lower (B2348 (5), lead, Dec 7, 2026).

Those two names are the page's handle on a head file (tests/faces.donnie-laugh-mouth.test.ts reads them). The fitter
keeps the whole piece inside the one draw `head` and tells its parts apart by `_PART`; this step takes the triangles
whose three points are all marked 1 (upper teeth) or all marked 2 (lower teeth) out of `head` and lays them in two
draws beside it, under the same parent, each with the points it uses, the shapes that move any of them (by name, in
the mesh's own extras.targetNames) and a material of its own, a copy of the head's under the name `teethMaterial`.
A material of their own because the page lays its skin grade on the head's material object (src/world/lights.ts,
"world.lights:headSkinGrade", tags meshes named head): a shared one would carry the grade onto the teeth.
The two draws cast no shadow (extras.castShadow false). Every other byte of the head's draw is kept: its other triangles in their order, its points less those only the
teeth used, its shapes.

  python3 pipeline/mouth/teeth_nodes.py <in.glb> <out.glb> [--material donnie_clay_teeth] [--report out.json]
Prints one line of JSON.
"""
import argparse, copy, json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
import glbio

NAMES = {1: "teeth_upper", 2: "teeth_lower"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out"); ap.add_argument("--material", default="donnie_clay_teeth"); ap.add_argument("--report", default=None); ap.add_argument("--one", default=None, help="SCRATCH td1 (B5862 (3)): lay the two rows as ONE draw of this name; off, the tool writes what it writes without the knob")
    a = ap.parse_args()
    g, b = glbio.load(a.src); rw = glbio.Rewriter(g, b)
    for nm in NAMES.values():
        assert glbio.node_of(g, nm)[1] is None, f"{a.src} holds a node named {nm} already"
    hi, hn = glbio.node_of(g, "head"); mesh = g["meshes"][hn["mesh"]]; prim = mesh["primitives"][0]
    assert len(mesh["primitives"]) == 1 and "_PART" in prim["attributes"], "the head's draw is one primitive with _PART"
    types = {k: dict(g["accessors"][v]) for k, v in prim["attributes"].items()}
    raw = {k: glbio.acc(g, b, v) for k, v in prim["attributes"].items()}
    F = glbio.acc(g, b, prim["indices"]).reshape(-1, 3).astype(np.int64); it_head = g["accessors"][prim["indices"]]["componentType"]
    part = np.round(glbio.as_float(g, prim["attributes"]["_PART"], raw["_PART"])[:, 0]).astype(int)
    names = list(mesh.get("extras", {}).get("targetNames", []))
    targets = prim.get("targets", [])
    assert all("POSITION" in t and set(t) <= {"POSITION", "NORMAL"} for t in targets), "a head whose shapes carry more than POSITION and NORMAL is not handled"
    shapes = [glbio.acc(g, b, t["POSITION"]).astype(np.float32) for t in targets]
    # A shape's NORMAL (a step added to the rest normal; B4644, Donnie's second's find of Dec 8, 2026): where any shape of the
    # head's draw carries one, the head's draw keeps each shape's rows at the points it keeps (a shape without one gets rows
    # of 0, so that every shape of the draw carries the same two), and the two teeth draws carry POSITION alone, as before:
    # fit_mouth.py gives the piece's points a NORMAL row of 0, and this stops where a tooth's point has another. A head
    # whose shapes carry POSITION alone takes no line of this and is written byte for byte as before.
    shape_normals = [glbio.shape_normal(g, b, t["NORMAL"]).astype(np.float32) if "NORMAL" in t else None for t in targets] if any("NORMAL" in t for t in targets) else None
    assert len(names) == len(shapes)
    parent = next(n for n in g["nodes"] if hi in n.get("children", []))
    mat = copy.deepcopy(g["materials"][prim["material"]]); mat["name"] = a.material
    g["materials"].append(mat); mat_i = len(g["materials"]) - 1
    tp = part[F]; gone = np.zeros(len(F), bool)
    report = {"in": Path(a.src).name, "head": {"trianglesBefore": int(len(F)), "pointsBefore": int(len(part))}, "material": a.material}
    new = []
    for k, nm in NAMES.items():
        mine = (tp == k).all(1); mixed = (tp == k).any(1) & ~mine
        rows = np.unique(F[mine]); remap = -np.ones(len(part), np.int64); remap[rows] = np.arange(len(rows))
        moving = [i for i, d in enumerate(shapes) if np.abs(d[rows]).max() > 1e-9]
        new.append((nm, rows, remap[F[mine]], moving))
        gone |= mine
        report[nm] = {"triangles": int(mine.sum()), "points": int(len(rows)), "shapes": len(moving), "trianglesLeftInTheHeadWithOnlySomeOfTheirPointsMarked": int(mixed.sum())}
    rw.drop_prim(prim)
    keptF = F[~gone]; rows = np.unique(keptF); remap = -np.ones(len(part), np.int64); remap[rows] = np.arange(len(rows))

    def lay(attrs_of, rows_, F_, shape_ids, keep_part, head_shapes=None):
        head_shapes = keep_part if head_shapes is None else head_shapes
        out = {}
        for key, arr in raw.items():
            if key == "_PART" and not keep_part:
                continue
            o = types[key]
            av = arr[rows_]
            acc = {"bufferView": rw._view(np.ascontiguousarray(av).tobytes(), 34962), "componentType": o["componentType"], "count": int(len(av)), "type": o["type"]}
            if o.get("normalized"):
                acc["normalized"] = True
            if key == "POSITION":
                acc["min"] = [float(x) for x in av.min(0)]; acc["max"] = [float(x) for x in av.max(0)]
            g["accessors"].append(acc); out[key] = len(g["accessors"]) - 1
        it = 5125 if len(rows_) > 65535 else (5123 if it_head == 5121 else it_head)
        p = {"attributes": out, "indices": rw.add(F_.reshape(-1, 1), "SCALAR", it, target=34963), "material": attrs_of}
        if shape_ids:
            p["targets"] = [{"POSITION": rw.add_shape(shapes[i][rows_])} for i in shape_ids]
            if shape_normals is not None and head_shapes:
                for t_, i in zip(p["targets"], shape_ids):
                    t_["NORMAL"] = rw.add_shape(np.zeros((len(rows_), 3), np.float32) if shape_normals[i] is None else shape_normals[i][rows_])
            elif shape_normals is not None:
                assert all(shape_normals[i] is None or not np.abs(shape_normals[i][rows_]).max() > 1e-9 for i in shape_ids), "a tooth's point has a NORMAL row that is not 0"
        return p

    head_prim = lay(prim["material"], rows, remap[keptF], list(range(len(shapes))), True)
    for key in prim:
        if key not in ("attributes", "indices", "targets", "material"):
            head_prim[key] = prim[key]
    mesh["primitives"] = [head_prim]
    report["head"].update({"trianglesAfter": int(len(keptF)), "pointsAfter": int(len(rows))})
    if a.one:
        # SCRATCH td1: the upper row's points and then the lower's, each in its own order; the lower's triangles point past the upper's points;
        # every shape that moves either row, in the head's order; the mark _PART kept (1 upper, 2 lower); POSITION alone in the shapes, as the two draws
        assert glbio.node_of(g, a.one)[1] is None, f"{a.src} holds a node named {a.one} already"
        (_, r1, f1, m1), (_, r2, f2, m2) = new
        new = [(a.one, np.concatenate([r1, r2]), np.concatenate([f1, f2 + len(r1)]), sorted(set(m1) | set(m2)))]
        report["one"] = {"name": a.one, "points": int(len(r1) + len(r2)), "triangles": int(len(f1) + len(f2)), "shapes": len(new[0][3])}
    for nm, rows_, F_, moving in new:
        p = lay(mat_i, rows_, F_, moving, bool(a.one), False)
        m = {"name": nm, "primitives": [p]}
        extras = {k: v for k, v in mesh.get("extras", {}).items() if k not in ("targetNames", "mouthInside")}
        if moving:
            extras["targetNames"] = [names[i] for i in moving]; m["weights"] = [0.0] * len(moving)
        # the two rows cast no shadow of their own (the head's draw around them casts as before): the rough head casts
        # none at all (src/faces/headcast.ts names its shapes; tests/scene.men.heads.test.ts counts 0), and on film a
        # casting draw is one more draw in each lamp's pass
        extras["castShadow"] = False
        extras["by"] = "pipeline/mouth/teeth_nodes.py"
        m["extras"] = extras
        g["meshes"].append(m)
        g["nodes"].append({"name": nm, "mesh": len(g["meshes"]) - 1})
        parent["children"].append(len(g["nodes"]) - 1)
    report["bytesBefore"] = Path(a.src).stat().st_size
    report["bytesAfter"] = int(rw.write(a.out))
    report["drawsAdded"] = len(new)
    if a.report:
        json.dump(report, open(a.report, "w"), indent=1)
    print(json.dumps(report))


main()
