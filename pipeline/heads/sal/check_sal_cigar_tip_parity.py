#!/usr/bin/env python3
"""B1425 (2a) gate: verify Sal film & rough cigar tip parity (< 0.000001 m) and talk motion (> 0.005 m)."""
from __future__ import annotations
import json, struct, sys
from pathlib import Path
import numpy as np


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack("<I", raw[12:16])[0]
    gltf = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    bstart = 20 + jlen + 8
    return gltf, raw[bstart:]


def read_cigar_info(path: Path):
    gltf, _ = load_glb(path)
    for nd in gltf["nodes"]:
        if nd.get("name") == "cigar":
            t = np.array(nd.get("translation", [0.0, 0.0, 0.0]), dtype=np.float64)
            rm = nd.get("extras", {}).get("rideM", {})
            return t, rm
    raise RuntimeError(f"cigar node not found in {path}")


def main() -> int:
    repo = Path(__file__).resolve().parents[3]
    film = Path(sys.argv[1]) if len(sys.argv) > 1 else repo / "public/models/sal/sal-head.film.glb"
    rough = Path(sys.argv[2]) if len(sys.argv) > 2 else repo / "public/models/sal/sal-head.rough.glb"

    tf, rmf = read_cigar_info(film)
    tr, rmr = read_cigar_info(rough)

    rest_diff = float(np.linalg.norm(tf - tr))
    keys = sorted(set(rmf.keys()) | set(rmr.keys()))
    max_ride_diff = 0.0
    worst_key = ""
    for k in keys:
        vf = np.array(rmf.get(k, [0.0, 0.0, 0.0]), dtype=np.float64)
        vr = np.array(rmr.get(k, [0.0, 0.0, 0.0]), dtype=np.float64)
        d = float(np.linalg.norm(vf - vr))
        if d > max_ride_diff:
            max_ride_diff = d
            worst_key = k

    # smokecaption.test.ts talk pose: jawOpen=0.6, mouthFunnel=0.3
    def talk_disp(rm):
        v = 0.6 * np.array(rm.get("jawOpen", [0, 0, 0]), dtype=np.float64) + 0.3 * np.array(
            rm.get("mouthFunnel", [0, 0, 0]), dtype=np.float64
        )
        return float(np.linalg.norm(v))

    talk_f = talk_disp(rmf)
    talk_r = talk_disp(rmr)

    ok = (
        rest_diff < 1e-6
        and max_ride_diff < 1e-6
        and talk_f > 0.005
        and talk_r > 0.005
    )
    print(
        f"cigarTip parity: rest_diff={rest_diff:.9f} m (<1e-6), "
        f"max_rideM_diff={max_ride_diff:.9f} m (key={worst_key!r}, <1e-6), "
        f"talk_disp film={talk_f:.6f} m rough={talk_r:.6f} m (>0.005) -> {'PASS' if ok else 'FAIL'}"
    )
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
