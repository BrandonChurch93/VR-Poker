#!/usr/bin/env python3
"""bite_side_print.py <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <pair folder> <json of
page_weights.mjs at the laugh's still, rough> <out jpg> <out record json> <work folder>

ONE print (lead's B4663 (3)): does the side that the triangles 1609 and 4110 of rough share (points 1863 and 1871, the
band under the lower lip) show in a drawn frame? Rough, close, with vince_toothpickBite at 1, in three faces, each
drawn as the file stands and with the bite's row of point 1863 lowered by 0.11 mm (y; the scratch move of Report 231,
which brings the angle across the side at the bite alone from 94.3 to 80.1 degrees), and the px whose greatest channel
differs by more than 8 between the two draws. A print: nothing here is placed and no file of the pair is changed.

THE FACES: "bite": the bite alone at 1. "laugh": every weight the page lays at the laugh's still (the json) and the bite
at 1 (the page itself lays no bite at that still: the json holds none). "speech": the viseme whose opening at the
lips' middle is tallest at 1 (printed, with every viseme's opening) and the bite at 1.
HOW A FACE IS DRAWN: the page moves points by the shapes' rows and keeps the stored normals (the files' shapes hold
places alone), so a file whose rest places are the laid places and whose shapes' rows are all 0 draws as the page draws
that face. Such a file is written to the work folder (same bytes' count; places and rows written where they stood)
and drawn through the game's page in the drawer's resting face, preset hand.before-draw, the close eye of the laugh's
still (0,1.25,0.898 on -0.827,1.26,0 at 13.3 degrees, 1280 by 720). The toothpick stands as the page lays it at rest.
THE MARK: a third file a face, drawn the same way, with points 1863 and 1871 pushed 3 mm out along the two triangles'
own normals; the px over 8 between it and the draw as it stands give the side's place in the still (their middle).
THE PICTURE: a row a face (bite, laugh, speech); cells a: as it stands, b: with the move, c: the px over 8 between a
and b in white on black. Each cell is the still's own px in a cut of 120 by 90 around the mark, each px drawn 4 by 4
(nearest). Ticks in the grey margin over and left of a cell point at the mark's column and row. One JPEG write at
quality 90.
"""
import hashlib, json, os, struct, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
game, drawer, pair, dump, out, recp, work = sys.argv[1:8]
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
TA, TB, PT, OTHER, MOVE_MM, BUMP_MM, CAM, W, H = 1609, 4110, 1863, 1871, 0.11, 3.0, "0,1.25,0.898,-0.827,1.26,0,13.3", 1280, 720
f = os.path.join(pair, "vince-head.rough.glb"); g = LT.load(f); P, T, tri = g["P"], g["T"], g["tri"]; pt = A.parts(g); assert {PT, OTHER} == set(tri[TA].tolist()) & set(tri[TB].tolist()), "the two triangles do not share that side"
unit = lambda v: v / np.linalg.norm(v); fn = lambda X, t: unit(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]])); ang = lambda X: float(np.degrees(np.arccos(np.clip(fn(X, tri[TA]) @ fn(X, tri[TB]), -1, 1))))
line = P[pt["line"]]; mid = (line[:, 0].min() + line[:, 0].max()) / 2; up = np.nonzero(pt["upLine"])[0]; lo = np.nonzero(pt["loLine"])[0]; up = up[np.abs(P[up, 0] - mid) < 0.005]; lo = lo[np.abs(P[lo, 0] - mid) < 0.005]
gap = lambda X: float((np.median(X[up, 1]) - np.median(X[lo, 1])) * 1000)
vis = {k: round(gap(A.lay(g, {k: 1.0})), 2) for k in T if k.startswith("viseme_")}; widest = max(vis, key=vis.get)
laugh = dict(json.load(open(dump))["shapes"]); assert "vince_toothpickBite" not in laugh
faces = {"bite": {"vince_toothpickBite": 1.0}, "laugh": {**laugh, "vince_toothpickBite": 1.0}, "speech": {widest: 1.0, "vince_toothpickBite": 1.0}}
print("the pair's rough: %s, %d B, git blob %s" % (f, os.path.getsize(f), subprocess.check_output(["git", "hash-object", f], text=True).strip()))
print("the opening at the lips' middle (upper line less lower line within 5 mm of the middle, mm) with each viseme alone at 1: %s; at rest %.2f; the widest: %s" % (json.dumps(vis), gap(P), widest))
raw0 = open(f, "rb").read(); jl = struct.unpack_from("<I", raw0, 12)[0]; G = json.loads(raw0[20:20 + jl]); b0 = 20 + jl + 8; pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
def span(ac):
    out = []
    if "bufferView" in ac: bv = G["bufferViews"][ac["bufferView"]]; assert ac["componentType"] == 5126 and not bv.get("byteStride"); out.append((b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0), ac["count"] * 12))
    if "sparse" in ac: sp = ac["sparse"]; bv = G["bufferViews"][sp["values"]["bufferView"]]; out.append((b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0), sp["count"] * 12))
    return out
def write(Q, dst):
    raw = bytearray(raw0); (o, n), = span(G["accessors"][pr["attributes"]["POSITION"]]); raw[o:o + n] = np.ascontiguousarray(Q, "<f4").tobytes()
    for t in pr["targets"]:
        for o, n in span(G["accessors"][t["POSITION"]]): raw[o:o + n] = bytes(n)
    open(dst, "wb").write(raw); assert len(raw) == len(raw0); back = LT.load(dst); assert np.abs(back["P"] - Q.astype("<f4")).max() == 0 and all(np.abs(v).max() == 0 for v in back["T"].values())
os.makedirs(work, exist_ok=True); subprocess.check_call(["cp", os.path.realpath(drawer), os.path.join(game, "pipeline/mouth/proofb29.mjs")]); sha = hashlib.sha256(open(drawer, "rb").read()).hexdigest(); gamec = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=game, text=True).strip()
jobs = []; reads = {}
for name, wts in faces.items():
    Q = A.lay(g, wts); M = Q.copy(); M[PT, 1] -= MOVE_MM / 1000; B = Q.copy(); nrm = unit(fn(Q, tri[TA]) + fn(Q, tri[TB])); B[PT] += nrm * BUMP_MM / 1000; B[OTHER] += nrm * BUMP_MM / 1000
    reads[name] = {"weights": {k: round(float(v), 4) for k, v in wts.items()}, "theAngleAcrossTheSideDeg": {"asItStands": round(ang(Q), 1), "withTheMove": round(ang(M), 1)}, "theSidesLengthMm": round(float(np.linalg.norm(Q[PT] - Q[OTHER]) * 1000), 2), "theTrianglesAreasMm2": [round(float(np.linalg.norm(np.cross(Q[t[1]] - Q[t[0]], Q[t[2]] - Q[t[0]])) / 2 * 1e6), 2) for t in (tri[TA], tri[TB])]}
    for kind, X in (("stand", Q), ("moved", M), ("mark", B)):
        d = os.path.join(work, "%s.%s" % (name, kind)); os.makedirs(d, exist_ok=True); write(X, os.path.join(d, "head.glb")); jobs.append(d)
for i in range(0, len(jobs), 2):
    procs = [subprocess.Popen(["node", "pipeline/mouth/proofb29.mjs", "--man", "Vince", "--tiers", "rough", "--views", "cam", "--faces", "rest", "--line", "C6.21", "--head", os.path.join(d, "head.glb"), "--preset", "hand.before-draw", "--w", str(W), "--h", str(H), "--cam", CAM, "--out", d], cwd=game, stdout=open(os.path.join(d, "log"), "w"), stderr=subprocess.STDOUT) for d in jobs[i:i + 2]]
    for q in procs: assert q.wait() == 0, "a draw fell over: no row goes out"
still = lambda name, kind: Image.open(os.path.join(work, "%s.%s" % (name, kind), "vince_rough_cam_rest.png")).convert("RGB")
CW, CHh, K, G_, LAB, MAR = 120, 90, 4, 8, 26, 12; font = next((ImageFont.truetype(x, 18) for x in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"] if os.path.exists(x)), ImageFont.load_default())
S = Image.new("RGB", (3 * (MAR + CW * K + G_), 3 * (MAR + CHh * K + LAB + G_)), (128, 128, 128)); dr = ImageDraw.Draw(S)
for r, name in enumerate(faces):
    a = np.asarray(still(name, "stand")).astype(int); b = np.asarray(still(name, "moved")).astype(int); m = np.asarray(still(name, "mark")).astype(int)
    dm = np.abs(a - m).max(2) > 8; assert dm.any(), "the mark shows in no px of the still: the side's place is not found"; ys, xs = np.nonzero(dm); cx, cy = int(round(xs.mean())), int(round(ys.mean()))
    d = np.abs(a - b).max(2); over = d > 8; oy, ox = np.nonzero(over); x0 = min(max(cx - CW // 2, 0), W - CW); y0 = min(max(cy - CHh // 2, 0), H - CHh)
    reads[name].update({"theMark": {"pxOver8AgainstTheDrawAsItStands": int(dm.sum()), "middleXY": [cx, cy], "boxXYXY": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]},
                        "pxOver8BetweenTheTwoDraws": int(over.sum()), "theirBoxXYXY": [int(ox.min()), int(oy.min()), int(ox.max()), int(oy.max())] if over.any() else None, "theGreatestChannelDifference": int(d.max()), "pxOver8InTheCut": int(over[y0:y0 + CHh, x0:x0 + CW].sum()),
                        "pxThatDifferAtAll": int((d > 0).sum()), "theCutXYXY": [x0, y0, x0 + CW, y0 + CHh]})
    cells = [Image.fromarray(a.astype(np.uint8)), Image.fromarray(b.astype(np.uint8)), Image.fromarray((over * 255).astype(np.uint8)).convert("RGB")]
    for c, im in enumerate(cells):
        im = im.crop((x0, y0, x0 + CW, y0 + CHh)).resize((CW * K, CHh * K), Image.NEAREST); X = c * (MAR + CW * K + G_) + MAR; Y = r * (MAR + CHh * K + LAB + G_) + MAR; S.paste(im, (X, Y))
        tx = X + (cx - x0) * K + K // 2; ty = Y + (cy - y0) * K + K // 2; dr.line([(tx, Y - MAR), (tx, Y - 2)], fill=(255, 255, 255), width=2); dr.line([(X - MAR, ty), (X - 2, ty)], fill=(255, 255, 255), width=2)
        dr.text((X + 4, Y + CHh * K + 2), "%d%s" % (r + 1, "abc"[c]), fill=(255, 255, 255), font=font)
    print("%s: %s" % (name, json.dumps(reads[name])))
S.save(out, quality=90)
rec = {"what": "rough, close, with vince_toothpickBite at 1 in three faces, drawn as the file stands and with the bite's row of point 1863 lowered by 0.11 mm; the px over 8 between the two draws (lead's B4663 (3)); a print, nothing placed",
       "commit": now, "changes": "zero +changes" if ch == 0 else "+%d changes" % ch, "headMirrored": False, "gamesCommit": gamec, "drawer": {"file": "the mouth's builder's proofb29.mjs, not in this tree", "sha256": sha},
       "theRough": {"blob": subprocess.check_output(["git", "hash-object", f], text=True).strip(), "bytes": os.path.getsize(f)}, "theSide": {"triangles": [TA, TB], "points": [PT, OTHER], "theMove": "the bite's row of point %d lowered by %.2f mm (y)" % (PT, MOVE_MM)},
       "still": {"man": "Vince", "face": "the drawer's rest on a file whose rest places are the laid face and whose shapes' rows are 0", "preset": "hand.before-draw", "line": "C6.21", "w": W, "h": H, "cam": CAM},
       "theOpeningWithEachVisemeAt1Mm": vis, "theWidestSpeechShape": widest, "faces": reads,
       "cells": {"rows": list(faces), "a": "as it stands", "b": "with the move", "c": "px over 8 between a and b, white on black", "cut": "120 by 90 px of the still around the mark, each px drawn 4 by 4 (nearest)"},
       "picture": {"file": os.path.basename(out), "bytes": os.path.getsize(out), "px": list(S.size), "jpegQuality": 90}}
json.dump(rec, open(recp, "w"), indent=1); print("picture: %s; %s; commit %s" % (json.dumps(rec["picture"]), rec["changes"], now))
