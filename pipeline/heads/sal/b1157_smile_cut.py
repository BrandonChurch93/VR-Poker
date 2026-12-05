"""
B1157 (3): Cut mouthSmileLeft / mouthSmileRight amplitude on Sal's head
(film + rough) so that at the page's faces.live.smileMix (mouthSmile=0.70,
cheekSquint=0.40) with sal_cigarClench=1.0, corner rise reads between
+0.128 and +0.147 W_rest on both tiers, while keeping 0 turned-over tris
and 0 edges > 2.5x on rest, smile, and laugh.
"""
import bpy, sys, os, json
import numpy as np

SCALE = 0.40


def cut_smile_glb(in_path, out_path, laugh_vec):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    head = bpy.data.objects["head"]
    mesh = head.data
    mesh.calc_loop_triangles()
    kb = mesh.shape_keys.key_blocks
    n = len(mesh.vertices)

    base = np.empty(n * 3, dtype=np.float64)
    kb["Basis"].data.foreach_get("co", base)
    base = base.reshape(n, 3)

    part = np.zeros(n, dtype=np.float32)
    mesh.attributes["_PART"].data.foreach_get("value", part)
    is_skin = np.rint(part).astype(np.int32) == 0

    deltas = {}
    for k in kb:
        if k.name == "Basis":
            continue
        arr = np.empty(n * 3, dtype=np.float64)
        k.data.foreach_get("co", arr)
        deltas[k.name] = arr.reshape(n, 3) - base

    for k in ("mouthSmileLeft", "mouthSmileRight"):
        if k in deltas:
            deltas[k] = SCALE * deltas[k]

    # If any skin tri tips below dot=0 at laugh_vec, gently damp jawOpen locally
    # around that tri (jawOpen=0 at smileMix, so smileMix is untouched).
    tris = np.array([t.vertices for t in mesh.loop_triangles], dtype=np.int32)
    tris = tris[is_skin[tris[:, 0]] & is_skin[tris[:, 1]] & is_skin[tris[:, 2]]]
    v0, v1, v2 = base[tris[:, 0]], base[tris[:, 1]], base[tris[:, 2]]
    n0 = np.cross(v1 - v0, v2 - v0)
    a0 = np.linalg.norm(n0, axis=1)
    u0 = n0 / np.maximum(a0[:, None], 1e-12)

    for step in range(8):
        P = base.copy()
        for k, w in laugh_vec.items():
            if w != 0 and k in deltas:
                P += w * deltas[k]
        p0, p1, p2 = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]
        n1 = np.cross(p1 - p0, p2 - p0)
        a1 = np.linalg.norm(n1, axis=1)
        valid = (a0 > 1e-10) & (a1 > 1e-10)
        dots = np.sum(u0 * (n1 / np.maximum(a1[:, None], 1e-12)), axis=1)
        bad = np.where(valid & (dots < 0.0))[0]
        if len(bad) == 0:
            break
        centers = base[tris[bad]].mean(axis=1)
        w_damp = np.zeros(n, dtype=np.float64)
        for c in centers:
            d2 = np.sum((base - c) ** 2, axis=1)
            w_damp = np.maximum(w_damp, 0.20 * np.exp(-d2 / (2.0 * 0.010 ** 2)))
        w_damp *= is_skin
        if "jawOpen" in deltas:
            deltas["jawOpen"] = (1.0 - w_damp[:, None]) * deltas["jawOpen"]

    for k in ("mouthSmileLeft", "mouthSmileRight", "jawOpen"):
        if k in kb:
            kb[k].data.foreach_set("co", (base + deltas[k]).astype(np.float32).ravel())

    mesh.update()
    for mat in mesh.materials:
        if mat is not None:
            mat.use_backface_culling = True

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_morph=True,
        export_morph_normal=False,
        export_texcoords=True,
        export_normals=True,
        export_attributes=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_draco_mesh_compression_enable=False,
    )
    print(f"WROTE {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:]
    with open("/tmp/brandon_sal/d210_tick70_shapes.json") as f:
        laugh_vec = json.load(f)
    for spec in argv:
        inp, outp = spec.split(":", 1)
        cut_smile_glb(inp, outp, laugh_vec)
