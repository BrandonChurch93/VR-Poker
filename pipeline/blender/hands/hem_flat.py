#!/usr/bin/env python3
"""
The cuff's hem is a flat lip, not a roll: sets the cloth's normals at the hem's step in hand files, in place.

  python3 pipeline/blender/hands/hem_flat.py public/models/hands/left-hand.film.glb ...   (writes; --read only prints)

Why (ruling B2684, 3a: "the hem a rounded roll over a dark groove ... the copy's is a flat lip with a thin dark
line"). The hem stands HEM_STEP_M proud of the sleeve; the cloth's rings there are the sheet's v 0.188 (the hem's
top), 0.192 (its edge), 0.196 (the step's foot) and 0.204 (the sleeve, 3 mm on). The mesh is shaded smooth, so the
normals on the two rings of the step were the mean of the faces either side: MEASURED Dec 7, 2026 on the four standing
files, the edge's ring tilted 40 to 41 degrees toward the sleeve and the foot's 34 to 35, their neighbours 1 to 2 and
-2. So the hem's last 2 mm was lit as a quarter round (the roll) and the sleeve's first 3 mm as a slope turned away
(the wide groove, "the sleeve swelling out under it").

What it does: each point of the edge's ring takes the normal of the point at the same place round the arm on the hem's
top ring, and each point of the foot's ring that of the sleeve's ring. Points, UVs, triangles, weights and every other
normal stay byte for byte; the file's length does not change. build_hands.py calls `flatten` on each file it writes;
on files that stand this tool gives the same bytes (the cloth's points there are a fresh build's, see swap_cloth.py),
and a second run changes nothing.

The cloth is the film tier's `<side>_denim_cuff_mesh` and, in the rough tier's `<side>_hand_mesh`, the points whose
`_PART` says 1. The rough tier's shadow mesh is not drawn with its normals and is left as it lies.
"""
import json
import struct
import sys

import numpy as np

RINGS = ((0.192, 0.188), (0.196, 0.204))   # (the ring that is set, the ring it takes its normals from), the sheet's v
NEAR_V = 0.0012
NEAR_U = 0.002
ROUGH_DENIM = (736, 240, 512)              # the denim's tile on the rough tier's one sheet: x, y from the top, size
PART_CLOTH = 1
WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
KIND = {5126: "<f4", 5125: "<u4", 5123: "<u2", 5121: "u1"}


def tilt_of(pos, nor, v):
    """The median tilt toward the sleeve, in degrees, of the normals on each of the four rings."""
    ring = lambda at: np.abs(v - at) < NEAR_V
    axis = pos[ring(0.204)].mean(0) - pos[ring(0.188)].mean(0)
    axis /= np.linalg.norm(axis)
    return {at: float(np.degrees(np.arcsin(np.clip(np.median(nor[ring(at)] @ axis), -1, 1)))) for at in (0.188, 0.192, 0.196, 0.204)}


def flatten(path, write=True):
    data = bytearray(open(path, "rb").read())
    if data[:4] != b"glTF":
        raise RuntimeError(f"{path}: not a GLB")
    n_json = struct.unpack("<I", data[12:16])[0]
    j = json.loads(data[20:20 + n_json])
    base = 20 + n_json + 8

    def numbers(index):
        a = j["accessors"][index]
        view = j["bufferViews"][a["bufferView"]]
        kind, width = np.dtype(KIND[a["componentType"]]), WIDTH[a["type"]]
        if view.get("byteStride") not in (None, width * kind.itemsize):
            raise RuntimeError(f"{path}: an interleaved view is not read")
        at = base + view.get("byteOffset", 0) + a.get("byteOffset", 0)
        return at, np.frombuffer(bytes(data[at:at + a["count"] * width * kind.itemsize]), dtype=kind).reshape(a["count"], width).astype(np.float64)

    out = []
    for mesh in j["meshes"]:
        film = "denim_cuff" in mesh["name"]
        rough = mesh["name"].endswith("_hand_mesh")
        if not (film or rough):
            continue
        if len(mesh["primitives"]) != 1:
            raise RuntimeError(f"{path}: {mesh['name']} is not one draw")
        attr = mesh["primitives"][0]["attributes"]
        nor_at, nor = numbers(attr["NORMAL"])
        if j["accessors"][attr["NORMAL"]]["componentType"] != 5126:
            raise RuntimeError(f"{path}: the normals are not floats")
        _, pos = numbers(attr["POSITION"])
        _, tex = numbers(attr["TEXCOORD_0"])
        if film:
            cloth = np.ones(len(nor), bool)
            u, v = tex[:, 0], 1.0 - tex[:, 1]
        else:
            image = next(i for i in j["images"] if i.get("name") == "rough_sheet_colour")
            at = base + j["bufferViews"][image["bufferView"]].get("byteOffset", 0)
            w, h = struct.unpack(">II", data[at + 16:at + 24])
            cloth = numbers(attr["_PART"])[1][:, 0] == PART_CLOTH
            u = (tex[:, 0] * w - ROUGH_DENIM[0]) / ROUGH_DENIM[2]
            v = 1.0 - (tex[:, 1] * h - ROUGH_DENIM[1]) / ROUGH_DENIM[2]
        v = np.where(cloth, v, -1.0)
        before = tilt_of(pos, nor, v)
        new = nor.copy()
        count = 0
        for to, source in RINGS:
            a, b = np.where(np.abs(v - to) < NEAR_V)[0], np.where(np.abs(v - source) < NEAR_V)[0]
            if len(a) == 0 or len(a) != len(b):
                raise RuntimeError(f"{path}: {mesh['name']}: the rings at v {to} and {source} hold {len(a)} and {len(b)} points")
            for i in a:
                k = b[np.argmin(np.abs(u[b] - u[i]))]
                if abs(u[k] - u[i]) > NEAR_U:
                    raise RuntimeError(f"{path}: {mesh['name']}: no point at u {u[i]:.4f} on the ring at v {source}")
                new[i] = nor[k]
                count += 1
        if write:
            data[nor_at:nor_at + 12 * len(new)] = new.astype("<f4").tobytes()
        out.append({"mesh": mesh["name"], "points set": count, "tilt before, deg": before, "tilt after, deg": tilt_of(pos, new, v)})
    if not out:
        raise RuntimeError(f"{path}: no cloth found")
    if write:
        with open(path, "wb") as f:
            f.write(data)
    return out


if __name__ == "__main__":
    for p in [a for a in sys.argv[1:] if not a.startswith("--")]:
        for r in flatten(p, write="--read" not in sys.argv):
            fmt = lambda t: ", ".join(f"v {k}: {x:.0f}" for k, x in t.items())
            print(f"{p}: {r['mesh']}: {r['points set']} points; the normals' tilt toward the sleeve, degrees, before: {fmt(r['tilt before, deg'])}; after: {fmt(r['tilt after, deg'])}")
