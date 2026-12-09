#!/usr/bin/env python3
"""far_pair_px_print.py <scratch worktree of the game> <pair folder one> <pair folder two> <tier> <work folder>

A print, no picture (lead's B4753): the far frame with the page playing the face itself (the engine's own night, preset
night.open, seed 2, stepped by the engine's own step to tick 3998; nothing of the men's state set by hand), drawn by
../far_frame.mjs as far_frame.sh draws it (the seat's eye, the mouth's point on px 625,520, lenses 13.3 and 70 degrees,
1280 by 720, shadows on, no cut) with each pair's head of the tier given to the page; for each lens the px whose greatest
channel differs by more than 8 (and more than 24) between the two pairs' stills, their box, the greatest difference and
the px that differ at all; and what the page says of Vince at the tick (each draw's back.json). Two draws at a time.
Nothing is placed and no file is changed."""
import hashlib, json, os, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); TOOL = os.path.join(os.path.dirname(HERE), "far_frame.mjs")
game, pa, pb, tier, work = sys.argv[1:6]
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
os.makedirs(work, exist_ok=True); subprocess.check_call(["cp", TOOL, os.path.join(game, "pipeline/mouth/far_frame.mjs")]); blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
procs = []
for name, folder in (("one", pa), ("two", pb)):
    o = os.path.join(work, name); os.makedirs(o, exist_ok=True)
    procs.append(subprocess.Popen(["node", "pipeline/mouth/far_frame.mjs", "--tier", tier, "--head", "%s/vince-head.%s.glb" % (folder, tier), "--seed", "2", "--tick", "3998", "--preset", "night.open", "--w", "1280", "--h", "720", "--from", "0,1.25,0.898", "--at", "625,520", "--fovs", "13.3,70", "--shadows", "on", "--cut", "none", "--out", o], cwd=game, stdout=open(os.path.join(work, name + ".log"), "w"), stderr=subprocess.STDOUT))
for q in procs: assert q.wait() == 0, "a draw fell over: no row goes out"
print("commit %s, %s; the game's commit %s; far_frame.mjs sha256 %s; headMirrored false" % (now, "zero +changes" if ch == 0 else "+%d changes" % ch, subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=game, text=True).strip(), hashlib.sha256(open(TOOL, "rb").read()).hexdigest()))
print("tier %s; one: %s blob %s; two: %s blob %s; night.open, seed 2, tick 3998, 1280 by 720" % (tier, pa, blob("%s/vince-head.%s.glb" % (pa, tier)), pb, blob("%s/vince-head.%s.glb" % (pb, tier))))
for name in ("one", "two"): print("%s, the page's word at the tick: %s" % (name, json.dumps(json.load(open(os.path.join(work, name, "%s.back.json" % tier))))[:1500]))
for fov in ("13.3", "70"):
    a, b = (np.asarray(Image.open(os.path.join(work, n, "vince_%s_cam%s.png" % (tier, fov))).convert("RGB")).astype(int) for n in ("one", "two")); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d > 8)
    print("lens %s: px over 8: %d; over 24: %d; box xyxy %s; the greatest difference %d; px that differ at all %d" % (fov, int((d > 8).sum()), int((d > 24).sum()), [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, int(d.max()), int((d > 0).sum())))
