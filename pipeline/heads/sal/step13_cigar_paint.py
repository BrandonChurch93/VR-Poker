#!/usr/bin/env python3
"""
Step 13 (B5454 item 4): Cigar paint mend on sal-head.film.glb and sal-head.rough.glb.

Matches F1 TL Neutral cigar paint under the proof light:
  - Wrapper: warm mid-brown (replacing dark black-brown) and removing yellow rim bleed
    on the wrapper boundary vertices.
  - Band: single soft warm gold-yellow band with muted grey oval emblem.
  - Ash ring: mid-grey textured ash (fixing COLOR_0 * dark-texture double-darkening).
  - Ember tip: mid-grey ash with sparse dull red-orange ember specks and reduced
    emissiveStrength (0.70 vs 2.40), removing the bright yellow glowing disc.

Zero geometry, morph-target, or draw-call changes.
"""
from __future__ import annotations

import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image


# Target linear COLOR_0 values (tuned to F1 TL Neutral under proof lighting)
WRAPPER_LIN = np.array([0.215, 0.125, 0.078], dtype=np.float32)
BAND_GOLD_LIN = np.array([0.680, 0.520, 0.130], dtype=np.float32)
BAND_OVAL_LIN = np.array([0.275, 0.258, 0.248], dtype=np.float32)
EMBER_STRENGTH = 0.70


def make_ash_texture(w: int = 256, h: int = 128, seed: int = 54541) -> Image.Image:
    """Mid-grey flaky cigar ash with a narrow dark char transition at the bottom burn edge."""
    rng = np.random.default_rng(seed)
    # Multi-scale ash grain
    coarse = rng.normal(0.0, 18.0, (h // 4, w // 4))
    coarse = np.array(Image.fromarray(np.clip(coarse + 128, 0, 255).astype(np.uint8)).resize((w, h), Image.BILINEAR), dtype=np.float32) - 128.0
    fine = rng.normal(0.0, 14.0, (h, w)).astype(np.float32)
    speck = (rng.random((h, w)) > 0.90).astype(np.float32) * 24.0 - (rng.random((h, w)) < 0.08).astype(np.float32) * 22.0

    # Base mid-grey ash (~138..146 sRGB, very slightly warm-neutral)
    base = 142.0 + coarse * 0.75 + fine * 0.65 + speck

    # Narrow dark char line along the very bottom burn seam (v > 0.84) with wavy edge
    u = np.linspace(0.0, 2.0 * np.pi, w, endpoint=False)
    wave = 0.86 + 0.035 * np.sin(5.0 * u) + 0.02 * np.sin(11.0 * u + 1.2)
    v = np.linspace(0.0, 1.0, h)[:, None]
    char_t = np.clip((v - wave[None, :]) / 0.10, 0.0, 1.0)
    # Char darkens toward dark brown-charcoal (42, 34, 30) only in the last 12% of v
    r = base * (1.0 - 0.70 * char_t) + 42.0 * (0.70 * char_t)
    g = (base - 4.0) * (1.0 - 0.72 * char_t) + 34.0 * (0.72 * char_t)
    b = (base - 2.0) * (1.0 - 0.75 * char_t) + 30.0 * (0.75 * char_t)

    rgb = np.stack([r, g, b], axis=-1)
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB")


def make_ember_textures(size: int = 256, seed: int = 54542) -> tuple[Image.Image, Image.Image]:
    """Mid-grey ash tip with sparse dull red-orange ember specks (base + emissive)."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:size, 0:size]
    cx = cy = (size - 1) * 0.5
    rad = np.sqrt(((xx - cx) / (size * 0.5)) ** 2 + ((yy - cy) / (size * 0.5)) ** 2)

    # Ash grain across entire disc
    coarse = rng.normal(0.0, 16.0, (size // 4, size // 4))
    coarse = np.array(Image.fromarray(np.clip(coarse + 128, 0, 255).astype(np.uint8)).resize((size, size), Image.BILINEAR), dtype=np.float32) - 128.0
    fine = rng.normal(0.0, 13.0, (size, size)).astype(np.float32)
    ash = np.clip(140.0 + coarse * 0.7 + fine * 0.65, 70, 200)

    base = np.stack([ash + 2.0, ash - 3.0, ash - 1.0], axis=-1)
    emit = np.zeros((size, size, 3), dtype=np.float32)

    # Subtle darker char pockets near the center (r < 0.75)
    char_mask = np.clip(1.0 - rad / 0.80, 0.0, 1.0) * np.clip((coarse < -4.0).astype(np.float32), 0.0, 1.0)
    base *= (1.0 - 0.32 * char_mask[:, :, None])

    # Sparse red-orange ember specks scattered inside r < 0.76 (NO bright yellow!)
    n_specks = 115
    for _ in range(n_specks):
        ang = rng.uniform(0.0, 2.0 * np.pi)
        rr = np.sqrt(rng.uniform(0.0, 1.0)) * 0.74
        sx = cx + rr * (size * 0.5) * np.cos(ang)
        sy = cy + rr * (size * 0.5) * np.sin(ang)
        sr = rng.uniform(2.2, 5.8)
        d2 = (xx - sx) ** 2 + (yy - sy) ** 2
        g_spot = np.exp(-d2 / (2.0 * sr * sr))
        intensity = rng.uniform(0.55, 1.0)
        w = np.clip(g_spot * intensity, 0.0, 1.0)

        # Base speck: dull brick/red-orange (185, 58, 36)
        base[:, :, 0] = base[:, :, 0] * (1.0 - w) + 188.0 * w
        base[:, :, 1] = base[:, :, 1] * (1.0 - w) + 58.0 * w
        base[:, :, 2] = base[:, :, 2] * (1.0 - w) + 38.0 * w

        # Emissive speck: deep red-orange (225, 52, 16) -> G/R = 0.23, never yellow!
        emit[:, :, 0] = np.maximum(emit[:, :, 0], 225.0 * w)
        emit[:, :, 1] = np.maximum(emit[:, :, 1], 52.0 * w)
        emit[:, :, 2] = np.maximum(emit[:, :, 2], 16.0 * w)

    # Soft dim reddish under-glow around crevices inside r < 0.65
    crevice = np.clip(1.0 - rad / 0.68, 0.0, 1.0) * np.clip((-coarse - 6.0) / 18.0, 0.0, 1.0)
    emit[:, :, 0] = np.maximum(emit[:, :, 0], 95.0 * crevice)
    emit[:, :, 1] = np.maximum(emit[:, :, 1], 22.0 * crevice)
    emit[:, :, 2] = np.maximum(emit[:, :, 2], 8.0 * crevice)

    return (
        Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), mode="RGB"),
        Image.fromarray(np.clip(emit, 0, 255).astype(np.uint8), mode="RGB"),
    )


def encode_image(img: Image.Image, mime: str) -> bytes:
    buf = io.BytesIO()
    if "png" in mime:
        img.save(buf, format="PNG", optimize=True)
    else:
        img.save(buf, format="JPEG", quality=90, subsampling=0)
    return buf.getvalue()


def load_glb(path: Path) -> tuple[dict, bytearray]:
    raw = path.read_bytes()
    magic, ver, length = struct.unpack_from("<III", raw, 0)
    assert magic == 0x46546C67 and ver == 2
    jlen, jtype = struct.unpack_from("<II", raw, 12)
    assert jtype == 0x4E4F534A
    g = json.loads(raw[20 : 20 + jlen])
    blen, btype = struct.unpack_from("<II", raw, 20 + jlen)
    assert btype == 0x004E4942
    bin_data = bytearray(raw[28 + jlen : 28 + jlen + blen])
    return g, bin_data


def save_glb(path: Path, g: dict, bin_data: bytearray) -> None:
    while len(bin_data) % 4 != 0:
        bin_data.append(0)
    g["buffers"][0]["byteLength"] = len(bin_data)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(bin_data)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jbytes), 0x4E4F534A)
    out += jbytes
    out += struct.pack("<II", len(bin_data), 0x004E4942)
    out += bin_data
    path.write_bytes(bytes(out))


def replace_image_buffer(g: dict, bin_data: bytearray, img_idx: int, new_bytes: bytes) -> None:
    """Replace an image's bufferView cleanly by appending to bin_data (or overwriting in-place if <= old size)."""
    bv_idx = g["images"][img_idx]["bufferView"]
    bv = g["bufferViews"][bv_idx]
    old_len = bv["byteLength"]
    old_off = bv.get("byteOffset", 0)
    if len(new_bytes) <= old_len:
        bin_data[old_off : old_off + len(new_bytes)] = new_bytes
        bv["byteLength"] = len(new_bytes)
    else:
        while len(bin_data) % 4 != 0:
            bin_data.append(0)
        new_off = len(bin_data)
        bin_data.extend(new_bytes)
        bv["byteOffset"] = new_off
        bv["byteLength"] = len(new_bytes)


def get_accessor_array(g: dict, bin_data: bytearray, acc_idx: int) -> tuple[np.ndarray, int, int]:
    a = g["accessors"][acc_idx]
    bv = g["bufferViews"][a["bufferView"]]
    off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    dt = {5126: np.float32, 5121: np.uint8, 5123: np.uint16}[a["componentType"]]
    comp = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    nbytes = a["count"] * comp * np.dtype(dt).itemsize
    arr = np.frombuffer(bin_data, dtype=dt, count=a["count"] * comp, offset=off).reshape(-1, comp).copy()
    return arr, off, nbytes


def put_accessor_array(bin_data: bytearray, arr: np.ndarray, off: int, nbytes: int) -> None:
    raw = arr.astype(np.float32).tobytes()
    assert len(raw) == nbytes
    bin_data[off : off + nbytes] = raw


def remap_wrapper_colors(col: np.ndarray) -> np.ndarray:
    """Lift dark brown wrapper COLOR_0 to warm mid-brown while keeping subtle per-vertex variation."""
    # Existing wrapper brown is around [0.095, 0.048, 0.022]; preserve relative luminance modulation
    lum = 0.299 * col[:, 0] + 0.587 * col[:, 1] + 0.114 * col[:, 2]
    med_lum = float(np.median(lum)) if len(lum) else 0.06
    scale = np.clip(lum / max(med_lum, 1e-4), 0.78, 1.18)[:, None]
    return np.clip(WRAPPER_LIN[None, :] * scale, 0.0, 1.0).astype(np.float32)


def remap_ash_colors(col: np.ndarray, lo: float = 0.62, hi: float = 0.88) -> np.ndarray:
    """Lift dark ash/ember COLOR_0 to neutral bright-grey so texture controls final mid-grey value."""
    lum = 0.299 * col[:, 0] + 0.587 * col[:, 1] + 0.114 * col[:, 2]
    lmin, lmax = float(lum.min()), float(lum.max())
    t = (lum - lmin) / max(lmax - lmin, 1e-5)
    gval = lo + (hi - lo) * t
    return np.stack([gval, gval, gval], axis=-1).astype(np.float32)


def process_film(path: Path, ash_img: Image.Image, ember_base: Image.Image, ember_emit: Image.Image) -> None:
    g, bin_data = load_glb(path)

    # 1. Update textures & emissiveStrength
    for i, im in enumerate(g["images"]):
        name = im.get("name", "")
        mime = im.get("mimeType", "image/jpeg")
        if name == "cigar_ember_emit":
            replace_image_buffer(g, bin_data, i, encode_image(ember_emit, mime))
        elif name == "cigar_ember_base":
            replace_image_buffer(g, bin_data, i, encode_image(ember_base, mime))
        elif name == "cigar_ash_base":
            replace_image_buffer(g, bin_data, i, encode_image(ash_img, mime))

    for mat in g["materials"]:
        if "ember" in mat.get("name", ""):
            mat.setdefault("extensions", {}).setdefault("KHR_materials_emissive_strength", {})["emissiveStrength"] = EMBER_STRENGTH

    # 2. Update cigar vertex colors (COLOR_0) on all 4 primitives
    cigar = next(m for m in g["meshes"] if m.get("name") == "cigar")

    # prim[0]: clay_cigar.001 (wrapper + 64 bleeding yellow band-edge verts)
    p0 = cigar["primitives"][0]
    col0, off0, nb0 = get_accessor_array(g, bin_data, p0["attributes"]["COLOR_0"])
    pos0, _, _ = get_accessor_array(g, bin_data, p0["attributes"]["POSITION"])
    ax = np.array([0.74, -0.25, 0.62], dtype=np.float32); ax /= np.linalg.norm(ax)
    t0 = pos0 @ ax
    new0 = col0.copy()
    # Any yellow-bleed verts (R > 0.5) on wrapper revert cleanly to wrapper brown
    is_yellow0 = col0[:, 0] > 0.5
    is_ash_edge0 = t0 > 0.075
    is_wrap0 = (~is_yellow0) & (~is_ash_edge0)
    new0[is_wrap0] = remap_wrapper_colors(col0[is_wrap0])
    new0[is_yellow0] = WRAPPER_LIN[None, :]
    # Subtle char-to-wrapper transition at t > 0.075 (don't go pitch black)
    new0[is_ash_edge0] = np.clip(WRAPPER_LIN[None, :] * 0.65, 0.0, 1.0)
    put_accessor_array(bin_data, new0, off0, nb0)

    # prim[1]: clay_band.001 (single warm gold-yellow band + muted grey oval)
    p1 = cigar["primitives"][1]
    col1, off1, nb1 = get_accessor_array(g, bin_data, p1["attributes"]["COLOR_0"])
    new1 = col1.copy()
    is_gold1 = col1[:, 0] > 0.65
    is_oval1 = ~is_gold1
    new1[is_gold1] = BAND_GOLD_LIN[None, :]
    new1[is_oval1] = BAND_OVAL_LIN[None, :]
    put_accessor_array(bin_data, new1, off1, nb1)

    # prim[2]: clay_ember.001
    p2 = cigar["primitives"][2]
    col2, off2, nb2 = get_accessor_array(g, bin_data, p2["attributes"]["COLOR_0"])
    put_accessor_array(bin_data, remap_ash_colors(col2, 0.68, 0.88), off2, nb2)

    # prim[3]: clay_ash.001
    p3 = cigar["primitives"][3]
    col3, off3, nb3 = get_accessor_array(g, bin_data, p3["attributes"]["COLOR_0"])
    put_accessor_array(bin_data, remap_ash_colors(col3, 0.60, 0.88), off3, nb3)

    save_glb(path, g, bin_data)
    print(f"[film] wrote {path} ({path.stat().st_size:,} B)")


def process_rough(path: Path, ash_img: Image.Image, ember_base: Image.Image, ember_emit: Image.Image) -> None:
    g, bin_data = load_glb(path)

    # Build updated 512x256 cigar_atlas_base:
    #   top-left (0..256, 0..128): pure white (wrapper + band use COLOR_0)
    #   bottom-left (0..256, 128..256): ash_img (256x128)
    #   right (256..512, 0..256): ember_base (256x256)
    atlas = Image.new("RGB", (512, 256), (255, 255, 255))
    atlas.paste(ash_img, (0, 128))
    atlas.paste(ember_base, (256, 0))

    for i, im in enumerate(g["images"]):
        name = im.get("name", "")
        mime = im.get("mimeType", "image/jpeg")
        if name == "cigar_atlas_base":
            replace_image_buffer(g, bin_data, i, encode_image(atlas, mime))
        elif name == "cigar_ember_emit":
            replace_image_buffer(g, bin_data, i, encode_image(ember_emit, mime))
        elif name == "cigar_ember_base":
            replace_image_buffer(g, bin_data, i, encode_image(ember_base, mime))

    for mat in g["materials"]:
        if "ember" in mat.get("name", ""):
            mat.setdefault("extensions", {}).setdefault("KHR_materials_emissive_strength", {})["emissiveStrength"] = EMBER_STRENGTH

    # cigar.001 (merged wrapper + band + ash)
    cigar = next(m for m in g["meshes"] if m.get("name") == "cigar.001")
    p0 = cigar["primitives"][0]
    col0, off0, nb0 = get_accessor_array(g, bin_data, p0["attributes"]["COLOR_0"])
    uv0, _, _ = get_accessor_array(g, bin_data, p0["attributes"]["TEXCOORD_0"])
    pos0, _, _ = get_accessor_array(g, bin_data, p0["attributes"]["POSITION"])
    ax = np.array([0.74, -0.25, 0.62], dtype=np.float32); ax /= np.linalg.norm(ax)
    t0 = pos0 @ ax

    new0 = col0.copy()
    is_tl = (uv0[:, 0] < 0.5) & (uv0[:, 1] < 0.5)
    is_ash = (uv0[:, 0] < 0.5) & (uv0[:, 1] >= 0.5)
    is_emb = uv0[:, 0] >= 0.5

    is_gold = is_tl & (col0[:, 0] > 0.65)
    is_oval = is_tl & (col0[:, 0] > 0.35) & (col0[:, 0] <= 0.65)
    is_wrap = is_tl & (~is_gold) & (~is_oval)

    new0[is_wrap] = remap_wrapper_colors(col0[is_wrap])
    new0[is_gold] = BAND_GOLD_LIN[None, :]
    new0[is_oval] = BAND_OVAL_LIN[None, :]
    new0[is_ash] = remap_ash_colors(col0[is_ash], 0.60, 0.88)
    new0[is_emb] = remap_ash_colors(col0[is_emb], 0.68, 0.88)
    put_accessor_array(bin_data, new0, off0, nb0)

    # cigar_3 (ember tip)
    ember = next(m for m in g["meshes"] if m.get("name") == "cigar_3")
    pe = ember["primitives"][0]
    cole, offe, nbe = get_accessor_array(g, bin_data, pe["attributes"]["COLOR_0"])
    put_accessor_array(bin_data, remap_ash_colors(cole, 0.68, 0.88), offe, nbe)

    save_glb(path, g, bin_data)
    print(f"[rough] wrote {path} ({path.stat().st_size:,} B)")


def main() -> None:
    root = Path(__file__).resolve().parents[3] / "public" / "assets" / "men"
    ash_img = make_ash_texture()
    ember_base, ember_emit = make_ember_textures()
    process_film(root / "sal-head.film.glb", ash_img, ember_base, ember_emit)
    process_rough(root / "sal-head.rough.glb", ash_img, ember_base, ember_emit)


if __name__ == "__main__":
    main()
