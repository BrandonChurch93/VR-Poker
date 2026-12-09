#!/usr/bin/env python3
"""shape_normals_row.py: what tests/pipeline.mouth.shapenormals.test.ts stands on. Two uses; neither writes a named head file.

    python3 -B pipeline/mouth/shape_normals_row.py make --in HEAD.glb --out TRIAL.glb --shapes a,b --as bytes|floats
    python3 -B pipeline/mouth/shape_normals_row.py read --trial TRIAL.glb --fitted FITTED.glb --shapes a,b

WHY (Donnie's second, Dec 8, 2026, 9:40 PM MT, his c98d90c06; the lead's B4644): a head whose shapes carry a NORMAL beside
the POSITION (a glTF morph target's NORMAL is a step added to the rest normal) went through the mouth's tool wrongly in two
places: fit_mouth.py read a NORMAL held as normalized signed bytes as whole numbers (-127 to 127 where the file says c/127),
and teeth_nodes.py stopped on any shape that carries more than POSITION.

make: HEAD.glb's draw named "head" gets a NORMAL in every shape. In the named shapes the row of each point the shape moves
is half the unit vector of the point's own POSITION step, rounded to whole 127ths (so that the two ways of holding it say
the same numbers); every other row, and every row of the shapes not named, is 0. `bytes` holds the rows as normalized signed
bytes (componentType 5120, normalized, sparse); `floats` holds the same numbers as floats (glbio.Rewriter.add_shape).
read: prints one JSON line. Per named shape, of the fitted file's draw named "head": whether the shape carries a NORMAL, the
rows that are not 0, the greatest part of a row, how many of those rows are no row of the trial's shape (a row is compared
as its three whole 127ths; a row more than 0.001 of a 127th off whole numbers counts as none of the trial's), and how many
of the trial's rows that are not 0 the fitted file holds at least once. Also: the names of the file's other draws whose
shapes carry a NORMAL. numpy alone.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio


def rows_of(g, b, i):
    """A shape's NORMAL as the page reads it: a normalized whole number is c over its type's greatest, a float is itself."""
    return glbio.as_float(g, i, glbio.acc(g, b, i))


def head_of(path):
    g, b = glbio.load(path); _, node = glbio.node_of(g, "head"); mesh = g["meshes"][node["mesh"]]; prim = mesh["primitives"][0]
    names = list(mesh.get("extras", {}).get("targetNames", [])); assert len(names) == len(prim.get("targets", [])), "the head's shapes have no names"
    return g, b, mesh, prim, names


def make(a):
    g, b, mesh, prim, names = head_of(a.src); rw = glbio.Rewriter(g, b); want = a.shapes.split(","); said = {}
    assert all(w in names for w in want), f"{a.src} has no shape of that name"
    assert all(set(t) == {"POSITION"} for t in prim["targets"]), "the head's shapes carry more than POSITION already"
    for nm, t in zip(names, prim["targets"]):
        step = glbio.acc(g, b, t["POSITION"]).astype(np.float64); n = len(step); c = np.zeros((n, 3), np.int8)
        if nm in want:
            long_ = np.linalg.norm(step, axis=1); moved = long_ > 1e-9
            c[moved] = np.round(127.0 * 0.5 * step[moved] / long_[moved, None]).astype(np.int8)
        nz = np.nonzero(np.abs(c).max(1) > 0)[0]
        if a.held == "floats":
            t["NORMAL"] = rw.add_shape(c.astype(np.float64) / 127.0)
        else:
            idx = nz if len(nz) else np.array([0]); it = 5123 if n <= 65535 else 5125
            g["accessors"].append({"componentType": 5120, "normalized": True, "count": int(n), "type": "VEC3",
                                   "sparse": {"count": int(len(idx)), "indices": {"bufferView": rw._view(idx.astype(glbio.CT[it]).tobytes()), "componentType": it},
                                              "values": {"bufferView": rw._view(np.ascontiguousarray(c[idx]).tobytes())}}})
            t["NORMAL"] = len(g["accessors"]) - 1
        if nm in want: said[nm] = int(len(nz))
    rw.write(a.out)
    print(json.dumps({"held": a.held, "rowsNot0": said}))


def read(a):
    g0, b0, _, prim0, names0 = head_of(a.trial); g, b, _, prim, names = head_of(a.fitted); out = {"shapes": {}}
    for nm in a.shapes.split(","):
        t0 = prim0["targets"][names0.index(nm)]; t = prim["targets"][names.index(nm)]
        r0 = np.round(rows_of(g0, b0, t0["NORMAL"]) * 127.0).astype(np.int64); r0 = r0[np.abs(r0).max(1) > 0]; trial = {tuple(x) for x in r0.tolist()}
        if "NORMAL" not in t:
            out["shapes"][nm] = {"carriesNormal": False, "theTrialsRowsNot0": int(len(r0))}; continue
        r = rows_of(g, b, t["NORMAL"]); r = r[np.abs(r).max(1) > 1e-9]; w = r * 127.0; whole = np.abs(w - np.round(w)).max(1) <= 1e-3 if len(r) else np.zeros(0, bool)
        got = {tuple(x) for x in np.round(w[whole]).astype(np.int64).tolist()}
        none = int((~whole).sum()) + sum(1 for x in np.round(w[whole]).astype(np.int64).tolist() if tuple(x) not in trial)
        out["shapes"][nm] = {"carriesNormal": True, "rowsNot0": int(len(r)), "greatestPart": round(float(np.abs(r).max()), 4) if len(r) else 0.0, "rowsThatAreNoRowOfTheTrial": none,
                             "theTrialsRowsNot0": int(len(r0)), "theTrialsDistinctRows": len(trial), "ofThoseHeldAtLeastOnce": len(trial & got)}
    out["otherDrawsWhoseShapesCarryNormal"] = sorted(n["name"] for n in g["nodes"] if "mesh" in n and n.get("name") != "head"
                                                     and any("NORMAL" in t for p in g["meshes"][n["mesh"]]["primitives"] for t in p.get("targets", [])))
    out["draws"] = sorted(n.get("name", "") for n in g["nodes"] if "mesh" in n)
    print(json.dumps(out))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest="what", required=True)
    m = sub.add_parser("make"); m.add_argument("--in", dest="src", required=True); m.add_argument("--out", required=True); m.add_argument("--shapes", required=True); m.add_argument("--as", dest="held", choices=["bytes", "floats"], required=True)
    r = sub.add_parser("read"); r.add_argument("--trial", required=True); r.add_argument("--fitted", required=True); r.add_argument("--shapes", required=True)
    a = ap.parse_args(); make(a) if a.what == "make" else read(a)
