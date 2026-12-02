#!/usr/bin/env python3
"""Check the Phase 0 test heads. Plain Python, no Blender, no packages.

    python3 pipeline/blender/test/check_glb.py --config config/showcase.json out/work/phase0/*.glb

For each .glb it reports: points, triangles, the number of morph targets, the
target names (glTF `extras.targetNames` on the mesh), how many accessors are
sparse, and where the bytes go. It FAILS (exit code 1, lines starting FAIL)
if any name in `faces.shapes` (arkit, visemes, every man's extras) is missing
from the head mesh, or if the file is not a sound binary glTF.

The head is the mesh on the node named `head`; if there is none, the mesh
with the most points.
"""
import argparse
import glob
import json
import os
import struct
import sys

COMPONENTS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT2": 4, "MAT3": 9, "MAT4": 16}
BYTES = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}


def read_glb(path):
    with open(path, "rb") as fh:
        data = fh.read()
    if len(data) < 20:
        raise ValueError("file is too short to be a .glb")
    magic, version, length = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF":
        raise ValueError("not a binary glTF (magic %r)" % magic)
    if version != 2:
        raise ValueError("glTF version %d, expected 2" % version)
    if length != len(data):
        raise ValueError("header says %d bytes, file has %d" % (length, len(data)))
    off, doc, bin_len = 12, None, 0
    while off < length:
        clen, ctype = struct.unpack_from("<I4s", data, off)
        body = data[off + 8: off + 8 + clen]
        if ctype == b"JSON":
            doc = json.loads(body.decode("utf-8"))
        elif ctype == b"BIN\x00":
            bin_len = clen
        off += 8 + clen + (-clen % 4)
    if doc is None:
        raise ValueError("no JSON chunk")
    return doc, bin_len, len(data)


def accessor_bytes(acc):
    """Bytes an accessor stores, and how many of its elements it stores."""
    per = COMPONENTS[acc["type"]] * BYTES[acc["componentType"]]
    total, stored = 0, 0
    if "bufferView" in acc:
        total += acc["count"] * per
        stored = acc["count"]
    if "sparse" in acc:
        sp = acc["sparse"]
        total += sp["count"] * (BYTES[sp["indices"]["componentType"]] + per)
        stored = max(stored, sp["count"]) if "bufferView" in acc else sp["count"]
    return total, stored


def expected_names(config_path):
    with open(config_path, "r", encoding="utf-8") as fh:
        shapes = json.load(fh)["faces"]["shapes"]
    names = [("arkit", n) for n in shapes["arkit"]] + [("visemes", n) for n in shapes["visemes"]]
    for man, extra in shapes["extras"].items():
        names += [("extras." + man, n) for n in extra]
    return names


def budgets(config_path):
    with open(config_path, "r", encoding="utf-8") as fh:
        b = json.load(fh)["faces"]["budgets"]
    return {k: v["headPoints"] for k, v in b.items() if isinstance(v, dict) and "headPoints" in v}


def check(path, expected, budget_points):
    fails = []
    doc, bin_len, file_len = read_glb(path)
    accs = doc.get("accessors", [])
    meshes = doc.get("meshes", [])
    node_of_mesh = {n["mesh"]: n.get("name", "") for n in doc.get("nodes", []) if "mesh" in n}

    rows = []
    for mi, mesh in enumerate(meshes):
        points = triangles = 0
        n_targets = None
        cat = {"base": 0, "indices": 0, "target POSITION": 0, "target NORMAL": 0, "target other": 0}
        t_sparse = t_dense = t_empty = 0
        stored_pos = []
        for prim in mesh.get("primitives", []):
            if prim.get("mode", 4) != 4:
                fails.append("mesh %r has a primitive that is not triangles" % mesh.get("name"))
            pos = accs[prim["attributes"]["POSITION"]]
            points += pos["count"]
            for sem, ai in prim["attributes"].items():
                cat["base"] += accessor_bytes(accs[ai])[0]
            if "indices" in prim:
                triangles += accs[prim["indices"]]["count"] // 3
                cat["indices"] += accessor_bytes(accs[prim["indices"]])[0]
            else:
                triangles += pos["count"] // 3
            targets = prim.get("targets", [])
            if n_targets is None:
                n_targets = len(targets)
            elif n_targets != len(targets):
                fails.append("mesh %r: primitives disagree on the number of targets" % mesh.get("name"))
            for tgt in targets:
                if "POSITION" not in tgt:
                    fails.append("mesh %r: a target has no POSITION" % mesh.get("name"))
                for sem, ai in tgt.items():
                    acc = accs[ai]
                    nbytes, stored = accessor_bytes(acc)
                    key = "target " + sem if sem in ("POSITION", "NORMAL") else "target other"
                    cat[key] += nbytes
                    if acc["count"] != pos["count"]:
                        fails.append("mesh %r: a target accessor has %d elements, the mesh %d"
                                     % (mesh.get("name"), acc["count"], pos["count"]))
                    if "sparse" in acc:
                        t_sparse += 1
                    elif "bufferView" in acc:
                        t_dense += 1
                    else:
                        t_empty += 1
                    if sem == "POSITION":
                        stored_pos.append(stored if ("sparse" in acc or "bufferView" not in acc) else None)
        names = (mesh.get("extras") or {}).get("targetNames", [])
        n_targets = n_targets or 0
        if n_targets and len(names) != n_targets:
            fails.append("mesh %r: %d targets but %d targetNames" % (mesh.get("name"), n_targets, len(names)))
        if "weights" in mesh and len(mesh["weights"]) != n_targets:
            fails.append("mesh %r: %d weights for %d targets" % (mesh.get("name"), len(mesh["weights"]), n_targets))
        rows.append({"mesh": mesh.get("name", "mesh%d" % mi), "node": node_of_mesh.get(mi, ""),
                     "points": points, "triangles": triangles, "targets": n_targets, "names": names,
                     "bytes": cat, "target_accessors": {"sparse": t_sparse, "dense": t_dense, "empty": t_empty},
                     "stored_positions": stored_pos})

    head = next((r for r in rows if r["node"] == "head" or r["mesh"] == "head"), None)
    if head is None and rows:
        head = max(rows, key=lambda r: r["points"])
    if head is None:
        fails.append("no mesh in the file")
        head = {"mesh": "?", "points": 0, "triangles": 0, "targets": 0, "names": [], "bytes": {},
                "target_accessors": {}, "stored_positions": []}
    have = set(head["names"])
    missing = [(group, n) for group, n in expected if n not in have]
    for group, n in missing:
        fails.append("shape %r (%s) is missing from the head mesh" % (n, group))
    if len(have) != len(head["names"]):
        fails.append("the head mesh names a target twice")
    extra = [n for n in head["names"] if n not in {n for _, n in expected}]

    sparse_total = sum(1 for a in accs if "sparse" in a)
    share = None
    sp = [s for s in head["stored_positions"] if s is not None]
    if sp and head["points"]:
        share = sum(sp) / (len(sp) * head["points"])
    return {
        "file": os.path.basename(path), "bytes": file_len, "bin_bytes": bin_len,
        "generator": doc.get("asset", {}).get("generator", ""),
        "meshes": rows, "head": head, "accessors": len(accs), "sparse_accessors": sparse_total,
        "missing": missing, "not_in_config": extra, "budget_points": budget_points,
        "mean_share_stored": share, "fails": fails,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--config", required=True, help="path to config/showcase.json")
    ap.add_argument("--json", default=None, help="also write the full result here")
    ap.add_argument("--names", action="store_true", help="print every target name of the head")
    ap.add_argument("files", nargs="+", help=".glb files (or a folder of them)")
    a = ap.parse_args()

    expected = expected_names(a.config)
    budget = budgets(a.config)
    files = []
    for f in a.files:
        files += sorted(glob.glob(os.path.join(f, "*.glb"))) if os.path.isdir(f) else [f]
    if not files:
        print("FAIL: no .glb files given")
        return 1

    print("expecting %d shape names from %s (%s)" % (
        len(expected), a.config,
        ", ".join("%s %d" % (g, sum(1 for gg, _ in expected if gg == g))
                  for g in dict.fromkeys(g for g, _ in expected))))
    print("")
    print("| file | bytes | head points | budget | triangles (head) | points (all) | triangles (all) | morph targets (head) | names found | sparse accessors | all accessors | share of points stored per shape | result |")
    print("| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |")
    results, bad = [], 0
    for path in files:
        try:
            parts = os.path.basename(path).split(".")
            r = check(path, expected, next((budget[p] for p in parts if p in budget), None))
        except Exception as exc:                      # a broken file is a failure, not a crash
            r = {"file": os.path.basename(path), "fails": ["%s: %s" % (type(exc).__name__, exc)]}
            results.append(r)
            bad += 1
            print("| %s | - | - | - | - | - | - | - | - | - | - | - | FAIL |" % r["file"])
            continue
        results.append(r)
        h = r["head"]
        found = len(expected) - len(r["missing"])
        ok = not r["fails"]
        bad += 0 if ok else 1
        print("| %s | %d | %d | %s | %d | %d | %d | %d | %d of %d | %d | %d | %s | %s |" % (
            r["file"], r["bytes"], h["points"], r["budget_points"] if r["budget_points"] else "-",
            h["triangles"], sum(m["points"] for m in r["meshes"]), sum(m["triangles"] for m in r["meshes"]),
            h["targets"], found, len(expected), r["sparse_accessors"], r["accessors"],
            ("%.1f%%" % (100 * r["mean_share_stored"])) if r["mean_share_stored"] is not None else "100% (dense)",
            "PASS" if ok else "FAIL"))

    print("")
    print("Where the bytes go (head mesh), and the other meshes:")
    print("")
    print("| file | head base | head indices | head shape positions | head shape normals | other meshes: name points/targets |")
    print("| --- | ---: | ---: | ---: | ---: | --- |")
    for r in results:
        if "head" not in r:
            continue
        b = r["head"]["bytes"]
        others = ", ".join("%s %d/%d" % (m["node"] or m["mesh"], m["points"], m["targets"])
                           for m in r["meshes"] if m is not r["head"])
        print("| %s | %d | %d | %d | %d | %s |" % (r["file"], b.get("base", 0), b.get("indices", 0),
              b.get("target POSITION", 0), b.get("target NORMAL", 0), others))

    first = next((r for r in results if "head" in r), None)
    if first:
        print("")
        print("generator: %s" % first["generator"])
        if a.names:
            print("target names on the head of %s (%d):" % (first["file"], len(first["head"]["names"])))
            print("  " + ", ".join(first["head"]["names"]))
    for r in results:
        if r.get("not_in_config"):
            print("note: %s carries names that are not in the config: %s" % (r["file"], ", ".join(r["not_in_config"])))
    print("")
    for r in results:
        for line in r["fails"]:
            print("FAIL: %s: %s" % (r["file"], line))
    if a.json:
        with open(a.json, "w", encoding="utf-8") as fh:
            json.dump(results, fh, indent=1)
    if bad:
        print("FAIL: %d of %d files failed" % (bad, len(results)))
        return 1
    print("PASS: all %d files carry all %d shape names on the head" % (len(results), len(expected)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
