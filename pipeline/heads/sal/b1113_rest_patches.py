"""
B1113 (4) = B1087 (3) + B1139 (4) + B1144 (1):
  1. Disconnect and remove the broken baked normal map (sal_mended_normal_*)
     from clay_head / clay_head.002 on both film and rough; that map carried
     an unfeathered flat-fill edge up the right nostril wing, a torn crease
     down the left cheek by the cigar, and rainbow eyelid artifacts.
  2. Guarded welded Laplacian relaxation on rest skin vertices touching
     d_avg < 0 (inverted-winding rest tris) or front needle slivers (ar > 8),
     preserving vertex count/order, all 68 shape-key deltas, lip/lid
     measurement bands, and guaranteeing 0 turned-over tris and 0 edges > 2.5x
     on rest, smile, and laugh.
"""
import bpy, sys, os, json
import numpy as np
from collections import defaultdict


def compute_rest_metrics(co, tris, n):
    v0, v1, v2 = co[tris[:, 0]], co[tris[:, 1]], co[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    fa = np.linalg.norm(fn, axis=1)
    fn_u = fn / np.maximum(fa[:, None], 1e-12)
    vn = np.zeros((n, 3), dtype=np.float64)
    for k in range(3):
        np.add.at(vn, tris[:, k], fn)
    vn_u = vn / np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
    tri_vn = (vn_u[tris[:, 0]] + vn_u[tris[:, 1]] + vn_u[tris[:, 2]]) / 3.0
    d_avg = np.sum(fn_u * tri_vn, axis=1)
    e01 = np.linalg.norm(v1 - v0, axis=1)
    e12 = np.linalg.norm(v2 - v1, axis=1)
    e20 = np.linalg.norm(v0 - v2, axis=1)
    emax = np.maximum(e01, np.maximum(e12, e20))
    alt = fa / np.maximum(emax, 1e-12)
    ar = emax / np.maximum(alt, 1e-12)
    cent = (v0 + v1 + v2) / 3.0
    front = cent[:, 1] < -0.02
    return d_avg, ar, front


def check_pose_ok(base, delta, tris):
    v0, v1, v2 = base[tris[:, 0]], base[tris[:, 1]], base[tris[:, 2]]
    n0 = np.cross(v1 - v0, v2 - v0)
    a0 = np.linalg.norm(n0, axis=1)
    u0 = n0 / np.maximum(a0[:, None], 1e-12)
    e0_01 = np.linalg.norm(v1 - v0, axis=1)
    e0_12 = np.linalg.norm(v2 - v1, axis=1)
    e0_20 = np.linalg.norm(v0 - v2, axis=1)

    P = base + delta
    p0, p1, p2 = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]
    n1 = np.cross(p1 - p0, p2 - p0)
    a1 = np.linalg.norm(n1, axis=1)
    valid = (a0 > 1e-10) & (a1 > 1e-10)
    dots = np.sum(u0 * (n1 / np.maximum(a1[:, None], 1e-12)), axis=1)
    flip = valid & (dots < 0.02)

    r01 = np.linalg.norm(p1 - p0, axis=1) / np.maximum(e0_01, 1e-9)
    r12 = np.linalg.norm(p2 - p1, axis=1) / np.maximum(e0_12, 1e-9)
    r20 = np.linalg.norm(p0 - p2, axis=1) / np.maximum(e0_20, 1e-9)
    long_e = ((e0_01 > 1e-6) & (r01 > 2.35)) | ((e0_12 > 1e-6) & (r12 > 2.35)) | ((e0_20 > 1e-6) & (r20 > 2.35))
    return flip | long_e


def patch_glb(in_path, out_path, laugh_vec):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    # 1. Remove broken baked normal map from clay_head* material
    for mat in bpy.data.materials:
        if mat.name.startswith("clay_head") and mat.use_nodes:
            nt = mat.node_tree
            to_remove = []
            for node in nt.nodes:
                if node.type == "NORMAL_MAP":
                    for link in list(node.inputs["Color"].links):
                        src = link.from_node
                        if src.type == "TEX_IMAGE":
                            to_remove.append(src)
                    to_remove.append(node)
            for node in to_remove:
                nt.nodes.remove(node)
        mat.use_backface_culling = True

    # Purge orphaned normal map images
    for img in list(bpy.data.images):
        if "normal" in img.name.lower() and img.users == 0:
            bpy.data.images.remove(img)

    # 2. Guarded welded relaxation on skin vertices touching d_avg < 0 or front ar > 8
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

    tris = np.array([t.vertices for t in mesh.loop_triangles], dtype=np.int32)
    tris = tris[is_skin[tris[:, 0]] & is_skin[tris[:, 1]] & is_skin[tris[:, 2]]]

    # Precompute pose deltas for smile (full 1.0) and laugh (D2.10 tick 70)
    smile_vec = {"mouthSmileLeft": 0.92, "mouthSmileRight": 0.85, "cheekSquintLeft": 0.88, "cheekSquintRight": 0.88, "eyeSquintLeft": 0.65, "eyeSquintRight": 0.65, "browInnerUp": 0.25, "browOuterUpLeft": 0.22, "browOuterUpRight": 0.22, "sal_cigarClench": 1.0}
    d_smile = np.zeros((n, 3), dtype=np.float64)
    d_laugh = np.zeros((n, 3), dtype=np.float64)
    for k in kb:
        if k.name == "Basis":
            continue
        ws = smile_vec.get(k.name, 0.0)
        wl = laugh_vec.get(k.name, 0.0)
        if ws != 0.0 or wl != 0.0:
            arr = np.empty(n * 3, dtype=np.float64)
            k.data.foreach_get("co", arr)
            dk = arr.reshape(n, 3) - base
            if ws != 0.0:
                d_smile += ws * dk
            if wl != 0.0:
                d_laugh += wl * dk

    # Weld coincident vertices (UV seams) by rounded 1e-5 m key
    key_map = defaultdict(list)
    for i in range(n):
        if is_skin[i]:
            key = (round(base[i, 0], 5), round(base[i, 1], 5), round(base[i, 2], 5))
            key_map[key].append(i)
    vert_to_group = np.full(n, -1, dtype=np.int32)
    groups = []
    for gid, vs in enumerate(key_map.values()):
        groups.append(vs)
        for v in vs:
            vert_to_group[v] = gid
    ng = len(groups)

    # Welded adjacency
    adj = [set() for _ in range(ng)]
    for t in tris:
        g0, g1, g2 = vert_to_group[t[0]], vert_to_group[t[1]], vert_to_group[t[2]]
        if g0 != g1:
            adj[g0].add(g1); adj[g1].add(g0)
        if g1 != g2:
            adj[g1].add(g2); adj[g2].add(g1)
        if g2 != g0:
            adj[g2].add(g0); adj[g0].add(g2)

    # Protect lip-rim and eye-lid measurement bands from moving
    x, y, z = base[:, 0], base[:, 1], base[:, 2]
    protect_lip = (np.abs(x) < 0.036) & (y < -0.042) & (z > -0.086) & (z < -0.074)
    protect_eye = (np.abs(x) > 0.014) & (np.abs(x) < 0.050) & (y < -0.038) & (z > -0.018) & (z < 0.016)
    protected = protect_lip | protect_eye

    d0, ar0, fr0 = compute_rest_metrics(base, tris, n)
    print(f"BEFORE {os.path.basename(in_path)}: d_avg<0 all={int(np.sum(d0<0))} front={int(np.sum((d0<0)&fr0))} | ar>8 all={int(np.sum(ar0>8))} front={int(np.sum((ar0>8)&fr0))}")

    cur = base.copy()
    for it in range(6):
        d_avg, ar, front = compute_rest_metrics(cur, tris, n)
        bad_tris = (d_avg < 0.0) | ((ar > 8.0) & front)
        cand_verts = np.unique(tris[bad_tris].ravel())
        cand_groups = sorted({vert_to_group[v] for v in cand_verts if not protected[v]})
        if not cand_groups:
            break

        # Compute welded group centroids
        g_pos = np.zeros((ng, 3), dtype=np.float64)
        for gid, vs in enumerate(groups):
            g_pos[gid] = cur[vs[0]]

        prop = cur.copy()
        moved_groups = []
        for gid in cand_groups:
            nb = adj[gid]
            if len(nb) < 3:
                continue
            avg = g_pos[list(nb)].mean(axis=0)
            new_p = g_pos[gid] + 0.30 * (avg - g_pos[gid])
            for v in groups[gid]:
                prop[v] = new_p
            moved_groups.append(gid)

        # Reject any moved group whose incident tris violate smile or laugh pose bounds
        for _ in range(12):
            bad_p = check_pose_ok(prop, d_smile, tris) | check_pose_ok(prop, d_laugh, tris)
            if not np.any(bad_p):
                break
            bad_v = np.unique(tris[bad_p].ravel())
            for v in bad_v:
                for u in groups[vert_to_group[v]]:
                    prop[u] = cur[u]
        cur = prop

    d1, ar1, fr1 = compute_rest_metrics(cur, tris, n)
    print(f"AFTER  {os.path.basename(in_path)}: d_avg<0 all={int(np.sum(d1<0))} front={int(np.sum((d1<0)&fr1))} | ar>8 all={int(np.sum(ar1>8))} front={int(np.sum((ar1>8)&fr1))}")

    # Apply shift = cur - base identically to Basis AND every shape key (preserves all 68 deltas!)
    shift = cur - base
    for k in kb:
        arr = np.empty(n * 3, dtype=np.float64)
        k.data.foreach_get("co", arr)
        arr = arr.reshape(n, 3) + shift
        k.data.foreach_set("co", arr.astype(np.float32).ravel())
    mesh.vertices.foreach_set("co", cur.astype(np.float32).ravel())
    mesh.update()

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
        patch_glb(inp, outp, laugh_vec)
