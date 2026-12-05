"""Donnie's hair, fringe and brows of hair_build.py built on ANY triangle mesh in the head's frame (B905 (3)).

    blender --background --python pipeline/look/bench/donnie_hair/tools/build_on_mesh.py -- \
        --mesh <file.glb|.obj|.ply|.stl> [--frame <frame.json>] [--tiers film,rough] --out <folder>
    blender --background --python pipeline/look/bench/donnie_hair/tools/build_on_mesh.py -- --check --out <folder>

--mesh: the skull. --frame: how the file's units and axes become the head's frame (see any_skin.py); without it the
file is taken to stand in the head's frame already, in millimetres.
--check: no mesh is read; the head's own rest skin (out/work/donnie_head/core.npz) is given once as build_head.Skin
and once as AnySkin, and the two builds are compared point by point.

Writes <out>/parts.<tier>.npz (points, faces and corner UVs of hair, fringe, brow_L, brow_R, laid on the skin, not
bound), <out>/parts.<tier>.glb (the mesh and the parts, for looking only: one plain material each, no bones, no
shapes) and <out>/on_mesh.json (counts against the budget, and the skull's own numbers that hair.json's crown, ear
and hairline are to be checked against). Nothing of build_head.py is used except with --check. The grids are the
head's (donnie.json tiers), written here as numbers so that this tool does not read his files.
"""
import json
import os
import sys
import time

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../../.."))
sys.path.insert(0, os.path.join(ROOT, "pipeline/heads/donnie"))
sys.path.insert(0, HERE)
import hair_build as hb  # noqa: E402
import any_skin  # noqa: E402

GRIDS = {"film": dict(hair=(96, 70, 6.2, 9000), fringe=(10, 5), brow=(30, 9), px=512),
         "rough": dict(hair=(64, 48, 8.5, 900), fringe=(5, 3), brow=(12, 5), px=256)}
MOST = {"film": dict(hairFringePoints=10895, browPoints=540), "rough": dict(points=1487, triangles=2465)}


def arg(name, default=None):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return argv[argv.index(name) + 1] if name in argv else default


def flag(name):
    return "--" in sys.argv and name in sys.argv[sys.argv.index("--") + 1:]


def tris_in(faces):
    return int(sum(len(f) - 2 for f in faces))


def build_parts(skin, tier):
    g = GRIDS[tier]
    hv, hf, huv = hb.build_hair(g["hair"][0], g["hair"][1], skin, g["hair"][2], g["hair"][3])
    fv, ff, fuv = hb.build_fringe(skin, g["fringe"][0], g["fringe"][1], hair=(hv, hf))
    parts = {"hair": (np.asarray(hv, float), hf, huv), "fringe": (np.asarray(fv, float), ff, fuv)}
    for nm in ("brow_L", "brow_R"):
        V, F, puv = hb.build_brow(skin, nm, g["brow"][0], g["brow"][1])
        parts[nm] = (np.asarray(V, float), F, puv)
    return parts


def counts(parts, tier):
    c = {nm: dict(points=int(len(p[0])), triangles=tris_in(p[1])) for nm, p in parts.items()}
    if tier == "film":
        c["hairPlusFringePoints"] = c["hair"]["points"] + c["fringe"]["points"]
        c["browPoints"] = c["brow_L"]["points"] + c["brow_R"]["points"]
        c["within"] = bool(c["hairPlusFringePoints"] <= MOST["film"]["hairFringePoints"] and c["browPoints"] <= MOST["film"]["browPoints"])
    else:
        c["allPoints"] = sum(c[k]["points"] for k in ("hair", "fringe", "brow_L", "brow_R"))
        c["allTriangles"] = sum(c[k]["triangles"] for k in ("hair", "fringe", "brow_L", "brow_R"))
        c["within"] = bool(c["allPoints"] <= MOST["rough"]["points"] and c["allTriangles"] <= MOST["rough"]["triangles"])
    c["note"] = "points as built, before a file's own splits at UV seams (the head's files hold more; counts.json has those)"
    c["most"] = MOST[tier]
    return c


def save_npz(path, parts):
    out = {}
    for nm, (V, F, UV) in parts.items():
        out[nm + "_points"] = V
        out[nm + "_faceSizes"] = np.array([len(f) for f in F], int)
        out[nm + "_faces"] = np.array([i for f in F for i in f], int)
        out[nm + "_cornerUV"] = np.array([uv for f in UV for uv in f], float)
    np.savez_compressed(path, **out)


# for the looking file only, so that the head's own proof camera and light (render_proofs.py) can draw it unchanged:
# the head file's root name and step forward (donnie.json mountOffsetMm) and its two clay colours (colours.skin,
# colours.hair), written here as numbers so that this tool reads nothing of his
LOOK = dict(rootName="donnie_head", rootStepMm=(0.0, -72.0, 0.0), skinSrgb=(218, 172, 149), hairSrgb=(80, 54, 47))


def _lin(c):
    c = np.asarray(c, float) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def save_glb(path, skin, parts, pictures):
    """the mesh and the parts as a file shaped like the head's (a root named as his, the points' colour in "Col",
    the hair's material with the strands' tint as its colour picture and their normal map), for looking only."""
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob)
    root = bpy.data.objects.new(LOOK["rootName"], None); bpy.context.scene.collection.objects.link(root)
    root.location = tuple(np.array(LOOK["rootStepMm"]) / 1000.0)

    def material(name, rough, tint=None, relief=None):
        m = bpy.data.materials.new(name); m.use_nodes = True
        nt = m.node_tree; bsdf = nt.nodes["Principled BSDF"]
        bsdf.inputs["Roughness"].default_value = rough
        vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = "Col"
        if tint is None:
            nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
        else:
            tt = nt.nodes.new("ShaderNodeTexImage"); tt.image = tint
            mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0
            nt.links.new(vc.outputs["Color"], mx.inputs["A"]); nt.links.new(tt.outputs["Color"], mx.inputs["B"])
            nt.links.new(mx.outputs["Result"], bsdf.inputs["Base Color"])
        if relief is not None:
            nimg = nt.nodes.new("ShaderNodeTexImage"); nimg.image = relief; nimg.image.colorspace_settings.name = "Non-Color"
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nt.links.new(nimg.outputs["Color"], nmap.inputs["Color"]); nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
        return m
    clay = material("skull", 0.6)
    hair = material("donnie_clay_hair", 0.8, tint=pictures[1], relief=pictures[0])

    def obj(name, V, F, UV, mat, colour):
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(float(c) / 1000.0 for c in v) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.update()
        if UV is not None:
            layer = me.uv_layers.new(name="UVMap")
            flat = [c for f in UV for uv in f for c in uv]
            layer.data.foreach_set("uv", flat)
        for p in me.polygons:
            p.use_smooth = True
        ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        c4 = np.ones((len(V), 4)); c4[:, :3] = np.minimum(np.asarray(colour, float), 1.0)
        ca.data.foreach_set("color", c4.ravel())
        me.materials.append(mat)
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); ob.parent = root
        return ob
    obj("skull", skin.P, [tuple(t) for t in skin.tris], None, clay, _lin(LOOK["skinSrgb"]))
    gain = hb.STRAND_GAIN
    for nm, (V, F, UV) in parts.items():
        times = gain.get("times", 1.0) if nm.startswith("brow") else gain.get("hair", gain.get("times", 1.0))
        obj(nm, V, F, UV, hair, _lin(LOOK["hairSrgb"]) * np.asarray(times, float))
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=False, export_vertex_color="ACTIVE",
                              export_all_vertex_colors=False, export_texcoords=True, export_normals=True, export_image_format="AUTO")


def sits(skin, parts):
    """how each piece sits on the skull: each point's distance from the skin along the skin's outward side (minus =
    under the skin). MEASURED on the mesh given, in millimetres."""
    out = {}
    for nm, part in parts.items():
        d = []
        for q in part[0]:
            hit, n, _, dist = skin.nearest(q)
            d.append(dist if float((q - hit) @ n) >= 0 else -dist)
        d = np.array(d)
        out[nm] = dict(pointsUnderTheSkinByOver1Mm=int((d < -1.0).sum()), deepestUnderMm=round(float(-d.min()), 1) if d.min() < 0 else 0.0,
                       medianOffMm=round(float(np.median(d)), 1), furthestOffMm=round(float(d.max()), 1))
    return out


def main():
    out = arg("--out", os.path.join(ROOT, "out/work/hair/on_mesh")); os.makedirs(out, exist_ok=True)
    tiers = arg("--tiers", "film,rough").split(",")
    record = dict(tool="build_on_mesh.py", tiers={})
    t0 = time.time()
    if flag("--check"):
        import build_head as bh
        z = np.load(os.path.join(ROOT, "out/work/donnie_head/core.npz"))
        names = [str(n) for n in z["names"]]
        polys = [tuple(int(i) for i in p if i >= 0) for p in z["polys"]]
        core = dict(P=z["P"], part=z["part"].astype(object), polys=polys, eyeC=z["eyeC"], names=names,
                    shapes={n: z["shapes"][k].astype(float) for k, n in enumerate(names)})
        his = bh.Skin(core)
        mine = any_skin.AnySkin(his.P, his.tris)
        record["check"] = {}
        for tier in tiers:
            a, b = build_parts(his, tier), build_parts(mine, tier)
            record["check"][tier] = {nm: dict(pointsHis=int(len(a[nm][0])), pointsAny=int(len(b[nm][0])),
                                              sameFaces=bool(a[nm][1] == b[nm][1]) if len(a[nm][0]) == len(b[nm][0]) else False,
                                              furthestApartMm=float(np.abs(a[nm][0] - b[nm][0]).max()) if len(a[nm][0]) == len(b[nm][0]) else None)
                                     for nm in a}
        skin = mine
        record["mesh"] = "out/work/donnie_head/core.npz (the head's own rest skin), as build_head.Skin and as AnySkin"
    else:
        path = arg("--mesh")
        P, T = any_skin.read_mesh(path)
        frame = json.load(open(arg("--frame"))) if arg("--frame") else {}
        skin = any_skin.AnySkin(any_skin.to_head_frame(P, frame, hb.OFF) if frame else P, T)
        record["mesh"] = path; record["frame"] = frame or "none: the file stands in the head's frame, in millimetres"
    record["skull"] = skin.facts()
    for tier in tiers:
        t1 = time.time()
        parts = build_parts(skin, tier)
        pictures = hb.strand_picture(os.path.join(out, "strands.%s.png" % tier), GRIDS[tier]["px"])
        save_npz(os.path.join(out, "parts.%s.npz" % tier), parts)
        save_glb(os.path.join(out, "parts.%s.glb" % tier), skin, parts, pictures)
        record["tiers"][tier] = dict(counts=counts(parts, tier), seconds=round(time.time() - t1, 1),
                                     hairTopMm=round(float(parts["hair"][0][:, 2].max()), 1),
                                     hairFrontYMm=round(float(parts["hair"][0][:, 1].min()), 1),
                                     sits=sits(skin, parts),
                                     browOffTheSkinMm=[round(float(np.mean([skin.nearest(p)[3] for p in parts[nm][0]])), 2) for nm in ("brow_L", "brow_R")])
    record["hairJson"] = dict(crownTopMm=hb.H["lump"]["crown"]["topMm"], depthToY=hb.OFF)
    record["seconds"] = round(time.time() - t0, 1)
    json.dump(record, open(os.path.join(out, "on_mesh.json"), "w"), indent=1)
    print("ON_MESH", json.dumps(record))


if __name__ == "__main__":
    main()
