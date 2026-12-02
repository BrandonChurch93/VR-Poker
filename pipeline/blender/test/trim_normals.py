#!/usr/bin/env python3
"""Store the shape normals of a .glb sparsely. Python with numpy, no Blender
(Blender's own Python has numpy: .tools/blender/*/python/bin/python3*).

    python3 pipeline/blender/test/trim_normals.py in.glb out.glb [--eps 0.0001]

Why: Blender's glTF exporter does try sparse storage for the normals of a
shape, but it works the normals out afresh for every shape, and rounding
leaves a change of about one part in a million on nearly every point. So no
point reads as "unchanged" and the normals stay dense (MEASURED, README).
This pass treats a normal change smaller than --eps on a point the shape
does not move as no change, and writes what is left as sparse accessors.
Positions, indices and everything else are copied through untouched.
"""
import argparse
import json
import struct
import sys

import numpy as np

FLOAT, VEC3 = 5126, "VEC3"
INDEX_TYPES = ((255, 5121, "<u1"), (65535, 5123, "<u2"), (2 ** 32 - 1, 5125, "<u4"))


def read_glb(path):
    data = open(path, "rb").read()
    magic, version, length = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2 or length != len(data):
        raise SystemExit("%s is not a sound binary glTF 2 file" % path)
    off, doc, blob = 12, None, b""
    while off < length:
        clen, ctype = struct.unpack_from("<I4s", data, off)
        body = data[off + 8: off + 8 + clen]
        if ctype == b"JSON":
            doc = json.loads(body.decode("utf-8"))
        elif ctype == b"BIN\x00":
            blob = body
        off += 8 + clen + (-clen % 4)
    return doc, blob


def write_glb(path, doc, blob):
    js = json.dumps(doc, separators=(",", ":")).encode("utf-8")
    js += b" " * (-len(js) % 4)
    blob += b"\x00" * (-len(blob) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    with open(path, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, total))
        fh.write(struct.pack("<I4s", len(js), b"JSON") + js)
        fh.write(struct.pack("<I4s", len(blob), b"BIN\x00") + blob)
    return total


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--eps", type=float, default=1e-4, help="a normal change below this is no change (default 0.0001)")
    a = ap.parse_args()

    doc, blob = read_glb(a.src)
    accs, views = doc["accessors"], doc["bufferViews"]

    def view_bytes(vi, offset, nbytes):
        v = views[vi]
        start = v.get("byteOffset", 0) + offset
        if v.get("byteStride") not in (None, 0):
            raise SystemExit("an interleaved buffer view is not handled")
        return blob[start: start + nbytes]

    def moved_points(acc):
        """Which points a POSITION target accessor moves."""
        n = acc["count"]
        mask = np.zeros(n, dtype=bool)
        if "bufferView" in acc:
            arr = np.frombuffer(view_bytes(acc["bufferView"], acc.get("byteOffset", 0), n * 12), dtype="<f4").reshape(n, 3)
            mask |= np.any(arr != 0, axis=1)
        if "sparse" in acc:
            sp = acc["sparse"]
            dt = {5121: "<u1", 5123: "<u2", 5125: "<u4"}[sp["indices"]["componentType"]]
            idx = np.frombuffer(view_bytes(sp["indices"]["bufferView"], sp["indices"].get("byteOffset", 0),
                                           sp["count"] * np.dtype(dt).itemsize), dtype=dt)
            mask[idx] = True
        return mask

    new_blobs = []                      # (accessor index, indices bytes, index type, values bytes, count)
    done, kept_total, points_total, biggest_dropped = set(), 0, 0, 0.0
    for mesh in doc.get("meshes", []):
        for prim in mesh.get("primitives", []):
            for tgt in prim.get("targets", []):
                ai = tgt.get("NORMAL")
                if ai is None or ai in done:
                    continue
                acc = accs[ai]
                if "sparse" in acc or "bufferView" not in acc or acc["componentType"] != FLOAT or acc["type"] != VEC3:
                    continue
                n = acc["count"]
                nrm = np.frombuffer(view_bytes(acc["bufferView"], acc.get("byteOffset", 0), n * 12), dtype="<f4").reshape(n, 3)
                size = np.abs(nrm).max(axis=1)
                keep = (size > a.eps) | moved_points(accs[tgt["POSITION"]])
                if (~keep).any():
                    biggest_dropped = max(biggest_dropped, float(size[~keep].max()))
                idx = np.nonzero(keep)[0]
                if len(idx) == 0:
                    idx = np.array([0])                 # an empty sparse accessor is legal but poorly supported
                ctype, dt = next((c, d) for top, c, d in INDEX_TYPES if idx[-1] <= top)
                ib = idx.astype(dt).tobytes()
                vb = np.ascontiguousarray(nrm[idx], dtype="<f4").tobytes()
                if len(ib) + len(vb) + 234 >= n * 12:
                    continue                            # dense is smaller; leave it
                new_blobs.append((ai, ib, ctype, vb, len(idx)))
                done.add(ai)
                kept_total += len(idx)
                points_total += n

    # Point the changed accessors at new views, then repack only the views still in use.
    out = bytearray()
    new_views = []

    def add_view(raw):
        out.extend(b"\x00" * (-len(out) % 4))
        new_views.append({"buffer": 0, "byteOffset": len(out), "byteLength": len(raw)})
        out.extend(raw)
        return len(new_views) - 1

    changed = {ai: (ib, ctype, vb, count) for ai, ib, ctype, vb, count in new_blobs}
    for ai in changed:
        accs[ai].pop("bufferView", None)
        accs[ai].pop("byteOffset", None)
    used = set()
    for acc in accs:
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        if "sparse" in acc:
            used.add(acc["sparse"]["indices"]["bufferView"])
            used.add(acc["sparse"]["values"]["bufferView"])
    for img in doc.get("images", []):
        if "bufferView" in img:
            used.add(img["bufferView"])
    remap = {}
    for vi, v in enumerate(views):
        if vi not in used:
            continue
        start = v.get("byteOffset", 0)
        ni = add_view(blob[start: start + v["byteLength"]])
        for key in ("byteStride", "target", "name", "extras", "extensions"):
            if key in v:
                new_views[ni][key] = v[key]
        remap[vi] = ni
    for acc in accs:
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for img in doc.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]
    for ai, (ib, ctype, vb, count) in changed.items():
        accs[ai]["sparse"] = {"count": count,
                              "indices": {"bufferView": add_view(ib), "componentType": ctype},
                              "values": {"bufferView": add_view(vb)}}
    doc["bufferViews"] = new_views
    doc["buffers"] = [{"byteLength": len(out) + (-len(out) % 4)}]
    total = write_glb(a.dst, doc, bytes(out))

    share = (100.0 * kept_total / points_total) if points_total else 0.0
    print("[trim] %s -> %s" % (a.src, a.dst))
    print("[trim] shape-normal accessors made sparse: %d; normals kept: %.1f%% of points per shape; "
          "largest change treated as none: %.2g (eps %g)" % (len(changed), share, biggest_dropped, a.eps))
    print("[trim] bytes: %d -> %d" % (len(open(a.src, "rb").read()), total))
    return 0


if __name__ == "__main__":
    sys.exit(main())
