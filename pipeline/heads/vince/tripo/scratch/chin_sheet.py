#!/usr/bin/env python3
"""chin_sheet.py <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <a COPY of F2's laugh> <a COPY of P2's
side cut> <out jpg> <out record json> <out key json, outside the tree> <work folder> <pair one> <pair two> <pair three>
                                                              (the copies not under references/approved; run from a clean commit)
ONE sheet by lot for blind readers (lead's B4738, B4714): the four rows of lot_sheet.sh (the laugh, each tier, at the
seat's eye through the 13.3 degree lens and through the seat's own 70 degree lens) and the two rows of
scratch/side_rest_print.py (the resting face from the side, each tier), three pairs of head files in every row.

THE DRAWS: as those two tools draw them, by the mouth's builder's drawer through the game's page and light: the laugh,
line C6.21, 60 ticks after its start, preset hand.before-draw, 1280 by 720, the eye 0,1.25,0.898 aimed at -0.827,1.26,0;
the rest from 0.9 m to his left (the eye -0.2556,1.3468,-0.6288 aimed at -0.8544,1.3199,0.0425, 29.44 degrees, 960 by
960). Two render processes at a time. A draw that falls over stops the tool: no sheet goes out.
THE PICTURE: at the left a copy of F2's laugh beside the laugh's rows and a copy of P2's side cut (its px x 52 to 332,
y 220 to 460, drawn twice as large, Lanczos) beside the side's rows. The 13.3 degree cells are the still's own px x 400
to 880, y 330 to 690, not scaled; the 70 degree cells the still's px x 560 to 720, y 300 to 420, each drawn 3 by 3
(nearest); the side's cells the still's own px x 40 to 600, y 440 to 920, not scaled. The laugh's four rows stand first,
their order by lot; then the side's two, their order by lot; in every row the three pairs' order by its own lot, from
the machine's own noise. If one pair would stand in the same cell in every row the lot is drawn again (B4714 (5)).
Under each cell its name (1a ... 6c) and nothing else. One JPEG write at quality 90. Which cell holds which pair goes
into the key file alone; the record names the pairs' blobs and goes into no commit that holds the picture.
READ beside it into the record: per kind of row, px whose greatest channel differs by more than 8 between pair one and
pair two, and between pair one and pair three, in the whole still and in the cell's cut."""
import hashlib, json, os, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
game, drawer, f2, p2, out, recp, keyp, work = sys.argv[1:9]; folders = [os.path.realpath(a) for a in sys.argv[9:12]]; names = ["p1", "p2", "p3"]; assert len(folders) == 3
for c in (f2, p2): assert "references/approved" not in os.path.realpath(c), "a copy lies under references/approved: copy it to /tmp first"
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
SIDE = "-0.2556,1.3468,-0.6288,-0.8544,1.3199,0.0425,29.44"; CUT = {"13.3": (400, 330, 880, 690, 1), "70": (560, 300, 720, 420, 3), "side": (40, 440, 600, 920, 1)}; P2CUT = (52, 220, 332, 460)
os.makedirs(work, exist_ok=True); subprocess.check_call(["cp", os.path.realpath(drawer), os.path.join(game, "pipeline/mouth/proofb29.mjs")]); sha = hashlib.sha256(open(drawer, "rb").read()).hexdigest(); gamec = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=game, text=True).strip()
for p, folder in zip(names, folders):
    for kind in ("13.3", "70", "side"):
        o = os.path.join(work, "%s.%s" % (p, kind)); os.makedirs(o, exist_ok=True); procs = []
        for t in ("film", "rough"):
            a = ["node", "pipeline/mouth/proofb29.mjs", "--man", "Vince", "--tiers", t, "--views", "cam", "--line", "C6.21", "--head", "%s/vince-head.%s.glb" % (folder, t), "--preset", "hand.before-draw", "--out", o]
            a += ["--faces", "rest", "--w", "960", "--h", "960", "--cam", SIDE] if kind == "side" else ["--faces", "laugh", "--ticks", "60", "--w", "1280", "--h", "720", "--cam", "0,1.25,0.898,-0.827,1.26,0,%s" % kind]
            procs.append(subprocess.Popen(a, cwd=game, stdout=open(os.path.join(work, "%s.%s.%s.log" % (p, kind, t)), "w"), stderr=subprocess.STDOUT))
        for q in procs: assert q.wait() == 0, "a draw fell over: no sheet goes out"
still = lambda p, kind, t: Image.open(os.path.join(work, "%s.%s" % (p, kind), "vince_%s_cam_rest.png" % t if kind == "side" else "vince_%s_cam_laugh_t60.png" % t)).convert("RGB")
blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
reads = {}
for kind in ("13.3", "70", "side"):
    for t in ("film", "rough"):
        A = [np.asarray(still(p, kind, t)).astype(int) for p in names]; x0, y0, x1, y1, _ = CUT[kind]; r = {}
        for nm, B in (("pairTwoAgainstPairOne", A[1]), ("pairThreeAgainstPairOne", A[2])):
            d = np.abs(B - A[0]).max(2) > 8; ys, xs = np.nonzero(d); r[nm] = {"pxOver8InTheWholeStill": int(d.sum()), "pxOver8InTheCut": int(d[y0:y1, x0:x1].sum()), "theirBoxXYXY": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if d.any() else None}
        reads["%s.%s" % (kind, t)] = r
ticks = {}
for p in names:
    for kind in ("13.3", "70"):
        for t in ("film", "rough"):
            f = os.path.join(work, "%s.%s" % (p, kind), "ticks.jsonl"); tk = [json.loads(l) for l in open(f) if "vince_%s_" % t in l] if os.path.exists(f) else []; ticks["%s.%s.%s" % (p, t, kind)] = tk[-1]["readBackTick"] if tk else None
rng = np.random.default_rng(int.from_bytes(os.urandom(8), "little")); lk = [(t, d) for t in ("film", "rough") for d in ("13.3", "70")]; draws = 0
while True:
    draws += 1; rows = [lk[i] for i in rng.permutation(4)] + [(("film", "rough")[i], "side") for i in rng.permutation(2)]; flips = [[names[i] for i in rng.permutation(3)] for _ in rows]
    if not any(all(f[c] == flips[0][c] for f in flips) for c in range(3)): break
font = next((ImageFont.truetype(f, 18) for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"] if os.path.exists(f)), ImageFont.load_default()); G, LAB, SW = 8, 26, 560
hs = [360 if k != "side" else 480 for _, k in rows]; ytop = [sum(h + LAB + G for h in hs[:i]) for i in range(6)]; H = ytop[5] + hs[5] + LAB; HL = ytop[3] + hs[3] + LAB
F = Image.open(f2).convert("RGB"); f2px = F.size; fw = min(F.width * HL // F.height, 960); F = F.resize((fw, F.height * fw // F.width), Image.LANCZOS); Q = Image.open(p2).convert("RGB"); p2px = Q.size; Q = Q.crop(P2CUT); Q = Q.resize((Q.width * 2, Q.height * 2), Image.LANCZOS); LW = max(fw, Q.width)
S = Image.new("RGB", (LW + 3 * (SW + G), H), (128, 128, 128)); S.paste(F, ((LW - fw) // 2, (HL - F.height) // 2)); S.paste(Q, ((LW - Q.width) // 2, ytop[4] + (H - ytop[4] - Q.height) // 2)); dr = ImageDraw.Draw(S); key = {}
for r, ((t, kind), flip) in enumerate(zip(rows, flips)):
    for c in range(3):
        x0, y0, x1, y1, k = CUT[kind]; im = still(flip[c], kind, t).crop((x0, y0, x1, y1))
        if k != 1: im = im.resize((im.width * k, im.height * k), Image.NEAREST)
        x = LW + G + c * (SW + G) + (SW - im.width) // 2; y = ytop[r]; S.paste(im, (x, y)); name = "%d%s" % (r + 1, "abc"[c]); dr.text((x + 4, y + im.height + 2), name, fill=(255, 255, 255), font=font)
        key[name] = {"pair": flip[c], "tier": t, "kind": "the rest from the side" if kind == "side" else "the laugh at %s degrees" % kind}
S.save(out, quality=90)
rec = {"what": "one sheet by lot of Vince's head for blind readers: three pairs of head files in every row; four rows of the laugh (each tier at 13.3 and at 70 degrees) beside a copy of F2's laugh, two rows of the rest from the side (each tier) beside a copy of P2's side cut; rows and cells by lot; the key is in no file of the tree",
       "commit": now, "changes": "zero +changes" if ch == 0 else "+%d changes" % ch, "headMirrored": False, "gamesCommit": gamec, "drawer": {"file": "the mouth's builder's proofb29.mjs, not in this tree", "sha256": sha},
       "stills": {"man": "Vince", "line": "C6.21", "preset": "hand.before-draw", "laugh": {"w": 1280, "h": 720, "from": [0, 1.25, 0.898], "aim": [-0.827, 1.26, 0], "uprightDeg": [13.3, 70], "ticksAfterItsStart": 60, "ticksReadBackFromThePage": sorted(set(v for v in ticks.values() if v is not None)), "stillsWithNoTickReadBack": sorted(k for k, v in ticks.items() if v is None), "blinkInIt": "UNKNOWN"},
                  "side": {"face": "rest", "w": 960, "h": 960, "cam": SIDE, "theEye": "0.9 m to his left along the head's own x axis as read at the laugh's still; the head's own facing in the resting face is not read: UNKNOWN"}},
       "cells": {"names": sorted(key), "13.3": "the still's own px, x 400 to 880, y 330 to 690, not scaled", "70": "the still's px x 560 to 720, y 300 to 420, each drawn 3 by 3 (nearest)", "side": "the still's own px x 40 to 600, y 440 to 920, not scaled", "lotsDrawnUntilNoPairStoodInOneCellInEveryRow": draws},
       "pairs": {n: {t: {"blob": blob("%s/vince-head.%s.glb" % (f, t)), "bytes": os.path.getsize("%s/vince-head.%s.glb" % (f, t))} for t in ("film", "rough")} for n, f in zip(names, folders)},
       "copyOfF2": {"sha256": hashlib.sha256(open(f2, "rb").read()).hexdigest(), "px": list(f2px), "drawn": [fw, F.height]}, "copyOfP2": {"sha256": hashlib.sha256(open(p2, "rb").read()).hexdigest(), "px": list(p2px), "cut": "x 52 to 332, y 220 to 460, drawn twice as large, Lanczos"},
       "reads": reads, "picture": {"file": os.path.basename(out), "bytes": os.path.getsize(out), "px": list(S.size), "sha256": hashlib.sha256(open(out, "rb").read()).hexdigest(), "jpegQuality": 90}}
json.dump(rec, open(recp, "w"), indent=1); json.dump({"picture": os.path.basename(out), "sha256": rec["picture"]["sha256"], "pairs": dict(zip(names, folders)), "cells": key}, open(keyp, "w"), indent=1)
print(json.dumps({"picture": rec["picture"], "changes": rec["changes"], "lots": draws, "ticks": rec["stills"]["laugh"]["ticksReadBackFromThePage"], "reads": reads}, indent=1))
