"""Builds Donnie's two head files with the hair, fringe and brows of hair_build.py put in place of build_head.py's,
without editing build_head.py: its functions are swapped for mine in memory and its own build() is run, so the
files, the counts and the bytes are what the head's builder gets when he wires the same calls in.

    .tools/blender/blender --background --python pipeline/look/bench/donnie_hair/tools/try_build.py -- --out out/work/hair/build [--tiers film,rough] [--fresh]

The rest skin is read from out/work/donnie_head/core.npz (written by build_head.py) unless --fresh is given,
then build_head.py's own build_core is run.
"""
import json
import os
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../../.."))
sys.path.insert(0, os.path.join(ROOT, "pipeline/heads/donnie"))
import build_head as bh  # noqa: E402
import hair_build as hb  # noqa: E402


def arg(name, default=None):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return argv[argv.index(name) + 1] if name in argv else default


def flag(name):
    return "--" in sys.argv and name in sys.argv[sys.argv.index("--") + 1:]


def cached_core():
    z = np.load(os.path.join(ROOT, "out/work/donnie_head/core.npz"))
    rec = json.load(open(os.path.join(ROOT, "out/work/donnie_head/build_record.json")))
    names = [str(n) for n in z["names"]]
    polys = [tuple(int(i) for i in p if i >= 0) for p in z["polys"]]
    return dict(P=z["P"], part=z["part"].astype(object), polys=polys, eyeC=z["eyeC"], names=names,
                shapes={n: z["shapes"][k].astype(float) for k, n in enumerate(names)}, fitted=rec["fitted"])


def strand_picture(path, px=512):
    img, tint = hb.strand_picture(path, px)
    bh.STRAND_GAIN.update(hb.STRAND_GAIN)          # what hair_colour() multiplies the points' colour by
    return img, tint


his_lay_pieces = bh.lay_pieces


def lay_pieces(skin, spec, nu, nv):
    for nm in ("brow_L", "brow_R"):
        if spec is bh.D["pieces"][nm] and not flag("--his-brows"):
            V, F, puv = hb.build_brow(skin, nm, nu, nv)
            binds = []
            for p in V:
                hit, n, fi, dist = skin.nearest(p)
                binds.append(skin.bind(hit, fi))
            return V, F, binds, puv
    return his_lay_pieces(skin, spec, nu, nv)


def main():
    out = arg("--out", os.path.join(ROOT, "out/work/hair/build"))
    os.makedirs(out, exist_ok=True)
    bh.strand_picture = strand_picture
    bh.build_hair = hb.build_hair
    bh.build_fringe = hb.build_fringe
    bh.lay_pieces = lay_pieces
    t0 = time.time()
    core = bh.build_core(bh.load_template()) if flag("--fresh") else cached_core()
    record = dict(fitted=core["fitted"], names=len(core["names"]))
    for tier in arg("--tiers", "film,rough").split(","):
        t1 = time.time()
        bh.build(tier, out, core, record)
        print("TIER", tier, "seconds", round(time.time() - t1, 1))
    json.dump(dict(record, hairRecord=hb.RECORD), open(os.path.join(out, "build_record.json"), "w"), indent=1)
    print("TRY_BUILD", json.dumps({k: {q: record[k][q] for q in ("bytes", "blenderPoints", "trianglesByPart", "triangles")} for k in record if k in ("film", "rough")}))
    print("TRY_BUILD seconds", round(time.time() - t0, 1))


if __name__ == "__main__":
    main()
