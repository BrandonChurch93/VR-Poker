"""
B1170 (3)(c): Mend jawOpen on Sal's head (film + rough) so that at D2.10 tick 70:
  1. Mouth corners hold their smile height (+0.128..+0.147 W_rest) instead of
     being dragged down -0.115..-0.132 W_rest by jawOpen.
  2. Midline lower lip keeps its full downward drop while upper lip eases
     slightly, holding gap within 0.246..0.290 W_rest on both tiers.
  3. Lower teeth (_PART == 2) drop further with jawOpen so lower-teeth seen
     height is <= 50% of upper-teeth seen height.
  4. smileMix (jawOpen=0) is untouched, eyes are untouched, point count/order
     unchanged, and surface counts stay (0, 0) on rest, smile, and laugh.
"""
import bpy, sys, os
import numpy as np


def smoothstep(x, e0, e1):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def mend_jaw_open(in_path, out_path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    head = bpy.data.objects["head"]
    mesh = head.data
    kb = mesh.shape_keys.key_blocks
    n = len(mesh.vertices)

    base = np.empty(n * 3, dtype=np.float64)
    kb["Basis"].data.foreach_get("co", base)
    base = base.reshape(n, 3)

    part = np.zeros(n, dtype=np.float32)
    mesh.attributes["_PART"].data.foreach_get("value", part)
    p_int = np.rint(part).astype(np.int32)
    is_skin = p_int == 0
    is_lo_teeth = p_int == 2

    jaw = np.empty(n * 3, dtype=np.float64)
    kb["jawOpen"].data.foreach_get("co", jaw)
    jaw = jaw.reshape(n, 3)
    dj = jaw - base

    x, y, z = base[:, 0], base[:, 1], base[:, 2]

    # 1. Lateral corner ease: wide smooth ramp in X (0.015..0.028) and Z (-0.110..-0.084)
    #    so midline lower lip (|x| < 0.015) keeps 100% of its downward drop and no edge stretches >2.5x.
    w_lat = smoothstep(np.abs(x), 0.015, 0.028) * smoothstep(z, -0.112, -0.084)
    # 2. Upper-lip ease strictly ABOVE the lip split (z > -0.0802) so lower-lip midline is untouched.
    w_upper = smoothstep(z, -0.0802, -0.0720) * (1.0 - smoothstep(z, -0.055, -0.035))
    w_front = smoothstep(-y, 0.010, 0.035)

    w_ease = np.clip(np.maximum(w_lat, 0.65 * w_upper) * w_front, 0.0, 1.0) * is_skin

    dz = dj[:, 2].copy()
    neg = dz < 0.0
    dz[neg] = dz[neg] * (1.0 - w_ease[neg])
    dj[:, 2] = dz

    # 3. Gentle corner lift (+1.3 mm at jawOpen=1.0 -> +0.8 mm at tick 70) so corners sit
    #    solidly inside +0.128..+0.147 W_rest on both tiers.
    w_corner = (
        smoothstep(np.abs(x), 0.018, 0.028)
        * (1.0 - smoothstep(np.abs(x), 0.038, 0.052))
        * smoothstep(z, -0.098, -0.083)
        * (1.0 - smoothstep(z, -0.070, -0.052))
        * w_front
        * is_skin
    )
    dj[:, 2] += 0.0013 * w_corner

    # 4. Drop lower teeth (_PART == 2) deeper with jawOpen (-7.0 mm at w=1.0 -> -4.26 mm at w=0.608)
    #    so lower teeth seen height is <= 50% of upper teeth seen height at laugh.
    dj[is_lo_teeth, 2] -= 0.0090

    kb["jawOpen"].data.foreach_set("co", (base + dj).astype(np.float32).ravel())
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
    for spec in argv:
        inp, outp = spec.split(":", 1)
        mend_jaw_open(inp, outp)
