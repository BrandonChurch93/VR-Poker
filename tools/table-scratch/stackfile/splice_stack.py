#!/usr/bin/env python3
"""Lay the banded stack's picture corners of a newly built props file into a committed one (B4459 (2)).

  python3 splice_stack.py <committed.glb> <built-before.glb> <built-after.glb> <out.glb>

Why not the newly built file whole: the build is not the same twice in every byte (film: the lighter's and the
bottle opener's corner lists and picture corners move from run to run), and the committed rough file has had
seven of its pictures cut small after the build by another tool. So the one thing the mend of build_props.py
changes is taken from the build and nothing else is touched.

What it does, and refuses anything else:
  1. reads the three files; the JSON part of <built-before> and <built-after> must be the same;
  2. lists every view of a mesh that differs between <built-before> and <built-after>; each must belong to the
     mesh named table.thing.banded-stack, or be one of the run-to-run ones named above (those are left alone);
  3. for each of the stack's views that differ: the committed file's view must hold the same bytes as
     <built-before>'s (so the committed stack IS the built one), and is then given <built-after>'s bytes;
  4. writes <out>, the same length as <committed>, and prints what it changed.
"""
import json, struct, sys, hashlib

STACK = "table.thing.banded-stack"
NOISE = {"table.thing.lighter", "table.thing.bottle-opener"}

def load(p):
    b = open(p, "rb").read()
    assert b[:4] == b"glTF", p
    n = struct.unpack_from("<I", b, 12)[0]
    j = json.loads(b[20:20 + n])
    o = 20 + n
    m = struct.unpack_from("<I", b, o)[0]
    return b, j, o + 8, m

def span(j, bin_at, acc):
    a = j["accessors"][acc]
    v = j["bufferViews"][a["bufferView"]]
    assert a.get("byteOffset", 0) == 0 and "byteStride" not in v, "a view of its own is expected"
    at = bin_at + v.get("byteOffset", 0)
    return at, v["byteLength"]

def main():
    committed, before, after, out = sys.argv[1:5]
    cb, cj, cat, _ = load(committed)
    bb, bj, bat, _ = load(before)
    ab, aj, aat, _ = load(after)
    assert bj == aj, "the two builds' JSON parts differ"
    assert [m.get("name") for m in cj["meshes"]] == [m.get("name") for m in bj["meshes"]], "the meshes' names differ"
    res = bytearray(cb)
    changed = []
    for mi, mesh in enumerate(bj["meshes"]):
        for pi, prim in enumerate(mesh["primitives"]):
            cprim = cj["meshes"][mi]["primitives"][pi]
            for name, acc in list(prim["attributes"].items()) + [("indices", prim["indices"])]:
                b0, bn = span(bj, bat, acc)
                a0, an = span(aj, aat, acc)
                if bb[b0:b0 + bn] == ab[a0:a0 + an]:
                    continue
                if mesh.get("name") in NOISE:
                    print(f"left alone (differs from run to run): {mesh.get('name')} {name}")
                    continue
                assert mesh.get("name") == STACK, f"a view outside the stack differs: {mesh.get('name')} {name}"
                cacc = cprim["attributes"][name] if name != "indices" else cprim["indices"]
                c0, cn = span(cj, cat, cacc)
                assert cn == bn == an, "lengths"
                assert cb[c0:c0 + cn] == bb[b0:b0 + bn], f"the committed stack's {name} is not the built one's"
                res[c0:c0 + cn] = ab[a0:a0 + an]
                changed.append(f"{mesh.get('name')} {name}: {cn} bytes at {c0}")
    assert changed, "nothing to lay in"
    assert len(res) == len(cb)
    open(out, "wb").write(bytes(res))
    differ = sum(1 for x, y in zip(cb, res) if x != y)
    print("laid in: " + "; ".join(changed))
    print(f"{out}: {len(res)} bytes, {differ} bytes differ from {committed}, sha256 {hashlib.sha256(bytes(res)).hexdigest()}")

main()
