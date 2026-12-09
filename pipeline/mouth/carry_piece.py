#!/usr/bin/env python3
"""carry_piece.py <fitted head.glb> <the piece's head.glb> <out.glb> <report.json> [--node head]

The mouth's piece carried, not fitted again (lead's B5244 (4), trial VT90Rp; bars pipeline/mouth/trials/b5244/BARS_l.md).

Two fitted head files with the same rows: the first is the fit over the head as it stands now, the second a fit of the same recipe over the pair
before. On the rows of the piece alone (_PART 1 to 5) the out file takes POSITION, NORMAL and every shape's place delta from the second file, row for
row. The skin's, hair's and brow's rows, the triangles, COLOR_0, _PART, the uv, the pictures, the nodes and the extras are the first file's. The
head's draw is written again by glbio.Rewriter, the fit tool's own writer, in the fit tool's own order (attributes, triangles, shapes), so that a
carry of a file's piece into itself gives the file back byte for byte (the control).

It STOPS, writing nothing, unless between the two files: as many rows; _PART the same on every row; the triangles the same; COLOR_0 and the uv the
same on the piece's rows; the shapes' names the same. No skin row is changed and no number is read from a recipe: there is none.
"""
import sys, os, json, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio  # noqa: E402

PIECE = (1, 2, 3, 4, 5)


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    node = sys.argv[sys.argv.index("--node") + 1] if "--node" in sys.argv else "head"
    if "--node" in sys.argv:
        args.remove(node)
    over, frm, out, rep = args
    for p in (over, frm, out, rep):
        assert "/references/approved/" not in os.path.realpath(p) + "/", "STOPPED: a path under references/approved"
    g, b = glbio.load(over); d = glbio.read_draw(g, b, node)
    g2, b2 = glbio.load(frm); d2 = glbio.read_draw(g2, b2, node)
    A, B = d["attrs"], d2["attrs"]
    n = len(A["POSITION"])
    stops = []
    if len(B["POSITION"]) != n:
        stops.append(f"rows {n} against {len(B['POSITION'])}")
    else:
        part = np.rint(A["_PART"].reshape(-1)).astype(int)
        if not np.array_equal(A["_PART"], B["_PART"]):
            stops.append(f"_PART differs on {int((A['_PART'] != B['_PART']).any(1).sum())} rows")
        if not np.array_equal(d["idx"], d2["idx"]):
            stops.append("the triangles differ")
        pc = np.isin(part, PIECE)
        for k in ("COLOR_0", "TEXCOORD_0"):
            if not np.array_equal(A[k][pc], B[k][pc]):
                stops.append(f"{k} differs on {int((A[k][pc] != B[k][pc]).any(1).sum())} rows of the piece")
        if d["names"] != d2["names"]:
            stops.append("the shapes' names differ")
        if d["targetKeys"] != ["POSITION"] or d2["targetKeys"] != ["POSITION"]:
            stops.append(f"a shape carries more than places: {d['targetKeys']} / {d2['targetKeys']}")
        if len(d["mesh"]["primitives"]) != 1:
            stops.append("the head's draw is more than one primitive")
    if stops:
        print("STOPPED, nothing written: " + "; ".join(stops)); sys.exit(2)
    prim = d["prim"]
    old_types = {k: dict(g["accessors"][v]) for k, v in prim["attributes"].items()}
    it = g["accessors"][prim["indices"]]["componentType"]
    said = {"by": "pipeline/mouth/carry_piece.py", "over": {"sha256": sha(over), "bytes": os.path.getsize(over)}, "pieceFrom": {"sha256": sha(frm), "bytes": os.path.getsize(frm)},
            "node": node, "rows": int(n), "pieceRows": int(pc.sum()), "pieceRowsByPart": {str(p): int((part == p).sum()) for p in PIECE}, "triangles": int(len(d["idx"]))}
    new_attrs = {}
    changed = {}
    for k, arr in A.items():
        arr = np.array(arr)
        if k in ("POSITION", "NORMAL"):
            changed[k] = int((arr[pc] != B[k][pc]).any(1).sum())
            arr[pc] = B[k][pc]
        new_attrs[k] = arr
    shapes = []; shapes_changed = {}
    for nm, t, t2 in zip(d["names"], d["targets"], d2["targets"]):
        t = np.array(t); c = int((t[pc] != t2[pc]).any(1).sum())
        if c:
            shapes_changed[nm] = c
        t[pc] = t2[pc]; shapes.append(t)
    said["pieceRowsChanged"] = {**changed, "shapes": shapes_changed,
                                "rowsWithAnyChange": int((np.any([(np.array(d["targets"][i])[pc] != d2["targets"][i][pc]).any(1) for i in range(len(shapes))], axis=0)
                                                          | (A["POSITION"][pc] != B["POSITION"][pc]).any(1) | (A["NORMAL"][pc] != B["NORMAL"][pc]).any(1)).sum())}
    rw = glbio.Rewriter(g, b)
    rw.drop_prim(prim)
    attrs = {}
    for k, arr in new_attrs.items():
        o = old_types[k]
        attrs[k] = rw.add(arr, o["type"], o["componentType"], normalized=bool(o.get("normalized")), target=34962, minmax=(k == "POSITION"))
    prim["attributes"] = attrs
    prim["indices"] = rw.add(d["idx"].reshape(-1, 1), "SCALAR", it, target=34963)
    prim["targets"] = [{"POSITION": rw.add_shape(t)} for t in shapes]
    size = rw.write(out)
    said["out"] = {"sha256": sha(out), "bytes": os.path.getsize(out)}
    json.dump(said, open(rep, "w"), indent=1)
    print(json.dumps({k: said[k] for k in ("rows", "pieceRows", "pieceRowsChanged", "out")}))


if __name__ == "__main__":
    main()
