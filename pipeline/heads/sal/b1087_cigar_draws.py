"""
B1087 (4):
  1. Seat the cigar -1.6 mm in Z (matching on both rough and film) so it sits
     cleanly in the left mouth corner without clipping the upper lip corner at
     rest, smile, and laugh.
  2. On rough: pack cigar's 4 materials (clay_cigar, clay_band, clay_ember,
     clay_ash) into ONE atlas material (1 draw) keeping cigar as ONE mesh named
     'cigar', and pack each eyeball's 2 materials (clay_eye, clay_iris) into ONE
     atlas material (1 draw each) -> total rough draws 9 -> 4
     (head=1, cigar=1, eyeball_L=1, eyeball_R=1).
"""
import bpy, sys, os
import numpy as np

CIGAR_DZ = -0.0016  # -1.6 mm in Blender Z (vertical)


def img_to_rgba(img, tw, th):
    w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)
    if (w, h) != (tw, th):
        # Nearest/bilinear resize via simple index grid
        yi = np.linspace(0, h - 1, th).astype(np.int32)
        xi = np.linspace(0, w - 1, tw).astype(np.int32)
        px = px[np.ix_(yi, xi)]
    return px


def make_packed_image(name, arr_h_w_4, colorspace="sRGB"):
    h, w, _ = arr_h_w_4.shape
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = colorspace
    img.pixels.foreach_set(np.clip(arr_h_w_4, 0.0, 1.0).astype(np.float32).ravel())
    img.pack()
    return img


def merge_cigar_to_1_draw(cig_obj):
    mesh = cig_obj.data
    mats = list(mesh.materials)
    idx_by_prefix = {}
    for i, m in enumerate(mats):
        if not m:
            continue
        for p in ("clay_cigar", "clay_band", "clay_ember", "clay_ash"):
            if m.name.startswith(p):
                idx_by_prefix[p] = i

    def find_tex(mat_idx, substr):
        if mat_idx is None:
            return None
        m = mats[mat_idx]
        if not m or not m.use_nodes:
            return None
        for n in m.node_tree.nodes:
            if n.type == "TEX_IMAGE" and n.image and substr in n.image.name.lower():
                return n.image
        return None

    ash_img = find_tex(idx_by_prefix.get("clay_ash"), "ash")
    emb_base = find_tex(idx_by_prefix.get("clay_ember"), "ember_base")
    emb_emit = find_tex(idx_by_prefix.get("clay_ember"), "ember_emit")

    # 512x256 atlas:
    #   x in [0..256), y in [128..256) (u 0..0.5, v 0.5..1.0): white base / black emit (body + band)
    #   x in [0..256), y in [0..128)   (u 0..0.5, v 0.0..0.5): ash_base / black emit
    #   x in [256..512), y in [0..256) (u 0.5..1.0, v 0.0..1.0): ember_base / ember_emit
    atlas_base = np.ones((256, 512, 4), dtype=np.float32)
    atlas_emit = np.zeros((256, 512, 4), dtype=np.float32)
    atlas_emit[:, :, 3] = 1.0

    if ash_img is not None:
        atlas_base[0:128, 0:256, :] = img_to_rgba(ash_img, 256, 128)
    if emb_base is not None:
        atlas_base[0:256, 256:512, :] = img_to_rgba(emb_base, 256, 256)
    if emb_emit is not None:
        atlas_emit[0:256, 256:512, :] = img_to_rgba(emb_emit, 256, 256)

    img_b = make_packed_image("cigar_atlas_base", atlas_base, "sRGB")
    img_e = make_packed_image("cigar_atlas_emit", atlas_emit, "sRGB")

    uv_layer = mesh.uv_layers.active.data
    i_ash = idx_by_prefix.get("clay_ash", -1)
    i_emb = idx_by_prefix.get("clay_ember", -1)

    for poly in mesh.polygons:
        mi = poly.material_index
        for li in poly.loop_indices:
            u, v = uv_layer[li].uv
            u = float(u) % 1.0
            v = float(v) % 1.0
            if mi == i_emb:
                uv_layer[li].uv = (0.504 + 0.492 * u, 0.004 + 0.992 * v)
            elif mi == i_ash:
                uv_layer[li].uv = (0.004 + 0.492 * u, 0.004 + 0.492 * v)
            else:
                # body / band -> white quadrant (uses vertex Color)
                uv_layer[li].uv = (0.25, 0.75)
        poly.material_index = 0

    mat = bpy.data.materials.new(name="clay_cigar_atlas")
    mat.use_nodes = True
    mat.use_backface_culling = True
    nt = mat.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.88
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Emission Strength"].default_value = 2.4

    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "Color"
    tex_b = nt.nodes.new("ShaderNodeTexImage")
    tex_b.image = img_b
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0

    tex_e = nt.nodes.new("ShaderNodeTexImage")
    tex_e.image = img_e

    nt.links.new(attr.outputs["Color"], mix.inputs["A"])
    nt.links.new(tex_b.outputs["Color"], mix.inputs["B"])
    nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    nt.links.new(tex_e.outputs["Color"], bsdf.inputs["Emission Color"])
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    mesh.materials.clear()
    mesh.materials.append(mat)
    mesh.update()


def merge_eyeballs_to_1_draw_each(eye_objs):
    # Find iris image from first eyeball
    iris_img = None
    for o in eye_objs:
        for m in o.data.materials:
            if m and m.name.startswith("clay_iris") and m.use_nodes:
                for n in m.node_tree.nodes:
                    if n.type == "TEX_IMAGE" and n.image:
                        iris_img = n.image
                        break

    atlas = np.ones((256, 512, 4), dtype=np.float32)
    if iris_img is not None:
        atlas[0:256, 256:512, :] = img_to_rgba(iris_img, 256, 256)
    img_eye = make_packed_image("eye_atlas_base", atlas, "sRGB")

    mat = bpy.data.materials.new(name="clay_eye_atlas")
    mat.use_nodes = True
    mat.use_backface_culling = True
    nt = mat.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.05
    bsdf.inputs["Metallic"].default_value = 0.0

    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "Color"
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img_eye
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0

    nt.links.new(attr.outputs["Color"], mix.inputs["A"])
    nt.links.new(tex.outputs["Color"], mix.inputs["B"])
    nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    for o in eye_objs:
        mesh = o.data
        mats = list(mesh.materials)
        i_iris = next((i for i, m in enumerate(mats) if m and m.name.startswith("clay_iris")), -1)
        uv_layer = mesh.uv_layers.active.data
        for poly in mesh.polygons:
            mi = poly.material_index
            for li in poly.loop_indices:
                u, v = uv_layer[li].uv
                u = float(u) % 1.0
                v = float(v) % 1.0
                if mi == i_iris:
                    uv_layer[li].uv = (0.504 + 0.492 * u, 0.004 + 0.992 * v)
                else:
                    uv_layer[li].uv = (0.25, 0.50)
            poly.material_index = 0
        mesh.materials.clear()
        mesh.materials.append(mat)
        mesh.update()


def process_glb(in_path, out_path, reduce_draws):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    cig = bpy.data.objects["cigar"]
    cig.location.z += CIGAR_DZ

    if reduce_draws:
        merge_cigar_to_1_draw(cig)
        merge_eyeballs_to_1_draw_each([bpy.data.objects["eyeball_L"], bpy.data.objects["eyeball_R"]])
        # Remove unused legacy materials & images
        for m in list(bpy.data.materials):
            if m.users == 0:
                bpy.data.materials.remove(m)
        for img in list(bpy.data.images):
            if img.users == 0:
                bpy.data.images.remove(img)

    for m in bpy.data.materials:
        m.use_backface_culling = True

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
        mode, inp, outp = spec.split(":", 2)
        process_glb(inp, outp, reduce_draws=(mode == "rough"))
