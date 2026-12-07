#!/usr/bin/env python3
"""
The hands' normal pictures: the one piece of maths that turns a height into a normal picture, and a known dent to
prove its sign on.

  python3 pipeline/blender/hands/normal_picture.py --square OUT.glb

build_hands.py's height_to_normal_png writes every normal picture of the hand files with `normal_rgb` (the clay's,
the cloth's, the strap's, and through them the rough tier's one sheet).

The sign of green (ruling B2719, 2; B2755, 2). The hand files carry no tangents, so three's GLTFLoader sets the
material's normalScale to (1, -1) and the page's shader builds the tangent frame from the picture's own u and v: red
leans the normal toward the picture's right, green toward the picture's TOP. A height that falls toward the
picture's foot (row index rising) therefore wants green over the middle on that slope: ny = +dh/drow.
GREEN_SIGN was -1 until Dec 7, 2026 (ny = -dh/drow): every hollow of the pictures was lit as a bump along v and
every bump as a hollow. MEASURED on the square below through the page's loader, one light from above: the hollow's
upper wall 180.2 and its lower wall 0.0 against the flat's 137.0. It is +1 now.
tests/hands.normal-sign.test.ts draws the square and holds the sign.

`--square` writes a flat square (2 by 2, facing +z, no tangents) whose normal picture is one round hollow made by
`normal_rgb`; the picture's top row lies on the square's top edge.
"""
import json
import struct
import sys
import zlib

import numpy as np

GREEN_SIGN = 1.0


def normal_rgb(height, strength):
    """A height field (row 0 is the picture's top) to a tangent-space normal picture, HxWx3 uint8."""
    h = np.asarray(height, dtype=np.float64)
    dx = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)) * 0.5 * strength
    nx = -dx
    ny = GREEN_SIGN * dy
    nz = np.ones_like(h)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    rgb = np.stack([(nx * inv) * 0.5 + 0.5, (ny * inv) * 0.5 + 0.5, (nz * inv) * 0.5 + 0.5], axis=-1)
    return np.clip(rgb * 255.0, 0, 255).astype(np.uint8)


def png_bytes(arr):
    h, w, _ = arr.shape
    raw = b"".join(b"\x00" + arr[y].tobytes() for y in range(h))
    chunk = lambda tag, data: struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b"")


def square_glb(px=256):
    """The flat square with one round hollow (the height lowest in the middle, 0.3 of the square in radius)."""
    yy, xx = np.mgrid[0:px, 0:px]
    r = np.hypot(xx - px / 2, yy - px / 2) / (px * 0.3)
    hollow = np.where(r < 1, -np.cos(0.5 * np.pi * r) ** 2, 0.0)
    pos = np.array([[-1, 1, 0], [1, 1, 0], [-1, -1, 0], [1, -1, 0]], np.float32)
    nor = np.array([[0, 0, 1]] * 4, np.float32)
    uv = np.array([[0, 0], [1, 0], [0, 1], [1, 1]], np.float32)
    idx = np.array([0, 2, 1, 1, 2, 3], np.uint16)
    views, blob = [], b""
    for part in (pos.tobytes(), nor.tobytes(), uv.tobytes(), idx.tobytes(), png_bytes(normal_rgb(hollow, 40.0))):
        views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(part)})
        blob += part + b"\0" * (-len(part) % 4)
    j = {
        "asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0}],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
        "materials": [{"name": "square", "pbrMetallicRoughness": {"baseColorFactor": [0.5, 0.5, 0.5, 1], "metallicFactor": 0, "roughnessFactor": 1},
                       "normalTexture": {"index": 0}}],
        "textures": [{"source": 0, "sampler": 0}], "samplers": [{"magFilter": 9729, "minFilter": 9987}],
        "images": [{"bufferView": 4, "mimeType": "image/png"}],
        "accessors": [{"bufferView": 0, "componentType": 5126, "count": 4, "type": "VEC3", "min": [-1, -1, 0], "max": [1, 1, 0]},
                      {"bufferView": 1, "componentType": 5126, "count": 4, "type": "VEC3"},
                      {"bufferView": 2, "componentType": 5126, "count": 4, "type": "VEC2"},
                      {"bufferView": 3, "componentType": 5123, "count": 6, "type": "SCALAR"}],
        "bufferViews": views, "buffers": [{"byteLength": len(blob)}],
    }
    js = json.dumps(j).encode()
    js += b" " * (-len(js) % 4)
    return (struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack("<II", len(js), 0x4E4F534A) + js
            + struct.pack("<II", len(blob), 0x004E4942) + blob)


if __name__ == "__main__":
    if "--square" not in sys.argv:
        sys.exit(__doc__)
    with open(sys.argv[sys.argv.index("--square") + 1], "wb") as f:
        f.write(square_glb())
