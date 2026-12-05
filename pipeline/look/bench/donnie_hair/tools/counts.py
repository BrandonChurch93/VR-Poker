"""Counts of the hair, fringe and brows in the two head files try_build.py wrote, read from the files alone with
the head's own file_facts.py (imported, not copied), written to pipeline/look/bench/donnie_hair/counts.json.
pipeline/heads/donnie/hair.test.mjs reads that file and fails when a count is over the budget.

    python3 pipeline/look/bench/donnie_hair/tools/counts.py --build out/work/hair/<name> [--commit <hash>]
"""
import argparse
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../../.."))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--build", required=True); ap.add_argument("--commit", default="")
    a = ap.parse_args()
    out = dict(note="points and triangles as they are in the files (after the file's own splits), read by file_facts.py from the files try_build.py wrote",
               builtFrom=a.commit or subprocess.run(["git", "rev-parse", "--short=8", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip() + " plus the working tree")
    for tier in ("film", "rough"):
        f = os.path.join(a.build, f"donnie-head.{tier}.glb")
        d = json.loads(subprocess.run([sys.executable, os.path.join(ROOT, "pipeline/heads/donnie/file_facts.py"), f], capture_output=True, text=True, check=True).stdout)[0]
        parts = {}
        for name in ("hair", "fringe", "brow_L", "brow_R"):
            if name in d["byNode"]:
                parts[name] = dict(points=d["byNode"][name]["points"], triangles=d["byNode"][name]["triangles"])
            else:
                h = d["byNode"]["head"]
                parts[name] = dict(points=h["pointsByPart"][name], triangles=h["trianglesByPart"][name])
        out[tier] = dict(bytes=d["bytes"], draws=d["draws"], points=d["points"], triangles=d["triangles"], parts=parts,
                         pictures=d.get("pictures"))
    json.dump(out, open(os.path.join(ROOT, "pipeline/look/bench/donnie_hair/counts.json"), "w"), indent=1)
    print(json.dumps({t: {k: out[t][k] for k in ("bytes", "draws", "points", "triangles", "parts")} for t in ("film", "rough")}))


if __name__ == "__main__":
    main()
