#!/usr/bin/env python3
# c223.py <print limit> <label> <path regex>
# B7026 (2), by file, no start, NO FETCH: the two wordings of Mail 552 read on the OTHER builder's kept results of corner_pit.py
# (branch agent/head-donnie-second as my main clone holds it). Each result keeps, for the 60 px of his box, the DARK px one by one
# (theDarkPx: at, lum, kind) and the count of px by kind. It keeps no px that is not dark, and none outside the box.
#   wording one: dark px of the mouth's piece outward of the corner point's column (picture right: x over it; picture left: x under it)
#   wording two: dark px of the mouth's piece outward of the outermost DARK hollow px of the box (the hollow is the mouth's piece 5)
# READ ONLY. It writes its print to /tmp/l99/c223.<label>.full.txt and nothing else. Nothing deleted. It meets nothing.
import json
import os
import re
import subprocess
import sys

L = int(sys.argv[1]); LABEL = sys.argv[2]; A = sys.argv[3]
D = "/tmp/l99"; M = "/home/user/workspace/vr-poker"; R = "origin/agent/head-donnie-second"
ENV = dict(os.environ, GIT_NO_LAZY_FETCH="1")
out = []


def G(args):
    p = subprocess.run(["timeout", "20", "git", "-C", M] + args, capture_output=True, env=ENV)
    if p.returncode not in (0, 1):
        out.append("   git %s: rc %d" % (" ".join(args[:2]), p.returncode))
    return p.stdout


def short(k):
    return {"the mouth's piece 5": "hollow", "the mouth's piece 4": "gums", "the head's skin": "skin"}.get(k, k.replace("the mouth's ", ""))


def tally(cells):
    t = {}
    for c in cells:
        t[short(c["kind"])] = t.get(short(c["kind"]), 0) + 1
    return " ".join("%s %d" % kv for kv in sorted(t.items())) or "-"


cm = G(["rev-parse", "-q", "--verify", R + "^{commit}"]).decode().strip()
out.append("c223 %s: the ref %s at %s as my clone holds it. Order of a line: file, still, side." % (A, R, cm[:8]))
paths = []
for ln in G(["ls-tree", "-r", cm]).decode(errors="replace").splitlines():
    head, _, path = ln.partition("\t")
    f = head.split()
    if len(f) == 3 and f[1] == "blob" and re.search(A, path, re.I):
        paths.append((f[2], path))
out.append("files that match %d" % len(paths))
red1 = []; red2 = []; sides = 0
for sha, path in paths:
    if subprocess.run(["timeout", "20", "git", "-C", M, "cat-file", "-e", sha], env=ENV, capture_output=True).returncode != 0:
        out.append("%s: NOT HELD" % path); continue
    try:
        d = json.loads(G(["cat-file", "-p", sha]).decode(errors="replace"))
    except Exception as e:
        out.append("%s: NOT JSON %s" % (path, str(e)[:120])); continue
    name = path.split("/")[-1]
    out.append("%s (blob %s; dark is Lum under %s)" % (path.replace("pipeline/heads/donnie/tripo/", ""), sha[:10], d.get("darkIsLumUnder")))
    for sname, s in (d.get("stills") or {}).items():
        rd = s.get("reading") or (s if "pictureRight" in s else {})
        sh = (s.get("face") or {}).get("shapes") or {}
        jaw = sh.get("jawOpen", 0)
        hd = str((s.get("headFileRead") or s.get("head") or {}).get("sha256"))[:8]
        for side in ("pictureRight", "pictureLeft"):
            e = rd.get(side)
            if not e or "theDarkPx" not in e:
                out.append("   %s %s: no px kept one by one" % (sname, side)); continue
            sides += 1
            col = int(round(e["cornerPx"][0])); sgn = 1 if side == "pictureRight" else -1
            piece = [c for c in e["theDarkPx"] if c["kind"].startswith("the mouth's piece")]
            w1 = [c for c in piece if (c["at"][0] - col) * sgn > 0]
            hol = [c["at"][0] for c in piece if c["kind"] == "the mouth's piece 5"]
            hall = (e.get("pxByKind") or {}).get("the mouth's piece 5", 0)
            if hol:
                edge = max(hol) if sgn > 0 else min(hol)
                w2 = [c for c in piece if (c["at"][0] - edge) * sgn > 0]
                w2s = "%d (%s), the outermost dark hollow px in column %d" % (len(w2), tally(w2), edge)
            else:
                w2 = []
                w2s = "none to count from, no dark hollow px in the box"
            if w1:
                red1.append("%s %s %s: %d" % (name, sname, side, len(w1)))
            if w2:
                red2.append("%s %s %s: %d" % (name, sname, side, len(w2)))
            out.append("   %s %s: head %s, jawOpen %s; corner px %s, column %d, box %s; dark of the piece %d (%s); hollow px of the box %d, of them not dark %d" % (
                sname, side, hd, jaw, e["cornerPx"], col, e.get("box"), len(piece), tally(piece), hall, hall - len(hol)))
            out.append("      WORDING ONE %d (%s)%s; WORDING TWO %s%s" % (
                len(w1), tally(w1), (" at " + " ".join("%d,%d" % tuple(c["at"]) for c in w1[:12])) if w1 else "", w2s,
                (" at " + " ".join("%d,%d" % tuple(c["at"]) for c in w2[:12])) if w2 else ""))
out.append("sides read %d. WORDING ONE over 0 on %d: %s" % (sides, len(red1), "; ".join(red1) or "none"))
out.append("WORDING TWO over 0 on %d: %s" % (len(red2), "; ".join(red2) or "none"))
out.append("These are HIS results at HIS camera on the head files of their day, in his box alone. None is a reading of my row. It meets nothing.")
out.append("Read only. No fetch. Nothing started. Nothing deleted.")
out.append("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;")
out.append("   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw.")
O = "%s/c223.%s.full.txt" % (D, re.sub(r"[^A-Za-z0-9._]", "_", LABEL)[:60])
with open(O, "w") as fh:
    fh.write("\n".join(out) + "\n")
for t in out[:L]:
    print(t[:330])
print("(%d lines left out of %d; limit %d)" % (max(0, len(out) - L), len(out), L))
