"""The file's hair drawn into SOMEONE ELSE'S unwrapping of a hair mesh (B1055 (1)): a head builder sends the hair's points, normals, uv and
triangles as they stand in his own head mesh and atlas; this draws the Tripo file's colour and normals onto that mesh by rays
and writes pictures at his atlas's size with alpha on the texels drawn, to lay over his own.

The frame of the normal picture (--frame): "three" (the default) is the frame three.js makes in the shader when a file has no TANGENT:
at each place the tangent is the surface's slope of u and the bitangent the slope of v toward the picture's top, both square to the
normal interpolated from his points, both scaled by one number (the larger of the two's lengths). The rays' normals are drawn in the
file's own frame (object space) and turned into that frame a ray at a time, by the triangle of his mesh the ray's texel lies in.
"mikk" is Blender's own tangent frame (MikkTSpace) for his normals and his uv, for a file that carries TANGENT made the same way.

Two steps, the first inside Blender, the second in plain python:

    blender -b --python tripo_hair_redraw.py -- --work <folder> --name vince --mesh his.npz --width 4096 --height 4096 --out <stem>
        [--undo ox,oy,oz,scale] [--over 4] [--cage 0.012]
    python3 tripo_hair_redraw.py --pack 1 --work <folder> --name vince --out <stem> [--foot 1]

his.npz: `co` (points), `uv` (his atlas, v 0 at the top row as glTF's), `tri`, and `no` if his file carries normals (else the mesh's own
smooth normals are used). --undo: his points are (file's point - o) x scale; they are taken back to the file's frame. Only the box of his
atlas that holds the hair is drawn (the uv are stretched to that box for the rays, which turns no tangent), at --over rays a texel each way.

Writes <stem>.normal.png and <stem>.colour.png (RGBA at his atlas's size: alpha 255 on texels a hair triangle covers and on a ring of
--ring texels (4) round them filled from the nearest, 0 elsewhere), <stem>.mesh.npz (his mesh in the file's frame with the tangents drawn in),
<stem>.redraw.json, and <stem>.views/ (the mesh and RGB pictures laid out for tripo_hair_views.py).
"""
import sys, json, os, time
import numpy as np

a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
arg = dict(zip(a[0::2], a[1::2])); D = arg["--work"] + "/" + arg["--name"] + "/"; OUT = arg["--out"]
f2 = lambda v: np.c_[v[:, 0], v[:, 2], -v[:, 1]].astype(np.float32)   # Blender's frame to the file's
b2 = lambda v: np.c_[v[:, 0], -v[:, 2], v[:, 1]].astype(np.float32)   # the file's frame to Blender's


def draw():
    import bpy
    t0 = time.time(); z = np.load(arg["--mesh"]); co = z["co"].astype(np.float64); uv = z["uv"].astype(np.float64); tri = z["tri"].astype(np.int32).reshape(-1, 3)
    W, H = int(arg["--width"]), int(arg["--height"]); OVER = int(arg.get("--over", 4)); CAGE = float(arg.get("--cage", 0.012))
    if "--undo" in arg: u = [float(v) for v in arg["--undo"].split(",")]; co = co / u[3] + np.array(u[:3])
    used = np.unique(tri); px = uv[used] * [W, H]; x0, y0 = np.maximum(np.floor(px.min(0)).astype(int) - 3, 0); x1, y1 = np.minimum(np.ceil(px.max(0)).astype(int) + 3, [W, H]); bw, bh = int(x1 - x0), int(y1 - y0)
    while bw * bh * OVER * OVER > 90e6 and OVER > 1: OVER -= 1
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    me = bpy.data.meshes.new("low"); me.vertices.add(len(co)); me.loops.add(len(tri) * 3); me.polygons.add(len(tri))
    me.vertices.foreach_set("co", b2(co).ravel()); me.loops.foreach_set("vertex_index", tri.ravel())
    me.polygons.foreach_set("loop_start", np.arange(0, len(tri) * 3, 3, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(len(tri), 3, np.int32))
    me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", np.ones(len(tri), bool))
    uc = uv[tri.ravel()]; ul = me.uv_layers.new(name="UVMap"); ul.data.foreach_set("uv", np.c_[(uc[:, 0] * W - x0) / bw, 1.0 - (uc[:, 1] * H - y0) / bh].astype(np.float32).ravel())
    given = "no" in z.files
    if given: me.normals_split_custom_set_from_vertices(b2(z["no"].astype(np.float64)).tolist())
    low = bpy.data.objects.new("low", me); bpy.context.scene.collection.objects.link(low)
    me.calc_tangents(); nl = len(tri) * 3
    tg = np.zeros(nl * 3, np.float32); me.loops.foreach_get("tangent", tg); tg = tg.reshape(-1, 3); sg = np.zeros(nl, np.float32); me.loops.foreach_get("bitangent_sign", sg)
    ln = np.zeros(nl * 3, np.float32); me.loops.foreach_get("normal", ln); ln = ln.reshape(-1, 3)
    idx = tri.ravel(); N = np.zeros((len(co), 3)); np.add.at(N, idx, ln); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    TG = np.zeros((len(co), 3)); np.add.at(TG, idx, tg); SG = np.zeros(len(co)); np.add.at(SG, idx, sg); CN = np.bincount(idx, minlength=len(co))
    TG -= N * (TG * N).sum(1, keepdims=True); TG /= np.maximum(np.linalg.norm(TG, axis=1, keepdims=True), 1e-12)
    part = np.degrees(np.arccos(np.clip((TG[idx] * tg).sum(1), -1, 1))); mixed = int((np.abs(SG) != CN).sum())
    Z = np.load(D + "hair_hi.npz"); hco, hno, htri, huv = Z["co"], Z["no"], Z["tri"], Z["uv"]
    hm = bpy.data.meshes.new("hair_hi"); hm.vertices.add(len(hco)); hm.loops.add(len(htri) * 3); hm.polygons.add(len(htri))
    hm.vertices.foreach_set("co", b2(hco).ravel()); hm.loops.foreach_set("vertex_index", htri.ravel().astype(np.int32))
    hm.polygons.foreach_set("loop_start", np.arange(0, len(htri) * 3, 3, dtype=np.int32)); hm.polygons.foreach_set("loop_total", np.full(len(htri), 3, np.int32))
    hm.update(calc_edges=True); hm.polygons.foreach_set("use_smooth", np.ones(len(htri), bool))
    hl = hm.uv_layers.new(name="UVMap"); hl.data.foreach_set("uv", np.c_[huv[:, 0], 1.0 - huv[:, 1]].astype(np.float32).ravel())
    hm.normals_split_custom_set_from_vertices(b2(hno).tolist())
    hi = bpy.data.objects.new("hair_hi", hm); bpy.context.scene.collection.objects.link(hi)
    mat = bpy.data.materials.new("his"); mat.use_nodes = True; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    ic = nt.nodes.new("ShaderNodeTexImage"); ic.image = bpy.data.images.load(D + "image0.jpg"); nt.links.new(ic.outputs["Color"], bs.inputs["Base Color"])
    inn = nt.nodes.new("ShaderNodeTexImage"); inn.image = bpy.data.images.load(D + "image2.png"); inn.image.colorspace_settings.name = "Non-Color"
    nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(inn.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], bs.inputs["Normal"])
    hm.materials.append(mat)
    lm = bpy.data.materials.new("low"); lm.use_nodes = True; lnt = lm.node_tree; tn = lnt.nodes.new("ShaderNodeTexImage"); me.materials.append(lm)
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 2; sc.render.threads_mode = "AUTO"
    for o in bpy.data.objects: o.select_set(False)
    hi.select_set(True); low.select_set(True); bpy.context.view_layer.objects.active = low
    print("BUILT", round(time.time() - t0), "s", "box", x0, y0, bw, bh, "over", OVER, flush=True)
    FRAME = arg.get("--frame", "three")
    for what, kw in (("colour", dict(type="DIFFUSE", pass_filter={"COLOR"})), ("normal", dict(type="NORMAL", normal_space="TANGENT" if FRAME == "mikk" else "OBJECT"))):
        img = bpy.data.images.new("bake_" + what, bw * OVER, bh * OVER, alpha=True); img.generated_color = (0, 0, 0, 0)
        if what == "normal": img.colorspace_settings.name = "Non-Color"
        tn.image = img; lnt.nodes.active = tn; tn.select = True
        bpy.ops.object.bake(use_selected_to_active=True, cage_extrusion=CAGE, max_ray_distance=CAGE * 2.5, margin=0, use_clear=True, **kw)
        img.filepath_raw = OUT + ".%s.raw.png" % what; img.file_format = "PNG"; img.save(); print("DRAWN", what, round(time.time() - t0), "s", flush=True)
    TA = np.c_[f2(TG), np.where(SG >= 0, 1.0, -1.0)].astype(np.float32)
    np.savez(OUT + ".mesh.npz", co=co.astype(np.float32), no=f2(N), ta=TA, uv=uv.astype(np.float32), tri=tri)
    said = dict(mesh=os.path.basename(arg["--mesh"]), points=int(len(co)), pointsUsed=int(len(used)), triangles=int(len(tri)), normals="his, as given" if given else "the mesh's own smooth normals (none given)",
                undo=arg.get("--undo"), atlas=[W, H], boxOfTheHair_x0_y0_w_h=[int(x0), int(y0), bw, bh], raysATexelEachWay=OVER, cage=CAGE, raysReach=CAGE * 2.5,
                frame=FRAME, tangents="Blender's (MikkTSpace) for his normals and his uv (in the mesh npz as `ta`; the picture is drawn in them only with --frame mikk)", cornersTangentsPartFromThePoints_deg_mean_p99=[round(float(part.mean()), 2), round(float(np.percentile(part, 99)), 2)], pointsWithCornersOfBothSigns=mixed)
    json.dump(said, open(OUT + ".redraw.json", "w"), indent=1); print("SAID", json.dumps(said), flush=True)


def pack():
    import cv2
    from PIL import Image
    from scipy import ndimage
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from tripo_hair_pack import s2l, l2s, lone, TILT
    Image.MAX_IMAGE_PIXELS = None
    said = json.load(open(OUT + ".redraw.json")); W, H = said["atlas"]; x0, y0, bw, bh = said["boxOfTheHair_x0_y0_w_h"]; over = said["raysATexelEachWay"]; foot = float(arg.get("--foot", 1))
    z = np.load(OUT + ".mesh.npz"); uv, tri, co = z["uv"].astype(np.float64), z["tri"], z["co"].astype(np.float64)
    rc = np.array(Image.open(OUT + ".colour.raw.png").convert("RGBA")); rn = np.array(Image.open(OUT + ".normal.raw.png").convert("RGBA")); found = rc[..., 3] > 0
    box = lambda x: x.reshape(bh, over, bw, over, -1).mean((1, 3)); a = found[..., None].astype(np.float32)
    # colour
    v = s2l(rc[..., :3].astype(np.float32) / 255); w = box(a); got = w[..., 0] > 0; m = box(v * a) / np.maximum(w, 1e-6)
    idx = ndimage.distance_transform_edt(~got, return_distances=False, return_indices=True); col = np.clip(np.round(l2s(m[idx[0], idx[1]]) * 255), 0, 255).astype(np.uint8)
    # normals: rays that met a side turned away are not meaned in; the tilt held to TILT
    v = rn[..., :3].astype(np.float32) / 255 * 2 - 1; turned = 0; nohome = 0
    if said.get("frame", "three") == "three":
        # the rays' normals are in Blender's frame (x, -z, y of the file's): to the file's frame, then into three.js's frame at each ray
        v = np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1); no = z["no"].astype(np.float64); Hs, Ws = v.shape[:2]
        tid = np.full((Hs, Ws), -1, np.int32); ba = np.zeros((Hs, Ws), np.float32); bb = np.zeros((Hs, Ws), np.float32); q = (uv[tri] * [W, H] - [x0, y0]) * over
        for t in range(len(tri)):
            p = q[t]; xa, ya = np.maximum(np.floor(p.min(0) - 0.5).astype(int), 0); xb, yb = np.minimum(np.ceil(p.max(0) + 0.5).astype(int), [Ws - 1, Hs - 1])
            if xb < xa or yb < ya: continue
            d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
            if abs(d) < 1e-9: continue
            xs, ys = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
            wa = ((p[1, 1] - p[2, 1]) * (xs - p[2, 0]) + (p[2, 0] - p[1, 0]) * (ys - p[2, 1])) / d; wb = ((p[2, 1] - p[0, 1]) * (xs - p[2, 0]) + (p[0, 0] - p[2, 0]) * (ys - p[2, 1])) / d
            mk = (wa >= -1e-3) & (wb >= -1e-3) & (wa + wb <= 1 + 1e-3); sub = (slice(ya, yb + 1), slice(xa, xb + 1))
            tid[sub] = np.where(mk, t, tid[sub]); ba[sub] = np.where(mk, wa, ba[sub]); bb[sub] = np.where(mk, wb, bb[sub])
        P = co[tri]; e1 = P[:, 1] - P[:, 0]; e2 = P[:, 2] - P[:, 0]; U = uv[tri]; du1 = U[:, 1, 0] - U[:, 0, 0]; du2 = U[:, 2, 0] - U[:, 0, 0]; dv1 = -(U[:, 1, 1] - U[:, 0, 1]); dv2 = -(U[:, 2, 1] - U[:, 0, 1])
        nohome = int((found & (tid < 0)).sum()); found = found & (tid >= 0); out = np.zeros_like(v)
        for r0 in range(0, Hs, 256):
            sl = slice(r0, r0 + 256); mk = found[sl]; t = tid[sl][mk]
            if not len(t): continue
            a_ = ba[sl][mk].astype(np.float64)[:, None]; b_ = bb[sl][mk].astype(np.float64)[:, None]; N = no[tri[t, 0]] * a_ + no[tri[t, 1]] * b_ + no[tri[t, 2]] * (1 - a_ - b_); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
            q1p = np.cross(e2[t], N); q0p = np.cross(N, e1[t]); sgn = np.where((N * np.cross(e1[t], e2[t])).sum(1) >= 0, 1.0, -1.0)[:, None]; turned += int((sgn < 0).sum())
            T = (q1p * du1[t][:, None] + q0p * du2[t][:, None]) * sgn; B = (q1p * dv1[t][:, None] + q0p * dv2[t][:, None]) * sgn
            sc_ = 1.0 / np.sqrt(np.maximum(np.maximum((T * T).sum(1), (B * B).sum(1)), 1e-30))[:, None]; T *= sc_; B *= sc_
            n = v[sl][mk].astype(np.float64); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); det = (T * np.cross(B, N)).sum(1); det = np.where(np.abs(det) < 1e-12, 1e-12, det)
            xyz = np.stack([(n * np.cross(B, N)).sum(1), (n * np.cross(N, T)).sum(1), (n * np.cross(T, B)).sum(1)], 1) / det[:, None]; xyz /= np.maximum(np.linalg.norm(xyz, axis=1, keepdims=True), 1e-12)
            o = out[sl]; o[mk] = xyz.astype(np.float32); out[sl] = o
        v = out; del tid, ba, bb, out
    away = found & (v[..., 2] <= 0); fn = found & ~away; a = fn[..., None].astype(np.float32); w = box(a); gotn = w[..., 0] > 0; m = box(v * a) / np.maximum(w, 1e-6)
    if foot > 1:
        k = int(round(over * foot)); c = over // 2
        num = ndimage.uniform_filter(v * a, size=(k, k, 1), mode="nearest")[c::over, c::over]; den = ndimage.uniform_filter(a, size=(k, k, 1), mode="nearest")[c::over, c::over]; m = np.where(gotn[..., None], num / np.maximum(den, 1e-6), m)
    idx = ndimage.distance_transform_edt(~gotn, return_distances=False, return_indices=True); m = m[idx[0], idx[1]]; m /= np.maximum(np.linalg.norm(m, axis=2, keepdims=True), 1e-6)
    # in three.js's frame the two slopes are neither square to each other nor of one length, so the picture's lean is not the normal's own: the hold is wider there
    TILT = float(arg.get("--tilt", 85.0 if said.get("frame", "three") == "three" else TILT)); zmin = np.cos(np.radians(TILT)); ov = m[..., 2] < zmin; xy = np.linalg.norm(m[..., :2], axis=2, keepdims=True); k = np.sqrt(1 - zmin * zmin) / np.maximum(xy, 1e-6)
    m = np.where(ov[..., None], np.concatenate([m[..., :2] * k, np.full_like(xy, zmin)], 2), m); nor = np.clip(np.round((m + 1) / 2 * 255), 0, 255).astype(np.uint8)
    # which texels a hair triangle covers
    cover = np.zeros((bh, bw), np.uint8); p = uv[tri] * [W, H] - [x0, y0]
    for i in range(0, len(p), 4096): cv2.fillPoly(cover, list(np.round(p[i:i + 4096] * 16).astype(np.int32)), 255, shift=4)
    RING = int(arg.get("--ring", 4)); cover = cover > 0; ring = ndimage.binary_dilation(cover, iterations=RING) & ~cover; alpha = np.where(cover | ring, 255, 0).astype(np.uint8)
    # the fill comes from the nearest texel a hair triangle covers that has a ray of its own (not from a texel outside the triangles)
    src = cover & gotn; idx = ndimage.distance_transform_edt(~src, return_distances=False, return_indices=True); nor = nor[idx[0], idx[1]]
    N = np.zeros((H, W, 4), np.uint8); N[..., :3] = (128, 128, 255); N[y0:y0 + bh, x0:x0 + bw] = np.dstack([np.where((alpha > 0)[..., None], nor, (128, 128, 255)).astype(np.uint8), alpha])
    C = np.zeros((H, W, 4), np.uint8); C[y0:y0 + bh, x0:x0 + bw] = np.dstack([np.where((alpha > 0)[..., None], col, 0).astype(np.uint8), alpha])
    Image.fromarray(N).save(OUT + ".normal.png", optimize=True); Image.fromarray(C).save(OUT + ".colour.png", optimize=True)
    # texels to a mm along the surface, by triangle
    mm = float(arg.get("--mm", 0)); tex = None
    if mm:
        A3 = np.linalg.norm(np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]]), axis=1) / 2 * mm * mm
        q = uv[tri] * [W, H]; A2 = np.abs((q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1])) / 2
        r = np.sqrt(A2 / np.maximum(A3, 1e-12)); o = np.argsort(r); cw = np.cumsum(A3[o]) / A3.sum(); tex = [round(float(r[o][np.searchsorted(cw, f)]), 2) for f in (0.05, 0.5, 0.95)]
    said.update(normalsFootprintInTexels=foot, ringOfFillInTexels=RING, texelsOfTheRing=int(ring.sum()), raysInTrianglesWhoseWindingOpposesTheNormals=turned, raysFoundHairOutsideEveryTriangle=nohome, texelsAHairTriangleCovers=int(cover.sum()), ofThemWithARayOfTheirOwn=int((cover & gotn).sum()), shareOfTheAtlas=round(float(cover.sum()) / (W * H), 4),
                raysThatMetASideTurnedAway=round(float(away.sum() / max(found.sum(), 1)), 5), keptTexelsHeldToTheMostTilt=round(float((ov & gotn).sum() / max(gotn.sum(), 1)), 5), mostTiltKeptDeg=TILT,
                dotsInTheNormals=lone(nor, cover & gotn), texelsToAMm_5_50_95_byArea=tex,
                files={os.path.basename(OUT + e): dict(bytes=os.path.getsize(OUT + e)) for e in (".normal.png", ".colour.png")})
    # laid out for tripo_hair_views.py: the mesh as both tiers, RGB pictures
    V = OUT + ".views/"; os.makedirs(V, exist_ok=True); n = arg["--name"]
    for t in ("film", "rough"):
        np.savez(V + "%s_hair.%s.npz" % (n, t), co=z["co"], no=z["no"], uv=z["uv"], tri=z["tri"])
        Image.fromarray(N[..., :3]).save(V + "%s_hair.%s.normal.jpg" % (n, t), quality=95, subsampling=0); Image.fromarray(C[..., :3]).save(V + "%s_hair.%s.colour.jpg" % (n, t), quality=92, subsampling=0)
    json.dump(said, open(OUT + ".redraw.json", "w"), indent=1); print(json.dumps(said))


if __name__ == "__main__":
    pack() if arg.get("--pack") else draw()
