#!/usr/bin/env python3
"""The pins and the sizes that hold the hand files, beside their limits, and the sleeve's rings as the files carry them.

Reads public/models/hands/*.glb, build.film.json, build.rough.json and config/showcase.json; draws nothing, writes nothing.

    python3 pipeline/look/bench/hands_tools/hand_pins.py [--rows V0]

What it prints, each line a number read from a file beside the limit a test or the config holds:
  * each file's bytes beside the hosted file's limit (config repo.hostedFileMaxMb) and what build.<tier>.json says;
  * each tier's triangles; the rough pair beside the ruled share (tests/hands.pbr-and-budget.test.ts, 30,000);
  * the sleeve's normal picture's bytes beside tests/hands.denim-weave.test.ts NORMAL_BYTES_MOST;
  * whether the left and right rough files carry the same bytes for each picture (tests/hands.sheets.test.ts);
  * the cloth's rings from 15 cm up: the ring's own points and the end cap's told apart by the triangles (a cap's
    point lies only in triangles that lie wholly on the end), each ring's v and how far it varies round the arm,
    and the sense v goes in between neighbouring rings.
With --rows V0 (a picture v in the model's source, 0 at the wrist's edge and 1 at the strip's far end): the sleeve's
colour picture's row at v = 1 beside its row at V0, column by column: what a seam between the two would show.
"""
import hashlib, io, json, os, struct, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
HANDS = os.path.join(ROOT, "public/models/hands")
NORMAL_BYTES_MOST = {"film": 1_100_000, "rough": 700_000}
ROUGH_SHARE_TRIS = 30_000


def load(path):
    b = open(path, "rb").read()
    jl = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    bin_ = b[20 + jl + 8:]

    def acc(i):
        a = j["accessors"][i]
        bv = j["bufferViews"][a["bufferView"]]
        n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        dt = {5126: "<f4", 5123: "<u2", 5125: "<u4", 5121: "u1"}[a["componentType"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        st = bv.get("byteStride")
        if st and st != np.dtype(dt).itemsize * n:
            return np.stack([np.frombuffer(bin_, dt, n, off + k * st) for k in range(a["count"])])
        return np.frombuffer(bin_, dt, a["count"] * n, off).reshape(a["count"], n)

    def image(name):
        im = next(i for i in j["images"] if i.get("name") == name)
        bv = j["bufferViews"][im["bufferView"]]
        return bin_[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]

    return j, acc, image, len(b)


def cloth_of(j, acc):
    """The cloth's points, picture places and triangles: the denim's mesh on film, the part 1 of the one mesh on rough."""
    for m in j["meshes"]:
        if "shadow" in m["name"]:
            continue
        for p in m["primitives"]:
            at = p["attributes"]
            mat = j["materials"][p["material"]]["name"]
            part = acc(at["_PART"])[:, 0] if "_PART" in at else None
            if part is None and "denim" not in mat:
                continue
            P, UV, idx = acc(at["POSITION"]), acc(at["TEXCOORD_0"]), acc(p["indices"])[:, 0].reshape(-1, 3)
            cloth = (np.round(part) == 1) if part is not None else np.ones(len(P), bool)
            if cloth.sum() < 100:
                continue
            return P, UV, idx[cloth[idx].all(1)], cloth
    raise SystemExit("no cloth found")


def rings_of(path):
    """[(z mm, points, mean v, v's span round the arm)] from 15 cm up, and the cap's points' count and v span."""
    j, acc, _, _ = load(path)
    P, UV, tris, cloth = cloth_of(j, acc)
    ax = int(np.argmax(P[cloth].max(0) - P[cloth].min(0)))
    z = np.abs(P[:, ax])
    end = z[cloth].max()
    at_end = z > end - 1e-4
    # a cap's point: every triangle it lies in lies wholly on the end
    below = np.zeros(len(P), bool)
    part_below = tris[~at_end[tris].all(1)]
    below[part_below.reshape(-1)] = True
    cap = cloth & at_end & ~below
    ring_pts = cloth & ~cap
    out = []
    zs = np.round(z * 1000).astype(int)
    # the same place with two picture places (a seam's ring) is read as two rings, the lower side first
    for zz in sorted(set(zs[ring_pts & (z >= 0.15)])):
        sel = np.where(ring_pts & (zs == zz))[0]
        vs = UV[sel, 1]
        order = np.sort(vs)
        gaps = np.diff(order)
        if len(gaps) and gaps.max() > 0.05 and len(sel) % 2 == 0 and abs(np.argmax(gaps) + 1 - len(sel) / 2) < 1:
            cut = order[np.argmax(gaps)]
            a, b = sel[vs <= cut], sel[vs > cut]
            # which side is the lower: the one whose points share triangles with lower rings
            lower_a = (z[tris[np.isin(tris, a).any(1)]].min(1) < zz / 1000 - 1e-3).any()
            for s in ((a, b) if lower_a else (b, a)):
                out.append((zz, len(s), float(UV[s, 1].mean()), float(np.ptp(UV[s, 1]))))
        else:
            out.append((zz, len(sel), float(vs.mean()), float(np.ptp(vs))))
    return out, int(cap.sum()), (float(UV[cap, 1].min()), float(UV[cap, 1].max())) if cap.any() else (float("nan"),) * 2


def main():
    cfg = json.load(open(os.path.join(ROOT, "config/showcase.json")))
    limit = cfg["repo"]["hostedFileMaxMb"] * 1024 * 1024
    print(f"the hosted file's limit: {cfg['repo']['hostedFileMaxMb']} MB = {limit:,} bytes (config repo.hostedFileMaxMb, the same as budgets.site.largestFileMb)")
    sheets = {}
    for tier in ("film", "rough"):
        build = {h["side"]: h for h in json.load(open(os.path.join(HANDS, f"build.{tier}.json")))["hands"]}
        tris_sum = 0
        for side in ("left", "right"):
            path = os.path.join(HANDS, f"{side}-hand.{tier}.glb")
            j, acc, image, size = load(path)
            b = build[side]
            tris_sum += b["totalTris"]
            normal = "denim_normal" if tier == "film" else "rough_sheet_normal"
            nb = len(image(normal))
            print(f"{side}-hand.{tier}.glb: {size:,} bytes, {limit - size:,} under the limit; build.{tier}.json says {b['bytes']:,} ({'the same' if b['bytes'] == size else 'NOT the same'}); "
                  f"triangles {b['totalTris']:,}; {normal} {nb:,} bytes beside {NORMAL_BYTES_MOST[tier]:,} ({NORMAL_BYTES_MOST[tier] - nb:,} to spare)")
            sheets[(tier, side)] = {i.get("name"): hashlib.sha256(image(i.get("name"))).hexdigest() for i in j["images"]}
        if tier == "rough":
            shared = [n for n in sheets[("rough", "right")] if n in sheets[("rough", "left")]]
            same = all(sheets[("rough", "left")][n] == sheets[("rough", "right")][n] for n in shared)
            print(f"rough pair: {tris_sum:,} triangles beside the ruled share {ROUGH_SHARE_TRIS:,} ({ROUGH_SHARE_TRIS - tris_sum:,} to spare before the watch's face is counted once more); "
                  f"left and right carry {'the same' if same else 'NOT the same'} bytes for each of the {len(shared)} sheets both hold")
    for tier in ("film", "rough"):
        for side in ("right", "left"):
            rings, caps, capv = rings_of(os.path.join(HANDS, f"{side}-hand.{tier}.glb"))
            # a doubled ring's two sides are two rings; the step between them is not a span
            pairs = [(a, b) for a, b in zip(rings, rings[1:]) if (a[0] >= 185 or b[0] > 185) and a[0] != b[0]]
            senses = [np.sign(round(b[2] - a[2], 4)) for a, b in pairs]
            turns = [f"{a[0]} to {b[0]} mm" for a, b in pairs]
            doubled = [int(b[0]) for a, b in zip(rings, rings[1:]) if a[0] == b[0]]
            first = senses[0] if senses else 0
            against = [t for t, s in zip(turns, senses) if s != first]
            print(f"{side} {tier}: {len(rings)} rings from 15 cm; " + " | ".join(f"{r[0]}: {r[1]}, v {r[2]:.3f}" + (f" (round the arm {r[3]:.3f})" if r[3] > 5e-4 else "") for r in rings)[:1400])
            print(f"   the end's cap: {caps} points of its own, v {capv[0]:.3f} to {capv[1]:.3f}; the end ring's own v varies by {rings[-1][3]:.4f} round the arm; "
                  f"doubled rings at {doubled} mm; from the 19 cm ring up, {len(senses)} spans, {len(against)} against the first's sense" + (f": {against[0]} to {against[-1].split(' to ')[1]}" if against else ""))
    if "--rows" in sys.argv:
        from PIL import Image
        v0 = float(sys.argv[sys.argv.index("--rows") + 1])
        for tier in ("film", "rough"):
            j, acc, image, _ = load(os.path.join(HANDS, f"right-hand.{tier}.glb"))
            im = np.asarray(Image.open(io.BytesIO(image("denim_color" if tier == "film" else "rough_sheet_colour"))).convert("RGB")).astype(float)
            if tier == "rough":
                # the cloth's own part of the one sheet: where its points' picture places lie
                _, UV, _, cloth = cloth_of(j, acc)
                x0, x1 = round(UV[cloth, 0].min() * im.shape[1]), round(UV[cloth, 0].max() * im.shape[1])
                y0, y1 = round(UV[cloth, 1].min() * im.shape[0]), round(UV[cloth, 1].max() * im.shape[0])
                im = im[y0:y1, x0:x1]
            L = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
            n = L.shape[0]
            band = max(2, round(n * 3 / 134))  # three ribs' spacings of rows
            top = L[0:band].mean(0)  # v = 1 is the picture's first row
            r0 = int(round((1.0 - v0) * n))
            low = L[r0 - band:r0].mean(0)  # the rows just above v0
            k = max(3, n // 16)
            ker = np.ones(k) / k
            smooth = lambda a: np.convolve(np.concatenate([a[-k:], a, a[:k]]), ker, "same")[k:-k]
            d = smooth(top) - smooth(low)
            print(f"{tier}: the sleeve's colour picture {L.shape[1]}x{n}; rows of three ribs at v 1 mean {top.mean():.1f} of 255, just above v {v0:.4f} mean {low.mean():.1f}; "
                  f"the step between them, smoothed over a sixteenth of the way round: mean {d.mean():+.1f}, from {d.min():+.1f} to {d.max():+.1f}, rms {np.sqrt((d * d).mean()):.1f}; "
                  f"the picture's own rows (three ribs each, the whole strip above the band) stand {np.std([L[i:i + band].mean() for i in range(0, int(n * 0.78), band)]):.1f} apart (std)")


if __name__ == "__main__":
    main()
