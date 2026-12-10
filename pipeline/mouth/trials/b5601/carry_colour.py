#!/usr/bin/env python3
"""carry_colour.py <head.glb to keep> <head.glb whose piece's colours are taken> <out.glb> <report.json> [--node head]

B5601 (5), VT97f alone; a trial's tool, beside pipeline/mouth/carry_piece.py, which is not changed. carry_piece.py carries the piece's places and
STOPS when COLOR_0 differs on a row of the piece; a trial of colour alone needs the other half. On the rows of the piece alone (_PART 1 to 5) the
out file takes COLOR_0 from the second file, row for row; everything else is the first file's (places, normals, shapes, the skin's rows, triangles,
uv, _PART, pictures, nodes, extras). The head's draw is written again by glbio.Rewriter in carry_piece.py's own order, so a carry of colours that
are the same gives the first file back byte for byte (the control).

It STOPS, writing nothing, unless between the two files: as many rows; _PART the same on every row; the triangles the same; the uv the same on the
piece's rows; the shapes' names the same; and POSITION, NORMAL and every shape's steps the same on the piece's rows (the second file's piece must
BE the first file's piece but for colour).
"""
import sys, os, json, hashlib
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
import glbio  # noqa: E402
PIECE = (1, 2, 3, 4, 5)
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]; node = sys.argv[sys.argv.index("--node") + 1] if "--node" in sys.argv else "head"
    if "--node" in sys.argv: args.remove(node)
    over, frm, out, rep = args
    for p in (over, frm, out, rep): assert "/references/approved/" not in os.path.realpath(p) + "/", "STOPPED: a path under references/approved"
    g, b = glbio.load(over); d = glbio.read_draw(g, b, node); g2, b2 = glbio.load(frm); d2 = glbio.read_draw(g2, b2, node); A, B = d["attrs"], d2["attrs"]; n = len(A["POSITION"]); stops = []
    if len(B["POSITION"]) != n: stops.append(f"rows {n} against {len(B['POSITION'])}")
    else:
        part = np.rint(A["_PART"].reshape(-1)).astype(int); pc = np.isin(part, PIECE)
        if not np.array_equal(A["_PART"], B["_PART"]): stops.append("_PART differs")
        if not np.array_equal(d["idx"], d2["idx"]): stops.append("the triangles differ")
        for k in ("POSITION", "NORMAL", "TEXCOORD_0"):
            if not np.array_equal(A[k][pc], B[k][pc]): stops.append(f"{k} differs on {int((A[k][pc] != B[k][pc]).any(1).sum())} rows of the piece")
        if d["names"] != d2["names"]: stops.append("the shapes' names differ")
        elif any(not np.array_equal(np.array(t)[pc], np.array(t2)[pc]) for t, t2 in zip(d["targets"], d2["targets"])): stops.append("a shape's steps differ on the piece's rows")
        if d["targetKeys"] != ["POSITION"] or d2["targetKeys"] != ["POSITION"]: stops.append("a shape carries more than places")
        if len(d["mesh"]["primitives"]) != 1: stops.append("the head's draw is more than one primitive")
    if stops: print("STOPPED, nothing written: " + "; ".join(stops)); sys.exit(2)
    prim = d["prim"]; old_types = {k: dict(g["accessors"][v]) for k, v in prim["attributes"].items()}; it = g["accessors"][prim["indices"]]["componentType"]
    col = np.array(A["COLOR_0"]); dif = (col[pc] != B["COLOR_0"][pc]); rows = np.nonzero(pc)[0][dif.any(1)]; col[pc] = B["COLOR_0"][pc]
    said = {"by": "pipeline/mouth/trials/b5601/carry_colour.py", "over": {"sha256": sha(over), "bytes": os.path.getsize(over)}, "coloursFrom": {"sha256": sha(frm), "bytes": os.path.getsize(frm)}, "node": node, "rows": int(n), "pieceRows": int(pc.sum()),
            "colourRowsChanged": int(len(rows)), "byPart": {str(p): int((part[rows] == p).sum()) for p in PIECE}, "channelsChanged": dif.any(0).tolist() if len(rows) else [False] * 4}
    rw = glbio.Rewriter(g, b); rw.drop_prim(prim); attrs = {}
    for k, arr in A.items():
        o = old_types[k]; attrs[k] = rw.add(col if k == "COLOR_0" else np.array(arr), o["type"], o["componentType"], normalized=bool(o.get("normalized")), target=34962, minmax=(k == "POSITION"))
    prim["attributes"] = attrs; prim["indices"] = rw.add(d["idx"].reshape(-1, 1), "SCALAR", it, target=34963); prim["targets"] = [{"POSITION": rw.add_shape(np.array(t))} for t in d["targets"]]
    rw.write(out); said["out"] = {"sha256": sha(out), "bytes": os.path.getsize(out)}; json.dump(said, open(rep, "w"), indent=1); print(json.dumps({k: said[k] for k in ("rows", "pieceRows", "colourRowsChanged", "byPart", "channelsChanged", "out")}))
if __name__ == "__main__": main()
