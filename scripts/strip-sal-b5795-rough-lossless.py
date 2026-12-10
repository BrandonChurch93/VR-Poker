#!/usr/bin/env python3
"""B5795 — Lossless dead-byte strip for public/assets/men/sal-head.rough.glb.

Removes unreferenced bufferViews and orphan BIN holes while preserving
every accessor (base + sparse indices/values) and every embedded image
bit-for-bit identically (0.000000 mm vertex move, 0 pixel change).
"""
import json
import struct
import sys
from pathlib import Path


def strip_glb_lossless(src: Path, dst: Path) -> tuple[int, int, int, int]:
    data = src.read_bytes()
    magic, ver, _ = struct.unpack_from("<4sII", data, 0)
    assert magic == b"glTF" and ver == 2
    jlen, jtype = struct.unpack_from("<I4s", data, 12)
    assert jtype == b"JSON"
    j = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    blen, btype = struct.unpack_from("<I4s", data, 20 + jlen)
    assert btype == b"BIN\x00"
    bin_data = data[28 + jlen : 28 + jlen + blen]

    bvs = j.get("bufferViews", [])
    used = set()
    for im in j.get("images", []):
        if "bufferView" in im:
            used.add(im["bufferView"])
    for acc in j.get("accessors", []):
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        sp = acc.get("sparse")
        if sp:
            used.add(sp["indices"]["bufferView"])
            used.add(sp["values"]["bufferView"])

    old_to_new: dict[int, int] = {}
    new_bvs = []
    new_bin = bytearray()

    for old_i, bv in enumerate(bvs):
        if old_i not in used:
            continue
        # 4-byte align start of each bufferView in BIN
        pad = (-len(new_bin)) & 3
        if pad:
            new_bin.extend(b"\x00" * pad)
        off = bv.get("byteOffset", 0)
        bl = bv["byteLength"]
        new_off = len(new_bin)
        new_bin.extend(bin_data[off : off + bl])

        nbv = dict(bv)
        nbv["byteOffset"] = new_off
        old_to_new[old_i] = len(new_bvs)
        new_bvs.append(nbv)

    # 4-byte align end of BIN chunk
    end_pad = (-len(new_bin)) & 3
    if end_pad:
        new_bin.extend(b"\x00" * end_pad)

    for im in j.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = old_to_new[im["bufferView"]]
    for acc in j.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = old_to_new[acc["bufferView"]]
        sp = acc.get("sparse")
        if sp:
            sp["indices"]["bufferView"] = old_to_new[sp["indices"]["bufferView"]]
            sp["values"]["bufferView"] = old_to_new[sp["values"]["bufferView"]]

    j["bufferViews"] = new_bvs
    j["buffers"][0]["byteLength"] = len(new_bin)

    jbytes = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    jpad = (-len(jbytes)) & 3
    jchunk = jbytes + (b" " * jpad)

    total = 12 + 8 + len(jchunk) + 8 + len(new_bin)
    out = bytearray()
    out.extend(struct.pack("<4sII", b"glTF", 2, total))
    out.extend(struct.pack("<I4s", len(jchunk), b"JSON"))
    out.extend(jchunk)
    out.extend(struct.pack("<I4s", len(new_bin), b"BIN\x00"))
    out.extend(new_bin)

    dst.write_bytes(bytes(out))
    return len(data), len(out), len(bvs) - len(new_bvs), len(data) - len(out)


if __name__ == "__main__":
    p = Path(sys.argv[1] if len(sys.argv) > 1 else "public/assets/men/sal-head.rough.glb")
    dst = Path(sys.argv[2] if len(sys.argv) > 2 else p)
    before, after, dropped_bvs, saved = strip_glb_lossless(p, dst)
    print(f"B5795 lossless strip: {before:,} B -> {after:,} B (saved {saved:,} B, dropped {dropped_bvs} unreferenced bufferViews)")
