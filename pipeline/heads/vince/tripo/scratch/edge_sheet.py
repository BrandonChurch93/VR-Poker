#!/usr/bin/env python3
"""edge_sheet.py <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <a COPY of F2's laugh> <out jpg>
<out record json> <out key json, outside the tree> <work folder> <rough file one> <rough file two>
                                                              (the copy not under references/approved; run from a clean commit)
ONE sheet by lot for blind readers (lead's B4831 (2), B4714): two rough head files of Vince's, two cells a row, six rows:
the laugh at the seat's eye through the 13.3 degree lens, through a 26.3 degree lens and through the seat's own 70
degree lens; the resting face at 13.3; one spoken frame at 13.3; and a null row (the laugh at 13.3 once more with ONE of
the two files in both cells, which of them by lot).

THE DRAWS: the laugh and the rest by the mouth's builder's drawer through the game's page and light (line C6.21, the
laugh 60 ticks after its start, preset hand.before-draw, 1280 by 720, the eye 0,1.25,0.898 aimed at -0.827,1.26,0).
The spoken frame by this folder's far_frame.mjs: the engine's own night (preset night.open, seed 2) stepped by the
engine's own step to tick 3998, where Vince is 13 ticks into his line D5.08; nothing of his state is set by hand; the
eye is the seat's, aimed so that his mouth's point falls on px 625,520. Two render processes at a time. A draw that
falls over stops the tool: no sheet goes out.
THE PICTURE: at the left a copy of F2's laugh. The 13.3 degree cells are the still's own px x 400 to 880, y 330 to 690,
not scaled; the 26.3 degree cells the still's px x 520 to 760, y 345 to 525, each drawn 2 by 2 (nearest); the 70 degree
cells the still's px x 560 to 720, y 300 to 420, each drawn 3 by 3 (nearest). The six rows' order by lot; in every row
the two files' order by its own lot, from the machine's own noise. If one file would stand in the same cell in every
one of the five rows that hold both, the lot is drawn again (B4714 (5)). Under each cell its name (1a ... 6b) and
nothing else. One JPEG write at quality 90. Which cell holds which file goes into the key file alone; the record names
the files' blobs and goes into no commit that holds the picture.
READ beside it into the record: per kind of row, px whose greatest channel differs by more than 8 between the two
files' stills, in the whole still and in the cell's cut."""
import hashlib, json, os, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
game, drawer, f2, out, recp, keyp, work = sys.argv[1:8]; files = [os.path.realpath(a) for a in sys.argv[8:10]]; names = ["f1", "f2"]; assert len(files) == 2
assert "references/approved" not in os.path.realpath(f2), "the copy lies under references/approved: copy it to /tmp first"
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
EYE = "0,1.25,0.898"; AIM = "-0.827,1.26,0"; SEED, TICK, AT = 2, 3998, "625,520"
KINDS = {"laugh13.3": ("the laugh at 13.3 degrees", (400, 330, 880, 690), 1), "laugh26.3": ("the laugh at 26.3 degrees", (520, 345, 760, 525), 2), "laugh70": ("the laugh from the seat at 70 degrees", (560, 300, 720, 420), 3),
         "rest13.3": ("the resting face at 13.3 degrees", (400, 330, 880, 690), 1), "spoken13.3": ("a spoken frame at 13.3 degrees", (400, 330, 880, 690), 1)}
os.makedirs(work, exist_ok=True); subprocess.check_call(["cp", os.path.realpath(drawer), os.path.join(game, "pipeline/mouth/proofb29.mjs")]); subprocess.check_call(["cp", os.path.join(HERE, "far_frame.mjs"), os.path.join(game, "pipeline/mouth/far_frame.mjs")])
sha = hashlib.sha256(open(drawer, "rb").read()).hexdigest(); shaf = hashlib.sha256(open(os.path.join(HERE, "far_frame.mjs"), "rb").read()).hexdigest(); gamec = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=game, text=True).strip()
for kind in KINDS:
    procs = []
    for n, f in zip(names, files):
        o = os.path.join(work, "%s.%s" % (n, kind)); os.makedirs(o, exist_ok=True)
        if kind.startswith("spoken"): a = ["node", "pipeline/mouth/far_frame.mjs", "--tier", "rough", "--head", f, "--seed", str(SEED), "--tick", str(TICK), "--preset", "night.open", "--w", "1280", "--h", "720", "--from", EYE, "--at", AT, "--fovs", "13.3", "--out", o]
        else:
            deg = kind.replace("laugh", "").replace("rest", ""); a = ["node", "pipeline/mouth/proofb29.mjs", "--man", "Vince", "--tiers", "rough", "--views", "cam", "--line", "C6.21", "--head", f, "--preset", "hand.before-draw", "--w", "1280", "--h", "720", "--cam", "%s,%s,%s" % (EYE, AIM, deg), "--out", o]
            a += ["--faces", "rest"] if kind.startswith("rest") else ["--faces", "laugh", "--ticks", "60"]
        procs.append(subprocess.Popen(a, cwd=game, stdout=open(os.path.join(work, "%s.%s.log" % (n, kind)), "w"), stderr=subprocess.STDOUT))
    for q in procs: assert q.wait() == 0, "a draw fell over: no sheet goes out"
FILE = lambda kind: "vince_rough_cam13.3.png" if kind.startswith("spoken") else "vince_rough_cam_rest.png" if kind.startswith("rest") else "vince_rough_cam_laugh_t60.png"
still = lambda n, kind: Image.open(os.path.join(work, "%s.%s" % (n, kind), FILE(kind))).convert("RGB")
blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
reads = {}; backs = {}
for kind, (_, (x0, y0, x1, y1), _k) in KINDS.items():
    A, B = [np.asarray(still(n, kind)).astype(int) for n in names]; d = np.abs(B - A).max(2) > 8; ys, xs = np.nonzero(d)
    reads[kind] = {"pxOver8InTheWholeStill": int(d.sum()), "pxOver8InTheCut": int(d[y0:y1, x0:x1].sum()), "theirBoxXYXY": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if d.any() else None, "theGreatest": int(np.abs(B - A).max())}
for n in names:
    b = json.load(open(os.path.join(work, "%s.spoken13.3" % n, "rough.back.json"))); backs[n] = {k: b.get(k) for k in ("tick", "seed", "lineId", "lineSince", "lineUntil", "action", "aim", "mouthPointFallsAtPx")}
    tk = [json.loads(l) for l in open(os.path.join(work, "%s.laugh13.3" % n, "ticks.jsonl"))]; backs[n]["laughTickReadBack"] = tk[-1]["readBackTick"] if tk else None
rng = np.random.default_rng(int.from_bytes(os.urandom(8), "little")); kinds = list(KINDS) + ["null"]; draws = 0
while True:
    draws += 1; rows = [kinds[i] for i in rng.permutation(6)]; flips = [[names[i] for i in rng.permutation(2)] for _ in rows]; nul = names[int(rng.integers(2))]
    both = [f for k, f in zip(rows, flips) if k != "null"]
    if not all(f[0] == both[0][0] for f in both): break
font = next((ImageFont.truetype(f, 18) for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"] if os.path.exists(f)), ImageFont.load_default()); G, LAB, CW, CH = 8, 26, 480, 360
H = 6 * (CH + LAB) + 5 * G; F = Image.open(f2).convert("RGB"); f2px = F.size; fw = 840; F = F.resize((fw, F.height * fw // F.width), Image.LANCZOS)
S = Image.new("RGB", (fw + 2 * (CW + G), H), (128, 128, 128)); S.paste(F, (0, (H - F.height) // 2)); dr = ImageDraw.Draw(S); key = {}
for r, (kind, flip) in enumerate(zip(rows, flips)):
    for c in range(2):
        k0 = "laugh13.3" if kind == "null" else kind; who = nul if kind == "null" else flip[c]; what, cut, k = KINDS[k0]; im = still(who, k0).crop(cut)
        if k != 1: im = im.resize((im.width * k, im.height * k), Image.NEAREST)
        assert im.size == (CW, CH); x = fw + G + c * (CW + G); y = r * (CH + LAB + G); S.paste(im, (x, y)); name = "%d%s" % (r + 1, "ab"[c]); dr.text((x + 4, y + CH + 2), name, fill=(255, 255, 255), font=font)
        key[name] = {"file": who, "row": "the null row: " + what + ", one file in both cells" if kind == "null" else what}
S.save(out, quality=90)
rec = {"what": "one sheet by lot of Vince's rough head for blind readers (lead's B4831 (2)): two rough files, two cells a row; the laugh at 13.3, 26.3 and 70 degrees, the rest at 13.3, one spoken frame at 13.3, a null row; a copy of F2's laugh at the left; rows and cells by lot; the key is in no file of the tree",
       "commit": now, "changes": "zero +changes" if ch == 0 else "+%d changes" % ch, "headMirrored": False, "gamesCommit": gamec, "drawers": {"proofb29.mjs": {"file": "the mouth's builder's, not in this tree", "sha256": sha}, "far_frame.mjs": {"file": "pipeline/heads/vince/tripo/far_frame.mjs", "sha256": shaf}},
       "stills": {"man": "Vince", "tier": "rough", "w": 1280, "h": 720, "eye": [0, 1.25, 0.898], "laughAndRest": {"line": "C6.21", "preset": "hand.before-draw", "aim": [-0.827, 1.26, 0], "laughTicksAfterItsStart": 60, "blinkInIt": "UNKNOWN"},
                  "spoken": {"preset": "night.open", "seed": SEED, "tick": TICK, "steppedByTheEnginesOwnStep": True, "mouthPointLaidAtPx": AT, "jawOpenReadBackFromThePage": "UNKNOWN: the page gives no shape back", "blinkInIt": "UNKNOWN"}, "readBackPerFile": backs},
       "cells": {"names": sorted(key), "scaling": {k: "the still's px x %d to %d, y %d to %d, %s" % (c[0], c[2], c[1], c[3], "not scaled" if m == 1 else "each drawn %d by %d (nearest)" % (m, m)) for k, (_, c, m) in KINDS.items()}, "lotsDrawnUntilNoFileStoodInOneCellInEveryRowThatHoldsBoth": draws},
       "files": {n: {"blob": blob(f), "bytes": os.path.getsize(f), "path": f} for n, f in zip(names, files)},
       "copyOfF2": {"sha256": hashlib.sha256(open(f2, "rb").read()).hexdigest(), "px": list(f2px), "drawn": [fw, F.height], "how": "Lanczos"},
       "reads": reads, "picture": {"file": os.path.basename(out), "bytes": os.path.getsize(out), "px": list(S.size), "sha256": hashlib.sha256(open(out, "rb").read()).hexdigest(), "jpegQuality": 90}}
json.dump(rec, open(recp, "w"), indent=1); json.dump({"picture": os.path.basename(out), "sha256": rec["picture"]["sha256"], "files": dict(zip(names, files)), "cells": key}, open(keyp, "w"), indent=1)
print(json.dumps({"picture": rec["picture"], "changes": rec["changes"], "lots": draws, "readBack": backs, "reads": reads}, indent=1))
