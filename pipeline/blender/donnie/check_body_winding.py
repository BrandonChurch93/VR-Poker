#!/usr/bin/env python3
"""Verify outward winding, watertightness, skeleton contract, STEP animations, and budgets of Donnie's GLBs.

Usage:
  python3 pipeline/blender/donnie/check_body_winding.py out/work/donnie/donnie-body.film.glb [donnie-body.rough.glb ...]
"""
import json
import os
import struct
import sys

import numpy as np

DT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

REQUIRED_NODES = [
    "root", "hips", "spine_1", "spine_2", "chest", "neck", "head",
    "shoulder_L", "upper_arm_L", "forearm_L", "hand_L",
    "shoulder_R", "upper_arm_R", "forearm_R", "hand_R",
    "thigh_L", "shin_L", "foot_L", "thigh_R", "shin_R", "foot_R",
    "donnie_head_mount", "donnie_hold_L", "donnie_hold_R",
    "donnie_standin_head",
]


def load_glb(path):
    raw = open(path, "rb").read()
    jlen = struct.unpack("<I", raw[12:16])[0]
    g = json.loads(raw[20:20 + jlen])
    blen = struct.unpack("<I", raw[20 + jlen:24 + jlen])[0]
    blob = raw[28 + jlen:28 + jlen + blen]

    def acc(i):
        a = g["accessors"][i]
        v = g["bufferViews"][a["bufferView"]]
        dt, nc = np.dtype(DT[a["componentType"]]), NC[a["type"]]
        off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        st = v.get("byteStride", dt.itemsize * nc)
        buf = np.frombuffer(blob, np.uint8, st * (a["count"] - 1) + dt.itemsize * nc, off)
        if st == dt.itemsize * nc:
            arr = buf.view(dt).reshape(a["count"], nc)
        else:
            rows = np.stack([buf[k * st:k * st + dt.itemsize * nc] for k in range(a["count"])])
            arr = rows.copy().view(dt).reshape(a["count"], nc)
        return arr.astype(np.float64 if dt.kind == "f" else np.int64)

    return g, acc, len(raw)


def signed_volume(P, T):
    v0, v1, v2 = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    return float(np.sum(np.einsum("ij,ij->i", v0, np.cross(v1, v2))) / 6.0)


def open_boundary_edges(P, T):
    """Count undirected edges shared by != 2 triangles (welded by rounded position)."""
    key = {}
    vid = np.array([key.setdefault(tuple(np.round(p, 5)), len(key)) for p in P])
    edges = {}
    for tri in vid[T]:
        a, b, c = int(tri[0]), int(tri[1]), int(tri[2])
        if a == b or b == c or c == a:
            continue
        for u, v in ((a, b), (b, c), (c, a)):
            e = (u, v) if u < v else (v, u)
            edges[e] = edges.get(e, 0) + 1
    return sum(1 for cnt in edges.values() if cnt == 1)


def check_one(path, hz=15.0):
    g, acc, nbytes = load_glb(path)
    errors = []
    node_names = {n.get("name") for n in g.get("nodes", [])}
    missing = [n for n in REQUIRED_NODES if n not in node_names]
    if missing:
        errors.append(f"missing required nodes: {missing}")

    total_tris = 0
    total_meshes = len(g.get("meshes", []))
    for m in g.get("meshes", []):
        name = m["name"]
        for pi, pr in enumerate(m["primitives"]):
            P = acc(pr["attributes"]["POSITION"])
            T = acc(pr["indices"]).reshape(-1, 3)
            total_tris += len(T)
            if not np.isfinite(P).all():
                errors.append(f"{name}[{pi}]: non-finite POSITION")
            if "NORMAL" in pr["attributes"]:
                N = acc(pr["attributes"]["NORMAL"])
                if not np.isfinite(N).all():
                    errors.append(f"{name}[{pi}]: non-finite NORMAL")
            vol = signed_volume(P, T)
            open_e = open_boundary_edges(P, T)
            if vol <= 0.0:
                errors.append(f"{name}[{pi}]: inside-out signed volume={vol:.6e}")
            if open_e > 0:
                errors.append(f"{name}[{pi}]: non-watertight open_boundary_edges={open_e}")

    # Animation checks
    anims = g.get("animations", [])
    idx_to_name = [n.get("name") for n in g.get("nodes", [])]
    off_grid = 0
    non_step = 0
    on_neck_head = 0
    for a in anims:
        for s in a["samplers"]:
            if s.get("interpolation", "LINEAR") != "STEP":
                non_step += 1
            t = acc(s["input"])[:, 0]
            e = np.abs(t * hz - np.round(t * hz))
            off_grid += int((e > 1e-3).sum())
        for ch in a["channels"]:
            if idx_to_name[ch["target"]["node"]] in ("neck", "head"):
                on_neck_head += 1

    if len(anims) == 0:
        errors.append("no animations found in GLB")
    if non_step > 0:
        errors.append(f"{non_step} non-STEP animation samplers")
    if off_grid > 0:
        errors.append(f"{off_grid} off-grid animation keys (hz={hz})")
    if on_neck_head > 0:
        errors.append(f"{on_neck_head} animation channels on neck/head (must be 0)")

    # Budgets (config/showcase.json: site.largestFileMb = 10 MB; rough.triangles <= 200k; rough.drawCalls <= 100)
    mb = nbytes / (1024.0 * 1024.0)
    if mb > 10.0:
        errors.append(f"file size {mb:.2f} MB exceeds 10 MB cap")
    if ".rough." in os.path.basename(path) and total_tris > 40000:
        errors.append(f"rough triangles {total_tris} exceeds 40,000 per-man rough cap")

    status = "PASS" if not errors else "FAIL"
    print(
        f"[{status}] {path}: meshes={total_meshes} tris={total_tris} anims={len(anims)} "
        f"bytes={nbytes} ({mb:.2f} MB) non_step={non_step} off_grid={off_grid} neck_head={on_neck_head}"
    )
    for err in errors:
        print(f"  ERROR: {err}")
    return len(errors) == 0


def main():
    if len(sys.argv) < 2:
        print("Usage: check_body_winding.py <glb> [<glb> ...]", file=sys.stderr)
        sys.exit(2)
    ok = True
    for p in sys.argv[1:]:
        ok = check_one(p) and ok
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
