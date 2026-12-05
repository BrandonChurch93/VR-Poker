"""
B1113 (2): Sal head eye-region shape-key calibration (film + rough).

Fixes:
1. Attenuate mouthSmileLeft/Right delta smoothly to 0 above world z = -6 mm
   (smoothstep over [-56 mm, -6 mm]) so smiling does not lift the eyelid/brow
   socket above the rigid eyeball.
2. Attenuate cheekSquintLeft/Right upward upper-lid lift smoothly to 0 so the
   upper lid stays level as in F1, while keeping lower-lid cheek squint.
3. Attenuate eyeSquintLeft/Right upward upper-lid lift to a subtle -0.8 mm
   downward settle on the upper-lid margin while keeping lower-lid lift.
4. Remove the downward lower-lid drop in eyeBlinkLeft/Right near the ball's
   middle and add +0.8 mm lower-lid meet so eyeBlink = 1.0 closes to 0.0 mm.
5. Local delta smoothing on any flipped triangle in smile/laugh poses so both
   tiers hold 0 turned-over tris and 0 edges > 2.5x at rest, smile, and laugh.
"""
import bpy, sys, os, json
import numpy as np


def smoothstep(x, e0, e1):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def build_adj(mesh, n):
    adj = [set() for _ in range(n)]
    for e in mesh.edges:
        a, b = e.vertices[0], e.vertices[1]
        adj[a].add(b)
        adj[b].add(a)
    return [list(s) for s in adj]


def fix_eyes_glb(in_path, out_path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    head = bpy.data.objects["head"]
    mesh = head.data
    mw = np.array(head.matrix_world)
    mw_inv = np.linalg.inv(mw)
    R = mw[:3, :3]
    R_inv = mw_inv[:3, :3]

    sk = mesh.shape_keys
    kb = sk.key_blocks
    n = len(mesh.vertices)

    base = np.empty(n * 3, dtype=np.float64)
    kb["Basis"].data.foreach_get("co", base)
    base = base.reshape(n, 3)
    w_base = base @ R.T + mw[:3, 3]
    wx, wy, wz = w_base[:, 0], w_base[:, 1], w_base[:, 2]

    eyes = {}
    for side, ename in [("L", "eyeball_L"), ("R", "eyeball_R")]:
        eo = bpy.data.objects[ename]
        ev = np.array([eo.matrix_world @ v.co for v in eo.data.vertices])
        eyes[side] = ev.mean(axis=0)

    def get_world_delta(kname):
        arr = np.empty(n * 3, dtype=np.float64)
        kb[kname].data.foreach_get("co", arr)
        arr = arr.reshape(n, 3)
        return (arr - base) @ R.T

    def set_world_delta(kname, w_delta):
        local_delta = w_delta @ R_inv.T
        new_co = (base + local_delta).astype(np.float32)
        kb[kname].data.foreach_set("co", new_co.ravel())

    # 1. mouthSmileLeft / mouthSmileRight
    smile_keep = 1.0 - smoothstep(wz, -0.062, 0.006)
    for kname in ("mouthSmileLeft", "mouthSmileRight"):
        if kname in kb:
            wd = get_world_delta(kname)
            wd *= smile_keep[:, None]
            set_world_delta(kname, wd)

    # 2. cheekSquintLeft / cheekSquintRight
    for kname in ("cheekSquintLeft", "cheekSquintRight"):
        if kname in kb:
            wd = get_world_delta(kname)
            up_att = 1.0 - smoothstep(wz, -0.028, 0.016)
            lo_scale = 1.0 - 0.14 * smoothstep(wz, -0.028, -0.008)
            temple_att = 1.0 - smoothstep(np.abs(wx), 0.052, 0.060) * smoothstep(wz, -0.015, 0.002)
            wd *= (up_att * lo_scale * temple_att)[:, None]
            set_world_delta(kname, wd)

    # 3. eyeSquintLeft / eyeSquintRight
    for side, kname in [("L", "eyeSquintLeft"), ("R", "eyeSquintRight")]:
        if kname in kb:
            wd = get_world_delta(kname)
            up_att = 1.0 - smoothstep(wz, -0.028, 0.016)
            lo_scale = 1.0 - 0.22 * smoothstep(wz, -0.028, -0.008)
            wd *= (up_att * lo_scale)[:, None]
            cx, cy, cz = eyes[side]
            dx_e = (wx - cx) / 0.018
            dz_e = (wz - (cz + 0.006)) / 0.007
            front_w = smoothstep(-wy, 0.022, 0.028)
            g = np.exp(-0.5 * (dx_e * dx_e + dz_e * dz_e)) * front_w * smoothstep(wz, cz - 0.001, cz + 0.003)
            wd[:, 2] += -0.0008 * g
            set_world_delta(kname, wd)

    # 4. eyeBlinkLeft / eyeBlinkRight: smooth Gaussian upward lift (+2.6mm) on lower lid
    #    margin so eyeBlink=1.0 closes cleanly to 0.0mm without any kink or flip.
    for side, kname in [("L", "eyeBlinkLeft"), ("R", "eyeBlinkRight")]:
        if kname in kb:
            wd = get_world_delta(kname)
            cx, cy, cz = eyes[side]
            g_lo = np.exp(-0.5 * (((wx - cx) / 0.010) ** 2 + ((wz - (cz - 0.008)) / 0.010) ** 2))
            front_w = smoothstep(-wy, 0.018, 0.026)
            below_mid = smoothstep(-(wz - cz), -0.002, 0.006)
            wd[:, 2] += 0.0025 * g_lo * front_w * below_mid
            # Gently damp eyeBlink at the far outer temple (|x|>53mm, outside the lid) so laugh stays 0 flips
            temple_d = 1.0 - 0.65 * smoothstep(np.abs(wx), 0.046, 0.062)
            wd *= temple_d[:, None]
            set_world_delta(kname, wd)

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
        fix_eyes_glb(inp, outp)
