"""Build one man's head from one starting head, by script, with no window.

  .tools/blender/blender --background --factory-startup --python \
      pipeline/blender/look/build_head.py -- <config/showcase.json> <man> <template id> <out folder> [--stills=presets,speech,stretch] [--export]

Reads: faces.* from the config (shape names, presets' order, budgets), look.json
(the route's own numbers), speech_from_units.json, and the man's file
(pipeline/blender/<man>/<man>.json: his sculpt, his shape corrections, what he
carries, his four presets). Writes into the out folder: record.json (everything
measured), stills (--stills) and the film and rough .glb (--export).
Nothing here knows a template by name except templates.py and look.json.
"""
import hashlib
import json
import math
import os
import platform
import sys
import time

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sculpt as SC      # noqa: E402
import templates as TP   # noqa: E402
try:
    import sal_call232 as SAL232  # noqa: E402
    import sal_volumes_layout as SVL  # noqa: E402
except ImportError:
    _repo_look = os.path.join(os.getcwd(), "pipeline", "blender", "look")
    if _repo_look not in sys.path:
        sys.path.insert(0, _repo_look)
    import sal_call232 as SAL232  # noqa: E402
    import sal_volumes_layout as SVL  # noqa: E402

_sal_heads_dir = os.path.abspath(os.path.join(HERE, "..", "..", "heads", "sal"))
if not os.path.isdir(_sal_heads_dir):
    _sal_heads_dir = os.path.abspath(os.path.join(os.getcwd(), "pipeline", "heads", "sal"))
if _sal_heads_dir not in sys.path:
    sys.path.insert(0, _sal_heads_dir)
import try2_head as TRY2  # noqa: E402
import retarget_68_shapes as RETARGET  # noqa: E402

T0 = time.perf_counter()
ARGV = sys.argv[sys.argv.index("--") + 1:]
CONFIG_PATH, MAN, TEMPLATE, OUT = ARGV[:4]
FLAGS = set(ARGV[4:])
SAMPLES = [int(f.split("=")[1]) for f in FLAGS if f.startswith("--samples=")]          # fewer samples for a quick look
SPEECH_SET = ([f.split("=")[1] for f in FLAGS if f.startswith("--speech-set=")] or ["units"])[0]   # which set carries the 15 names
TARGET_FORM = ([f.split("=", 1)[1] for f in FLAGS if f.startswith("--target-form=")] or ["sal_alt"])[0]
_RETARGET_OBJ = None
CFG = json.load(open(CONFIG_PATH))
LOOK = json.load(open(os.path.join(HERE, "look.json")))
SPEECH = json.load(open(os.path.join(HERE, "speech_from_units.json")))
MAN_PATH = os.path.join(HERE, "..", MAN.lower(), MAN.lower() + ".json")
MANCFG = json.load(open(MAN_PATH))
for _name, _own in MANCFG.get("presetTuning", {}).get(sys.argv[sys.argv.index("--") + 3], {}).items():
    if _name != "note":
        MANCFG["presets"][_name].update(_own)      # this template's own weights for a preset
TOOLS = os.path.join(HERE, "..", "..", "..", ".tools", "templates")
NAMES = TP.shape_names(CFG, MAN)
FACES = CFG["faces"]
os.makedirs(OUT, exist_ok=True)
REC = {"man": MAN, "template": TEMPLATE, "seconds": {}, "notes": []}
SOFT = ("skin", "mouth_interior")
MOUTH = ("teeth_upper", "teeth_lower", "tongue", "gums")
CLAY = {"skin": None, "hair": (0.056, 0.045, 0.039), "stand": (0.30, 0.24, 0.30), "mouth_interior": (0.010, 0.005, 0.005),
        "gums": (0.048, 0.018, 0.018), "tongue": (0.48, 0.165, 0.155), "teeth_upper": (0.86, 0.82, 0.72),
        "teeth_lower": (0.86, 0.82, 0.72), "eye": (0.92, 0.90, 0.84), "iris": (0.072, 0.046, 0.030), "pupil": (0.006, 0.006, 0.006),
        "cigar": (0.095, 0.048, 0.022), "band": (0.82, 0.78, 0.70), "ember": (0.64, 0.024, 0.003)}
# Call 209 (M121 pt 3-4): Sal ruddy skin paint strength (0.0 = P1 F1-exact default, 1.0 = P2 richer)
SAL_SKIN_RUDDY_STRENGTH = 0.0


def hex_linear(h):
    """a colour of the config ("#rrggbb", as the eye reads it) as the three linear numbers a point's paint is kept in."""
    s = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in s)


# ONE CLAY (ruling B212): the look's config is the one home of the skin's colour. The skin part's paint is
# config/look.json materials.clay.colourA; it was a number of this file (0.62, 0.34, 0.27 = #ce9e8e) until 2 December.
# What is mixed from it point by point moves with it: the lips' tint, the nostrils' shade, the fade into the hair's clay.
CLAY_FROM = os.path.join(HERE, "..", "..", "..", "config", "look.json")
CLAY_HEX = json.load(open(CLAY_FROM))["materials"]["clay"]["colourA"]
CLAY["skin"] = hex_linear(CLAY_HEX)
REC["clay_skin"] = dict(read_from="config/look.json materials.clay.colourA", colour=CLAY_HEX, linear=[round(x, 4) for x in CLAY["skin"]])


def lap(name):
    global T0
    REC["seconds"][name] = round(time.perf_counter() - T0, 2)
    T0 = time.perf_counter()


# ---------------------------------------------------------------- Blender bits
def new_object(name, verts, polys, uvs=None, mats=None, mat_of_poly=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(p) for p in polys])
    if uvs is not None:
        layer = me.uv_layers.new(name="UVMap")
        layer.data.foreach_set("uv", np.array([c for u in uvs for c in u], dtype=np.float32).ravel())
    if mats:
        for m in mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", np.array(mat_of_poly, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), dtype=bool))
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def read_mesh(me):
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    polys = [tuple(p.vertices) for p in me.polygons]
    uvs = None
    if me.uv_layers:
        d = me.uv_layers[0].data
        uvs = [tuple((d[i].uv[0], d[i].uv[1]) for i in p.loop_indices) for p in me.polygons]
    mi = np.empty(len(me.polygons), dtype=np.int32)
    me.polygons.foreach_get("material_index", mi)
    return co.reshape(-1, 3).copy(), polys, uvs, mi


def _pack_rgba_image(name, rgba, colorspace="sRGB"):
    h, w, _ = rgba.shape
    old = bpy.data.images.get(name)
    if old is not None:
        bpy.data.images.remove(old)
    img = bpy.data.images.new(name, width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = colorspace
    img.pixels.foreach_set(np.clip(rgba, 0.0, 1.0).astype(np.float32).ravel())
    img.pack()
    return img


def make_clay_stipple_normal_image(size=512):
    """Seamless tangent-space normal map with subtle fine clay stipple and gentle tool marks (kit/03 line 73)."""
    rng = np.random.default_rng(22701)
    y, x = np.mgrid[0:size, 0:size]
    u = 2.0 * np.pi * x / size
    v = 2.0 * np.pi * y / size
    h = np.zeros((size, size), dtype=np.float64)
    # fine hand-tooled clay micro-grain (subtle organic pores/stipple readable at 1x & 2x like F1, without harsh noise)
    for freqs, amp in [((8, 13, 19), 0.28), ((27, 37, 51), 0.34), ((71, 93, 117), 0.24)]:
        for f in freqs:
            for _ in range(3):
                kx = int(rng.integers(-f, f + 1))
                ky = int(rng.integers(-f, f + 1))
                if kx == 0 and ky == 0:
                    kx = f
                ph = float(rng.uniform(0.0, 2.0 * np.pi))
                h += (amp / (3.0 * len(freqs))) * np.sin(kx * u + ky * v + ph)
    # fine clay grain stipple (lightly smoothed)
    grain = rng.normal(0.0, 0.26, (size, size))
    grain = (grain + np.roll(grain, 1, 0) + np.roll(grain, -1, 0) + np.roll(grain, 1, 1) + np.roll(grain, -1, 1)) / 5.0
    h += grain
    h /= max(float(np.std(h)), 1e-6)
    gx = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) * 0.5
    gy = (np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)) * 0.5
    strength = 0.34
    nx = -gx * strength
    ny = -gy * strength
    nz = np.ones_like(nx)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    rgba = np.ones((size, size, 4), dtype=np.float32)
    rgba[:, :, 0] = (nx / nlen) * 0.5 + 0.5
    rgba[:, :, 1] = (ny / nlen) * 0.5 + 0.5
    rgba[:, :, 2] = (nz / nlen) * 0.5 + 0.5
    return _pack_rgba_image("clay_stipple_normal", rgba, colorspace="Non-Color")


def make_ember_textures(size=512):
    """High-res 512x512 grey-flecked ash ring surrounding a dense face packed with glowing ember grains (M149 3(j))."""
    rng = np.random.default_rng(24109)
    yy, xx = np.mgrid[0:size, 0:size]
    u = (xx + 0.5) / size * 2.0 - 1.0
    v = (yy + 0.5) / size * 2.0 - 1.0
    r = np.hypot(u, v)
    ang = np.arctan2(v, u)
    # organic craggy outer ash ring (re > 0.74)
    edge_warp = 0.026 * np.sin(3 * ang + 0.7) + 0.018 * np.cos(5 * ang - 1.2) + 0.014 * np.sin(9 * ang + 2.1)
    re = r + edge_warp

    # Grey-flecked ash crust texture (F1: medium-light speckled grey ash ring, NOT solid black!)
    g1 = rng.uniform(0.0, 1.0, (size, size))
    g1 = (g1 + np.roll(g1, 1, 0) + np.roll(g1, -1, 0) + np.roll(g1, 1, 1) + np.roll(g1, -1, 1)) / 5.0
    g2 = rng.uniform(0.0, 1.0, (size // 4, size // 4))
    g2 = np.repeat(np.repeat(g2, 4, axis=0), 4, axis=1)
    fleck = (rng.uniform(0.0, 1.0, (size, size)) > 0.62).astype(np.float32)
    wrinkle = 0.5 + 0.5 * np.sin(ang * 14.0 + r * 24.0 + g2 * 2.2)
    # Outer rim is brighter flecked grey ash (0.20..0.52), inner ash crevices darker charcoal (0.04..0.12)
    rim_ash = np.clip((re - 0.70) / 0.24, 0.0, 1.0)
    ash_val = (0.045 + 0.055 * g1 + 0.040 * g2 * wrinkle) * (1.0 - rim_ash) + (
        0.16 + 0.22 * g1 + 0.14 * fleck + 0.08 * wrinkle
    ) * rim_ash

    base = np.ones((size, size, 4), dtype=np.float32)
    base[:, :, 0] = ash_val * 1.03
    base[:, :, 1] = ash_val * 1.00
    base[:, :, 2] = ash_val * 0.99

    emit = np.zeros((size, size, 4), dtype=np.float32)
    emit[:, :, 3] = 1.0

    # Inner burnt face packed with glowing coal bed & hundreds of crisp glowing grains (matching F1's ~658 glowing px!)
    coal_bed = np.clip(1.0 - (re - 0.56) / 0.22, 0.0, 1.0)
    # Warm glowing under-bed in crevices between grains
    bed_noise = 0.55 + 0.45 * np.sin(u * 23.0 + np.cos(v * 19.0) * 1.4) * np.cos(v * 25.0 - np.sin(u * 17.0) * 1.3)
    bed_w = coal_bed * (0.28 + 0.42 * bed_noise)
    base[:, :, 0] = np.maximum(base[:, :, 0], bed_w * 0.85)
    base[:, :, 1] = np.maximum(base[:, :, 1], bed_w * 0.18)
    base[:, :, 2] = np.maximum(base[:, :, 2], bed_w * 0.015)
    emit[:, :, 0] = np.maximum(emit[:, :, 0], bed_w * 1.15)
    emit[:, :, 1] = np.maximum(emit[:, :, 1], bed_w * 0.24)
    emit[:, :, 2] = np.maximum(emit[:, :, 2], bed_w * 0.015)

    # Dense packed glowing ember grains (yellow-white hot cores + orange + deep red)
    n_specks = 820
    for i in range(n_specks):
        sr = math.sqrt(float(rng.uniform(0.0, 1.0))) * 0.72
        sa = float(rng.uniform(0.0, 2.0 * math.pi))
        cx = (sr * math.cos(sa) * 0.5 + 0.5) * size
        cy = (sr * math.sin(sa) * 0.5 + 0.5) * size
        rad_px = float(rng.uniform(2.2, 5.4)) * (1.06 - 0.24 * sr)
        x0, x1 = max(0, int(cx - rad_px * 2 - 1)), min(size, int(cx + rad_px * 2 + 2))
        y0, y1 = max(0, int(cy - rad_px * 2 - 1)), min(size, int(cy + rad_px * 2 + 2))
        if x0 >= x1 or y0 >= y1:
            continue
        dx = xx[y0:y1, x0:x1] - cx
        dy = yy[y0:y1, x0:x1] - cy
        d2 = (dx * dx + dy * dy) / (rad_px * rad_px)
        w = np.exp(-d2 * 1.75) * coal_bed[y0:y1, x0:x1]
        hot = float(rng.uniform(0.0, 1.0))
        if hot > 0.66:
            col = np.array((1.00, 0.78, 0.14), dtype=np.float32)
            em_gain = 2.25
        elif hot > 0.28:
            col = np.array((1.00, 0.34, 0.025), dtype=np.float32)
            em_gain = 1.85
        else:
            col = np.array((0.94, 0.12, 0.01), dtype=np.float32)
            em_gain = 1.40
        for ch in range(3):
            base[y0:y1, x0:x1, ch] = np.maximum(base[y0:y1, x0:x1, ch], w * col[ch] * 0.94)
            emit[y0:y1, x0:x1, ch] = np.maximum(emit[y0:y1, x0:x1, ch], w * col[ch] * em_gain)

    # Dark ash flecks scattered across the ember bed (~28% dark crevices so individual glowing grains pop like F1!)
    ash_fleck_noise = (
        np.sin(u * 35.0 + np.cos(v * 29.0) * 1.8) * np.cos(v * 37.0 - np.sin(u * 31.0) * 1.7)
    )
    ash_chunk = np.clip((ash_fleck_noise - 0.36) / 0.38, 0.0, 1.0) * coal_bed
    for ch in range(3):
        emit[:, :, ch] *= (1.0 - 0.84 * ash_chunk)
        base[:, :, ch] = base[:, :, ch] * (1.0 - 0.72 * ash_chunk) + ash_val * 0.65 * ash_chunk

    img_base = _pack_rgba_image("cigar_ember_base", base, colorspace="sRGB")
    img_emit = _pack_rgba_image("cigar_ember_emit", emit, colorspace="sRGB")
    return img_base, img_emit


def make_ash_texture(width=512, height=256):
    """High-res dark charred ash crust with crisp grey-white ash flecks meeting the cigar ember (F1)."""
    rng = np.random.default_rng(251)
    u = np.linspace(0.0, 2.0 * math.pi, width, endpoint=False)[None, :]  # wraps seamlessly around cigar!
    v = np.linspace(0.0, 1.0, height)[:, None]  # 0 = brown tobacco burn line, 1 = ember rim

    # Multi-frequency organic charred tobacco grain + flaking ash ridges (periodic in u)
    grain1 = 0.5 + 0.5 * np.sin(u * 14.0 + v * 22.0 + 0.9 * np.cos(u * 7.0 - v * 15.0))
    grain2 = 0.5 + 0.5 * np.cos(u * 31.0 - v * 41.0 + 0.7 * np.sin(u * 19.0 + v * 27.0))
    crackle = np.clip((grain1 * grain2) ** 0.85, 0.0, 1.0)

    # Fine high-resolution salt-and-pepper ash flecks matching F1's crisp charred ash crust
    n_fine = rng.random((height, width))
    n_med = rng.random((height // 2, width // 2)).repeat(2, axis=0).repeat(2, axis=1)
    n_coarse = rng.random((height // 4, width // 4)).repeat(4, axis=0).repeat(4, axis=1)
    fleck_field = 0.42 * n_fine + 0.36 * n_med + 0.22 * n_coarse
    bright_fleck = np.clip((fleck_field - 0.56) / 0.22, 0.0, 1.0) ** 1.25
    mid_fleck = np.clip((fleck_field - 0.38) / 0.30, 0.0, 1.0)

    # Organic jagged burn line near v ~ 0.10..0.20 transitioning from dark scorched brown leaf to dark charcoal
    burn_edge = 0.13 + 0.045 * np.sin(u * 5.0 + 0.4) + 0.025 * np.cos(u * 11.0 - 0.7)
    is_char = np.clip((v - burn_edge) / 0.08, 0.0, 1.0)
    # Near the glowing ember edge (v -> 1.0), crisp grey-white ash flecks are denser & brighter like F1
    ember_prox = np.clip((v - 0.22) / 0.72, 0.0, 1.0)

    # Deep dark charcoal base (0.028..0.075) + crisp light-grey/white ash flecks (up to 0.78)
    char_base = 0.028 + 0.048 * crackle
    ash_grey = np.clip(
        char_base + (0.14 + 0.22 * ember_prox) * mid_fleck + (0.42 + 0.36 * ember_prox) * bright_fleck,
        0.0,
        0.86,
    )

    # Scorched dark brown tobacco right behind the burn line
    scorch_r = 0.075 + 0.025 * grain1
    scorch_g = 0.038 + 0.012 * grain1
    scorch_b = 0.018 + 0.006 * grain1

    rgba = np.ones((height, width, 4), dtype=np.float32)
    rgba[:, :, 0] = scorch_r * (1.0 - is_char) + (ash_grey * 1.03) * is_char
    rgba[:, :, 1] = scorch_g * (1.0 - is_char) + (ash_grey * 1.00) * is_char
    rgba[:, :, 2] = scorch_b * (1.0 - is_char) + (ash_grey * 0.99) * is_char
    return _pack_rgba_image("cigar_ash_base", rgba, colorspace="sRGB")


def make_iris_texture(size=256):
    """F1 dark charcoal-brown iris with subtle warm grey-olive radial stroma ring & crisp dark limbal ring."""
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    u = (xx + 0.5) / size * 2.0 - 1.0
    v = (yy + 0.5) / size * 2.0 - 1.0
    r = np.sqrt(u * u + v * v)
    ang = np.arctan2(v, u)

    # Multi-frequency radial stroma fibres (periodic in angle)
    f1 = 0.5 + 0.5 * np.sin(ang * 28.0 + 0.40 * np.sin(ang * 7.0) + r * 2.6)
    f2 = 0.5 + 0.5 * np.cos(ang * 47.0 - 0.35 * np.cos(ang * 11.0) - r * 3.8)
    f3 = 0.5 + 0.5 * np.sin(ang * 79.0 + r * 5.2)
    fibres = 0.44 * f1 + 0.34 * f2 + 0.22 * f3
    # Sharpen radial spoke contrast slightly so subtle stroma ring reads cleanly at 5x
    spokes = np.clip((fibres - 0.18) / 0.78, 0.0, 1.0) ** 1.20

    # Focused warm grey-olive mid-iris stroma ring (r ~ 0.52..0.74) inside dark charcoal-brown outer limbal ring
    stroma_ring = np.exp(-((r - 0.61) / 0.15) ** 2)
    limbal = 1.0 - 0.84 * np.clip((r - 0.76) / 0.24, 0.0, 1.0) ** 1.25
    inner_ring = 1.0 - 0.30 * np.clip((0.46 - r) / 0.16, 0.0, 1.0)
    # Slightly darker top rim under upper lid shadow + slightly lighter lower-mid stroma like F1
    vert_grad = 1.0 - 0.14 * np.clip(v, 0.0, 1.0) + 0.12 * np.clip(-v, 0.0, 1.0)

    lum_base = (0.58 + 0.26 * spokes) * limbal * inner_ring * vert_grad
    ring_lift = stroma_ring * (0.24 + 0.58 * spokes) * limbal * vert_grad

    # Dark charcoal-brown base + subtle warm grey-olive radial stroma ring matching F1 at 5x
    rgba = np.ones((size, size, 4), dtype=np.float32)
    rgba[:, :, 0] = np.clip(0.60 * lum_base + 0.48 * ring_lift, 0.05, 0.86)
    rgba[:, :, 1] = np.clip(0.55 * lum_base + 0.52 * ring_lift, 0.05, 0.86)
    rgba[:, :, 2] = np.clip(0.46 * lum_base + 0.46 * ring_lift, 0.04, 0.80)
    return _pack_rgba_image("sal_iris_base", rgba, colorspace="sRGB")


def _smooth_vertex_field(field, polys, n_verts, iters=2, lam=0.45):
    """Fast graph-Laplacian smoothing of a scalar vertex field to eliminate saw-tooth displacement steps."""
    if iters <= 0:
        return field
    u_list, v_list = [], []
    for p in polys:
        k = len(p)
        for i in range(k):
            a, b = p[i], p[(i + 1) % k]
            u_list.append(a); v_list.append(b)
            u_list.append(b); v_list.append(a)
    u = np.array(u_list, dtype=np.int64)
    v = np.array(v_list, dtype=np.int64)
    deg = np.bincount(u, minlength=n_verts).astype(np.float64)
    deg = np.maximum(deg, 1.0)
    out = field.astype(np.float64).copy()
    for _ in range(iters):
        acc = np.bincount(u, weights=out[v], minlength=n_verts)
        avg = acc / deg
        out = (1.0 - lam) * out + lam * avg
    return out


def clay(name, rgb, vertex_colour=False, rough=0.8, coat=0.0, coat_rough=0.05, emit=0.0,
         normal_img=None, normal_strength=0.16, normal_scale=6.0, base_img=None, emit_img=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    if coat > 0 and "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = coat_rough
    if base_img is not None:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = base_img
        nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    elif vertex_colour:
        a = nt.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "Col"
        nt.links.new(a.outputs["Color"], b.inputs["Base Color"])
    if emit_img is not None and "Emission Color" in b.inputs:
        etex = nt.nodes.new("ShaderNodeTexImage")
        etex.image = emit_img
        nt.links.new(etex.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = emit if emit > 0 else 2.2
    elif emit > 0 and "Emission Color" in b.inputs:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = emit
    if normal_img is not None and "Normal" in b.inputs:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (normal_scale, normal_scale, 1.0)
        ntex = nt.nodes.new("ShaderNodeTexImage")
        ntex.image = normal_img
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = normal_strength
        nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], ntex.inputs["Vector"])
        nt.links.new(ntex.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], b.inputs["Normal"])
    return m


def with_modifier(H, parts, kind, protect_mask=None, **kw):
    """run a Blender modifier over the head's points; returns (evaluate(coords), cleanup)."""
    sel = np.where(np.isin(H["part"], parts))[0]
    remap = -np.ones(len(H["part"]), dtype=np.int64)
    remap[sel] = np.arange(len(sel))
    order = sorted(set(H["part"][sel]))
    pp = [(i, p) for i, p in enumerate(H["polys"]) if remap[p[0]] >= 0]
    mats = [bpy.data.materials.new("tmp_" + o) for o in order]
    ob = new_object("tmp", H["verts"][sel], [tuple(remap[list(p)]) for _, p in pp],
                    [H["uvs"][i] for i, _ in pp] if H["uvs"] else None, mats,
                    [order.index(H["part"][p[0]]) for _, p in pp])
    if protect_mask is not None and kind == "DECIMATE":
        vg = ob.vertex_groups.new(name="protect")
        pm_sel = protect_mask[sel]
        for idx_local in np.where(pm_sel > 0.01)[0]:
            vg.add([int(idx_local)], float(pm_sel[idx_local]), "REPLACE")
        kw = dict(kw, vertex_group="protect", invert_vertex_group=True, vertex_group_factor=6.0)
    mod = ob.modifiers.new("m", kind)
    for k, v in kw.items():
        setattr(mod, k, v)

    def ev(co=None, full=False):
        if co is not None:
            ob.data.vertices.foreach_set("co", np.asarray(co[sel], dtype=np.float64).ravel())
            ob.data.update()
        dg = bpy.context.evaluated_depsgraph_get()
        dg.update()
        eo = ob.evaluated_get(dg)
        me = eo.to_mesh()
        if full:
            r = read_mesh(me)
        else:
            a = np.empty(len(me.vertices) * 3)
            me.vertices.foreach_get("co", a)
            r = a.reshape(-1, 3).copy()
        eo.to_mesh_clear()
        return r

    def done():
        bpy.data.objects.remove(ob)
    return ev, done, order, sel


def subdivide(H, levels):
    ev, done, order, sel = with_modifier(H, list(set(H["part"])), "SUBSURF", levels=levels, render_levels=levels)
    V, polys, uvs, mi = ev(full=True)
    part = np.empty(len(V), dtype=object)
    for p, m in zip(polys, mi):
        for i in p:
            part[i] = order[m]
    floor = LOOK["deltaFloorM"]
    shapes = {}
    for k, d in H["shapes"].items():
        dd = ev(H["verts"] + d) - V
        dd[np.linalg.norm(dd, axis=1) < floor] = 0.0
        shapes[k] = dd
    ev(H["verts"])
    done()
    return dict(verts=V, polys=polys, uvs=uvs, part=part, shapes=shapes)


def reduce_gums_for_film_budget(H, keep_names, gums_target=2000):
    """Pass 19 Step 1: Decimate ONLY the hidden disconnected 'gums' part (8,309 -> ~2,000 pts)
    so sal-head.film.glb stays <= 30,000 points with ZERO vertices removed from skin, eyes, lips, teeth, or tongue."""
    g_count = int((H["part"] == "gums").sum())
    if g_count <= gums_target:
        return H
    ev, done, order, sel = with_modifier(H, ["gums"], "DECIMATE", ratio=min(1.0, gums_target / g_count))
    Vg, pg, uvg, _ = ev(full=True)
    done()
    old = H["verts"][sel]
    remap_g = -np.ones(len(H["part"]), dtype=np.int64)
    remap_g[sel] = np.arange(len(sel))
    tris = []
    for q in H["polys"]:
        if remap_g[q[0]] >= 0:
            r = remap_g[list(q)]
            tris += [(r[0], r[i], r[i + 1]) for i in range(1, len(r) - 1)]
    tris = np.array(tris)
    tree = BVHTree.FromPolygons([tuple(v) for v in old], [tuple(t) for t in tris])
    idx = np.zeros((len(Vg), 3), dtype=np.int64)
    wts = np.zeros((len(Vg), 3))
    for i, v in enumerate(Vg):
        hit = tree.find_nearest(Vector(v))
        t = tris[hit[2]]
        a, b, c = old[t]
        q = np.array(hit[0])
        v0, v1, v2 = b - a, c - a, q - a
        d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
        den = d00 * d11 - d01 * d01 or 1e-20
        w1 = (d11 * d20 - d01 * d21) / den
        w2 = (d00 * d21 - d01 * d20) / den
        idx[i] = t
        wts[i] = (1 - w1 - w2, w1, w2)

    keep_idx = np.where(H["part"] != "gums")[0]
    k_remap = -np.ones(len(H["part"]), dtype=np.int64)
    k_remap[keep_idx] = np.arange(len(keep_idx))
    off = len(keep_idx)
    polys_k = [tuple(int(k_remap[i]) for i in q) for q in H["polys"] if k_remap[q[0]] >= 0]
    uvs_k = [H["uvs"][pi] for pi, q in enumerate(H["polys"]) if k_remap[q[0]] >= 0] if H.get("uvs") else None
    polys_g = [tuple(int(i) + off for i in q) for q in pg]
    new_V = np.vstack([H["verts"][keep_idx], Vg])
    new_part = np.concatenate([H["part"][keep_idx], np.array(["gums"] * len(Vg), dtype=object)])
    new_col = np.vstack([H["colour"][keep_idx], (H["colour"][sel][idx] * wts[:, :, None]).sum(1)])
    new_shapes = {}
    for k in keep_names:
        d = H["shapes"][k]
        dg = (d[sel][idx] * wts[:, :, None]).sum(1)
        dg[np.linalg.norm(dg, axis=1) < LOOK["deltaFloorM"]] = 0.0
        new_shapes[k] = np.vstack([d[keep_idx], dg])
    HF = dict(H)
    HF["verts"] = new_V
    HF["polys"] = polys_k + polys_g
    if uvs_k is not None:
        HF["uvs"] = uvs_k + (uvg if uvg else [])
    HF["part"] = new_part
    HF["colour"] = new_col
    HF["shapes"] = new_shapes
    if H.get("cigar") is not None:
        cg = dict(H["cigar"])
        cg["ring"] = k_remap[H["cigar"]["ring"]]
        HF["cigar"] = cg
    return HF


def reduce(H, budget, keep_names):
    """fewer points: each part is decimated on its own, then every shape is carried
    over by where each new point sits on the old surface."""
    # B601 (2): Keep 3D brows verbatim (0 decimation) so rough-tier brows have 0 holes,
    # 0 loose slivers, and 0.00 mm outline error against the film tier.
    H_orig_part = H["part"]
    br = H.get("brows_vrange")
    if br is not None and br[1] > br[0]:
        part_work = H_orig_part.copy()
        part_work[br[0]:br[1]] = "_brows_keep"
        H = dict(H, part=part_work)
    counts = {p: int((H["part"] == p).sum()) for p in sorted(set(H["part"]))}
    want = {p: min(counts[p], LOOK["roughParts"].get(p, counts[p])) for p in counts if p != "skin"}
    want["skin"] = max(500, budget - sum(want.values()))
    Vn, Pn, Un, partn, coln = [], [], [], [], []
    Sn = {k: [] for k in keep_names}
    off = 0
    groups = [[p for p in SOFT if p in counts]] + [[p] for p in counts if p not in SOFT]   # skin and socket are one piece
    for grp in groups:
        have, aim = sum(counts[p] for p in grp), sum(want[p] for p in grp)
        if grp == ["_brows_keep"]:
            # Copy 3D brows verbatim without DECIMATE
            sel = np.where(H["part"] == "_brows_keep")[0]
            remap = -np.ones(len(H["part"]), dtype=np.int64)
            remap[sel] = np.arange(len(sel))
            V = H["verts"][sel].copy()
            polys, uvs = [], []
            for pi, q in enumerate(H["polys"]):
                if remap[q[0]] >= 0:
                    polys.append(tuple(int(remap[i]) for i in q))
                    if H["uvs"] is not None:
                        uvs.append(H["uvs"][pi])
            for k in keep_names:
                dd = H["shapes"][k][sel].copy()
                dd[np.linalg.norm(dd, axis=1) < LOOK["deltaFloorM"]] = 0.0
                Sn[k].append(dd)
            coln.append(H["colour"][sel].copy())
            Vn.append(V)
            Pn += [tuple(int(i) + off for i in q) for q in polys]
            Un += uvs if H["uvs"] else []
            partn += ["skin"] * len(V)
            off += len(V)
            continue
        pmask = None
        if "skin" in grp:
            V_all = H["verts"]
            pmask = np.zeros(len(V_all), dtype=np.float64)
            # B675 Step 2 (ROUGH ONLY): take triangles from hidden back-of-skull/nape first (0.08),
            # while protecting ears (1.00), eyelids (1.00), nostril wings (0.98, B691), lips (0.94),
            # and jaw/cheek/crown silhouette outline (0.90) so rough ears and outline read like film at 3x.
            pmask[:] = 0.08
            for side in ("L", "R"):
                if "eyes" in H and side in H["eyes"]:
                    ec = H["eyes"][side]["c"]
                    d_eye = ((V_all[:, 0] - ec[0]) / 0.023) ** 2 + ((V_all[:, 2] - ec[2]) / 0.015) ** 2
                    w_eye = np.clip((1.75 - d_eye) / 0.70, 0.0, 1.0) * np.clip((ec[1] + 0.020 - V_all[:, 1]) / 0.020, 0.0, 1.0)
                    pmask = np.maximum(pmask, 1.00 * w_eye)
            ax_a = np.abs(V_all[:, 0])
            # Ears (helix, antihelix, lobe) — full protection so rough ears match film silhouette at 3x
            w_ear = (
                np.clip((ax_a - 0.078) / 0.014, 0.0, 1.0)
                * np.clip((V_all[:, 2] - (-0.092)) / 0.016, 0.0, 1.0)
                * np.clip((0.055 - V_all[:, 2]) / 0.016, 0.0, 1.0)
                * np.clip((0.098 - V_all[:, 1]) / 0.022, 0.0, 1.0)
                * np.clip((V_all[:, 1] - (-0.028)) / 0.018, 0.0, 1.0)
            )
            pmask = np.maximum(pmask, 1.00 * w_ear)
            # Nose wings & nostrils (B691: prevent pinched/self-overlapping right nostril wing triangle)
            w_nose = (
                np.clip((0.038 - ax_a) / 0.010, 0.0, 1.0)
                * np.clip((V_all[:, 2] - (-0.068)) / 0.012, 0.0, 1.0)
                * np.clip((-0.012 - V_all[:, 2]) / 0.012, 0.0, 1.0)
                * np.clip((-0.014 - V_all[:, 1]) / 0.016, 0.0, 1.0)
            )
            pmask = np.maximum(pmask, 0.98 * w_nose)
            # Mid-face, lips, and chin front
            w_mid = (
                np.clip((0.068 - ax_a) / 0.024, 0.0, 1.0)
                * np.clip((V_all[:, 2] - (-0.112)) / 0.016, 0.0, 1.0)
                * np.clip((-0.010 - V_all[:, 2]) / 0.018, 0.0, 1.0)
                * np.clip((0.030 - V_all[:, 1]) / 0.025, 0.0, 1.0)
            )
            pmask = np.maximum(pmask, 0.94 * w_mid)
            # Jaw, cheek, temple & forehead/crown silhouette outline
            w_outline = (
                np.clip((ax_a - 0.042) / 0.016, 0.0, 1.0)
                * np.clip((0.048 - V_all[:, 1]) / 0.022, 0.0, 1.0)
                * np.clip((V_all[:, 2] - (-0.148)) / 0.018, 0.0, 1.0)
            )
            w_crown = (
                np.clip((V_all[:, 2] - 0.035) / 0.020, 0.0, 1.0)
                * np.clip((0.055 - V_all[:, 1]) / 0.025, 0.0, 1.0)
            )
            pmask = np.maximum(pmask, 0.90 * np.maximum(w_outline, w_crown))
            # Forehead skin directly behind the 3D brows so decimated skin never bows through _brows_keep
            w_brow = (
                np.clip((0.072 - ax_a) / 0.012, 0.0, 1.0)
                * np.clip((V_all[:, 2] - 0.008) / 0.010, 0.0, 1.0)
                * np.clip((0.052 - V_all[:, 2]) / 0.012, 0.0, 1.0)
                * np.clip((0.010 - V_all[:, 1]) / 0.018, 0.0, 1.0)
            )
            pmask = np.maximum(pmask, 0.96 * w_brow)
            # Cigar contact ring — keep balanced upper+lower lip vertex density around cigar seat
            if H.get("cigar") is not None and len(H["cigar"].get("ring", [])) > 0:
                _cg_c = V_all[H["cigar"]["ring"]].mean(axis=0)
                _d_cg = np.linalg.norm(V_all - _cg_c, axis=1)
                pmask = np.maximum(pmask, 1.00 * np.clip((0.018 - _d_cg) / 0.008, 0.0, 1.0))
            # Hidden interior throat/mouth socket yields triangles freely (never shows on outline or ear)
            pmask[H["part"] == "mouth_interior"] = 0.01
        ev, done, order, sel = with_modifier(H, grp, "DECIMATE", protect_mask=pmask, ratio=min(1.0, aim / have))
        V, polys, uvs, mi = ev(full=True)
        done()
        if "skin" not in grp and uvs:
            # B675 Step 2 (ROUGH ONLY): interior-mouth parts (teeth, tongue, gums, mouth_interior) sample
            # solid-color atlas swatches; collapsing per-face seam UVs to their median swatch UV prevents
            # glTF export from splitting each quad into 3.8x duplicate vertices, freeing ~3,400 verts for skin.
            _all_u = [uv for poly_uv in uvs for uv in poly_uv]
            if _all_u:
                _arr_u = np.asarray(_all_u, dtype=np.float64)
                _med_uv = (float(np.median(_arr_u[:, 0])), float(np.median(_arr_u[:, 1])))
                uvs = [[_med_uv for _ in poly_uv] for poly_uv in uvs]
        elif "mouth_interior" in order and uvs:
            _mi_idx = order.index("mouth_interior")
            _mi_u = [uv for pi, poly_uv in enumerate(uvs) if mi[pi] == _mi_idx for uv in poly_uv]
            if _mi_u:
                _arr_mi = np.asarray(_mi_u, dtype=np.float64)
                _med_mi = (float(np.median(_arr_mi[:, 0])), float(np.median(_arr_mi[:, 1])))
                uvs = [[_med_mi for _ in poly_uv] if mi[pi] == _mi_idx else poly_uv for pi, poly_uv in enumerate(uvs)]
        old = H["verts"][sel]
        remap = -np.ones(len(H["part"]), dtype=np.int64)
        remap[sel] = np.arange(len(sel))
        tris = []
        for q in H["polys"]:
            if remap[q[0]] >= 0:
                r = remap[list(q)]
                tris += [(r[0], r[i], r[i + 1]) for i in range(1, len(r) - 1)]
        tris = np.array(tris)
        tree = BVHTree.FromPolygons([tuple(v) for v in old], [tuple(t) for t in tris])
        # normals of the new points, to keep a point of one lip from landing on the other
        n_new = np.zeros_like(V)
        for q in polys:
            a = V[list(q)]
            n = np.cross(a[1] - a[0], a[2] - a[0])
            for i in q:
                n_new[i] += n
        n_new /= np.maximum(np.linalg.norm(n_new, axis=1), 1e-12)[:, None]
        tn = np.cross(old[tris[:, 1]] - old[tris[:, 0]], old[tris[:, 2]] - old[tris[:, 0]])
        tn /= np.maximum(np.linalg.norm(tn, axis=1), 1e-12)[:, None]
        idx = np.zeros((len(V), 3), dtype=np.int64)
        wts = np.zeros((len(V), 3))
        for i, v in enumerate(V):
            hits = tree.find_nearest_range(Vector(v), 0.002) or [tree.find_nearest(Vector(v))]
            dmin = min(h[3] for h in hits)
            best = max((h for h in hits if h[3] <= dmin + 0.0004), key=lambda h: float(tn[h[2]] @ n_new[i]))
            t = tris[best[2]]
            a, b, c = old[t]
            q = np.array(best[0])
            v0, v1, v2 = b - a, c - a, q - a
            d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
            den = d00 * d11 - d01 * d01 or 1e-20
            w1 = (d11 * d20 - d01 * d21) / den
            w2 = (d00 * d21 - d01 * d20) / den
            idx[i] = t
            wts[i] = (1 - w1 - w2, w1, w2)
        for k in keep_names:
            d = H["shapes"][k][sel]
            dd = (d[idx] * wts[:, :, None]).sum(1)
            dd[np.linalg.norm(dd, axis=1) < LOOK["deltaFloorM"]] = 0.0
            Sn[k].append(dd)
        coln.append((H["colour"][sel][idx] * wts[:, :, None]).sum(1))
        Vn.append(V)
        Pn += [tuple(int(i) + off for i in q) for q in polys]
        Un += uvs if uvs else []
        partn += list(H["part"][sel][idx[np.arange(len(V)), wts.argmax(1)]])
        off += len(V)
    newV, newpart = np.vstack(Vn), np.array(partn, dtype=object)
    cg = H.get("cigar")
    if cg is not None:
        # the lip points the cigar rides on are numbered on the old head: on the new head they are the skin
        # points that lie within 4 mm of one of them (the nearest twelve if none does)
        at = H["verts"][cg["ring"]]
        skin_i = np.where(newpart == "skin")[0]
        dmin = np.sqrt(((newV[skin_i][:, None] - at[None]) ** 2).sum(2)).min(1)
        ring = skin_i[dmin < 0.004]
        if len(ring) < 6:
            ring = skin_i[np.argsort(dmin)[:12]]
        cg = dict({k: x for k, x in cg.items() if k != "ride_ring"}, ring=ring)      # the ride's points are read again on this head
    return dict(verts=newV, polys=Pn, uvs=Un if H["uvs"] else None, part=newpart,
                shapes={k: np.vstack(v) for k, v in Sn.items()}, colour=np.vstack(coln),
                eyes=H["eyes"], cigar=cg)


def vertex_normals(V, polys):
    N = np.zeros_like(V)
    for p in polys:
        a = V[list(p)]
        n = np.cross(a[1] - a[0], a[-1] - a[0])
        for i in p:
            N[i] += n
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]


# ---------------------------------------------------------------- the head
def landmarks(P, part, sh):
    """where the template's face sits in the common frame, before the sculpt: every place in sculpt.ops,
    lateOps, reliefs and shapeOps is written in this frame, so these are the numbers to place a push by."""
    skin = part == "skin"
    mm = lambda v: [round(float(x) * 1000, 1) for x in v]
    mid = skin & (np.abs(P[:, 0]) < 0.004)
    front = mid & (P[:, 1] < 0.0)
    out = {}
    nose = P[front & (P[:, 2] > -0.06) & (P[:, 2] < -0.01)]
    out["nose_tip"] = mm(nose[np.argmin(nose[:, 1])])
    ru, rl = np.linalg.norm(sh["mouthRollUpper"], axis=1) * skin, np.linalg.norm(sh["mouthRollLower"], axis=1) * skin
    up, lo = P[mid & (ru > 0.3 * ru.max())], P[mid & (rl > 0.3 * rl.max())]
    out["upper_lip_bottom"], out["upper_lip_front"] = mm(up[np.argmin(up[:, 2])]), mm(up[np.argmin(up[:, 1])])
    out["lower_lip_top"], out["lower_lip_front"], out["lower_lip_low_edge_z"] = mm(lo[np.argmax(lo[:, 2])]), mm(lo[np.argmin(lo[:, 1])]), round(float(lo[:, 2].min()) * 1000, 1)
    chin = P[front & (P[:, 2] < out["lower_lip_low_edge_z"] / 1000 - 0.004)]
    out["chin_front"] = mm(chin[np.argmin(chin[:, 1])])
    out["chin_bottom_z"] = round(float(P[mid & (P[:, 1] < 0.03)][:, 2].min()) * 1000, 1)
    sm = np.linalg.norm(sh["mouthSmileLeft"], axis=1) * skin
    out["mouth_corner_left"] = mm(P[np.argmax(sm)])
    wide = P[skin & (P[:, 1] < 0.02)]
    for name, z in (("half_width_at_eyes", 0.0), ("half_width_at_nose_base", -0.045), ("half_width_at_mouth", -0.068), ("half_width_at_chin", -0.10)):
        row = P[skin & (np.abs(P[:, 2] - z) < 0.004)]
        out[name] = round(float(np.abs(row[:, 0]).max()) * 1000, 1) if len(row) else None
    out["top_z"], out["bottom_z"] = round(float(P[skin][:, 2].max()) * 1000, 1), round(float(P[skin][:, 2].min()) * 1000, 1)
    bl = np.linalg.norm(sh["browDownLeft"], axis=1) * skin
    out["brow_left_most_moved"] = mm(P[np.argmax(bl)])
    return out


def make(levels):
    """template -> the man's head at one density. Returns H with verts, polys, uvs,
    part, shapes (every name), colour, eyes and what he carries."""
    T = TP.load(TEMPLATE, TOOLS, NAMES, LOOK)
    REC["template_notes"] = T["notes"]
    REC["template_missing"] = T["missing"]
    eyes = {}
    for side in ("L", "R"):
        c, r, share = SC.fit_sphere(T["verts"][T["part"] == "eye_" + side])
        eyes[side] = dict(c0=c, r0=r, fitShare=round(share, 3))
    keep = np.where(~np.isin(T["part"], ("eye_L", "eye_R")))[0]
    remap = -np.ones(len(T["verts"]), dtype=np.int64)
    remap[keep] = np.arange(len(keep))
    kp = [i for i, p in enumerate(T["polys"]) if remap[p[0]] >= 0]
    H = dict(verts=T["verts"][keep], polys=[tuple(remap[list(T["polys"][i])]) for i in kp],
             uvs=[T["uvs"][i] for i in kp] if T["uvs"] else None, part=T["part"][keep],
             shapes={k: d[keep] for k, d in T["shapes"].items()})
    bag = LOOK["templates"][TEMPLATE].get("mouthBag")
    if bag and not (H["part"] == "mouth_interior").any():
        add_bag(H, bag)
    if levels:
        H = subdivide(H, levels)
    if MANCFG.get("teeth"):
        builder_teeth(H, MANCFG["teeth"])
    if MANCFG.get("tongue") and not (H["part"] == "tongue").any():
        builder_tongue(H, MANCFG["tongue"])
    # the rest face: a share of some of the template's own units is laid into it (heavy lids, a mouth that is not turned down)
    rest_mix = dict(MANCFG.get("restMix", {}))
    rest_mix.update({k: v for k, v in MANCFG.get("restMixByTemplate", {}).get(TEMPLATE, {}).items() if k != "note"})
    rest_mix.pop("note", None)
    if rest_mix:
        H["verts"] = H["verts"] + sum(w * H["shapes"][k] for k, w in rest_mix.items())
        for k, w in rest_mix.items():
            if w > 0:
                H["shapes"][k] = H["shapes"][k] * (1 - w)      # its full value still reaches the same place
    REC["rest_mix"] = rest_mix
    P0 = H["verts"]
    part = H["part"]
    # the man's own corrections to a unit: pushes in the common frame, the same for any template
    softp = np.isin(part, SOFT)
    for key, ops in MANCFG.get("shapeOps", {}).items():
        if key == "note":
            continue
        for name, oo in (((key[:-1] + "Left", ops), (key[:-1] + "Right", SC.mirrored(ops))) if key.endswith("*") else ((key, ops),)):
            d = SC.displace(oo, P0) * softp[:, None]
            d[np.linalg.norm(d, axis=1) < LOOK["deltaFloorM"] * 5] = 0.0
            g = MANCFG.get("templateShare", {}).get(key, 1.0)      # how much of the template's own move is kept under the correction
            H["shapes"][name] = H["shapes"][name] * g + d
    REC["landmarks_common_frame_mm"] = landmarks(P0, part, H["shapes"])
    # the lower edge of the neck: the template is cut by whole faces, which leaves a row of teeth along the
    # edge. Every point below the highest point of that edge is brought up to it, so the edge is one level line.
    skin0 = part == "skin"
    seen = {}
    for q in H["polys"]:
        if skin0[q[0]]:
            for a_, b_ in zip(q, q[1:] + q[:1]):
                seen[(min(a_, b_), max(a_, b_))] = seen.get((min(a_, b_), max(a_, b_)), 0) + 1
    rim = np.array(sorted({i for e_, n_ in seen.items() if n_ == 1 for i in e_}))
    rim = rim[P0[rim][:, 2] < P0[skin0][:, 2].min() + 0.03] if len(rim) else rim
    if len(rim):
        zr = float(P0[rim][:, 2].max())
        low = skin0 & (P0[:, 2] < zr)
        REC["neck_edge"] = dict(edge_points=int(len(rim)), teeth_depth_mm=round((zr - float(P0[rim][:, 2].min())) * 1000, 2), points_brought_up=int(low.sum()), level_z_mm=round(zr * 1000, 2))
        P0 = P0.copy()
        P0[low, 2] = zr
        H["verts"] = P0
    if MAN == "Sal":
        global _RETARGET_OBJ
        # M185 Point 5(a): Carry the full 68-shape ICT-FaceKit rig (teeth, tongue, eyeballs, lids)
        # onto the second take's rest form (or any external rest head GLB via --target-form=<path>).
        W, shapes, eyes, _svl_info = SVL.layout_template_onto_volumes(P0, part, H["polys"], eyes, H["shapes"], MANCFG, REC)
        if _svl_info.get("cigar_corner") is not None:
            H["cigar_corner"] = _svl_info["cigar_corner"]
        H["svl_lm_idx"] = _svl_info["lm_idx"]
        if TARGET_FORM == "try2":
            W = TRY2.apply_try2_depth_surface(W, part, H["polys"], eyes)
        else:
            _RETARGET_OBJ = RETARGET.load_target_form(TARGET_FORM)
            W, shapes = RETARGET.retarget_ict_onto_target_form(W, part, H["polys"], eyes, shapes, _RETARGET_OBJ)
        S = SC.Sculpt(MANCFG["sculpt"], TEMPLATE)
        er = MANCFG["sculpt"]["eyeRigid"]
        back = np.array([0.0, MANCFG["sculpt"].get("eyeSetBackM", 0.0), 0.0])
        for e in eyes.values():
            S.eyes.append((e["c0"], e["r0"] * er["innerRadii"], e["r0"] * er["outerRadii"], MANCFG["sculpt"]["eyeScale"], back))
    else:
        S = SC.Sculpt(MANCFG["sculpt"], TEMPLATE)
        dm = MANCFG["sculpt"].get("dome")
        if dm:                      # templates differ in how high the skull is; both are brought to the man's own
            top0 = float(P0[part == "skin"][:, 2].max())
            S.dome = (dm["fromM"], (dm["topM"] - dm["fromM"]) / (top0 - dm["fromM"]))
            REC["dome"] = dict(template_top_m=round(top0, 4), factor=round(S.dome[1], 3))
        er = MANCFG["sculpt"]["eyeRigid"]
        back = np.array([0.0, MANCFG["sculpt"].get("eyeSetBackM", 0.0), 0.0])      # the eyes sit back in their sockets
        for e in eyes.values():
            S.eyes.append((e["c0"], e["r0"] * er["innerRadii"], e["r0"] * er["outerRadii"], MANCFG["sculpt"]["eyeScale"], back))
            e["c"] = S.raw(e["c0"][None])[0] + back
            e["r"] = e["r0"] * MANCFG["sculpt"]["eyeScale"]
        soft = np.isin(part, SOFT)
        cm = P0[part == "teeth_upper"].mean(0)
        J = S.jacobian_diag(cm)
        Wc = S.raw(cm[None])[0]
        W = np.empty_like(P0)
        W[soft] = S.warp(P0[soft])
        # the tooth rows, the gums and the tongue keep their own form; their width may be held below the skin's (a face
        # made much wider at the jaw would push the back teeth out through the cheeks' inner side)
        W[~soft] = Wc + (P0[~soft] - cm) * J * np.array([MANCFG["sculpt"].get("mouthPartsWidthShare", 1.0), 1.0, 1.0])
        for pname, mv in LOOK["templates"][TEMPLATE].get("mouthPartsShiftM", {}).items():
            if pname == "gums_lower":       # the lower gum is the part of the gums the jaw carries; it goes with its row of teeth
                jo0 = H["shapes"].get("jawOpen")
                if jo0 is not None:
                    W[(part == "gums") & (np.linalg.norm(jo0, axis=1) > 0.001)] += np.array(mv)
            elif not pname.startswith("note") and not pname.endswith("Note"):
                W[part == pname] += np.array(mv)
        shapes = {}
        step = MANCFG["sculpt"].get("carryStep", 1.0)      # 1: a move is carried through the whole warp; smaller: by the warp's slope at the point
        stiff = set(MANCFG["sculpt"].get("carriedAsTheJaw", []))
        for k, d in H["shapes"].items():
            nd = np.zeros_like(d)
            rows = np.where((d != 0).any(1))[0]
            rs, rm = rows[soft[rows]], rows[~soft[rows]]
            if k in stiff:      # the jaw's own swing: the template's move, scaled as the teeth are, so no flesh is dragged across a steep push
                nd[rs] = d[rs] * J
                sw = MANCFG["sculpt"].get("jawSwing")
                tl = np.where(part == "teeth_lower")[0]
                if sw and np.linalg.norm(d[tl], axis=1).max() > 0.001:
                    Pt, Qt = P0[tl], P0[tl] + d[tl]
                    cp, cq = Pt.mean(0), Qt.mean(0)
                    U, _s, Vt = np.linalg.svd((Pt - cp).T @ (Qt - cq))
                    R = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T
                    tt = cq - R @ cp
                    r0 = P0[rs] @ R.T + tt - P0[rs]
                    share = np.clip((d[rs] * r0).sum(1) / np.maximum((r0 * r0).sum(1), 1e-12), 0, 1)
                    own = d[rs] - share[:, None] * r0
                    Ps = cm + (W[rs] - Wc) / J
                    swing = share[:, None] * (Ps @ R.T + tt - Ps) * J + own * J
                    fr = MANCFG["sculpt"]["formsFrame"]
                    blend = SC.smooth(fr["crownZM"] - sw["fromShare"] * fr["heightM"], fr["crownZM"] - sw["toShare"] * fr["heightM"], W[rs][:, 2])
                    nd[rs] = nd[rs] + blend[:, None] * (swing - nd[rs])
                    REC.setdefault("jaw_swing", {})[k] = dict(turn_degrees=round(float(np.degrees(np.arccos(np.clip((np.trace(R) - 1) / 2, -1, 1)))), 2),
                                                              teeth_fit_worst_mm=round(float(np.abs(Pt @ R.T + tt - Qt).max()) * 1000, 2),
                                                              points_changed=int((np.linalg.norm(blend[:, None] * (swing - d[rs] * J), axis=1) > 1e-4).sum()))
            else:
                nd[rs] = (S.warp(P0[rs] + step * d[rs], rest=P0[rs]) - W[rs]) / step
                sw = MANCFG["sculpt"].get("jawSwing")
                if sw and sw.get("lipShapesBelowAsTheTeeth"):
                    fr = MANCFG["sculpt"]["formsFrame"]
                    blend = SC.smooth(fr["crownZM"] - sw["fromShare"] * fr["heightM"], fr["crownZM"] - sw["toShare"] * fr["heightM"], W[rs][:, 2])
                    nd[rs] = nd[rs] + blend[:, None] * (d[rs] * J - nd[rs])
                cf = MANCFG["sculpt"].get("carryFloor")
                if cf and k in cf["shapes"] and len(rs):
                    bx = cf["band"]
                    q = P0[rs]
                    m = (SC.smooth(bx["zFrom"] - bx["fadeM"], bx["zFrom"], q[:, 2]) * (1 - SC.smooth(bx["zTo"], bx["zTo"] + bx["fadeM"], q[:, 2]))
                         * (1 - SC.smooth(bx["halfWidthM"], bx["halfWidthM"] + bx["fadeM"], np.abs(q[:, 0]))) * (1 - SC.smooth(bx["frontUntilY"], bx["frontUntilY"] + bx["fadeM"], q[:, 1])))
                    floor = cf["share"] * d[rs][:, 2] * J[2]
                    more = np.where(d[rs][:, 2] > 0, np.maximum(floor - nd[rs][:, 2], 0.0), 0.0) * m
                    nd[rs, 2] = nd[rs][:, 2] + more
                    REC.setdefault("carry_floor", {})[k] = dict(points_lifted=int((more > 1e-5).sum()), most_mm=round(float(more.max()) * 1000, 2))
            nd[rm] = d[rm] * J
            shapes[k] = nd
        REC["mouth_parts_scale"] = [round(float(x), 3) for x in J]
        cgf = MANCFG.get("cigar")
        if cgf and S.forms:
            d = H["shapes"][cgf["cornerFrom"] + cgf["side"]]
            rs = np.where((d != 0).any(1) & (part == "skin"))[0]
            nd0 = S.warp(P0[rs] + step * d[rs], forms=False) - S.warp(P0[rs], forms=False)
            H["cigar_corner"] = int(rs[np.argmax(np.linalg.norm(nd0, axis=1))])
            REC["forms"] = [dict(name=f["name"], readOn=f["readOn"], parts=len(f["parts"])) for f in MANCFG["sculpt"]["forms"]]
    # the clay surface: raised strips (brows, fringe) and thumb marks, along the normal
    N = vertex_normals(W, H["polys"])
    skin = part == "skin"
    lift = np.zeros(len(W))
    hair = np.zeros(len(W))
    hair_groove = np.zeros(len(W))
    brow = np.zeros(len(W))
    brow_groove = np.zeros(len(W))
    shade = np.ones(len(W))
    tints = []
    more = [r for r in MANCFG["sculpt"].get("reliefsByTemplate", {}).get(TEMPLATE, [])]     # what one template lacks (nostrils, say)
    for r in MANCFG["sculpt"]["reliefs"] + more:
        if MAN == "Sal" and (r.get("clay", "hair") == "hair" or r.get("clay") == "brow" or r.get("clay") == "shade" or r.get("clay") == "tint"):
            # Call 247 Pass 5 (M156): replaced flat painted hair, brow, nostril slots & lip spots with 3D sculpted masses & direct painting
            continue
        m = SC.relief_mask(P0, r) * skin
        groove = SC.strokes(P0, r["strokes"]) if "strokes" in r else None      # strokes in the strip: ridges and grooves
        if r.get("clay", "hair") == "hair":
            # M149 3(f): smooth warm combed temple hair strands (no lumpy cross-hatched weave!)
            m_smooth = _smooth_vertex_field(m, H["polys"], len(W), iters=3, lam=0.40) * skin
            g_edge = groove * SC.smooth(0.15, 0.62, m_smooth) if groove is not None else 0.0
            depth_sh = min(0.75, r["strokes"]["depthShare"] * (0.78 if MAN == "Sal" else 1.0)) if groove is not None else 0.0
            r_lift = m_smooth * r["heightM"] * (1.0 - depth_sh * g_edge if groove is not None else 1.0)
            lift += _smooth_vertex_field(r_lift, H["polys"], len(W), iters=2, lam=0.32) * skin
            hair = np.maximum(hair, SC.smooth(0.12, 0.55, m_smooth) * (1 - r["strokes"].get("lightShare", 0.0) * (1 - groove)) if groove is not None else SC.smooth(0.12, 0.55, m_smooth))
            if groove is not None:
                hair_groove = np.maximum(hair_groove, SC.smooth(0.12, 0.58, m_smooth) * groove)
        elif r.get("clay") == "brow":
            # Call 227 (f): clean combed-strand brows with crisp outer shape (no faceted lumps or smeared edges)
            m_smooth = _smooth_vertex_field(m, H["polys"], len(W), iters=2, lam=0.38) * skin
            g_edge = groove * SC.smooth(0.20, 0.68, m_smooth) if groove is not None else 0.0
            r_lift = m_smooth * r["heightM"] * (1.0 - r["strokes"]["depthShare"] * g_edge if groove is not None else 1.0)
            lift += _smooth_vertex_field(r_lift, H["polys"], len(W), iters=1, lam=0.30) * skin
            brow_mask = SC.smooth(0.22, 0.62, m_smooth)
            brow = np.maximum(brow, brow_mask * (1 - r["strokes"].get("lightShare", 0.0) * (1 - groove)) if groove is not None else brow_mask)
            if groove is not None:
                brow_groove = np.maximum(brow_groove, brow_mask * groove)
        elif r["clay"] == "tint":           # the skin's clay mixed with another colour (the lips)
            lift += m * r["heightM"] * (1 - r["strokes"]["depthShare"] * groove if groove is not None else 1.0)
            tints.append((m * r.get("share", 1.0), np.array(r["rgb"])))
        else:                               # "shade": the skin's own clay, darker (a hollow)
            lift += m * r["heightM"] * (1 - r["strokes"]["depthShare"] * groove if groove is not None else 1.0)
            shade = np.minimum(shade, 1 - m * (1 - r["shade"]))
    # thumb marks stop at the lids. They move a point along its own normal, and at a lid's edge two rows of points lie
    # a third of a millimetre apart with normals that differ: the marks set one row onto the other and crushed the
    # triangles between them (fault 18: a dark tick under one eye). The lids are kept to the ball there anyway.
    calm = np.ones(len(P0))
    for c, r_in, r_out, _s, _b in S.eyes:
        calm = np.minimum(calm, SC.smooth(r_in, r_out, np.linalg.norm(P0 - c, axis=1)))
    if MAN == "Sal":
        # M165 Try 2: front-face form comes strictly from the calibrated depth map (no procedural relief/thumbMarks/creases)
        # and colour comes strictly from F1+P1 pixel projection (no painted crease shade, colour ramp, cross-hatch, or ribbing).
        # Vertex color COLOR_0 MUST be pure white (1,1,1) because glTF 2.0 multiplies baseColorTexture * COLOR_0!
        colour = np.ones((len(part), 3), dtype=np.float64)
        _tg = part == "tongue"
        if _tg.any():
            W[_tg, 2] += 0.0028
            W[_tg, 1] -= 0.0020
    else:
        lift += SC.thumb_marks(P0, MANCFG["sculpt"]["thumbMarks"]) * skin * calm
        W = W + N * lift[:, None]
        colour = np.array([CLAY.get(p, CLAY["skin"]) for p in part])
        colour = colour * shade[:, None]
        for m, rgb in tints:
            colour = colour * (1 - m[:, None]) + rgb[None] * m[:, None]
        _hair_ridge = np.array((0.088, 0.062, 0.046))
        _hair_groove = np.array((0.022, 0.015, 0.011))
        _hair_rgb = _hair_ridge[None] * (1.0 - hair_groove[:, None]) + _hair_groove[None] * hair_groove[:, None]
        colour = colour * (1 - hair[:, None]) + _hair_rgb * hair[:, None]
        _brow_ridge = np.array((0.112, 0.068, 0.042))
        _brow_groove = np.array((0.024, 0.015, 0.010))
        _brow_rgb = _brow_ridge[None] * (1.0 - brow_groove[:, None]) + _brow_groove[None] * brow_groove[:, None]
        colour = colour * (1 - brow[:, None]) + _brow_rgb * brow[:, None]
    H.update(verts=W, shapes=shapes, colour=colour, eyes=eyes, rest0=P0, shapes0=H["shapes"])
    builder_shapes(H)
    even_under_the_lip(H)
    lips_out_of_the_cigar(H)
    for k, g in MANCFG.get("shapeGain", {}).items():
        H["shapes"][k] = H["shapes"][k] * g
    for k, g in MANCFG.get("shapeGainByTemplate", {}).get(TEMPLATE, {}).items():
        H["shapes"][k] = H["shapes"][k] * g
    clear_eyes(H)
    if MAN == "Sal" and TARGET_FORM != "try2" and _RETARGET_OBJ is not None:
        # M190 Point 5: Non-sleepy heavy-lidded F1 rest eyes — keep F1's heavy hooded outer upper lid
        # while lifting/arching the lid margin over the pupils so Sal looks out alertly instead of sleepy/level.
        # Subtract exact per-vertex delta from eyeBlinkLeft/Right so W + eyeBlink is unchanged -> 0/288 leak!
        V_cur = H["verts"]
        for bk, side, sgn in (("eyeBlinkLeft", "L", 1.0), ("eyeBlinkRight", "R", -1.0)):
            if bk in H["shapes"]:
                ec = H["eyes"][side]["c"]
                dx_out = sgn * (V_cur[:, 0] - ec[0])
                t_lat = np.clip((dx_out - (-0.004)) / 0.018, 0.0, 1.0)
                t_lat = t_lat * t_lat * (3.0 - 2.0 * t_lat)
                # Unified Pass 14: shrewd wider eye aperture (0.01 over pupil, gentle 0.09 outer hood)
                w_lid = (0.01 + 0.08 * t_lat)[:, None]
                d_lid = w_lid * H["shapes"][bk]
                H["verts"] = H["verts"] + d_lid
                H["shapes"][bk] = H["shapes"][bk] - d_lid
        squint_rest = 0.02
        for sk in ("eyeSquintLeft", "eyeSquintRight"):
            if sk in H["shapes"]:
                d_sq = squint_rest * H["shapes"][sk]
                H["verts"] = H["verts"] + d_sq
                H["shapes"][sk] = H["shapes"][sk] - d_sq
    if MAN == "Sal":
        # M165 Try 2 Pass 1: attach Step (B) ears and smooth (non-ribbed) horseshoe hair,
        # skip procedural 3D brow slabs (brows come from F1 pixels on the depth surface),
        # and bake the 1536x1536 F1+P1 UV albedo directly onto all head polygons.
        use_glb_hair = (TARGET_FORM != "try2") and (_RETARGET_OBJ is not None) and (_RETARGET_OBJ.get("hair_verts") is not None)
        use_glb_brows = (TARGET_FORM != "try2") and (_RETARGET_OBJ is not None) and (_RETARGET_OBJ.get("brows_verts") is not None)
        use_glb_ears = (TARGET_FORM != "try2") and (_RETARGET_OBJ is not None) and (_RETARGET_OBJ.get("ear_verts") is not None)
        if use_glb_hair:
            hv = _RETARGET_OBJ["hair_verts"].copy()
            hp = [tuple(int(x) for x in t) for t in _RETARGET_OBJ["hair_tris"]]
            # B418 (1) Part B: smooth stair-stepped hair front lock, sideburn & nape rims and tuck open ledge gently into scalp
            from collections import Counter as _HCounter
            nh = len(hv)
            h_adj = [set() for _ in range(nh)]
            h_bnd = [set() for _ in range(nh)]
            hec = _HCounter()
            for a, b, c in hp:
                for u, w in ((a, b), (b, c), (c, a)):
                    h_adj[u].add(w); h_adj[w].add(u)
                    hec[(min(u, w), max(u, w))] += 1
            for (u, w), cnt in hec.items():
                if cnt == 1:
                    h_bnd[u].add(w); h_bnd[w].add(u)
            for _ in range(12):
                hv_n = hv.copy()
                for vi in range(nh):
                    if len(h_bnd[vi]) >= 2:
                        hv_n[vi] = 0.42 * hv[vi] + 0.58 * hv[list(h_bnd[vi])].mean(axis=0)
                hv = hv_n
            h_near_bnd = {w for vi in range(nh) if h_bnd[vi] for w in h_adj[vi] if not h_bnd[w]}
            for _ in range(3):
                hv_n = hv.copy()
                for vi in h_near_bnd:
                    if h_adj[vi]:
                        hv_n[vi] = 0.62 * hv[vi] + 0.38 * hv[list(h_adj[vi])].mean(axis=0)
                hv = hv_n
            # Gently feather open hair rim inward (~1.5 mm toward skull center) so zero raised temple/nape ledge shows
            h_center = np.array([0.0, 0.072, 0.012], dtype=np.float64)
            for vi in range(nh):
                if h_bnd[vi]:
                    d = hv[vi] - h_center
                    dn = float(np.linalg.norm(d))
                    if dn > 1e-6:
                        hv[vi] -= (d / dn) * 0.0015
            hdeltas = {k: np.zeros((len(hv), 3), dtype=np.float64) for k in H["shapes"]}
        else:
            hv, hp, hc, hdeltas = SVL.build_volumes_hair_mesh(H["verts"], H["part"], H["shapes"], rough=False, polys=H["polys"], ribbed=False)
        if use_glb_ears:
            ev = _RETARGET_OBJ["ear_verts"].copy()
            ep = [tuple(int(x) for x in t) for t in _RETARGET_OBJ["ear_tris"]]
            # Unified Pass 17: Smooth jagged/lumpy outer ear helix contour while preserving crisp inner
            # antihelix/concha ridges, and tuck ears cleanly inward against the head (matching F1/P1).
            e_adj = [set() for _ in range(len(ev))]
            for a, b, c in ep:
                e_adj[a].add(b); e_adj[a].add(c)
                e_adj[b].add(a); e_adj[b].add(c)
                e_adj[c].add(a); e_adj[c].add(b)
            e_adj = [list(s) for s in e_adj]
            for _ in range(5):
                ev_n = ev.copy()
                for vi in range(len(ev)):
                    if e_adj[vi]:
                        ev_n[vi] = 0.68 * ev[vi] + 0.32 * ev[e_adj[vi]].mean(axis=0)
                ev = ev_n
            max_ex = float(np.abs(ev[:, 0]).max())
            rim_w = np.clip((np.abs(ev[:, 0]) - (max_ex - 0.020)) / 0.012, 0.0, 1.0)
            rim_w = rim_w * rim_w * (3.0 - 2.0 * rim_w)
            rim_idx = np.where(rim_w > 1e-4)[0]
            for _ in range(14):
                ev_n = ev.copy()
                for vi in rim_idx:
                    if e_adj[vi]:
                        w = float(rim_w[vi]) * 0.50
                        ev_n[vi] = ev[vi] * (1.0 - w) + ev[e_adj[vi]].mean(axis=0) * w
                ev = ev_n
            # Tuck ears cleanly inward against the skull (~4.5 mm)
            ev[:, 0] -= np.sign(ev[:, 0]) * 0.0045
        else:
            ev, ep, ec = SVL.build_volumes_ears_mesh(rough=False)
            if TARGET_FORM != "try2" and _RETARGET_OBJ is not None:
                # M185 5(a) Pass 2 + M190 Point 5: broaden P1 sculpted ear proportion & tuck anterior root
                # cleanly into the cheek so zero ridge/arc shows beside the ear lobe.
                ev = ev.copy()
                for side_mask in (ev[:, 0] >= 0.0, ev[:, 0] < 0.0):
                    if side_mask.any():
                        c_e = ev[side_mask].mean(axis=0)
                        ev[side_mask, 0] = c_e[0] + (ev[side_mask, 0] - c_e[0]) * 1.06
                        ev[side_mask, 1] = c_e[1] + (ev[side_mask, 1] - c_e[1]) * 1.16
                        ev[side_mask, 2] = c_e[2] + (ev[side_mask, 2] - c_e[2]) * 1.08
                        # Tuck anterior cheek-adjacent root cleanly inward so zero ridge/arc shows beside the lobe
                        ant_t = np.clip((c_e[1] - 0.002 - ev[side_mask, 1]) / 0.022, 0.0, 1.0)
                        ant_t = ant_t * ant_t * (3.0 - 2.0 * ant_t)
                        ev[side_mask, 0] -= np.sign(c_e[0]) * (0.0085 * ant_t)
        if TARGET_FORM != "try2" and _RETARGET_OBJ is not None and not use_glb_hair:
            # M185 5(a) Pass 4: widen front temple hair pads outward so side hair reads as solid clay pads in front view
            hv = hv.copy()
            tw_y = np.clip((0.108 - hv[:, 1]) / 0.075, 0.0, 1.0)
            tw_x = np.clip((np.abs(hv[:, 0]) - 0.048) / 0.024, 0.0, 1.0)
            tw = tw_y * tw_x
            tw = tw * tw * (3.0 - 2.0 * tw)
            hv[:, 0] += np.sign(hv[:, 0]) * (0.0076 * tw)
            hv[:, 1] -= 0.0022 * tw
        edeltas = {k: np.zeros((len(ev), 3), dtype=np.float64) for k in H["shapes"]}
        ear_v0 = len(H["verts"]) if use_glb_ears else None
        e_p0 = len(H["polys"])
        add_points(H, ev, ep, "skin", edeltas)
        H["colour"] = np.vstack([H["colour"], np.ones((len(ev), 3), dtype=np.float64)])
        e_p1 = len(H["polys"])
        hair_v0 = len(H["verts"]) if use_glb_hair else None
        h_p0 = len(H["polys"])
        add_points(H, hv, hp, "skin", hdeltas)
        H["colour"] = np.vstack([H["colour"], np.ones((len(hv), 3), dtype=np.float64)])
        h_p1 = len(H["polys"])
        brows_v0 = None
        b_p0, b_p1 = -1, -1
        if use_glb_brows:
            bv = _RETARGET_OBJ["brows_verts"].copy()
            bp = [tuple(int(x) for x in t) for t in _RETARGET_OBJ["brows_tris"]]
            bv, bdeltas = RETARGET.transfer_brows_blendshapes(
                bv, H["verts"], H["polys"], H["part"], H["shapes"], skin_poly_end=e_p0, target_form=_RETARGET_OBJ, brows_tris=bp,
            )
            brows_v0 = len(H["verts"])
            b_p0 = len(H["polys"])
            add_points(H, bv, bp, "skin", bdeltas)
            H["colour"] = np.vstack([H["colour"], np.ones((len(bv), 3), dtype=np.float64)])
            H["brows_vrange"] = (brows_v0, brows_v0 + len(bv))
            b_p1 = len(H["polys"])
        if TARGET_FORM != "try2" and _RETARGET_OBJ is not None:
            # M190 Point 5: topologically stitched manifold neck extruded directly from ICT's open
            # bottom boundary loop down to collar (z=-0.205) — zero mask edge, zero open-jaw ring!
            nv, npolys_abs, ndeltas = RETARGET.build_sal_neck_mesh(
                _RETARGET_OBJ, H["verts"], H["part"], H["shapes"],
                rough=(levels == 0), H_polys=H["polys"], skin_poly_end=e_p0,
            )
            n_p0 = len(H["polys"])
            H["verts"] = np.vstack([H["verts"], nv])
            H["polys"] += npolys_abs
            if H["uvs"] is not None:
                H["uvs"] += [tuple((0.0, 0.0) for _ in q) for q in npolys_abs]
            H["part"] = np.concatenate([H["part"], np.array(["skin"] * len(nv), dtype=object)])
            for k in H["shapes"]:
                H["shapes"][k] = np.vstack([H["shapes"][k], ndeltas[k]])
            if "rest0" in H:
                H["rest0"] = np.vstack([H["rest0"], nv])
            if "shapes0" in H:
                z_pad0 = np.zeros((len(nv), 3), dtype=np.float64)
                for k in H["shapes0"]:
                    H["shapes0"][k] = np.vstack([H["shapes0"][k], ndeltas.get(k, z_pad0)])
            if "speech_sets" in H:
                z_pad = np.zeros((len(nv), 3), dtype=np.float64)
                for sn, ss in H["speech_sets"].items():
                    for k in ss:
                        ss[k] = np.vstack([ss[k], ndeltas.get(k, z_pad)])
            H["colour"] = np.vstack([H["colour"], np.ones((len(nv), 3), dtype=np.float64)])
            n_p1 = len(H["polys"])
            if use_glb_hair and hair_v0 is not None:
                # Unified Pass 17: Seat the bottom rim of the hair cap cleanly flush onto the
                # faired skull/nape surface so zero floating gap shows beneath the back hair edge.
                from mathutils import Vector as _Vec
                from mathutils.bvhtree import BVHTree as _BVH

                _sk_tris = []
                for _pi in list(range(0, e_p0)) + list(range(n_p0, n_p1)):
                    _p = H["polys"][_pi]
                    if len(_p) == 3:
                        _sk_tris.append((int(_p[0]), int(_p[1]), int(_p[2])))
                    elif len(_p) == 4:
                        _sk_tris.append((int(_p[0]), int(_p[1]), int(_p[2])))
                        _sk_tris.append((int(_p[0]), int(_p[2]), int(_p[3])))
                _hbvh = _BVH.FromPolygons([tuple(v) for v in H["verts"]], _sk_tris)
                _hc = np.array([0.0, 0.08, -0.02], dtype=np.float64)
                _hv_slice = H["verts"][hair_v0 : hair_v0 + len(hv)].copy()
                for _hi in range(len(_hv_slice)):
                    _pz = float(_hv_slice[_hi, 2])
                    if _pz >= -0.026:
                        continue
                    _t = float(np.clip((-0.026 - _pz) / 0.034, 0.0, 1.0))
                    _wb = _t * _t * (3.0 - 2.0 * _t)
                    _loc, _nrm, _fi, _dist = _hbvh.find_nearest(_Vec((float(_hv_slice[_hi, 0]), float(_hv_slice[_hi, 1]), _pz)))
                    if _loc is not None:
                        _q = np.array([_loc.x, _loc.y, _loc.z], dtype=np.float64)
                        _n = np.array([_nrm.x, _nrm.y, _nrm.z], dtype=np.float64)
                        _nl = float(np.linalg.norm(_n))
                        if _nl > 1e-8:
                            _n /= _nl
                            if float(np.dot(_n, _q - _hc)) < 0.0:
                                _n = -_n
                        else:
                            _n = np.array([0.0, 1.0, 0.0], dtype=np.float64)
                        # Seat bottom rim flush (+1.4 mm clay hair thickness, gently tucked at very bottom edge)
                        _target_h = _q + _n * (0.0014 * (1.0 - 0.35 * _wb))
                        _hv_slice[_hi, 0] = _hv_slice[_hi, 0] * (1.0 - 0.85 * _wb) + _target_h[0] * (0.85 * _wb)
                        _hv_slice[_hi, 1] = _hv_slice[_hi, 1] * (1.0 - 0.90 * _wb) + _target_h[1] * (0.90 * _wb)
                H["verts"][hair_v0 : hair_v0 + len(hv)] = _hv_slice
                if "rest0" in H:
                    H["rest0"][hair_v0 : hair_v0 + len(hv)] = _hv_slice
            RETARGET.apply_pass19_underchin_slope(H)
            RETARGET.apply_pass19_step3_rest_sculpt(H)
            RETARGET.apply_pass19_upper_lip_guard(H)
            RETARGET.apply_pass19_laugh_smile_shapes(H)
            RETARGET.apply_b683_unfold_and_laugh_lids(H)
            albedo_path = os.path.join(RETARGET.RETARGET_WORK, "sal_retarget_albedo.png")
            RETARGET.assign_retargeted_uvs_and_bake_albedo(
                H, CLAY, _RETARGET_OBJ, albedo_path, tex_size=2048,
                ear_poly_range=(e_p0, e_p1), hair_poly_range=(h_p0, h_p1), neck_poly_range=(n_p0, n_p1),
                brows_poly_range=(b_p0, b_p1) if use_glb_brows else None,
                ear_v0=ear_v0, hair_v0=hair_v0, brows_v0=brows_v0,
            )
            H["try2_albedo_path"] = albedo_path
            REC["notes"].append(f"m185_5a_retarget: target={_RETARGET_OBJ['source']}, 68 shapes + teeth/tongue/eyeballs/lids, ears ({len(ev)} pts) + hair ({len(hv)} pts, glb={use_glb_hair}) + brows ({len(bv) if use_glb_brows else 0} pts) + neck ({len(nv)} pts)")
        else:
            albedo_path = os.path.join(TRY2.TRY2_WORK, "sal_try2_albedo.png")
            TRY2.assign_try2_uvs_and_bake_albedo(
                H, CLAY, albedo_path, tex_size=1536,
                ear_poly_range=(e_p0, e_p1), hair_poly_range=(h_p0, h_p1),
            )
            H["try2_albedo_path"] = albedo_path
            REC["notes"].append(f"try2_pass1: depth surface + F1/P1 1536x1536 albedo, ears ({len(ev)} pts) + smooth hair ({len(hv)} pts), no procedural brows/creases/ribbing")
    for k in NAMES:
        if not (H["shapes"][k] != 0).any():
            raise SystemExit(f"FAIL: shape {k} moves nothing")
    return H


def drop_points(H, gone):
    keep = np.where(~gone)[0]
    remap = -np.ones(len(H["verts"]), dtype=np.int64)
    remap[keep] = np.arange(len(keep))
    kp = [i for i, p in enumerate(H["polys"]) if all(remap[j] >= 0 for j in p)]
    H["polys"] = [tuple(int(remap[j]) for j in H["polys"][i]) for i in kp]
    if H["uvs"] is not None:
        H["uvs"] = [H["uvs"][i] for i in kp]
    H["verts"], H["part"] = H["verts"][keep], H["part"][keep]
    H["shapes"] = {k: d[keep] for k, d in H["shapes"].items()}


def add_points(H, V, P, part, deltas):
    n0 = len(H["verts"])
    H["verts"] = np.vstack([H["verts"], V])
    H["polys"] += [tuple(n0 + i for i in q) for q in P]
    if H["uvs"] is not None:
        H["uvs"] += [tuple((0.0, 0.0) for _ in q) for q in P]
    H["part"] = np.concatenate([H["part"], np.array([part] * len(V), dtype=object)])
    for k in H["shapes"]:
        H["shapes"][k] = np.vstack([H["shapes"][k], deltas[k]])
    if "rest0" in H:
        H["rest0"] = np.vstack([H["rest0"], V])
    if "shapes0" in H:
        z_pad0 = np.zeros((len(V), 3), dtype=np.float64)
        for k in H["shapes0"]:
            H["shapes0"][k] = np.vstack([H["shapes0"][k], deltas.get(k, z_pad0)])
    if "speech_sets" in H:
        z_pad = np.zeros((len(V), 3), dtype=np.float64)
        for sn, ss in H["speech_sets"].items():
            for k in ss:
                ss[k] = np.vstack([ss[k], z_pad])


def builder_teeth(H, spec):
    """the template's teeth are replaced by the builder's own row of separate teeth, fitted to
    the template's arch, so that every head has the same teeth (as with the eyeballs). Each
    tooth moves as the template's teeth did at its place."""
    rings, seg = 3, 6
    for jaw, up in (("teeth_upper", True), ("teeth_lower", False)):
        ii = np.where(H["part"] == jaw)[0]
        T = H["verts"][ii]
        xmax = np.abs(T[:, 0]).max()
        xh = xmax * spec["archShare"] * (1.0 if up else spec.get("lowerShare", 1.0))   # the lower row is the narrower one
        yf = T[np.abs(T[:, 0]) < 0.004][:, 1].min()
        yb = T[np.abs(T[:, 0]) > 0.8 * xmax][:, 1].mean()
        front = T[T[:, 1] < yf + 0.005]
        edge = front[:, 2].min() if up else front[:, 2].max()
        n, amax, D = spec["perJaw"], math.radians(spec["archDegrees"]), (yb - yf)
        pos = lambda a: np.array([xh * math.sin(a * amax), yf + D * (1 - math.cos(a * amax)), 0.0])
        V, P, src = [], [], []
        for t in range(n):
            a0, a1 = t / n * 2 - 1, (t + 1) / n * 2 - 1
            c, w = (pos(a0) + pos(a1)) / 2, np.linalg.norm(pos(a1) - pos(a0))
            tan = (pos(a1) - pos(a0)) / w
            nor = np.array([tan[1], -tan[0], 0.0])
            h = spec["heightM"] * (1.0 if abs((a0 + a1) / 2) < 0.5 else spec.get("sideHeightShare", 0.85))
            c[2] = edge + (h / 2 if up else -h / 2)
            base = len(V)
            pts = [(0, 0, -1.0)] + [(math.cos(ph) * math.cos(lm), math.cos(ph) * math.sin(lm), math.sin(ph))
                                    for ph in [(-0.5 + (r + 1) / (rings + 1)) * math.pi for r in range(rings)]
                                    for lm in [2 * math.pi * j / seg for j in range(seg)]] + [(0, 0, 1.0)]
            for q in pts:
                b = [math.copysign(abs(v) ** spec["boxy"], v) for v in q]
                V.append(c + tan * b[0] * w * spec.get("widthShare", 0.47) + nor * b[1] * spec["thickM"] / 2 + np.array([0, 0, b[2] * h / 2]))
            for j in range(seg):
                P.append((base, base + 1 + (j + 1) % seg, base + 1 + j))
                for r in range(rings - 1):
                    q0 = base + 1 + r * seg
                    P.append((q0 + j, q0 + (j + 1) % seg, q0 + seg + (j + 1) % seg, q0 + seg + j))
                top = base + 1 + (rings - 1) * seg
                P.append((top + j, top + (j + 1) % seg, base + 1 + rings * seg))
            src += [int(ii[np.argmin(np.linalg.norm(T - c, axis=1))])] * len(pts)
        deltas = {k: d[src] for k, d in H["shapes"].items()}
        H["part"][ii] = "gone"
        P = [q[::-1] for q in P]          # each tooth faces out (check_winding.py found all 28 wound toward their middles)
        add_points(H, np.array(V), P, jaw, deltas)
    drop_points(H, H["part"] == "gone")
    REC["notes"].append(f"teeth: the builder's own row of {spec['perJaw']} separate teeth a jaw, fitted to the template's arch; the template's teeth are left out")


def builder_tongue(H, spec):
    """a head whose template has no tongue as a part of its own gets the builder's: a flat rounded
    slab behind the lower front teeth that rides with the lower jaw (it moves as the lower teeth do)."""
    lower = np.where(H["part"] == "teeth_lower")[0]
    T = H["verts"][lower]
    yf = T[np.abs(T[:, 0]) < 0.004][:, 1].min()
    edge = T[T[:, 1] < yf + 0.005][:, 2].max()
    w, L, h = spec["halfWidthM"], spec["lengthM"], spec["thickM"]
    c = np.array([0.0, yf + spec["behindTeethM"] + L / 2, edge - spec["belowEdgeM"] - h / 2])
    rows, cols = 8, 12
    V, P = [], []
    for i in range(rows + 1):
        th = math.pi * i / rows                # pole on -Y: the tip
        for j in range(cols):
            ph = 2 * math.pi * j / cols
            V.append(c + np.array([w * math.sin(th) ** 0.7 * math.cos(ph), -L / 2 * math.cos(th), h / 2 * math.sin(th) ** 0.7 * math.sin(ph)]))
    for i in range(rows):
        for j in range(cols):
            P.append((i * cols + j, (i + 1) * cols + j, (i + 1) * cols + (j + 1) % cols, i * cols + (j + 1) % cols))
    deltas = {k: np.repeat(d[lower].mean(0)[None], len(V), axis=0) for k, d in H["shapes"].items()}
    add_points(H, np.array(V), P, "tongue", deltas)
    REC["notes"].append(f"tongue: the builder's own, {len(V)} points (the template has none as a part of its own); it rides with the lower teeth")


def add_bag(H, bag):
    c, r = np.array(bag["at"]), np.array(bag["radius"])
    rows, cols = 9, 16
    V, P = [], []
    for i in range(rows + 1):
        th = math.pi * i / rows
        for j in range(cols):
            ph = 2 * math.pi * j / cols
            V.append(c + r * np.array([math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)]))
    for i in range(rows):
        for j in range(cols):
            q = (i * cols + j, i * cols + (j + 1) % cols, (i + 1) * cols + (j + 1) % cols, (i + 1) * cols + j)
            if all(V[k][1] > bag["frontCutY"] for k in q):
                P.append(q[::-1])          # faces look inward
    V = np.array(V)
    used = sorted({k for q in P for k in q})
    rm = {k: n for n, k in enumerate(used)}
    n0 = len(H["verts"])
    lower = np.where(H["part"] == "teeth_lower")[0]
    w = SC.smooth(c[2] + 0.004, c[2] - 0.02, V[used][:, 2])
    for k, d in H["shapes"].items():
        mv = d[lower].mean(0)
        H["shapes"][k] = np.vstack([d, w[:, None] * mv[None]])
    H["verts"] = np.vstack([H["verts"], V[used]])
    H["polys"] += [tuple(n0 + rm[k] for k in q) for q in P]
    if H["uvs"] is not None:
        H["uvs"] += [tuple((0.0, 0.0) for _ in q) for q in P]
    H["part"] = np.concatenate([H["part"], np.array(["mouth_interior"] * len(used), dtype=object)])
    REC["notes"].append(f"mouth bag added by the builder: {len(used)} points (the template has no inside of the mouth)")


def builder_shapes(H):
    """names the template does not bring: tongue moves, the speech shapes as mixes, what the man carries."""
    P0, part, sh = H["rest0"], H["part"], H["shapes"]
    made = {}
    tg = SPEECH["tongue"]
    if (part == "tongue").any():
        tmask = (part == "tongue").astype(float)
    else:
        b = tg["box"]
        jo = np.linalg.norm(sh["jawOpen"], axis=1) > 0
        tmask = ((part == "gums") & jo) * (1 - SC.smooth(b["xHalf"] * 0.7, b["xHalf"], np.abs(P0[:, 0]))) \
            * SC.smooth(b["yFront"], b["yFront"] + b.get("yFrontFade", 0.006), P0[:, 1]) * (1 - SC.smooth(b["yBack"] - 0.01, b["yBack"], P0[:, 1])) \
            * SC.smooth(b["zLow"], b["zTop"], P0[:, 2])
        REC["notes"].append(f"tongue found by place in the gums piece: {int((tmask > 0.5).sum())} points")
    ty = P0[tmask > 0.5][:, 1] if (tmask > 0.5).any() else np.array([0.0, 0.01])
    front = 1 - SC.smooth(ty.min(), ty.min() + 0.6 * (ty.max() - ty.min()), P0[:, 1])
    J = np.array(REC["mouth_parts_scale"])
    # a template whose lower row (and the tongue that rides with it) was set lower by hand lifts the tongue by as much more
    low = np.array([0, 0, -float(LOOK["templates"][TEMPLATE].get("mouthPartsShiftM", {}).get("teeth_lower", [0, 0, 0])[2])])
    helpers = {"tongueTip": (tmask * front)[:, None] * (np.array(tg["tipLiftM"]) * J + low),
               "tongueBack": (tmask * (1 - front))[:, None] * (np.array(tg["backLiftM"]) * J + low)}
    if "tongueOut" not in sh:
        out = np.array(tg["outM"], dtype=float) * J
        W = H["verts"]                      # measured on the sculpted head: the sculpt moves teeth and tongue apart
        tu, tl = part == "teeth_upper", part == "teeth_lower"
        tip = (tmask > 0.5) & (front > 0.5)
        if tu.any() and tl.any() and tip.any():
            # far enough that the tip passes the front teeth by pastTeethM, whatever the template's tongue length,
            # and up, so that it lies on the lower front teeth and not behind them
            teeth_y = min(W[tu][:, 1].min(), W[tl][:, 1].min())
            edge = W[tl & (W[:, 1] < W[tl][:, 1].min() + 0.004)][:, 2].max()
            # a template whose lower row was set lower by hand (mouthPartsShiftM) keeps the tongue where the row was:
            # the tongue rides on the jaw, not on the row's new edge
            edge -= float(LOOK["templates"][TEMPLATE].get("mouthPartsShiftM", {}).get("teeth_lower", [0, 0, 0])[2])
            tip_y, tip_z = W[tip][:, 1].min(), np.median(W[tip][:, 2])
            at = tg.get("reachedAt", 1.0)            # the value of tongueOut at which the tip is there (TH uses less than 1)
            out[1] = -max(tip_y - (teeth_y - tg.get("pastTeethM", 0.004)), 0.0) / at
            out[2] = max(edge + tg.get("overTeethM", 0.001) - tip_z, 0.0) / at
            REC["notes"].append(f"tongueOut made by the builder: tip y {tip_y:.4f} z {tip_z:.4f}, front teeth y {teeth_y:.4f}, lower teeth edge z {edge:.4f}, "
                                f"upper teeth edge z {W[tu][:, 2].min():.4f}; slide {-out[1]:.4f} m, rise {out[2]:.4f} m")
        sh["tongueOut"] = (tmask * (0.35 + 0.65 * front))[:, None] * out
        made["tongueOut"] = "builder: the tongue slid forward until its tip passes the front teeth"
    # the 15 speech shapes, two sets: "units" is one recipe of mixes of the head's own units, the same for
    # every template; "template" is what the template brings, where it brings any. --speech-set says which
    # set carries the 15 names in the files; the other is kept for stills.
    sets = {"units": {}, "template": {}}
    for name in FACES["shapes"]["visemes"]:
        if name in sh:
            sets["template"][name] = sh[name]
        d = np.zeros_like(H["verts"])
        for k, w in SPEECH["mixes"][name].items():
            # a man whose jawOpen opens the lips less than the recipe was written for takes more of it in his speech shapes
            d += w * (MANCFG.get("speechJawShare", 1.0) if k == "jawOpen" else 1.0) * (helpers[k] if k in helpers else sh[k])
        sets["units"][name] = d
    use = SPEECH_SET if len(sets[SPEECH_SET]) == len(FACES["shapes"]["visemes"]) else "units"
    for name in FACES["shapes"]["visemes"]:
        sh[name] = sets[use][name].copy()
        if use == "units":
            made[name] = "builder: mix " + json.dumps(SPEECH["mixes"][name]) + (f", jawOpen's share times {MANCFG['speechJawShare']}" if "speechJawShare" in MANCFG else "")
    H["speech_sets"] = {k: v for k, v in sets.items() if len(v) == len(FACES["shapes"]["visemes"])}
    REC["speech_set_in_files"] = use
    REC["speech_sets_built"] = sorted(H["speech_sets"])
    for name in FACES["shapes"]["visemes"]:
        if not (sh[name] != 0).any():      # silence: glTF needs a target that moves something
            lip = np.argmax(np.linalg.norm(sh["mouthClose"], axis=1))
            sh[name][lip] = (0, 0, LOOK["deltaFloorM"] * 5)
            made[name] = made.get(name, "template: moves nothing") + "; one point moved a hair so the file keeps the name"
    cg = MANCFG.get("cigar")
    if cg:
        side = 1 if cg["side"] == "Left" else -1
        V = H["verts"]
        skin = part == "skin"
        dsm = np.linalg.norm(sh[cg["cornerFrom"] + cg["side"]], axis=1) * skin
        corner = V[H["cigar_corner"]] if "cigar_corner" in H else V[np.argmax(dsm)]
        REC["cigar_corner_point"] = int(H.get("cigar_corner", np.argmax(dsm)))
        a0 = corner + np.array([-side * cg["inFromCornerM"], 0, 0])
        in_from_corner = cg["inFromCornerM"]
        if "acrossFromMiddleM" in cg:
            # the cigar's place across is read from the middle line, not from the mouth's corner: the corner moved
            # 2.7 mm inward when the rest shape changed, the cigar went with it, and the lips' parting round it reached
            # the middle of the lower lip, the part an F brings to the teeth
            a0[0] = side * cg["acrossFromMiddleM"]
            in_from_corner = abs(float(corner[0] - a0[0]))
            REC["cigar_in_from_corner_mm"] = round(in_from_corner * 1000, 2)
        near = skin & (np.abs(V[:, 0] - a0[0]) < 0.005) & (np.abs(V[:, 2] - corner[2]) < 0.020) & (V[:, 1] < corner[1] + 0.01)
        # which lip a point belongs to is read from the jaw: what the jaw carries is the lower lip (1), what
        # it leaves is the upper lip (0); at the corner, where the two join, it is neither and is not parted
        jo = np.linalg.norm(sh["jawOpen"], axis=1)
        jref = np.median(jo[near & (jo > 0.6 * jo[near].max())])
        lower = SC.smooth(0.25, 0.6, jo / jref)
        frontal = near & (V[:, 1] < V[near][:, 1].min() + 0.008)          # the lips as seen from the front, not their inner sides
        lo_front = frontal & (lower > 0.5)
        if not lo_front.any():
            lo_front = near & (lower > 0.5)
        a0[2] = V[lo_front][:, 2].max() + cg.get("aboveLipLineM", 0.0)
        lips = near & (np.abs(V[:, 2] - a0[2]) < 0.012)
        a0[1] = V[lips][:, 1].min() + cg["behindLipM"]
        ax = np.array(cg["direction"], dtype=float) * (side, 1, 1)
        ax /= np.linalg.norm(ax)
        if MAN == "Sal":
            # B418 (1) Part B: tuck cigar's inner end cleanly inside the closed lips (+8.5 mm into mouth in +Y,
            # keeping entry near the natural mouth corner rather than pulling across the midline lip slit).
            a0 = a0 + np.array([-side * 0.0015, 0.0085, 0.0005], dtype=float)
        hz = np.cross(ax, (0, 0, 1.0)); hz /= np.linalg.norm(hz)      # along the line of the lips
        up = np.cross(hz, ax); up /= np.linalg.norm(up)
        r = cg["radiusM"]
        rel = V - a0
        t, rho, v = rel @ ax, np.abs(rel @ hz), rel @ up
        # the lips part round it: above and below the cigar they clear its roundness, and beside it the gap
        # tapers shut before the corner, so no point is pinched where lip meets cigar
        win = SC.smooth(-cg["insideM"] - 0.008, -cg["insideM"] + 0.002, t) * (1 - SC.smooth(cg["lipReachM"] * 0.4, cg["lipReachM"], t))
        # the gap across the lips: the cigar's own roundness, then a straight run (the tangent) that closes
        # at taperRadii radii from its middle, and always before the corner
        T = max(1.05, min(cg["taperRadii"], 0.9 * in_from_corner / r))
        q = rho / r
        if MAN == "Sal":
            # M160 / Try 1 P8: smooth continuous plump lip wrap OVER and UNDER the cigar barrel with ZERO pinched rim
            # on the medial lower-lip entry (broader smooth medial tangent roll T_eff=1.58, gentle fade)
            hs_sign = (rel @ hz) * side
            med_w = SC.smooth(-0.005, 0.009, hs_sign)
            T_eff = T + (1.58 - T) * med_w
            prof = np.where(q < 1.0 / T_eff, np.sqrt(np.maximum(1.0 - q * q, 0.0)), np.maximum(T_eff - q, 0.0) / np.sqrt(np.maximum(T_eff * T_eff - 1.0, 1e-4)))
            prof = prof * (1.0 - 0.08 * med_w * SC.smooth(0.90, 1.35, q))
            # Keep medial mouth midline untouched (<= 0.30 mm rest_gap_mm) while hugging cigar barrel snugly
            cigar_side_w = SC.smooth(0.002, 0.018, side * V[:, 0])
            clearance_eff = cg["clearance"] + (0.98 - cg["clearance"]) * cigar_side_w
        else:
            prof = np.where(q < 1 / T, np.sqrt(np.maximum(1 - q * q, 0)), np.maximum(T - q, 0) / math.sqrt(T * T - 1))
            clearance_eff = cg["clearance"]
        taper = T * r
        gap = r * clearance_eff * win * prof
        fade = 1 - SC.smooth(1.3 * r, cg["reachRadii"] * r, np.abs(v))
        softp = np.isin(part, SOFT)
        way = 1 - 2 * lower                                   # +1 the upper lip goes up, -1 the lower lip goes down
        # his lip line is not straight where the cigar sits (the corners turn down), so each point is parted
        # from the lip line at its own place: the lip's edge goes to the cigar's edge and no point is thrown
        # across the cigar's middle. Where the gap runs out the push runs out with it.
        hs = rel @ hz
        zone = skin & (np.abs(t) < 0.014) & (np.abs(v) < 0.03) & (np.abs(hs) < 3.2 * r)
        edges = np.linspace(-3.2 * r, 3.2 * r, 17)
        mids, seam = (edges[:-1] + edges[1:]) / 2, np.full(16, np.nan)
        for b in range(16):
            inb = zone & (hs >= edges[b]) & (hs < edges[b + 1])
            lo, hi = inb & (lower > 0.6), inb & (lower < 0.25)
            if lo.any() and hi.any() and v[hi].min() - v[lo].max() < 0.012:
                seam[b] = (v[lo].max() + v[hi].min()) / 2
        okb = ~np.isnan(seam)
        if cg.get("axisOnTheLipLine") and okb.sum() >= 2:
            # the cigar lies ON the line where his lips meet, at its own place. Its height used to be read from the top
            # of the lower lip as the jaw marks it; since the jaw's shapes are the template's own (round 7) that mark
            # sits 3.5 mm under the line, the lower lip alone was parted (9 to 11 mm at the middle of the mouth) and no
            # F could bring it back to the teeth. MEASURED: lip to teeth at the 25 F and V sounds 4.48 to 8.10 mm.
            s0 = float(np.interp(0.0, mids[okb], seam[okb]))
            a0 = a0 + up * s0
            v, seam = v - s0, seam - s0
            REC["cigar_axis_raised_to_the_lip_line_mm"] = round(s0 * 1000, 2)
        s_at = np.interp(hs, mids[okb], seam[okb]) if okb.sum() >= 2 else np.zeros(len(V))
        REC["cigar_lip_line_mm"] = [None if np.isnan(x) else round(float(x) * 1000, 2) for x in seam]
        wv = np.abs(v - s_at)
        G = np.maximum(gap - way * s_at, 0.0)
        ease = SC.smooth(0.0, 0.25 * r, gap)
        reach_eff = max(cg["reachRadii"], 3.8) if MAN == "Sal" else cg["reachRadii"]
        fade = 1 - SC.smooth(1.3 * r, reach_eff * r, wv)
        d = up[None] * (way * (np.sqrt(wv ** 2 + G ** 2) - wv) * ease * np.abs(way) * fade * softp)[:, None]
        if MAN == "Sal":
            # Unified Pass 14: plump fleshy upper/lower lip roll cradling the tucked cigar cleanly
            wrap_dir = np.array([0.0, -1.0, 0.0]) * 0.68 + ax * 0.32
            wrap_dir /= np.linalg.norm(wrap_dir)
            collar_w = win * fade * (1.0 - SC.smooth(0.0, taper * 1.45, rho)) * softp * cigar_side_w
            lip_wrap_amt = 0.0042 * (1.0 - lower) + 0.0056 * lower
            d += wrap_dir[None] * (lip_wrap_amt * collar_w)[:, None]
        else:
            d += np.array([0, -1.0, 0])[None] * (cg.get("poutM", 0.0) * win * fade * (1 - SC.smooth(0, taper, rho)) * softp)[:, None]
        d[np.linalg.norm(d, axis=1) < LOOK["deltaFloorM"]] = 0.0
        sh[cg["shape"]] = d
        made[cg["shape"]] = "builder: lips parted round the thing he holds"
        # tried on 2 December (head_builder_four) and taken out: the ring cut to the lower lip's points alone. At jawOpen 1
        # the film cigar then ended 4.1 mm from the skin beside it (10.4 before) but the rough one 15.1 mm (1.7 before)
        # and the face player's test failed on the rough head. The ride is read by ride_ring() below instead.
        ring = np.where(skin & (rho < 1.6 * r) & (np.abs(v) < 1.6 * r) & (t > -0.008) & (t < 0.006))[0]
        H["cigar"] = dict(a0=a0, axis=ax, ring=ring, corner=corner, hz=hz, up=up, side=side, clench=d)
        hold = cg.get("lipsHold")
        if hold:
            # the lips keep hold of it: in a small collar round the cigar every other shape moves the lips as one piece,
            # with the cigar. No ride of a stiff cigar can do it alone: the lips part wider than the cigar at most
            # speech shapes, and a ride only shares that opening out between over and under (cigar_hold.py, 2 December).
            # The piece's move (the cigar's ride) is half the upper lip's move plus half the lower lip's in the collar.
            rc = V + d - a0                                    # with the clench on: the lips lie round the cigar
            tc, hc, vc = rc @ ax, rc @ hz, rc @ up
            radc = np.hypot(hc, vc)
            c2 = (hc / np.maximum(radc, 1e-9)) ** 2            # 1 along the lips, 0 straight up or down
            flen = hold["fadeAcrossM"] * c2 + hold["fadeUpDownM"] * (1 - c2)
            wc = (1 - SC.smooth(0.0, 1.0, (radc - r - hold["fullWithinM"]) / flen)) * SC.smooth(-hold["fromInsideM"], -hold["fullFromInsideM"], tc) * softp
            # the middle of the mouth is left as it was: the closures and the F are read there, away from the cigar (kit/14, 5)
            wc = wc * SC.smooth(hold["middleFreeM"], hold["middleFullM"], side * V[:, 0])
            wc_all = wc                                        # the collar all the way round: the cigar's ride is still read on it
            let_go = None
            if "innerSideFreeDeg" in hold:
                # the collar lets go on the side of the cigar that faces the middle of the face: held there, the lips
                # stayed wrapped round the cigar's inner side while the mouth opened beside it (the peak and the crease
                # of the lower lip, the hook of the upper; held_end.py table 5). Round the cigar 0 is toward the corner,
                # 90 up, 180 toward the middle of the face: whole up to the first angle, gone from the second, on both lips.
                f0, f1 = hold["innerSideFreeDeg"]
                phi = np.degrees(np.arctan2(np.abs(vc), -side * hc))
                let_go = SC.smooth(f0, f1, phi) * softp
                wc = wc * (1 - SC.smooth(f0, f1, phi))
            lo, hi = (wc_all > 0.5) & skin & (lower > 0.6), (wc_all > 0.5) & skin & (lower < 0.25)
            core = np.where((wc_all > 0.999) & skin)[0]
            rides, changed, share = {}, 0, hold.get("lowerLipShare", 0.5)
            if lo.any() and hi.any() and len(core):
                for k in list(sh):
                    if k == cg["shape"] or float(np.linalg.norm(sh[k][wc_all > 0], axis=1).max()) < 1e-4:
                        continue
                    m = share * sh[k][lo].mean(0) + (1 - share) * sh[k][hi].mean(0)
                    # only across the cigar: along its own middle line a lip slides on it and opens no gap, so that part
                    # of each point's move is kept (the whole move, held stiff, pushed the upper lip back onto the teeth)
                    across = (m[None] - sh[k]) - ((m[None] - sh[k]) @ ax)[:, None] * ax[None]
                    dk = sh[k] + wc[:, None] * across
                    if let_go is not None and hold.get("innerSideUnwraps"):
                        # where the collar has let go, a lip that shape k itself parts from the cigar gives back the clench's
                        # parting, as far as its own move covers it: left as it was, the freed lip kept the round of the
                        # cigar's inner side as a dip and a step beside it. It is never nearer the cigar than the clench put it.
                        dv = d @ up
                        own = ((sh[k] - m[None]) @ up) * np.sign(dv)
                        u = np.where(np.abs(dv) > 1e-5, np.clip(own / np.maximum(np.abs(dv), 1e-9), 0.0, 1.0), 0.0)
                        dk = dk - (let_go * u)[:, None] * d
                    dk[np.linalg.norm(dk, axis=1) < LOOK["deltaFloorM"]] = 0.0
                    sh[k], rides[k] = dk, m
                    changed += 1
                H["cigar"].update(hold_ride=rides, hold_core=core, hold_n=len(V))
            REC["cigar_lips_hold"] = dict(points_in_the_collar=int((wc > 0).sum()), points_held_whole=int(len(core)), lower_lip_points=int(lo.sum()),
                                          upper_lip_points=int(hi.sum()), shapes_changed=changed,
                                          jawOpen_ride_mm=[round(float(x) * 1000, 1) for x in rides.get("jawOpen", np.zeros(3))])
    for k in NAMES:
        if k not in sh:
            raise SystemExit(f"FAIL: no shape and no recipe for {k}")
    H["shapes"] = {k: sh[k] for k in NAMES}
    REC["shapes_from_template"] = [k for k in NAMES if k not in made]
    REC["shapes_made_by_builder"] = made


def clear_eyes(H, gap=0.0003):
    """skin never sits inside an eyeball, at rest or at any shape's full value."""
    V, skin = H["verts"], np.isin(H["part"], SOFT)
    moved = 0
    for e in H["eyes"].values():
        def push(P):
            v = P - e["c"]
            d = np.linalg.norm(v, axis=1)
            inside = d < e["r"] + gap
            out = P.copy()
            out[inside] = e["c"] + v[inside] / np.maximum(d[inside], 1e-9)[:, None] * (e["r"] + gap)
            return out, inside
        near = np.where(skin & (np.linalg.norm(V - e["c"], axis=1) < 3 * e["r"]))[0]
        newrest, ins = push(V[near])
        moved += int(ins.sum())
        for k, d in H["shapes"].items():
            rows = near[(d[near] != 0).any(1) | ins]
            tgt, _ = push(V[rows] + d[rows])
            d[rows] = tgt - push(V[rows])[0]
        V[near] = newrest
    REC["eye_clearance_points_moved_at_rest"] = moved


def cigar_mesh(c, axis):
    """the cigar's own points (from its place a0), faces, materials, vertex colours and UVs."""
    V, P, M, C, UVs = [], [], [], [], []
    seg, r, L = 32, c["radiusM"] * 0.96, c["lengthM"]
    # Pass 20 (b) 3: intermediate wrap rings at the lip collar (0.06, 0.14 L) so lip-ride probes hit the collar,
    # band placed cleanly outside the lips (0.30..0.42 L), glowing ember inside charred ash crust
    stations = [
        (-c["insideM"], 1.00, "wrap", 0.0),
        (L * 0.06, 1.00, "wrap", 0.0),
        (L * 0.14, 1.00, "wrap", 0.0),
        (L * 0.30, 1.00, "wrap", 0.0),
        (L * 0.30, 1.05, "band_gold", 0.0),
        (L * 0.325, 1.05, "band_gold", 0.0),
        (L * 0.325, 1.055, "band_white", 0.0),
        (L * 0.395, 1.055, "band_white", 0.0),
        (L * 0.395, 1.05, "band_gold", 0.0),
        (L * 0.42, 1.05, "band_gold", 0.0),
        (L * 0.42, 1.00, "wrap", 0.0),
        (L - 0.0078, 1.00, "wrap", 0.0),
        (L - 0.0070, 0.992, "char", -0.01),
        (L - 0.0046, 0.972, "char_ash", -0.45),
        (L - 0.0022, 0.945, "ash_body", -0.85),
        (L - 0.0006, 0.915, "ash_collar", -1.00),
        (L + 0.0002, 0.835, "ember_rim", 0.90),
        (L + 0.0010, 0.560, "ember_mid", 0.60),
        (L + 0.0016, 0.285, "ember_in", 0.30),
    ]
    z = axis
    x = np.cross(z, (0, 0, 1.0)); x /= np.linalg.norm(x)
    y = np.cross(z, x)
    v_uv = []
    for si, (t, k, kind, uv_r) in enumerate(stations):
        for j in range(seg):
            a = 2 * math.pi * j / seg
            crag = 0.0
            if kind in ("char", "char_ash", "ash_body", "ash_collar", "ember_rim"):
                crag = 0.018 * math.sin(5 * a + si * 1.7) + 0.012 * math.cos(9 * a - si * 2.3)
            rk = r * k * (1.0 + crag)
            tk = t + (0.00035 * math.sin(6 * a + si) if kind in ("char", "char_ash", "ash_body", "ash_collar") else 0.0)
            V.append(z * tk + (x * math.cos(a) + y * math.sin(a)) * rk)
            if uv_r > 0.0:
                v_uv.append((0.5 + 0.5 * uv_r * math.cos(a), 0.5 + 0.5 * uv_r * math.sin(a)))
            elif uv_r < 0.0:
                # Cylindrical UV for textured charred ash collar (u wraps around, v=0..1 from burn line to ember)
                v_uv.append((j / seg, min(1.0, abs(uv_r))))
            else:
                v_uv.append((j / seg, 0.5))
            mottle = 0.5 + 0.5 * math.sin(3 * a + si * 2.1) * math.cos(2 * a - si)
            if kind == "wrap":
                leaf = 0.88 + 0.24 * (0.5 + 0.5 * math.sin(a + t * 90.0))
                C.append((CLAY["cigar"][0] * leaf, CLAY["cigar"][1] * leaf, CLAY["cigar"][2] * leaf))
            elif kind == "band_gold":
                C.append((0.84, 0.46, 0.035))
            elif kind == "band_white":
                # M177 pt 5(d): F1's band is warm golden-yellow all around with a cool silver-grey label on front
                rad_vec = x * math.cos(a) + y * math.sin(a)
                if rad_vec[1] < -0.45:
                    C.append((0.48, 0.49, 0.50))  # F1 cool grey front label
                else:
                    C.append((0.84, 0.46, 0.035))  # rich golden-yellow band around sides/top/bottom
            elif kind == "char":
                fleck = 0.5 + 0.5 * math.sin(11 * a + si * 3.1) * math.cos(7 * a - si * 1.7)
                g = 0.024 + 0.042 * mottle + 0.045 * (fleck ** 3)
                C.append((g * 1.04, g * 0.99, g * 0.96))
            elif kind == "char_ash":
                fleck = 0.5 + 0.5 * math.sin(13 * a + si * 2.3) * math.cos(9 * a - si * 1.9)
                g = 0.045 + 0.085 * mottle + 0.140 * (fleck ** 2.5)
                C.append((g * 1.02, g * 1.00, g * 0.99))
            elif kind == "ash_body":
                fleck = 0.5 + 0.5 * math.sin(15 * a + si * 2.7) * math.cos(11 * a - si * 2.1)
                g = 0.075 + 0.115 * mottle + 0.180 * (fleck ** 2.2)
                C.append((g * 1.02, g * 1.00, g * 0.99))
            else:
                g = 0.095 + 0.095 * mottle
                C.append((g * 1.03, g * 1.00, g * 0.98))
    tip_idx = len(V)
    V.append(z * (L + 0.0018))
    C.append((0.05, 0.04, 0.04))
    v_uv.append((0.5, 0.5))
    for i in range(len(stations) - 1):
        kind_i = stations[i][2]
        kind_n = stations[i + 1][2]
        for j in range(seg):
            j1 = (j + 1) % seg
            q = (i * seg + j, i * seg + j1, (i + 1) * seg + j1, (i + 1) * seg + j)
            P.append(q)
            if kind_i in ("band_gold", "band_white") and kind_n in ("band_gold", "band_white"):
                M.append(1)
                UVs.append(tuple(v_uv[idx] for idx in q))
            elif kind_i in ("char", "char_ash", "ash_body"):
                # Textured charred ash collar (pure cylindrical UV, seamless at j=seg-1 -> 1.0)
                M.append(3)
                u0, u1 = j / seg, (j + 1) / seg
                v0 = min(1.0, abs(stations[i][3]))
                v1 = min(1.0, abs(stations[i + 1][3]))
                UVs.append(((u0, v0), (u1, v0), (u1, v1), (u0, v1)))
            elif kind_i in ("ash_collar", "ember_rim", "ember_mid", "ember_in"):
                # Glowing ember face (pure radial UV from ash_collar r=1.0 inward to ember tip)
                M.append(2)
                r0 = 1.0 if kind_i == "ash_collar" else stations[i][3]
                r1 = stations[i + 1][3]
                a0, a1 = 2 * math.pi * j / seg, 2 * math.pi * j1 / seg
                UVs.append((
                    (0.5 + 0.5 * r0 * math.cos(a0), 0.5 + 0.5 * r0 * math.sin(a0)),
                    (0.5 + 0.5 * r0 * math.cos(a1), 0.5 + 0.5 * r0 * math.sin(a1)),
                    (0.5 + 0.5 * r1 * math.cos(a1), 0.5 + 0.5 * r1 * math.sin(a1)),
                    (0.5 + 0.5 * r1 * math.cos(a0), 0.5 + 0.5 * r1 * math.sin(a0)),
                ))
            else:
                M.append(0)
                UVs.append(tuple(v_uv[idx] for idx in q))
    cap_back = tuple(range(seg))[::-1]
    P.append(cap_back); M.append(0); UVs.append(tuple(v_uv[idx] for idx in cap_back))
    last = (len(stations) - 1) * seg
    for j in range(seg):
        tri = (last + j, last + (j + 1) % seg, tip_idx)
        P.append(tri); M.append(2); UVs.append(tuple(v_uv[idx] for idx in tri))
    return V, P, M, C, UVs


def ride_vec(H, k):
    """the cigar's move at shape k = 1. Where the lips hold it (cigar.lipsHold) it is the move of the collar's piece;
    otherwise the mean move of the ride's skin points."""
    cg = H["cigar"]
    if "hold_ride" in cg:
        return cg["hold_ride"].get(k, np.zeros(3))
    return H["shapes"][k][ride_ring(H)].mean(0)


def ride_ring(H):
    """the skin points the cigar rides on: the mean of their move, shape by shape, is the cigar's ride (node cigar,
    rideM) and its place in the stills. With cigar.rideFromNearestSkinPoints = N they are the N skin points nearest
    the cigar's own surface with every shape at 0, read on each head (film, rough) by itself: the skin beside it,
    as the face player's test reads it. Without the key: the ring of lip points round the axis (both lips)."""
    cg, c = H["cigar"], MANCFG["cigar"]
    n = int(c.get("rideFromNearestSkinPoints", 0))
    if not n:
        return cg["ring"]
    if "ride_ring" not in cg:
        pts = np.array(cigar_mesh(c, cg["axis"])[0]) + cg["a0"]
        skin_i = np.where(H["part"] == "skin")[0]
        S = H["verts"][skin_i]
        dmin = np.full(len(S), np.inf)
        for q in pts:
            dmin = np.minimum(dmin, np.linalg.norm(S - q, axis=1))
        order = np.argsort(dmin)[:n]
        cg["ride_ring"] = skin_i[order]
        REC.setdefault("cigar_ride_ring", []).append(dict(points=int(n), farthest_from_the_cigar_mm=round(float(dmin[order].max()) * 1000, 2),
                                                           jawOpen_move_mm=[round(float(x) * 1000, 1) for x in H["shapes"]["jawOpen"][skin_i[order]].mean(0)] if "jawOpen" in H["shapes"] else None))
    return cg["ride_ring"]


def build_objects(H, names, one_material=False, extra=None, single_prim_parts=False):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes):            # so that the head's mesh keeps the plain name the game looks for
        if m.users == 0:
            bpy.data.meshes.remove(m)
    order = [p for p in ("skin", "mouth_interior", "gums", "tongue", "teeth_upper", "teeth_lower") if (H["part"] == p).any()]
    try2_albedo = None
    if MAN == "Sal" and H.get("try2_albedo_path") and os.path.isfile(H["try2_albedo_path"]):
        try2_albedo = bpy.data.images.load(H["try2_albedo_path"], check_existing=True)
        try2_albedo.colorspace_settings.name = "sRGB"
        try2_albedo.pack()
    stipple_img = None if try2_albedo is not None else (make_clay_stipple_normal_image(512) if MAN == "Sal" else None)
    # Unified Pass 16: satin stop-motion polymer clay sheen (not flat chalky 0.80 matte)
    skin_rough = 0.56 if (MAN == "Sal" and try2_albedo is not None) else 0.8
    skin_coat = 0.06 if (MAN == "Sal" and try2_albedo is not None) else 0.0
    skin_coat_rough = 0.42 if (MAN == "Sal" and try2_albedo is not None) else 0.05
    teeth_emit_img = None
    if try2_albedo is not None and H.get("try2_albedo_path"):
        _ep = str(H["try2_albedo_path"]).replace(".png", "_teeth_emit.png")
        if os.path.isfile(_ep):
            teeth_emit_img = bpy.data.images.load(_ep, check_existing=True)
            teeth_emit_img.colorspace_settings.name = "sRGB"
            teeth_emit_img.pack()
    if one_material:      # for export: one material makes the head one mesh in three.js, found by its name; parts keep their colour per point
        order = ["head"]
        mats = [clay("clay_head", CLAY["skin"], vertex_colour=(try2_albedo is None), rough=skin_rough, coat=skin_coat, coat_rough=skin_coat_rough,
                     normal_img=stipple_img, normal_strength=0.50, normal_scale=6.5, base_img=try2_albedo,
                     emit_img=teeth_emit_img, emit=(1.0 if teeth_emit_img is not None else 0.0))]
    else:
        mats = [clay("clay_" + p, CLAY[p], vertex_colour=(p == "skin" and try2_albedo is None),
                     rough=(skin_rough if p == "skin" else 0.8),
                     coat=(skin_coat if p == "skin" else 0.0),
                     coat_rough=(skin_coat_rough if p == "skin" else 0.05),
                     normal_img=(stipple_img if p == "skin" else None), normal_strength=0.50, normal_scale=6.5,
                     base_img=(try2_albedo if p == "skin" else None)) for p in order]
    head = new_object("head", H["verts"], H["polys"], H["uvs"], mats, [0 if one_material else order.index(H["part"][p[0]]) for p in H["polys"]])
    col = head.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    col.data.foreach_set("color", np.c_[H["colour"], np.ones(len(H["colour"]))].astype(np.float32).ravel())
    head.shape_key_add(name="Basis", from_mix=False)
    for k in names:
        kb = head.shape_key_add(name=k, from_mix=False)
        kb.data.foreach_set("co", (H["verts"] + H["shapes"][k]).ravel())
    for k, d in (extra or {}).items():       # shapes for stills only (the second set of speech shapes); never exported
        kb = head.shape_key_add(name=k, from_mix=False)
        kb.data.foreach_set("co", (H["verts"] + d).ravel())
    objs = {"head": head}
    # the eyeball: a wet white, a dark iris no wider than irisHalfAngleDeg and a black centre (pupilHalfAngleDeg);
    # the rings are set where the colours change, so the edge of the iris is a true circle
    er = MANCFG.get("eyeRoughness", 0.35)
    _sal_retarget_eye = (MAN == "Sal" and TARGET_FORM != "try2")
    iris_emit_img = None
    if _sal_retarget_eye:
        _iris_path = RETARGET.save_sal_alt_iris_texture(size=256)
        iris_img = bpy.data.images.load(_iris_path, check_existing=True)
        iris_img.colorspace_settings.name = "sRGB"
        iris_img.pack()
        _iris_emit_path = RETARGET.save_sal_alt_iris_emit_texture(size=256)
        iris_emit_img = bpy.data.images.load(_iris_emit_path, check_existing=True)
        iris_emit_img.colorspace_settings.name = "sRGB"
        iris_emit_img.pack()
        _eye_rough, _eye_coat, _eye_coat_rough = 0.05, 1.0, 0.025
    else:
        iris_img = TRY2.make_f1_iris_texture(256) if MAN == "Sal" else None
        _eye_rough, _eye_coat, _eye_coat_rough = 0.03, 1.0, 0.018
    use_iris_img = (iris_img is not None) and (not single_prim_parts)
    if single_prim_parts:
        em = [clay("clay_eye_rough", CLAY["eye"], vertex_colour=True, rough=_eye_rough, coat=_eye_coat, coat_rough=_eye_coat_rough)]
    else:
        em = [
            clay("clay_eye", CLAY["eye"], vertex_colour=True, rough=_eye_rough, coat=_eye_coat, coat_rough=_eye_coat_rough),
            clay("clay_iris", CLAY["iris"], vertex_colour=(not use_iris_img), rough=_eye_rough, coat=_eye_coat, coat_rough=_eye_coat_rough, base_img=iris_img, emit_img=iris_emit_img, emit=3.2 if iris_emit_img is not None else 0.0),
            clay("clay_pupil", CLAY["pupil"], vertex_colour=True, rough=_eye_rough, coat=_eye_coat, coat_rough=_eye_coat_rough),
        ]
    ia = math.radians(19.8 if _sal_retarget_eye else MANCFG.get("irisHalfAngleDeg", 26))
    pa = math.radians(9.0) if (single_prim_parts and _sal_retarget_eye) else (0.0 if _sal_retarget_eye else math.radians(MANCFG.get("pupilHalfAngleDeg", 0)))
    rings = ([pa * f for f in (0.25, 0.5, 0.75, 1.0)] if pa > 0 else []) + [pa + (ia - pa) * f for f in (0.25, 0.5, 0.72, 0.86, 1.0)]
    # M160 Target 6: tight sclera boundary ring immediately outside `ia` eliminates the fuzzy grey vertex-color halo!
    rings = [0.0] + rings + [ia + 0.008, ia + 0.025] + [ia + 0.025 + (math.pi - ia - 0.025) * (i + 1) / 10 for i in range(10)]
    for side, e in H["eyes"].items():
        V, P, M, C, V_uv = [], [], [], [], []
        rows, cols = len(rings) - 1, 24
        r_ia = e["r"] * math.sin(ia)
        for th in rings:                       # pole on -Y: the way he looks
            for j in range(cols):
                ph = 2 * math.pi * j / cols
                x0 = e["r"] * math.sin(th) * math.cos(ph)
                z0 = e["r"] * math.sin(th) * math.sin(ph)
                if (not _sal_retarget_eye) and th < ia * 1.15:
                    # Smooth corneal dome without derivative kink at iris rim so catchlight reflects cleanly (F1)
                    u_dome = min(1.0, th / (ia * 1.15))
                    bulge = 0.00025 * (math.cos(0.5 * math.pi * u_dome) ** 2)
                else:
                    bulge = 0.0
                V.append((x0, -e["r"] * math.cos(th) - bulge, z0))
                V_uv.append((0.5 + 0.5 * (x0 / max(r_ia, 1e-6)), 0.5 + 0.5 * (z0 / max(r_ia, 1e-6))))
                zn = math.sin(th) * math.sin(ph)
                xn = abs(math.sin(th) * math.cos(ph))
                if pa > 0 and th <= pa + 1e-9:
                    C.append((0.0005, 0.0005, 0.0005) if MAN == "Sal" else CLAY["pupil"])
                elif th <= ia + 1e-9:
                    if use_iris_img:
                        # glTF 2.0 multiplies baseColorTexture by COLOR_0: keep white so sal_try2_iris shows at true tone!
                        C.append((1.0, 1.0, 1.0))
                    else:
                        u = (th - pa) / max(ia - pa, 1e-6)
                        limbal = 1.0 - 0.55 * max(0.0, min(1.0, (u - 0.78) / 0.22))
                        iris_base = (0.095, 0.092, 0.098) if MAN == "Sal" else CLAY["iris"]
                        C.append((iris_base[0] * limbal, iris_base[1] * limbal, iris_base[2] * limbal))
                else:
                    # Warm shaded clay sclera matching F1 (bright ~202 peak with natural lid-shadow & corner falloff)
                    u_top = max(0.0, min(1.0, (zn + 0.06) / 0.34))
                    top_k = 1.0 - 0.36 * (u_top ** 1.05)
                    u_bot = max(0.0, min(1.0, (-zn - 0.08) / 0.40))
                    bot_k = 1.0 - 0.24 * (u_bot ** 1.25)
                    u_cor = max(0.0, min(1.0, (xn - 0.28) / 0.42))
                    corner_k = 1.0 - 0.38 * (u_cor ** 1.20)
                    k = top_k * bot_k * corner_k
                    eye_white = (0.95, 0.90, 0.87) if MAN == "Sal" else CLAY["eye"]
                    # Slight warm tint shift in AO corners/upper shadow so sclera reads warm like F1, never stark grey
                    ao_amt = 1.0 - k
                    warm_r = 1.0 + 0.04 * ao_amt
                    warm_g = 1.0 - 0.03 * ao_amt
                    warm_b = 1.0 - 0.08 * ao_amt
                    C.append((eye_white[0] * k * warm_r, eye_white[1] * k * warm_g, eye_white[2] * k * warm_b))
        UVs = []
        for i in range(rows):
            for j in range(cols):
                # wound so that every face looks away from the ball's middle (check_winding.py); the other way round the
                # eye takes no light from the front in a viewer that hides back faces or lights by the stored normals
                if i == 0:      # the first ring is the pole itself: a triangle, not a four-sided face with one side of no length
                    poly = (j, cols + j, cols + (j + 1) % cols)
                elif i == rows - 1:  # the last ring is the back pole: a triangle so no zero-area degenerate face is emitted
                    poly = (i * cols + j, (i + 1) * cols + j, i * cols + (j + 1) % cols)
                else:
                    poly = (i * cols + j, (i + 1) * cols + j, (i + 1) * cols + (j + 1) % cols, i * cols + (j + 1) % cols)
                P.append(poly)
                UVs.append(tuple(V_uv[idx] for idx in poly))
                M.append(0 if single_prim_parts else (2 if rings[i + 1] <= pa + 1e-9 else 1 if rings[i + 1] <= ia + 1e-9 else 0))
        ob = new_object("eyeball_" + side, V, P, UVs if use_iris_img else None, em, M)
        ec = ob.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        ec.data.foreach_set("color", np.c_[np.array(C, dtype=np.float32), np.ones(len(C), dtype=np.float32)].ravel())
        ob.location = e["c"]
        ob.parent = head
        objs["eyeball_" + side] = ob
    cg = H.get("cigar")
    if cg:
        c = MANCFG["cigar"]
        V, P, M, C, UVs = cigar_mesh(c, cg["axis"])
        if single_prim_parts:
            cm = [clay("clay_cigar_rough", CLAY["cigar"], vertex_colour=True, rough=0.92)]
            M = [0] * len(P)
            ob = new_object("cigar", V, P, None, cm, M)
        else:
            ember_base, ember_emit = make_ember_textures(256)
            ash_base = make_ash_texture(256, 128)
            cm = [
                clay("clay_cigar", CLAY["cigar"], vertex_colour=True, rough=0.92),
                clay("clay_band", CLAY["band"], vertex_colour=True, rough=0.55),
                clay("clay_ember", CLAY["ember"], rough=0.92, emit=2.4, base_img=ember_base, emit_img=ember_emit),
                clay("clay_ash", (0.04, 0.04, 0.04), rough=0.92, base_img=ash_base),
            ]
            ob = new_object("cigar", V, P, UVs, cm, M)
        cc = ob.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        cc.data.foreach_set("color", np.c_[np.array(C, dtype=np.float32), np.ones(len(C), dtype=np.float32)].ravel())
        ob.location = cg["a0"]
        ob.parent = head
        objs["cigar"] = ob
    return objs


def pose(H, objs, weights, carried=True):
    kb = objs["head"].data.shape_keys.key_blocks
    for k in kb:
        if k.name != "Basis":
            k.value = float(weights.get(k.name, 0.0))
    deg = LOOK["eyeTurnDegrees"]
    w = lambda n: float(weights.get(n, 0.0))
    for side, name, sx in (("L", "Left", 1), ("R", "Right", -1)):
        yaw = sx * (deg["out"] * w("eyeLookOut" + name) - deg["in"] * w("eyeLookIn" + name))
        pitch = deg["down"] * w("eyeLookDown" + name) - deg["up"] * w("eyeLookUp" + name)
        objs["eyeball_" + side].rotation_euler = (math.radians(pitch), 0, math.radians(yaw))
    if "cigar" in objs:
        cg = H["cigar"]
        objs["cigar"].hide_render = not carried
        own = MANCFG["cigar"]["shape"]
        off = sum((w(k) * ride_vec(H, k) for k in weights if k != own and k in H["shapes"]), np.zeros(3))
        objs["cigar"].location = cg["a0"] + off


# ---------------------------------------------------------------- the stretch of the surface
def stretch_table(H, names):
    V, skin = H["verts"], H["part"] == "skin"
    tris = np.array([(p[0], p[i], p[i + 1]) for p in H["polys"] if skin[p[0]] for i in range(1, len(p) - 1)])
    lim = LOOK["stretch"]

    def metric(P):
        a, b = P[tris[:, 1]] - P[tris[:, 0]], P[tris[:, 2]] - P[tris[:, 0]]
        return (a * a).sum(1), (a * b).sum(1), (b * b).sum(1)
    e0, f0, g0 = metric(V)
    area = 0.5 * np.sqrt(np.maximum(e0 * g0 - f0 * f0, 1e-30))
    ok = area > 1e-12
    rows = []
    for k in names:
        d = H["shapes"][k]
        mv = (d[tris] != 0).any(2).any(1) & ok
        if not mv.any():
            rows.append(dict(shape=k, triangles_moved=0)); continue
        e1, f1, g1 = metric(V + d)
        A = e0 * g0 - f0 * f0
        B = -(e0 * g1 + g0 * e1 - 2 * f0 * f1)
        C = e1 * g1 - f1 * f1
        disc = np.sqrt(np.maximum(B * B - 4 * A * C, 0))
        smax = np.sqrt(np.maximum((-B + disc) / (2 * A), 0))[mv]
        smin = np.sqrt(np.maximum((-B - disc) / (2 * A), 0))[mv]
        ar = area[mv]
        worst = np.where(mv)[0][np.argmax(np.where(ar > np.percentile(ar, 20), smax, 0))]
        rows.append(dict(shape=k, farthest_mm=round(float(np.linalg.norm(d[skin], axis=1).max()) * 1000, 1),
                         triangles_moved=int(mv.sum()), moved_area_cm2=round(float(ar.sum()) * 1e4, 2),
                         stretch_max=round(float(smax.max()), 3), stretch_p99=round(float(np.percentile(smax, 99)), 3),
                         squeeze_min=round(float(smin.min()), 3), squeeze_p01=round(float(np.percentile(smin, 1)), 3),
                         area_stretched_cm2=round(float(ar[smax > lim["stretchedOver"]].sum()) * 1e4, 2),
                         area_squeezed_cm2=round(float(ar[smin < lim["squeezedUnder"]].sum()) * 1e4, 2),
                         worst_at=[round(float(x), 4) for x in (V + d)[tris[worst]].mean(0)],
                         worst_normal=[round(float(x), 3) for x in np.cross(V[tris[worst, 1]] - V[tris[worst, 0]], V[tris[worst, 2]] - V[tris[worst, 0]])
                                       / (2 * area[worst])]))
    return rows


def lips_out_of_the_cigar(H):
    """the fold at frame 68 (the notch at the cigar's upper inner rim). The collar lets the lips go on the side of the
    cigar that faces the middle of the face, and a shape that brings a lip toward it there (viseme_U) took the lip
    into the cigar: the cigar's rim stood through the lip as a small point. Here, shape by shape, with the clench on
    and the cigar at its ride for that shape, no skin point lies deeper in the cigar than the clench alone left it,
    and a point the clench left outside stays outside by a margin: it is pushed straight out from the cigar's middle
    line. cigar.lipsHold.neverDeeper: marginM; anglesDeg [from, to] round the cigar (0 toward the corner, 90 up or
    down, 180 toward the middle of the face): nothing below the first, whole from the second; without it all round.
    SWITCHED OFF on 2 December (ruling B219): sal.json carries no neverDeeper key, the numbers tried are under
    neverDeeperTried and in HANDOVER.md. It is not put on without a ruling: the open jaw's rows got worse."""
    c = MANCFG.get("cigar") or {}
    spec, cg = (c.get("lipsHold") or {}).get("neverDeeper"), H.get("cigar")
    if not spec or not cg or "hold_ride" not in cg:
        return
    V, sh, ax, a0, hz, up = H["verts"], H["shapes"], cg["axis"], cg["a0"], cg["hz"], cg["up"]
    r, ins = c["radiusM"] * 0.96, c["insideM"]
    st_t = np.array([-ins, -ins + c.get("endTaperM", 0.006), 1.0])
    st_r = np.array([0.45 * r, r, r])
    dcl = cg["clench"]

    def depth(P, a):
        rel = P - a
        t = rel @ ax
        q = rel - t[:, None] * ax[None]
        rho = np.linalg.norm(q, axis=1)
        dep = np.where((t > -ins) & (t < c["lengthM"] * 0.4), np.interp(t, st_t, st_r) - rho, -1.0)
        return dep, q, rho

    pts = np.where((H["part"] == "skin") & (np.linalg.norm((V + dcl - a0) - ((V + dcl - a0) @ ax)[:, None] * ax[None], axis=1) < 2.5 * r) & (np.abs((V + dcl - a0) @ ax) < 0.03))[0]
    dep0 = depth(V[pts] + dcl[pts], a0)[0]
    aim = np.maximum(dep0, -spec["marginM"])
    rec, total = {}, 0
    for k in list(sh):
        if k == c["shape"] or not sh[k][pts].any():
            continue
        dep1, q, rho = depth(V[pts] + dcl[pts] + sh[k][pts], a0 + ride_vec(H, k))
        w = np.ones(len(pts))
        if "anglesDeg" in spec:
            phi = np.degrees(np.arctan2(np.abs(q @ up), -cg["side"] * (q @ hz)))
            w = SC.smooth(spec["anglesDeg"][0], spec["anglesDeg"][1], phi)
        push = np.maximum(dep1 - aim, 0.0) * w
        hit = push > 1e-5
        if not hit.any():
            continue
        out = np.where(rho[:, None] > 1e-6, q / np.maximum(rho, 1e-9)[:, None], up[None])
        sh[k][pts[hit]] += out[hit] * push[hit][:, None]
        rec[k] = [int(hit.sum()), round(float(push.max()) * 1000, 2)]
        total += int(hit.sum())
    REC["lips_out_of_the_cigar"] = dict(points_read=int(len(pts)), margin_mm=spec["marginM"] * 1000, shapes_changed=len(rec), points_pushed_in_all=total,
                                        by_shape_points_and_furthest_mm=dict(sorted(rec.items(), key=lambda kv: -kv[1][1])))


def even_under_the_lip(H):
    """the groove under the lower lip (the dent). The rows of points in it lie where two rules of carrying meet
    (jawSwing's band), and the sculpt drew the groove deep, so a shape moved its upper wall and its bottom row by
    different amounts: at frame 174 of D1.79 the outline's turn at the bottom row went from 64.5 degrees (rest) to
    77.5 and the groove read as a square dent. Here every shape's move of the groove's points becomes the move of
    the skin round them (the rows under the lip and on top of the chin), read as one even (affine) move fitted near
    each point. A stiff swing is such a move, so the groove keeps its form when the jaw opens. It runs after the
    builder's own shapes (the speech mixes, the clench, the cigar's collar), so nothing but these points changes."""
    ev = MANCFG["sculpt"].get("evenUnderTheLip")
    if not ev:
        return
    W, part = H["verts"], H["part"]
    zs, xs, ys = W[:, 2], np.abs(W[:, 0]), W[:, 1]
    front = (part == "skin") & (ys < ev["frontYM"])
    em = SC.smooth(ev["topM"][0], ev["topM"][1], zs) * SC.smooth(ev["bottomM"][0], ev["bottomM"][1], zs) * SC.smooth(ev["acrossM"][0], ev["acrossM"][1], xs) * front
    core = np.where(em > 0)[0]
    srcs = np.where(front & (em == 0) & (zs < ev["topM"][0] + ev["reachM"]) & (zs > ev["bottomM"][0] - ev["reachM"]) & (xs < ev["acrossM"][0] + ev["reachM"]))[0]
    if not len(core) or len(srcs) < 12:
        raise SystemExit("FAIL: evenUnderTheLip finds no groove or too little skin round it")
    C = np.zeros((len(core), len(srcs)))
    for a, i in enumerate(core):
        q = W[srcs] - W[i]
        w = np.exp(-0.5 * (q * q).sum(1) / ev["sigmaM"] ** 2)
        X = np.concatenate([np.ones((len(srcs), 1)), q], 1)
        C[a] = np.linalg.solve(X.T @ (w[:, None] * X) + np.diag([0, 1, 1, 1]) * 1e-9, (w[:, None] * X).T)[0]
    most, name = 0.0, ""
    for sh in [H["shapes"]] + list(H.get("speech_sets", {}).values()):
        for k in sh:
            was = sh[k][core]
            if not (sh[k][srcs] != 0).any() and not (was != 0).any():
                continue
            sh[k][core] = was + em[core][:, None] * (C @ sh[k][srcs] - was)
            if not (sh[k] != 0).any():
                # a shape that moves nothing but the one point that keeps its name in the file (silence, on a
                # template whose point lies in the groove: mpfb2's film form) stays as it was
                sh[k][core] = was
            far = float(np.linalg.norm(sh[k][core] - was, axis=1).max())
            if far > most:
                most, name = far, k
    REC["even_under_the_lip"] = dict(points=int(len(core)), points_whole=int((em[core] > 0.999).sum()), points_read=int(len(srcs)),
                                     largest_change_mm=round(most * 1000, 2), in_shape=name)


# ---------------------------------------------------------------- teeth and tongue through the flesh
def through_table(H, names):
    """kit/14, sections 3 and 9: teeth and tongue never pass through lips or cheeks, for every shape alone.
    A point of the teeth or the tongue is counted as THROUGH when a ray from it straight to the front crosses
    the soft surface (skin and the inside of the mouth) an odd number of times: it sits inside the flesh of a
    lip or a cheek. Points that count so at rest are the baseline (where the template's own surface is open
    or doubled) and are taken off, so a row says what the shape alone adds. Depth is the distance from such a
    point to the nearest soft surface."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    V, part = H["verts"], H["part"]
    soft = np.isin(part, SOFT)
    polys = [p for p in H["polys"] if soft[p[0]]]
    hard = {n: np.where(part == n)[0] for n in ("teeth_upper", "teeth_lower", "tongue") if (part == n).any()}
    front = Vector((0, -1, 0))

    def odd(P):
        tree = BVHTree.FromPolygons([tuple(float(x) for x in v) for v in P], polys)
        res = {}
        for n, ii in hard.items():
            flags, depth = np.zeros(len(ii), bool), np.zeros(len(ii))
            for a, i in enumerate(ii):
                o, hits = Vector(tuple(float(x) for x in P[i])), 0
                while hits < 12:
                    hit = tree.ray_cast(o, front, 0.2)
                    if hit[0] is None:
                        break
                    hits += 1
                    o = hit[0] + front * 1e-5
                if hits % 2:
                    near = tree.find_nearest(Vector(tuple(float(x) for x in P[i])))
                    flags[a], depth[a] = True, (near[3] if near[0] is not None else 0.0)
            res[n] = (flags, depth)
        return res
    rest = odd(V)
    rows = [dict(shape="(rest)", **{n: dict(points=int(f.sum()), of=int(len(f)), deepest_mm=round(float(d.max()) * 1000, 2)) for n, (f, d) in rest.items()})]
    for k in names:
        d = H["shapes"][k]
        if not np.abs(d).any():
            continue
        now = odd(V + d)
        row = dict(shape=k, points=0, deepest_mm=0.0, with_rest_points=0)     # with_rest_points: the same count with the rest's own points left in
        for n, (f, dep) in now.items():
            new = f & ~rest[n][0]
            row["with_rest_points"] += int(f.sum())
            row[n] = dict(points=int(new.sum()), of=int(len(f)), deepest_mm=round(float(dep[new].max()) * 1000, 2) if new.any() else 0.0)
            row["points"] += row[n]["points"]
            row["deepest_mm"] = max(row["deepest_mm"], row[n]["deepest_mm"])
            if new.any():
                row.setdefault("at", [round(float(x), 4) for x in (V + d)[hard[n][new]][np.argmax(dep[new])]])
        rows.append(row)
    return rows


def teeth_clear_of_the_lip(H, label):
    """kit/14, section 9 at rest: no point of the teeth stands in the flesh of a lip. The rule is through_table's own
    (a ray from the point straight to the front crosses the soft surface an odd number of times). A point that counts
    so at rest is moved straight back into the mouth, a tenth of a millimetre at a time, until it no longer counts and
    stands gapM clear of the soft surface; never further than mostM, and a point that cannot be cleared in that is left
    where it was and named in the record. Only the parts named in sal.json (teethClearOfLipAtRest); no skin is moved."""
    spec = MANCFG.get("teethClearOfLipAtRest")
    if not spec or H.get("teeth_cleared"):
        return
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    V, part = H["verts"], H["part"]
    soft = np.isin(part, SOFT)
    tree = BVHTree.FromPolygons([tuple(float(x) for x in v) for v in V], [p for p in H["polys"] if soft[p[0]]])
    front = Vector((0, -1, 0))

    def inside(q):
        o, hits = Vector(q), 0
        while hits < 12:
            hit = tree.ray_cast(o, front, 0.2)
            if hit[0] is None:
                break
            hits += 1
            o = hit[0] + front * 1e-5
        return hits % 2 == 1
    moved, left = [], 0
    for n in spec["parts"]:
        for i in np.where(part == n)[0]:
            q0 = tuple(float(x) for x in V[i])
            if not inside(q0):
                continue
            for st in range(1, int(round(spec["mostM"] / 0.0001)) + 1):
                q = (q0[0], q0[1] + st * 0.0001, q0[2])
                if not inside(q) and tree.find_nearest(Vector(q))[3] >= spec["gapM"]:
                    V[i] = q
                    moved.append(st * 0.1)
                    break
            else:
                left += 1
    H["teeth_cleared"] = True
    REC.setdefault("teeth_cleared_of_the_lip_at_rest", {})[label] = dict(points_moved=len(moved), furthest_mm=round(max(moved), 1) if moved else 0.0,
                                                                        mean_mm=round(float(np.mean(moved)), 2) if moved else 0.0, not_cleared=left)


def teeth_clear_of_the_lip_by_shape(H, label):
    """kit/14, section 9 for a shape alone (step 6): where a shape at its full value brings a lip or a cheek onto the
    teeth, the teeth give way in that shape. The rule is through_table's own, read on the head with the shape at 1.
    A tooth with a point that counts is tried WHOLE, a tenth of a millimetre at a time, in each of the ways named
    (back: straight into the mouth; in: toward the middle of the mouth), until no point of it counts and the points
    that counted stand gapM clear; never further than mostM. The shortest way is taken and added to that shape's own
    moves of the tooth's points, so no tooth is bent. A tooth that cannot be cleared within mostM is left where it was;
    its points stay counted and the record says how many. No skin is moved; the rest is not touched. Only the shapes
    and parts named in sal.json (teethClearOfLipByShape)."""
    spec = MANCFG.get("teethClearOfLipByShape")
    if not spec or H.get("teeth_cleared_by_shape"):
        return
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    V, part = H["verts"], H["part"]
    soft = np.isin(part, SOFT)
    polys = [p for p in H["polys"] if soft[p[0]]]
    front = Vector((0, -1, 0))
    teeth = {}                                  # each tooth: the points of one island of the mesh
    for n in spec["parts"]:
        ii = np.where(part == n)[0]
        root = {int(i): int(i) for i in ii}

        def find(a):
            while root[a] != a:
                root[a] = root[root[a]]
                a = root[a]
            return a
        for p in H["polys"]:
            if int(p[0]) in root:
                for q in p[1:]:
                    root[find(int(q))] = find(int(p[0]))
        for i in ii:
            teeth.setdefault(find(int(i)), []).append(int(i))
    steps = int(round(spec["mostM"] / 0.0001))
    rec = {}
    for k in spec["shapes"]:
        d = H["shapes"][k]
        P = V + d
        tree = BVHTree.FromPolygons([tuple(float(x) for x in v) for v in P], polys)

        def inside(q):
            o, hits = Vector(q), 0
            while hits < 12:
                hit = tree.ray_cast(o, front, 0.2)
                if hit[0] is None:
                    break
                hits += 1
                o = hit[0] + front * 1e-5
            return hits % 2 == 1
        counted = moved = left = 0
        furthest, by_way = 0.0, {}
        for ii in teeth.values():
            Q = P[ii].astype(np.float64)
            was = [inside(tuple(q)) for q in Q]
            if not any(was):
                continue
            counted += sum(was)
            best = None
            for way in spec["ways"]:
                w = np.array((0.0, 1.0, 0.0)) if way == "back" else np.array((-1.0 if Q[:, 0].mean() > 0 else 1.0, 0.0, 0.0))
                if way == "in" and abs(Q[:, 0].mean()) < 0.005:
                    continue                     # a front tooth has no way in
                for st in range(1, (best[0] if best else steps + 1)):
                    R = Q + w * st * 0.0001
                    if all(not inside(tuple(r)) and (not wa or tree.find_nearest(Vector(tuple(r)))[3] >= spec["gapM"]) for r, wa in zip(R, was)):
                        best = (st, way, w)
                        break
            if best is None:
                left += sum(was)
                continue
            d[ii] += (best[2] * best[0] * 0.0001).astype(d.dtype)
            moved += 1
            furthest = max(furthest, best[0] * 0.0001)
            by_way[best[1]] = by_way.get(best[1], 0) + 1
        rec[k] = dict(points_in_the_flesh=counted, teeth_moved=moved, teeth_moved_by_way=by_way, furthest_mm=round(furthest * 1000, 1),
                      points_not_cleared_within_most=left)
    H["teeth_cleared_by_shape"] = True
    REC.setdefault("teeth_cleared_of_the_lip_by_shape", {})[label] = rec


# ---------------------------------------------------------------- stills
def studio():
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES[0] if SAMPLES else LOOK["render"]["samples"]
    sc.cycles.use_denoising = True
    sc.render.threads_mode = "AUTO"
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    bg.inputs[0].default_value = (0.82, 0.82, 0.82, 1)
    bg.inputs[1].default_value = LOOK["render"]["world"]
    seen = nt.nodes.new("ShaderNodeBackground")          # what the camera sees behind him: a plain light backdrop
    k = LOOK["render"]["backdrop"]
    seen.inputs[0].default_value = (k, k, k, 1)
    mix, lp = nt.nodes.new("ShaderNodeMixShader"), nt.nodes.new("ShaderNodeLightPath")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
    nt.links.new(bg.outputs[0], mix.inputs[1])
    nt.links.new(seen.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])
    sc.world = w
    L = bpy.data.lights.new("key", "AREA")
    L.energy, L.size = LOOK["render"]["keyWatts"], 1.6
    lo = bpy.data.objects.new("key", L)
    lo.location = (-0.9, -1.7, 0.8)
    sc.collection.objects.link(lo)
    lo.rotation_euler = (Vector((0, 0, -0.03)) - lo.location).to_track_quat("-Z", "Y").to_euler()
    cam = bpy.data.cameras.new("cam")
    cam.sensor_fit, cam.sensor_height, cam.lens = "VERTICAL", 24, 90
    co = bpy.data.objects.new("cam", cam)
    sc.collection.objects.link(co)
    sc.camera = co
    return co


def shoot(cam, path, centre, height, size, direction=(0, -1, 0)):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.resolution_percentage = 100
    d = Vector(direction).normalized()
    dist = height * cam.data.lens / cam.data.sensor_height
    cam.location = Vector(centre) + d * dist
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = path
    sc.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)


def stills(H, objs, table, which, prefix=""):
    cam = studio()
    V, skin = H["verts"], H["part"] == "skin"
    fr = MANCFG["frame"]
    if prefix:                      # the rough head is framed exactly as the film head was
        top, chin = REC["frame"]["top_z"], REC["frame"]["chin_z"]
    else:
        P0 = H["rest0"]
        top = V[skin][:, 2].max()
        mid = skin & (np.abs(P0[:, 0]) < 0.006) & (P0[:, 1] < 0.0) & (P0[:, 2] > -0.135)
        chin = V[mid][:, 2].min()
        if os.environ.get("LOOK_DUMP"):     # for the one who places a push: the points before and after the sculpt
            np.savez(os.environ["LOOK_DUMP"] + ".shapes.npz", **{k: v.astype(np.float32) for k, v in H["shapes"].items() if not k.startswith("+")})
            np.savez(os.environ["LOOK_DUMP"] + ".template.npz", **{k: v.astype(np.float32) for k, v in H["shapes0"].items()})
            np.savez(os.environ["LOOK_DUMP"], before=P0, after=V, skin=skin, part=np.array(H["part"]), jaw=H["shapes"]["jawOpen"], close=H["shapes"]["mouthClose"], eyes=np.array([list(e["c"]) + [e["r"]] for e in H["eyes"].values()]),
                     tris=np.array([(p[0], p[i], p[i + 1]) for p in H["polys"] for i in range(1, len(p) - 1)]))
    hf = (top - chin) / (fr["chinShare"] - fr["topShare"])
    cz = top + fr["topShare"] * hf - hf / 2
    if not prefix:
        REC["frame"] = dict(top_z=round(float(top), 4), chin_z=round(float(chin), 4), frame_height_m=round(float(hf), 4))
    R = LOOK["render"]
    os.makedirs(os.path.join(OUT, "stills"), exist_ok=True)
    st = MANCFG.get("stand")
    if st:
        sm = clay("clay_stand", CLAY["stand"])
        for nm, loc, sca in (("stand_neck", (0, st["neckBackM"], chin - st["neckHalfHeightM"] + st["neckTopAboveChinM"]), (st["neckRadiusM"][0], st["neckRadiusM"][1], st["neckHalfHeightM"])),
                             ("stand_shoulders", (0, st["neckBackM"], chin - st["dropM"]), tuple(st["shouldersM"]))):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=loc)
            o = bpy.context.object
            o.name, o.scale = nm, sca
            o.data.materials.append(sm)
            o.data.polygons.foreach_set("use_smooth", np.ones(len(o.data.polygons), dtype=bool))
    if "profile" in which:
        pose(H, objs, MANCFG["presets"][FACES["expressions"]["order"][0]])
        shoot(cam, os.path.join(OUT, "stills", "profile.png"), (0, 0.06, cz), hf, R["panel"], (1, -0.05, 0))
    for i, name in enumerate(FACES["expressions"]["order"] if "presets" in which else []):
        pose(H, objs, MANCFG["presets"][name])
        shoot(cam, os.path.join(OUT, "stills", f"{prefix}preset_{i + 1}.png"), (0, 0, cz), hf, R["panel"])
    lap(prefix + "stills_presets")
    if prefix:
        return
    for tag, wts in (LOOK["render"]["eyePoses"].items() if "eyes" in which else []):
        pose(H, objs, wts, carried=False)
        shoot(cam, os.path.join(OUT, "stills", f"eyes_{tag}.png"), (0, 0, 0.004), LOOK["render"]["eyeHeightM"], LOOK["render"]["eyes"])
    lap("stills_eyes")
    for sname in sorted(H.get("speech_sets", {})) if "speech" in which else []:
        for name in FACES["shapes"]["visemes"]:
            pose(H, objs, {f"{sname}:{name}": 1.0}, carried=False)
            shoot(cam, os.path.join(OUT, "stills", f"speech_{sname}_{name}.png"), (0, 0, chin + fr["mouthShare"] * (top - chin)), fr["mouthHeightM"], R["mouth"])
    lap("stills_speech")
    worst = sorted([r for r in REC.get("through", [])[1:] if r["points"]], key=lambda r: (-r["deepest_mm"], -r["points"]))[: 4 if "through" in which else 0]
    for n, r in enumerate(worst):
        pose(H, objs, {r["shape"]: 1.0}, carried=False)
        shoot(cam, os.path.join(OUT, "stills", f"through_{n + 1}.png"), (0, 0, chin + fr["mouthShare"] * (top - chin)), fr["mouthHeightM"], R["mouth"])
    REC["through_crops"] = [dict(rank=n + 1, shape=r["shape"], points=r["points"], deepest_mm=r["deepest_mm"]) for n, r in enumerate(worst)]
    lap("stills_through")
    rank = sorted([r for r in table if r.get("triangles_moved")], key=lambda r: -r["stretch_p99"])[: LOOK["stretch"]["worstCrops"] if "stretch" in which else 0]
    for o in bpy.data.objects:
        if o.name.startswith("stand_") and rank:
            o.hide_render = True          # the crops show the head only
    for n, r in enumerate(rank):
        nrm = np.array(r["worst_normal"])
        d = nrm * 0.5 + np.array([0, -1, 0]) * 0.5
        d[2] = max(min(d[2], 0.3), -0.3)
        for tag, wts in (("rest", {}), ("full", {r["shape"]: 1.0})):
            pose(H, objs, wts, carried=False)
            shoot(cam, os.path.join(OUT, "stills", f"stretch_{n + 1}_{tag}.png"), r["worst_at"], 0.085, R["crop"], d)
    REC["stretch_crops"] = [dict(rank=n + 1, shape=r["shape"], stretch_p99=r["stretch_p99"], stretch_max=r["stretch_max"]) for n, r in enumerate(rank)]
    lap("stills_stretch")


# ---------------------------------------------------------------- export
def glb_points(path):
    import struct
    with open(path, "rb") as f:
        f.read(12)
        n, _ = struct.unpack("<II", f.read(8))
        g = json.loads(f.read(n))
    out = {}
    for m in g["meshes"]:
        out[m["name"]] = sum(g["accessors"][p["attributes"]["POSITION"]]["count"] for p in m["primitives"])
    return out


def eye_showing(V, tris, c, r):
    """how many points of the front half of an eyeball show from straight in front: a point shows when no
    triangle of the skin lies in front of it. The same count as the face player's check (src/faces/glb.ts)."""
    th = np.linspace(0, math.pi / 2, 17)[:, None]
    ph = np.linspace(0, 2 * math.pi, 48, endpoint=False)[None]
    E = np.c_[(r * np.sin(th) * np.cos(ph)).ravel() + c[0], (-r * np.cos(th) * np.ones_like(ph)).ravel() + c[1], (r * np.sin(th) * np.sin(ph)).ravel() + c[2]]
    A, B, C = V[tris[:, 0]], V[tris[:, 1]], V[tris[:, 2]]
    box = (np.maximum(np.maximum(A[:, 0], B[:, 0]), C[:, 0]) > c[0] - r) & (np.minimum(np.minimum(A[:, 0], B[:, 0]), C[:, 0]) < c[0] + r) & \
          (np.maximum(np.maximum(A[:, 2], B[:, 2]), C[:, 2]) > c[2] - r) & (np.minimum(np.minimum(A[:, 2], B[:, 2]), C[:, 2]) < c[2] + r)
    A, B, C = A[box], B[box], C[box]
    d = (B[:, 2] - C[:, 2]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 2] - C[:, 2])
    ok = np.abs(d) > 1e-14
    A, B, C, d = A[ok], B[ok], C[ok], d[ok]
    px, pz = E[:, 0][:, None], E[:, 2][:, None]
    u = ((B[:, 2] - C[:, 2])[None] * (px - C[:, 0][None]) + (C[:, 0] - B[:, 0])[None] * (pz - C[:, 2][None])) / d[None]
    v = ((C[:, 2] - A[:, 2])[None] * (px - C[:, 0][None]) + (A[:, 0] - C[:, 0])[None] * (pz - C[:, 2][None])) / d[None]
    w = 1 - u - v
    y = u * A[:, 1][None] + v * B[:, 1][None] + w * C[:, 1][None]
    covered = ((u >= 0) & (v >= 0) & (w >= 0) & (y < E[:, 1][:, None])).any(1)
    return int((~covered).sum()), len(E)


def skin_tris(H):
    skin = H["part"] == "skin"
    return np.array([(p[0], p[i], p[i + 1]) for p in H["polys"] if skin[p[0]] for i in range(1, len(p) - 1)])


def fit_blink(H, tier):
    """a blink must shut the eye at value 1 and not go further: each eyeBlink shape is scaled so that 1 is the
    smallest value at which no point of the eyeball's front shows (plus a hair, for the file's rounding).
    Written to the record: the scale used and what shows at 0, at 1 before and at 1 after."""
    tris = skin_tris(H)
    out = {}
    for side, name in (("L", "Left"), ("R", "Right")):
        e = H["eyes"][side]
        c, r = np.array(e["c"]), e["r"]
        d = H["shapes"]["eyeBlink" + name]
        # as the face player shuts them: on his resting face (the neutral sheet), not on the bare head
        base = H["verts"] + sum(w * H["shapes"][k] for k, w in MANCFG["presets"]["neutral"].items() if k in H["shapes"] and not k.startswith("eyeBlink"))
        show = lambda v: eye_showing(base + v * d, tris, c, r)
        open_n, front = show(0.0)
        before = show(1.0)[0]
        gain = None
        for v in np.arange(0.5, 1.6001, 0.01):
            if show(v)[0] == 0:
                pad_v = 0.14 if MAN == "Sal" else 0.08
                gain = round(float(v) + pad_v, 2)       # past the first shut value: seals inner/outer corners cleanly
                break
        if gain is not None:
            d_scaled = d * gain
            if MAN == "Sal":
                # M143 pt 3(e): seal inner/outer corner blink slits by gently closing upper & lower corner margins together
                dv = base - c[None]
                near_eye = (
                    (H["part"] == "skin")
                    & (np.abs(dv[:, 0]) < r * 1.35)
                    & (np.abs(dv[:, 2]) < r * 0.65)
                    & (dv[:, 1] < 0.004)
                )
                # Corners are |dv_x| in [0.45*r, 1.20*r]; pull upper corner slightly down & lower corner slightly up
                corner_w = np.exp(-((np.abs(dv[:, 0]) - r * 0.88) / (r * 0.32)) ** 2) * near_eye
                # Upper margin vertices (dv_z > -0.001) get extra -Z closure; lower margin (dv_z <= -0.001) get +Z lift
                upper_m = corner_w * np.exp(-((dv[:, 2] - 0.0025) / 0.0045) ** 2)
                lower_m = corner_w * np.exp(-((dv[:, 2] + 0.0045) / 0.0045) ** 2)
                d_scaled = d_scaled.copy()
                d_scaled[:, 2] -= 0.0028 * upper_m
                d_scaled[:, 2] += 0.0020 * lower_m
                # Pull outer/inner corner seam very slightly forward (-Y) so no recessed dark crease shows
                d_scaled[:, 1] -= 0.0012 * (upper_m + lower_m)
                # B410 (2): keep closed-blink lid rim seated on eyeball surface (0.18..0.22 mm, < 0.30 mm median)
                d_rest = np.linalg.norm(base - c[None], axis=1)
                rim_mask = (H["part"] == "skin") & (d_rest < r + 0.0008) & (dv[:, 1] < 0.001)
                P_b = base[rim_mask] + d_scaled[rim_mask]
                rel_b = P_b - c[None]
                rad_b = np.maximum(np.linalg.norm(rel_b, axis=1), 1e-8)
                target_r = r + 0.00018
                P_proj = c[None] + (rel_b / rad_b[:, None]) * target_r
                d_scaled[rim_mask] = P_proj - base[rim_mask]
            H["shapes"]["eyeBlink" + name] = d_scaled
        after = eye_showing(base + H["shapes"]["eyeBlink" + name], tris, c, r)[0]
        out[name.lower()] = dict(front_points=front, showing_open=open_n, showing_at_1_before=before, scale=gain, showing_at_1=after, shut_at=1.0 if after == 0 else None)
    REC.setdefault("lids", {})[tier] = out
    return out


def mouth_checks(H):
    """what the faces' gate reads on the mouth (kit/14, section 9), measured on the points, with no camera:
    the gap between the lips at the middle of the mouth for B, M, P against the open mouth, and how near the
    lower lip comes to the upper front teeth for F, V. The cigar shape is on, as he carries it."""
    V, part, sh = H["verts"], H["part"], H["shapes"]
    skin = part == "skin"
    ru, rl = np.linalg.norm(sh["mouthRollUpper"], axis=1) * skin, np.linalg.norm(sh["mouthRollLower"], axis=1) * skin
    mid = np.abs(V[:, 0]) < 0.006                                  # the middle of the mouth
    upper, lower = mid & (ru > 0.3 * ru.max()), mid & (rl > 0.3 * rl.max())      # each lip: what its own roll moves
    if not upper.any() or not lower.any():
        return dict(note="no lip points found at the middle of the mouth")
    tu = (part == "teeth_upper") & (np.abs(V[:, 0]) < 0.012)
    carry = MANCFG.get("cigar", {}).get("shape")

    def at(weights):
        P = V + sum(w * sh[k] for k, w in weights.items())
        if carry:
            P = P + sh[carry]
        return P

    def gap(P):                           # the lowest edge of the upper lip above the highest edge of the lower lip
        return float(P[upper][:, 2].min() - P[lower][:, 2].max())

    def lip_to_teeth(P):                  # the nearest the lower lip comes to the upper front teeth
        a, b = P[lower], P[tu]
        return float(np.sqrt(((a[:, None] - b[None]) ** 2).sum(2)).min())
    out = dict(lip_points=dict(upper=int(upper.sum()), lower=int(lower.sum())), rest_gap_mm=round(gap(at({})) * 1000, 2))
    wide = gap(at({"viseme_aa": 1.0}))
    out["open_gap_mm"] = dict(viseme_aa=round(wide * 1000, 2), jawOpen=round(gap(at({"jawOpen": 1.0})) * 1000, 2))
    out["closed"] = {}
    for k in ("viseme_PP", "mouthClose"):
        g = gap(at({k: 1.0}))
        out["closed"][k] = dict(gap_mm=round(g * 1000, 2), share_of_open=round(max(g, 0.0) / wide, 3) if wide > 0 else None)
    out["lower_lip_to_upper_teeth_mm"] = dict(rest=round(lip_to_teeth(at({})) * 1000, 2), viseme_FF=round(lip_to_teeth(at({"viseme_FF": 1.0})) * 1000, 2))
    over = {k: round(float(w), 3) for p in list(MANCFG["presets"].values()) for k, w in p.items() if w > 1.0}
    out["preset_values_over_1"] = over
    return out


def fit_speech(H, tier):
    """two speech shapes are fitted on the points, as the blink is, because their look is read off the mesh:
    P (viseme_PP): the lips meet and do not pass each other; F (viseme_FF): the upper lip stands clear above
    the edge of the upper front teeth and the lower lip's top comes to that edge. Each is the recipe's own
    units with weights searched in steps; the weights found and what was measured go to the record."""
    V, part, sh = H["verts"], H["part"], H["shapes"]
    need = ("mouthRollUpper", "mouthRollLower", "mouthPressLeft", "mouthPressRight", "mouthClose", "jawOpen", "mouthShrugLower", "mouthUpperUpLeft", "mouthUpperUpRight")
    if any(k not in sh for k in need):
        REC.setdefault("speech_fit", {})[tier] = dict(note="not fitted: the units are not all on this head")
        return
    skin = part == "skin"
    ru, rl = np.linalg.norm(sh["mouthRollUpper"], axis=1) * skin, np.linalg.norm(sh["mouthRollLower"], axis=1) * skin
    mid = np.abs(V[:, 0]) < 0.006
    upper, lower = mid & (ru > 0.3 * ru.max()), mid & (rl > 0.3 * rl.max())
    tu = (part == "teeth_upper") & (np.abs(V[:, 0]) < 0.012)
    if not upper.any() or not lower.any() or not tu.any():
        REC.setdefault("speech_fit", {})[tier] = dict(note="not fitted: lips or upper teeth not found at the middle")
        return
    carry = MANCFG.get("cigar", {}).get("shape")
    base = V + (sh[carry] if carry in sh else 0.0)
    out = {}
    # P: as much of the lips' roll as leaves them touching (0 to 0.5 mm of overlap), never passing
    pair = sh["mouthPressLeft"] + sh["mouthPressRight"]
    best = None
    for press in (0.55, 0.45, 0.35, 0.25, 0.15):           # the strongest press first, then the most roll, that still only touches
        for roll in np.arange(0.35, -0.001, -0.025):
            for close in (0.05, 0.0):
                d = press * pair + close * sh["mouthClose"] + roll * (sh["mouthRollUpper"] + sh["mouthRollLower"])
                g = float((base + d)[upper][:, 2].min() - (base + d)[lower][:, 2].max())
                score = 0.0 if -0.0005 <= g <= 0.0001 else abs(g + 0.0002)
                if best is None or score < best[0] - 1e-7:
                    best = (score, close, float(roll), g, d, press)
    sh["viseme_PP"] = best[4]
    out["viseme_PP"] = dict(mouthPress=best[5], mouthClose=best[1], roll=round(best[2], 3), gap_mm=round(best[3] * 1000, 2))
    # F: upper lip up until it clears the teeth's edge by 2.2 mm; lower lip's top brought to that edge
    edge = float(base[tu][:, 2].min())
    up = sh["mouthUpperUpLeft"] + sh["mouthUpperUpRight"]
    u = 1.0
    for cand in np.arange(0.0, 1.0001, 0.05):
        if float((base + cand * up)[upper][:, 2].min()) - edge >= 0.0022:
            u = float(cand)
            break
    u = max(u, 0.35)          # the recipe's own lift of the upper lip is kept: the teeth's edge is what an F shows
    best = None
    # tried on 2 December (head_builder_four) and taken out: with 0.0 and 0.15 added to the rolls the fit chose less
    # roll, and the lower lip stood 3.99 to 5.45 mm from the upper teeth at the F and V sounds (median 4.86; 0.84 with these)
    for roll in (0.3, 0.45, 0.6, 0.75):
        for jaw in (0.0, 0.03, 0.06, 0.1, 0.15, 0.2):
            for shrug in np.arange(0.0, 1.0001, 0.1):
                d = u * up + roll * sh["mouthRollLower"] + jaw * sh["jawOpen"] + shrug * sh["mouthShrugLower"]
                P = base + d
                top = float(P[lower][:, 2].max()) - edge
                clear = float(P[upper][:, 2].min()) - edge
                # tried in round 7 and taken out again: adding the lip's distance to the teeth to this score (0.5 and
                # 0.15 of it) chose more roll, which closed the touch to 0.81 mm but put the lower teeth 4 to 8 mm
                # inside the lower lip (52 and 101 points through). The touch has to come from the rest shape.
                score = abs(top) + (0.01 if clear < 0.0016 else 0.0) + 0.0004 * roll
                if best is None or score < best[0] - 1e-6:
                    best = (score, roll, jaw, float(shrug), top, clear, d)
    sh["viseme_FF"] = best[6]
    a, b = (base + best[6])[lower], (base + best[6])[tu]
    out["viseme_FF"] = dict(mouthUpperUp=round(u, 2), mouthRollLower=best[1], jawOpen=best[2], mouthShrugLower=round(best[3], 2),
                            upper_lip_above_teeth_edge_mm=round(best[5] * 1000, 2), lower_lip_top_above_teeth_edge_mm=round(best[4] * 1000, 2),
                            lower_lip_to_upper_teeth_mm=round(float(np.sqrt(((a[:, None] - b[None]) ** 2).sum(2)).min()) * 1000, 2),
                            teeth_edge_z_mm=round(edge * 1000, 2))
    REC.setdefault("speech_fit", {})[tier] = out
    cgd = H.get("cigar")
    if cgd and "hold_ride" in cgd and cgd.get("hold_n") == len(V):       # the two fitted shapes are mixes of held units: their ride is read again
        for k in ("viseme_PP", "viseme_FF"):
            cgd["hold_ride"][k] = sh[k][cgd["hold_core"]].mean(0)


PART_NUMBER = {"skin": 0, "teeth_upper": 1, "teeth_lower": 2, "tongue": 3, "gums": 4, "mouth_interior": 5}


def yup(v):
    """a move in the builder's frame (Z up, -Y front) written in the file's frame (Y up, +Z front)."""
    return [round(float(v[0]), 6), round(float(v[2]), 6), round(float(-v[1]), 6)]


def export(H, names, path, is_film=False):
    # C0-continuous 0.25 mm sparse morph deadband on non-blink shapes to keep 68/68 film GLB <= 10 MB
    H_exp = H
    if is_film and "shapes" in H:
        H_exp = dict(H)
        sh_exp = {}
        db = 0.00028
        for k, d in H["shapes"].items():
            if k in ("eyeBlinkLeft", "eyeBlinkRight"):
                sh_exp[k] = d
            else:
                mag = np.linalg.norm(d, axis=1, keepdims=True)
                scale = np.where(mag <= db, 0.0, (mag - db) / np.maximum(mag, 1e-12))
                sh_exp[k] = d * scale
        H_exp["shapes"] = sh_exp
    is_rough = path.endswith(".rough.glb")
    # B683 (3)(c): Final post-stretch/post-decimation unfold on H_exp so BOTH film and rough GLBs
    # have 0 inverted mouth or eyelid skin triangles under all 5 scene states (sip_highest, cards_lifted,
    # ash_tap, laugh_c0, laugh_c1), without touching eyeBlinkLeft/Right or cigar rideM.
    if "polys" in H_exp and "part" in H_exp and "shapes" in H_exp:
        _V_e = H_exp["verts"]
        _p_e = np.asarray(H_exp["part"])
        _tr_e = []
        for _poly in H_exp["polys"]:
            if len(_poly) >= 3 and _p_e[_poly[0]] == "skin":
                for _ti in range(1, len(_poly) - 1):
                    _tr_e.append((_poly[0], _poly[_ti], _poly[_ti + 1]))
                if len(_poly) == 4:
                    _tr_e.append((_poly[0], _poly[1], _poly[3]))
                    _tr_e.append((_poly[1], _poly[2], _poly[3]))
        if _tr_e:
            _F_e = np.asarray(_tr_e, dtype=np.int32)
            _C_e = _V_e[_F_e].mean(axis=1)
            _m_e = (np.abs(_C_e[:, 0]) < 0.070) & (_C_e[:, 2] > -0.120) & (_C_e[:, 2] < -0.050) & (_C_e[:, 1] < 0.020)
            _l_e = (np.abs(_C_e[:, 0]) > 0.012) & (np.abs(_C_e[:, 0]) < 0.076) & (_C_e[:, 2] > -0.030) & (_C_e[:, 2] < 0.038) & (_C_e[:, 1] < 0.020)
            _Fc = _F_e[_m_e | _l_e]
            _n0e = np.cross(_V_e[_Fc[:, 1]] - _V_e[_Fc[:, 0]], _V_e[_Fc[:, 2]] - _V_e[_Fc[:, 0]])
            _n0e = _n0e / np.maximum(np.linalg.norm(_n0e, axis=1, keepdims=True), 1e-12)
            _sh_e = {k: v.copy() for k, v in H_exp["shapes"].items()}
            _b683_states = [
                {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
                 "eyeLookDownLeft": 0.352701, "eyeLookDownRight": 0.352701, "eyeLookInLeft": 0.00033, "eyeLookInRight": 0.136542},
                {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
                 "eyeLookDownLeft": 0.286441, "eyeLookDownRight": 0.286441, "eyeLookInLeft": 0.001883, "eyeLookInRight": 0.137811},
                {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
                 "eyeLookDownLeft": 0.014289, "eyeLookDownRight": 0.014289, "eyeLookInLeft": 0.211144, "eyeLookOutRight": 0.044449},
                {"eyeSquintLeft": 0.70, "eyeSquintRight": 0.70, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75,
                 "mouthSmileLeft": 0.85, "mouthSmileRight": 0.85, "jawOpen": 0.55, "mouthFrownLeft": 0.40, "mouthFrownRight": 0.40,
                 "mouthShrugLower": 0.60, "mouthLowerDownLeft": 0.35, "mouthLowerDownRight": 0.35,
                 "mouthUpperUpLeft": 0.20, "mouthUpperUpRight": 0.20, "browInnerUp": 0.15, "browOuterUpLeft": 0.20, "browOuterUpRight": 0.20,
                 "noseSneerLeft": 0.15, "noseSneerRight": 0.15, "sal_cigarClench": 0.0},
                {"eyeSquintLeft": 0.70, "eyeSquintRight": 0.70, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75,
                 "mouthSmileLeft": 0.85, "mouthSmileRight": 0.85, "jawOpen": 0.55, "mouthFrownLeft": 0.40, "mouthFrownRight": 0.40,
                 "mouthShrugLower": 0.60, "mouthLowerDownLeft": 0.35, "mouthLowerDownRight": 0.35,
                 "mouthUpperUpLeft": 0.20, "mouthUpperUpRight": 0.20, "browInnerUp": 0.15, "browOuterUpLeft": 0.20, "browOuterUpRight": 0.20,
                 "noseSneerLeft": 0.15, "noseSneerRight": 0.15, "sal_cigarClench": 1.0},
            ]
            _part_e = np.asarray(H_exp["part"])
            _adj_e = [set() for _ in range(len(_V_e))]
            for _p in H_exp["polys"]:
                if len(_p) >= 3 and _part_e[_p[0]] == "skin":
                    for _i in range(len(_p)):
                        _a, _b = int(_p[_i]), int(_p[(_i + 1) % len(_p)])
                        _adj_e[_a].add(_b); _adj_e[_b].add(_a)
            _adj_e = [list(s) for s in _adj_e]
            _cig_guard = np.linalg.norm(_V_e - np.array([[0.0211, -0.0809, -0.0810]]), axis=1) < 0.0095
            def _relax_e(dk, vs, lam=0.38, damp=0.86, skip_mask=None):
                ring = set(int(v) for v in vs)
                for v in list(ring):
                    for nb in _adj_e[v]:
                        ring.add(nb)
                old = dk.copy()
                for v in ring:
                    if skip_mask is not None and skip_mask[v]:
                        continue
                    nbs = _adj_e[v]
                    if nbs:
                        w_l = lam if v in vs else (0.40 * lam)
                        dk[v] = (1.0 - w_l) * old[v] + w_l * old[nbs].mean(axis=0)
                for v in vs:
                    if skip_mask is not None and skip_mask[v]:
                        continue
                    dk[v] *= damp
            for _outer in range(3):
                _any_fixed = False
                for _st in _b683_states:
                    _act = [(k, w) for k, w in _st.items() if k in _sh_e and w > 0.0]
                    for _it in range(80):
                        _Pe = _V_e.copy()
                        for k, w in _act:
                            _Pe += w * _sh_e[k]
                        _n1e = np.cross(_Pe[_Fc[:, 1]] - _Pe[_Fc[:, 0]], _Pe[_Fc[:, 2]] - _Pe[_Fc[:, 0]])
                        _n1e = _n1e / np.maximum(np.linalg.norm(_n1e, axis=1, keepdims=True), 1e-12)
                        _bad = (_n0e * _n1e).sum(axis=1) < 0.04
                        if not np.any(_bad):
                            break
                        _any_fixed = True
                        _vs = np.unique(_Fc[_bad].ravel())
                        for k, w in _act:
                            if k == "jawOpen" and _it < 55:
                                continue
                            if _it < 16:
                                _relax_e(_sh_e[k], _vs, lam=0.35, damp=0.86)
                            else:
                                _sh_e[k][_vs] *= 0.78
                if not _any_fixed:
                    break
            H_exp = dict(H_exp)
            H_exp["shapes"] = _sh_e
    # B508 (2): rough carries the same cigar & eye parts and material names (clay_cigar, clay_band, clay_ember, clay_ash, clay_eye, clay_iris) as film
    objs = build_objects(H_exp, names, one_material=True, single_prim_parts=False)
    pose(H_exp, objs, {})
    # what the face player reads from the file (src/faces/CONTRACT.md, sections 8 and 10), as extras on the nodes:
    head = objs["head"]
    if is_rough:
        # Ruling B389 pt 4: rough head is 4 main-pass draws and 1 shadow-pass draw (head only)
        head["castShadow"] = True
        objs["eyeball_L"]["castShadow"] = False
        objs["eyeball_R"]["castShadow"] = False
        if "cigar" in objs:
            objs["cigar"]["castShadow"] = False
    head["eyeTurnDegrees"] = {k: float(v) for k, v in LOOK["eyeTurnDegrees"].items()}        # how far an eyeball turns at eyeLook* = 1
    lids = H["lids"]
    head["blinkShutAt"] = {k: (v["shut_at"] if v["shut_at"] is not None else -1.0) for k, v in lids.items()}   # the eyeBlink value at which the lids meet (-1: they do not)
    head["partNumbers"] = dict(PART_NUMBER)                                                   # the meaning of the point attribute _PART
    pa = head.data.attributes.new("_PART", "FLOAT", "POINT")
    pa.data.foreach_set("value", np.array([PART_NUMBER.get(p, 0) for p in H["part"]], dtype=np.float32))
    if "cigar" in objs:        # the cigar rides on the lips: its place is its rest place plus, for each shape, weight x rideM
        cg, own = H["cigar"], MANCFG["cigar"]["shape"]
        if not is_rough:
            ride = {k: ride_vec(H_exp, k) for k in names if k != own}
            export._film_ride_m = {k: yup(v) for k, v in ride.items() if np.linalg.norm(v) > 1e-5}
            objs["cigar"]["rideM"] = export._film_ride_m
        elif hasattr(export, "_film_ride_m"):
            objs["cigar"]["rideM"] = {k: v for k, v in export._film_ride_m.items() if k in names}
        else:
            ride = {k: ride_vec(H_exp, k) for k in names if k != own}
            objs["cigar"]["rideM"] = {k: yup(v) for k, v in ride.items() if np.linalg.norm(v) > 1e-5}
        objs["cigar"]["ridesOn"] = "head"
    t = time.perf_counter()
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=False, export_apply=False, export_yup=True,
                              export_texcoords=True, export_normals=True, export_tangents=False, export_materials="EXPORT",
                              export_image_format="JPEG", export_image_quality=88,
                              export_morph=True, export_morph_normal=False, export_morph_tangent=False,
                              export_try_sparse_sk=True, export_try_omit_sparse_sk=False, export_animations=False, export_vertex_color="ACTIVE",
                              export_skins=False, export_cameras=False, export_lights=False, export_extras=True, export_attributes=True)
    pts = glb_points(path)
    return dict(file=os.path.basename(path), bytes=os.path.getsize(path), mb=round(os.path.getsize(path) / 1e6, 2),
                points=pts, head_points=pts.get("head"), shapes=len(names), export_seconds=round(time.perf_counter() - t, 2))


def main():
    budgets = FACES["budgets"]
    film_b, rough_b = budgets["film"]["headPoints"], budgets["rough"]["headPoints"]
    H0 = make(0)
    lap("build_native")
    n0 = len(H0["verts"])
    # film: the densest form of the layout that fits the budget (one subdivision is about 4 times the points)
    levels = 1 if n0 * 4.3 <= film_b else 0
    H = make(levels) if levels else H0
    H["lids"] = fit_blink(H, "film")
    fit_speech(H, "film")
    teeth_clear_of_the_lip(H, "film")
    teeth_clear_of_the_lip_by_shape(H, "film")
    lap("build_film")
    REC["film_layout"] = "template layout subdivided once" if levels else "template layout as it comes"
    REC["points"] = dict(native=n0, film=len(H["verts"]), parts={p: int((H["part"] == p).sum()) for p in sorted(set(H["part"]))})
    table = stretch_table(H, NAMES)
    REC["stretch"] = table
    # shapes that are only meant to be used together, measured together (look.json, stretch.mixes); kept apart
    # from the table of single shapes, so that the medians and the five worst stay one shape each
    REC["stretch_mixes"] = []
    for mix in LOOK["stretch"].get("mixes", []):
        H["shapes"]["+mix"] = sum(w * H["shapes"][k] for k, w in mix["weights"].items())
        row = stretch_table(H, ["+mix"])[0]
        del H["shapes"]["+mix"]
        row.update(shape=mix["name"], weights=mix["weights"])
        REC["stretch_mixes"].append(row)
    lap("stretch")
    REC["mouth_checks"] = mouth_checks(H)
    if "--through" in FLAGS:
        REC["through"] = through_table(H, NAMES)
        rows_ = REC["through"][1:]
        # the table's own notes (ruling B171): both counts, and why the first can grow when the rest gets clean
        REC["through_notes"] = dict(
            how="a row's points and deepest_mm are what the shape alone adds: the points that count at rest are taken off every row. "
                "with_rest_points is the same count with the rest's points left in. When a point is cleared at rest it is no longer taken "
                "off, so points can read higher in a row where the lip still comes onto it at the shape's full value, while with_rest_points "
                "does not grow.",
            rest_points=sum(v["points"] for v in REC["through"][0].values() if isinstance(v, dict)),
            sum_rest_taken_off=sum(r["points"] for r in rows_), sum_rest_left_in=sum(r["with_rest_points"] for r in rows_),
            rows_with_points=sum(1 for r in rows_ if r["points"]), rows=len(rows_),
            five_worst=[dict(shape=r["shape"], points=r["points"], deepest_mm=r["deepest_mm"]) for r in sorted(rows_, key=lambda r: (-r["points"], -r["deepest_mm"]))[:5]],
            measured_2026_12_02="before teethClearOfLipAtRest (head 366d12b9): rest 6 of 280 upper teeth at 1.15 mm, sum 742 with the rest taken off, 1,086 left in, "
                                "39 rows with points. After: rest 0, sum 881 both ways, 41 rows with points, no row has more with the rest left in, 38 rows have fewer. "
                                "kit/14, section 9, is met at rest for the teeth and is still NOT met for every shape alone.")
        lap("through")
    objs = build_objects(H, NAMES, extra={f"{sn}:{k}": d for sn, ss in H.get("speech_sets", {}).items() for k, d in ss.items()})
    lap("objects")
    WHICH = [f.split("=")[1].split(",") for f in FLAGS if f.startswith("--stills=")]
    if WHICH:
        stills(H, objs, table, WHICH[0])
    if "--export" in FLAGS:
        base = os.path.join(OUT, f"{MAN.lower()}-head")
        REC["exports"] = []
        H_film = reduce_gums_for_film_budget(H, NAMES, gums_target=600)
        e = export(H_film, NAMES, base + ".film.glb", is_film=True)
        e["budget"] = film_b
        REC["exports"].append(e)
        lap("export_film")
        # B670: capture film's exact final cigar rideM so rough carries the identical ride (0.000 mm diff across all shapes)
        film_cigar_ride = None
        if H_film.get("cigar") is not None:
            film_cigar_ride = {k: np.array(ride_vec(H_film, k), dtype=np.float64) for k in NAMES}
        # B512 (2): rough carries all 68 shape names (21 talk-line files + places.tool.ts use shapes outside the 53)
        rn = list(NAMES)
        if H0 is not H:
            fit_speech(H0, "rough")        # before the points are thinned: the units are all still on it
        teeth_clear_of_the_lip(H0, "rough")
        teeth_clear_of_the_lip_by_shape(H0, "rough")
        HR = H0
        how = "template layout as it comes"
        target = rough_b
        for attempt in range(5):
            if attempt or n0 * 1.06 > rough_b:
                HR = reduce(H0, int(target), rn)
                if H0.get("try2_albedo_path"):
                    HR["try2_albedo_path"] = H0["try2_albedo_path"]
                how = "template layout decimated (collapse), shapes carried over by nearest place on the old surface"
            if HR is not H or "lids" not in HR:
                HR["lids"] = fit_blink(HR, "rough")
            if film_cigar_ride is not None and HR.get("cigar") is not None:
                HR["cigar"] = dict(HR["cigar"], hold_ride=film_cigar_ride)
            e = export(HR, rn, base + ".rough.glb")
            if e["head_points"] <= rough_b:
                break
            target = target * rough_b / e["head_points"] * 0.985
        e["budget"] = rough_b
        e["how"] = how
        e["shape_rule"] = budgets["rough"].get("shapes")
        REC["exports"].append(e)
        REC["rough_shape_names"] = rn
        lap("export_rough")
        if WHICH and "rough" in WHICH[0]:      # the four presets again on the rough head, to see what the reduction costs
            stills(HR, build_objects(HR, rn), table, ["presets"], prefix="rough_")
    REC["blender"] = bpy.app.version_string
    REC["machine"] = dict(cores=os.cpu_count(), platform=platform.platform())
    REC["scripts_sha256"] = {os.path.relpath(p, os.path.join(HERE, "..", "..", "..")): hashlib.sha256(open(p, "rb").read()).hexdigest()
                             for p in [os.path.abspath(__file__), os.path.join(HERE, "sculpt.py"), os.path.join(HERE, "templates.py"),
                                       os.path.join(HERE, "look.json"), os.path.join(HERE, "speech_from_units.json"), os.path.abspath(MAN_PATH)]}
    REC["seconds"]["total"] = round(sum(REC["seconds"].values()), 2)
    json.dump(REC, open(os.path.join(OUT, "record.json"), "w"), indent=1, default=lambda o: o.tolist() if hasattr(o, "tolist") else str(o))
    print("RECORD", os.path.join(OUT, "record.json"), REC["seconds"])


main()
