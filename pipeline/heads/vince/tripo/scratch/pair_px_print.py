#!/usr/bin/env python3
"""pair_px_print.py <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <pair folder one> <pair folder two>
<tier> <faces, e.g. rest,laugh> <cam fx,fy,fz,ax,ay,az,fov> <w> <h> <work folder>

A print, no picture: both pairs' heads of one tier drawn through the game's own page in the drawer's own faces (the page
lays each face's weights itself, the stick as the page seats it), preset hand.before-draw, line C6.21, and for each face
the px whose greatest channel differs by more than 8 (and by more than 24) between the two pairs' stills, their box, the
greatest difference and the px that differ at all. Two draws at a time. Nothing is placed and no file is changed."""
import hashlib, json, os, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__))
game, drawer, pa, pb, tier, faces, cam, w, h, work = sys.argv[1:11]
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
os.makedirs(work, exist_ok=True); subprocess.check_call(["cp", os.path.realpath(drawer), os.path.join(game, "pipeline/mouth/proofb29.mjs")]); blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
procs = []
for name, folder in (("one", pa), ("two", pb)):
    o = os.path.join(work, name); os.makedirs(o, exist_ok=True)
    procs.append(subprocess.Popen(["node", "pipeline/mouth/proofb29.mjs", "--man", "Vince", "--tiers", tier, "--views", "cam", "--faces", faces, "--line", "C6.21", "--head", "%s/vince-head.%s.glb" % (folder, tier), "--preset", "hand.before-draw", "--w", w, "--h", h, "--cam", cam, "--out", o], cwd=game, stdout=open(os.path.join(work, name + ".log"), "w"), stderr=subprocess.STDOUT))
for q in procs: assert q.wait() == 0, "a draw fell over: no row goes out"
print("commit %s, %s; the game's commit %s; drawer sha256 %s; headMirrored false" % (now, "zero +changes" if ch == 0 else "+%d changes" % ch, subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=game, text=True).strip(), hashlib.sha256(open(drawer, "rb").read()).hexdigest()))
print("tier %s; one: %s blob %s; two: %s blob %s; cam %s, %s by %s" % (tier, pa, blob("%s/vince-head.%s.glb" % (pa, tier)), pb, blob("%s/vince-head.%s.glb" % (pb, tier)), cam, w, h))
for face in faces.split(","):
    a, b = (np.asarray(Image.open(os.path.join(work, n, "vince_%s_cam_%s.png" % (tier, face))).convert("RGB")).astype(int) for n in ("one", "two")); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d > 8)
    print("%s: px over 8: %d; over 24: %d; box xyxy %s; the greatest difference %d; px that differ at all %d" % (face, int((d > 8).sum()), int((d > 24).sum()), [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, int(d.max()), int((d > 0).sum())))
