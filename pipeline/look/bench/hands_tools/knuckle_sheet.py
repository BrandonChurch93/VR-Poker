"""THE KNUCKLES' OUTLINE AT A PINCHED CHIP (ruling B1088, 3): what the teeth in the rough hand's outline are.

For the two chip frames of the stretch set on the rough tier (run_views.ts --only stretch) and the clay as posed
(stretch_dump.mts, rough and film), one row a hand, the knuckles' stretch of the frame cut out at 3x, three times:
  1. plain;
  2. with the 60 edges of the rough clay that the grip makes longest drawn red, and the edges that lie on the rough
     mesh's own upper outline drawn blue, a white dot at each of their ends;
  3. with the rough mesh's upper outline drawn blue and the film mesh's, in the same pose, drawn green.
The upper outline of a mesh: in each column of the frame the highest place any of its edges reaches. The knuckles'
stretch: the columns where the rough outline lies in the top 22 in 100 of the hand's height on the frame.

  python3 pipeline/look/bench/hands_tools/knuckle_sheet.py --raw out/work/stretch --dumps <folder of stretch_dump.mts> \
      --out <sheet.jpg> [--hands public/models/hands] [--film-dumps <folder>] [--film-hands <folder>]

Prints and writes beside the sheet (<sheet>.json) for each hand: the 60's lengths and the bones at their ends, how
many lie at the thumb and how many on the fingers pass a finger's first bone whole (one end over 0.3 on the wrist,
the other over half on the finger's middle bone); the outline's edges, its corners, and how far the rough outline
lies under the film's. No number is read from the frame's pixels.
"""
import argparse, json, os, sys
import numpy as np
from collections import Counter
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "hands_intake"))
from glb import Glb
from rig import mesh_of

W, H = 2720, 1530


def camera(rec):
    c = rec["camera"]; eye = np.array(c["place"]); fwd = np.array(c["aim"]) - eye; fwd /= np.linalg.norm(fwd)
    right = np.cross(fwd, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, fwd); focal = H / 2 / np.tan(np.radians(c["fov"]) / 2)
    def px(p):
        d = p - eye; z = d @ fwd
        return np.c_[W / 2 + (d @ right) / z * focal, H / 2 - (d @ up) / z * focal]
    return px


def edges_of(F):
    E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    return np.unique(np.sort(E, axis=1), axis=0)


def envelope(P2, E, x0, x1):
    """The least y of the edges in each column x0..x1-1 (the upper outline) and which edge gives it."""
    env = np.full(x1 - x0, np.inf); who = np.full(x1 - x0, -1)
    for k, (p, q) in enumerate(zip(P2[E[:, 0]], P2[E[:, 1]])):
        lo, hi = (p, q) if p[0] <= q[0] else (q, p)
        i0 = max(int(np.ceil(lo[0])), x0); i1 = min(int(np.floor(hi[0])), x1 - 1)
        if i1 < i0: continue
        xs = np.arange(i0, i1 + 1); ys = lo[1] + (hi[1] - lo[1]) * ((xs - lo[0]) / max(hi[0] - lo[0], 1e-9))
        j = xs - x0; better = ys < env[j]; env[j[better]] = ys[better]; who[j[better]] = k
    return env, who


def clay(hands, dumps, side, tier, grip="chip"):
    m = mesh_of(Glb(f"{hands}/{side}-hand.{tier}.glb"), f"{side}_hand_mesh" if tier == "rough" else f"{side}_hand_clay_mesh"); n = len(m["P"])
    posed = np.fromfile(f"{dumps}/{grip}_{side}_{tier}.posed.f32", dtype=np.float32).reshape(-1, 3)[:n].astype(float)
    F = m["F"]
    if "PART" in m: F = F[(m["PART"][F] == 0).all(axis=1)]
    return m, posed, edges_of(F), json.load(open(f"{dumps}/{grip}_{side}_{tier}.bones.json"))


a = argparse.ArgumentParser()
a.add_argument("--raw", default="out/work/stretch"); a.add_argument("--dumps", required=True); a.add_argument("--out", required=True)
a.add_argument("--hands", default="public/models/hands"); a.add_argument("--film-dumps", default=""); a.add_argument("--film-hands", default="")
a = a.parse_args()
short = lambda b: b.replace("-finger", "").replace("-phalanx", "").replace("metacarpal", "meta").replace("proximal", "first").replace("intermediate", "middle")
rows, rep = [], {}
for side in ("left", "right"):
    rec = json.load(open(f"{a.raw}/stretch_chip_{side}_rough.png.record.json")); px = camera(rec)
    im = Image.open(f"{a.raw}/stretch_chip_{side}_rough.png").convert("RGB")
    m, posed, E, bones = clay(a.hands, a.dumps, side, "rough"); bind = m["P"]; P2 = px(posed); n = len(bind)
    mf, posedf, Ef, _ = clay(a.film_hands or a.hands, a.film_dumps or a.dumps, side, "film"); P2f = px(posedf)
    lb = np.linalg.norm(bind[E[:, 0]] - bind[E[:, 1]], axis=1) * 1000; lp = np.linalg.norm(posed[E[:, 0]] - posed[E[:, 1]], axis=1) * 1000; st = lp - lb
    top = np.argsort(-st)[:60]
    Wd = np.zeros((n, len(bones)))
    for c in range(4): np.add.at(Wd, (np.arange(n), m["J"][:, c].astype(int)), m["W"][:, c])
    thumb = [i for i, b in enumerate(bones) if b.startswith("thumb")]; mid = [i for i, b in enumerate(bones) if "intermediate" in b]; wrist = bones.index("wrist")
    dom = lambda i: short(bones[int(np.argmax(Wd[i]))])
    at_thumb = np.array([max(Wd[x, thumb].sum(), Wd[y, thumb].sum()) > 0.5 for x, y in E[top]]); fin = top[~at_thumb]
    whole = int(sum(max(Wd[x, mid].sum(), Wd[y, mid].sum()) > 0.5 and max(Wd[x, wrist], Wd[y, wrist]) > 0.3 for x, y in E[fin]))
    used = np.unique(E); x0, x1 = int(P2[used, 0].min()) + 5, int(P2[used, 0].max()) - 5; y0, y1 = P2[used, 1].min(), P2[used, 1].max()
    env, who = envelope(P2, E, x0, x1); kn = np.flatnonzero(env < y0 + 0.22 * (y1 - y0)); c0, c1 = x0 + int(kn.min()), x0 + int(kn.max()) + 1
    env, who = envelope(P2, E, c0, c1); envf, _ = envelope(P2f, Ef, c0, c1); cols = np.arange(c0, c1)
    oi = np.unique(who); oi = oi[oi >= 0]
    # the outline's corners: where it passes from one edge to another and turns by over 20 degrees
    ends = set(E[fin].ravel().tolist()); corners = on_long = 0
    for c in np.flatnonzero(np.diff(who) != 0):
        p, q = who[c], who[c + 1]
        if p < 0 or q < 0: continue
        d1 = P2[E[p][1]] - P2[E[p][0]]; d2 = P2[E[q][1]] - P2[E[q][0]]
        d1 = -d1 if d1[0] < 0 else d1; d2 = -d2 if d2[0] < 0 else d2
        if abs(np.degrees(np.arctan2(d1[1], d1[0]) - np.arctan2(d2[1], d2[0]))) > 20:
            corners += 1; on_long += bool((set(E[p].tolist()) | set(E[q].tolist())) & ends)
    lf = np.linalg.norm(mf["P"][Ef[:, 0]] - mf["P"][Ef[:, 1]], axis=1) * 1000
    under = env - envf
    rep[side] = {
        "frame": f"stretch_chip_{side}_rough.png", "frameCommit": rec.get("commit"), "columns": [int(c0), int(c1 - 1)],
        "roughClay": {"edges": int(len(E)), "inTheFileMm": {"median": round(float(np.median(lb)), 2), "p95": round(float(np.quantile(lb, 0.95)), 2), "most": round(float(lb.max()), 2), "over10": int((lb > 10).sum())}},
        "filmClay": {"edges": int(len(Ef)), "inTheFileMm": {"median": round(float(np.median(lf)), 2), "p95": round(float(np.quantile(lf, 0.95)), 2), "most": round(float(lf.max()), 2), "over10": int((lf > 10).sum())}},
        "the60Longest": {"longerMm": [round(float(st[top[-1]]), 2), round(float(st[top[0]]), 2)], "atTheThumb": int(at_thumb.sum()), "onTheFingers": int(len(fin)), "ofThosePassAFirstBoneWhole": whole,
                         "theFingersOnesInTheFileMm": [round(float(lb[fin].min()), 2), round(float(np.median(lb[fin])), 2), round(float(lb[fin].max()), 2)] if len(fin) else None,
                         "theFingersOnesPosedMm": [round(float(lp[fin].min()), 2), round(float(np.median(lp[fin])), 2), round(float(lp[fin].max()), 2)] if len(fin) else None,
                         "onTheOutline": int(len(set(top.tolist()) & set(oi.tolist()))), "byTheBonesAtTheirEnds": dict(Counter(" | ".join(sorted((dom(x), dom(y)))) for x, y in E[top]).most_common())},
        "outline": {"edges": int(len(oi)), "longerByOver2Mm": int((st[oi] > 2).sum()), "longerByOver5Mm": int((st[oi] > 5).sum()), "mostLongerMm": round(float(st[oi].max()), 2),
                    "inTheFileMm": {"median": round(float(np.median(lb[oi])), 2), "most": round(float(lb[oi].max()), 2)}, "posedMm": {"median": round(float(np.median(lp[oi])), 2), "most": round(float(lp[oi].max()), 2)},
                    "cornersOver20Deg": corners, "ofThoseAtAnEndOfOneOfTheFingersLongest": on_long},
        "roughOutlineUnderTheFilmsPx": {"mean": round(float(under.mean()), 1), "most": round(float(under.max()), 1), "columnsOver4": int((under > 4).sum()), "ofColumns": int(len(under))},
        "pxAMm": round(float(np.median(np.linalg.norm(P2[E[oi, 0]] - P2[E[oi, 1]], axis=1) / np.maximum(lp[oi], 1e-6))), 2),
    }
    box = (c0 - 25, int(min(env.min(), envf.min())) - 25, c1 + 25, int(env.max()) + 110); S = 3
    plain = im.crop(box).resize(((box[2] - box[0]) * S, (box[3] - box[1]) * S), Image.LANCZOS)
    tr = lambda p: ((p[0] - box[0]) * S, (p[1] - box[1]) * S)
    marked = plain.copy(); d = ImageDraw.Draw(marked)
    for k in oi: d.line([tr(P2[E[k][0]]), tr(P2[E[k][1]])], fill=(0, 90, 255), width=3)
    for k in top: d.line([tr(P2[E[k][0]]), tr(P2[E[k][1]])], fill=(255, 0, 40), width=3)
    for k in oi:
        for v in E[k]: x, y = tr(P2[v]); d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(255, 255, 255), outline=(0, 0, 0))
    lines = plain.copy(); d = ImageDraw.Draw(lines)
    d.line([tr((x, y)) for x, y in zip(cols, env)], fill=(0, 90, 255), width=3); d.line([tr((x, y)) for x, y in zip(cols, envf)], fill=(0, 200, 60), width=3)
    row = Image.new("RGB", (plain.size[0] * 3 + 20, plain.size[1]), (20, 20, 20))
    for i, t in enumerate((plain, marked, lines)): row.paste(t, (i * (plain.size[0] + 10), 0))
    rows.append(row)
sheet = Image.new("RGB", (max(r.size[0] for r in rows), sum(r.size[1] for r in rows) + 10), (20, 20, 20)); y = 0
for r in rows: sheet.paste(r, (0, y)); y += r.size[1] + 10
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
sheet.save(a.out, quality=90); json.dump(rep, open(a.out + ".json", "w"), indent=1)
for side, r in rep.items():
    t = r["the60Longest"]; o = r["outline"]; u = r["roughOutlineUnderTheFilmsPx"]
    print(f"[knuckles] {side}: the 60 longest {t['longerMm'][0]} to {t['longerMm'][1]} mm longer: {t['atTheThumb']} at the thumb, {t['onTheFingers']} on the fingers ({t['ofThosePassAFirstBoneWhole']} pass a first bone whole; in the file {t['theFingersOnesInTheFileMm']} mm least, median, most); "
          f"outline: {o['edges']} edges, {o['longerByOver2Mm']} longer by over 2 mm, {o['cornersOver20Deg']} corners over 20 degrees, {o['ofThoseAtAnEndOfOneOfTheFingersLongest']} of them at an end of one of the fingers' longest; the rough outline under the film's: mean {u['mean']} px, most {u['most']} px ({r['pxAMm']} px a mm); "
          f"edges over 10 mm long in the file: rough {r['roughClay']['inTheFileMm']['over10']} of {r['roughClay']['edges']}, film {r['filmClay']['inTheFileMm']['over10']} of {r['filmClay']['edges']}")
print(f"[knuckles] {a.out}: {sheet.size[0]}x{sheet.size[1]}, {os.path.getsize(a.out) / 1e6:.2f} MB")
