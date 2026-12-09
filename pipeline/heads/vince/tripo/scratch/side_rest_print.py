#!/usr/bin/env python3
"""side_rest_print.py <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <a COPY of P2's side cut, not under
references/approved> <pair one> <pair two> <out jpg> <out record json> <out key json, outside the tree> <work folder>

Two pairs of head files at rest from the side on both tiers beside a copy of P2 (lead's B4710 (2)): a print with one
picture, its cells by lot. Run from a clean commit; two render processes at a time.

THE EYE: 0.9 m to his left along the head's own x axis as page_weights.mjs read the head's place at the laugh's still
(the look is on the seat's eye in both faces; the head's own facing in the resting face is not read here), aimed at
the middle of the head file's box, 29.44 degrees upright, 960 by 960 px; the face is the drawer's "rest", preset
hand.before-draw, line C6.21, through the game's page and light.
THE PICTURE: at the left the copy of P2's side cut, its px x 52 to 332, y 220 to 460 drawn twice as large with the
Lanczos filter (560 by 480); then two rows, each one tier, each cell the still's own px x 40 to 600, y 440 to 920 of one
pair, not scaled. Rows and sides by lot from the machine's own noise; which cell holds which pair and tier goes into the
key file alone. One JPEG write at quality 90.
READ beside it, per tier: the px of the whole still and of the cut whose greatest channel differs by more than 8 between
the two pairs, and their box; and in the head's own shape, seen from the side (the greatest z of the showing skin within
30 mm of the middle, by 0.5 mm of height, the triangles sampled), how far pair two's outline stands forward of pair one's
by mm under the lower lips' line.
"""
import hashlib, json, os, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
game, drawer, p2, pa, pb, out, recp, keyp, work = sys.argv[1:10]
assert "references/approved" not in os.path.realpath(p2), "the copy lies under references/approved: copy it to /tmp first"
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
CAM = "-0.2556,1.3468,-0.6288,-0.8544,1.3199,0.0425,29.44"; WH = 960; CUT = (40, 440, 600, 920); P2CUT = (52, 220, 332, 460); pairs = {"p1": os.path.realpath(pa), "p2": os.path.realpath(pb)}
os.makedirs(work, exist_ok=True); subprocess.check_call(["cp", os.path.realpath(drawer), os.path.join(game, "pipeline/mouth/proofb29.mjs")]); sha = hashlib.sha256(open(drawer, "rb").read()).hexdigest(); gamec = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=game, text=True).strip()
for p, folder in pairs.items():
    procs = []
    for t in ("film", "rough"):
        o = os.path.join(work, p); os.makedirs(o, exist_ok=True)
        procs.append(subprocess.Popen(["node", "pipeline/mouth/proofb29.mjs", "--man", "Vince", "--tiers", t, "--views", "cam", "--faces", "rest", "--line", "C6.21", "--head", "%s/vince-head.%s.glb" % (folder, t), "--preset", "hand.before-draw", "--w", str(WH), "--h", str(WH), "--cam", CAM, "--out", o], cwd=game, stdout=open(os.path.join(work, "%s.%s.log" % (p, t)), "w"), stderr=subprocess.STDOUT))
    for q in procs: assert q.wait() == 0, "a draw fell over: no row goes out"
still = lambda p, t: Image.open(os.path.join(work, p, "vince_%s_cam_rest.png" % t)).convert("RGB")
blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
# the reads
reads = {}
for t in ("film", "rough"):
    a = np.asarray(still("p1", t)).astype(int); b = np.asarray(still("p2", t)).astype(int); d = np.abs(a - b).max(2) > 8; ys, xs = np.nonzero(d); c = d[CUT[1]:CUT[3], CUT[0]:CUT[2]]
    r = {"pxOver8InTheWholeStill": int(d.sum()), "theirBoxXYXY": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if d.any() else None, "pxOver8InTheCut": int(c.sum()), "pxOver8OutsideTheCut": int(d.sum() - c.sum())}
    prof = {}
    for p, folder in pairs.items():
        g = LT.load("%s/vince-head.%s.glb" % (folder, t)); P = g["P"] * 1000; tri = g["tri"]; part = g["part"]; pt = A.parts(g); sk = tri[(part[tri] == 0).all(1) & ~pt["sb"][tri].any(1)]
        u = np.linspace(0, 1, 9); bc = np.array([(i, j, 1 - i - j) for i in u for j in u if i + j <= 1 + 1e-9]); S = (P[sk][:, None, :, :] * bc[None, :, :, None]).sum(2).reshape(-1, 3); S = S[np.abs(S[:, 0]) <= 30]
        lo = P[pt["loLine"]]; y0 = float(lo[np.abs(lo[:, 0]) < 3, 1].min()); k = np.floor((y0 - S[:, 1]) / 0.5).astype(int); ok = (k >= 0) & (k < 120); z = np.full(120, -1e9); np.maximum.at(z, k[ok], S[ok, 2]); prof[p] = z
    dz = prof["p2"] - prof["p1"]; has = (prof["p1"] > -1e8) & (prof["p2"] > -1e8); mv = has & (np.abs(dz) > 0.005)
    r["theOutlineFromTheSide"] = {"read": "the greatest z of the showing skin within 30 mm of the middle, by 0.5 mm of height under the lower lips' line (0 to 60 mm), pair two less pair one, mm", "greatestForwardMm": round(float(dz[has].max()), 3), "atMmUnderTheLine": round(float(np.argmax(np.where(has, dz, -1e9)) * 0.5 + 0.25), 2), "greatestBackMm": round(float(dz[has].min()), 3), "movedFromToMmUnderTheLine": [round(float(np.nonzero(mv)[0].min() * 0.5), 1), round(float(np.nonzero(mv)[0].max() * 0.5 + 0.5), 1)] if mv.any() else None,
                                  "byFiveMm": [[int(m), round(float(dz[int(m * 2)]), 3)] for m in range(0, 60, 5) if has[int(m * 2)]], "pxAMmAtTheHead": round(WH / (2 * 0.9 * np.tan(np.radians(29.44 / 2)) * 1000), 3)}
    reads[t] = r
# the picture
rng = np.random.default_rng(int.from_bytes(os.urandom(8), "little")); tiers = [("film", "rough")[i] for i in rng.permutation(2)]; flips = [[("p1", "p2")[i] for i in rng.permutation(2)] for _ in range(2)]
F = Image.open(p2).convert("RGB"); fsz = F.size; F = F.crop(P2CUT); F = F.resize((F.width * 2, F.height * 2), Image.LANCZOS); CW, CH, G, LAB = CUT[2] - CUT[0], CUT[3] - CUT[1], 8, 26; H = 2 * (CH + LAB) + G
S = Image.new("RGB", (F.width + 2 * (CW + G), H), (128, 128, 128)); S.paste(F, (0, (H - F.height) // 2)); dr = ImageDraw.Draw(S); font = next((ImageFont.truetype(f, 18) for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"] if os.path.exists(f)), ImageFont.load_default()); key = {}
for r, (t, flip) in enumerate(zip(tiers, flips)):
    for c in range(2):
        x = F.width + G + c * (CW + G); y = r * (CH + LAB + G); S.paste(still(flip[c], t).crop(CUT), (x, y)); name = "%d%s" % (r + 1, "ab"[c]); dr.text((x + 4, y + CH + 2), name, fill=(255, 255, 255), font=font); key[name] = {"pair": flip[c], "tier": t}
S.save(out, quality=90)
rec = {"what": "two pairs of Vince's head files at rest from the side, both tiers, beside a copy of P2's side cut; cells by lot; the key is in no file of the tree (lead's B4710 (2))",
       "commit": now, "changes": "zero +changes" if ch == 0 else "+%d changes" % ch, "headMirrored": False, "gamesCommit": gamec, "drawer": {"file": "the mouth's builder's proofb29.mjs, not in this tree", "sha256": sha},
       "still": {"man": "Vince", "face": "rest", "line": "C6.21", "preset": "hand.before-draw", "w": WH, "h": WH, "cam": CAM, "theEye": "0.9 m to his left along the head's own x axis as read at the laugh's still; the head's own facing in the resting face is not read: UNKNOWN"},
       "cells": {"names": sorted(key), "cut": "the still's own px x %d to %d, y %d to %d, not scaled" % (CUT[0], CUT[2], CUT[1], CUT[3])},
       "pairs": {p: {t: {"blob": blob("%s/vince-head.%s.glb" % (f, t)), "bytes": os.path.getsize("%s/vince-head.%s.glb" % (f, t))} for t in ("film", "rough")} for p, f in pairs.items()},
       "copyOfP2": {"sha256": hashlib.sha256(open(p2, "rb").read()).hexdigest(), "px": list(fsz), "cut": "x %d to %d, y %d to %d, drawn twice as large, Lanczos" % (P2CUT[0], P2CUT[2], P2CUT[1], P2CUT[3])},
       "reads": reads, "picture": {"file": os.path.basename(out), "bytes": os.path.getsize(out), "px": list(S.size), "jpegQuality": 90}}
json.dump(rec, open(recp, "w"), indent=1); json.dump({"picture": os.path.basename(out), "pairs": pairs, "cells": key}, open(keyp, "w"), indent=1)
print(json.dumps({"picture": rec["picture"], "changes": rec["changes"], "reads": reads}, indent=1))
