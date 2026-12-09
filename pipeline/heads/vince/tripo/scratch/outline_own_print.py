#!/usr/bin/env python3
"""outline_own_print.py <commit before the cut> <commit before the mend> <work of the pair before> <work of a trial> [<work of a trial> ...]
The print of outline_px.py's mend (lead's B5015 (1): it reads the head's own px alone). For each trial's work folder
(the parts' stills of both tiers under paint/), against the pair before, both outlines are read four times: by the
tool as it stood before the cut (its own cut, from x 400), by the tool as it stood before the mend (its own cut, from
x 300), and by the tool of this commit under both cuts (OUTLINE_CUT for the old one). The two older tools are taken
from git by their commits and run unchanged. A row's state is MET when it reads no more than the bar's 2.0 px. Every
row whose state differs between before and after the mend under the same cut is named at the end. No bar moves.
Trial folders whose two stills are the same bytes as an earlier folder's are read once and named beside it."""
import hashlib, json, os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); TOOL = "pipeline/heads/vince/tripo/outline_px.py"; OLD = "400,330,880,690"; NEW = "300,330,880,690"
git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True, check=True).stdout
c_cut, c_mend, before = sys.argv[1:4]; trials = sys.argv[4:]; commit = git("rev-parse", "HEAD").strip(); dirty = git("status", "--porcelain").strip(); tmp = tempfile.mkdtemp(dir="/dev/shm")
sha = lambda p: hashlib.sha1(open(p, "rb").read()).hexdigest()[:10]; stills = lambda w: tuple(sha("%s/paint/vince_%s_cam_laugh.png" % (w, t)) for t in ("film", "rough"))
tools = []
for nm, c, cut in (("before the cut", c_cut, None), ("before the mend", c_mend, None), ("mended, cut from x 400", None, OLD), ("mended, cut from x 300", None, NEW)):
    p = os.path.join(HERE, "..", "outline_px.py")
    if c: p = os.path.join(tmp, "outline_px.%s.py" % c[:8]); open(p, "w").write(git("show", "%s:%s" % (git("rev-parse", c).strip(), TOOL)))
    tools.append((nm, p, cut, git("rev-parse", c).strip() if c else commit))
print("outline_own_print.py at %s, %s, headMirrored false" % (commit, "zero +changes" if not dirty else "+changes"))
for nm, p, cut, c in tools: print("  the tool %-24s: outline_px.py of %s, blob %s%s" % (nm, c, hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest(), ", OUTLINE_CUT=" + cut if cut else ""))
print("the pair before: %s, stills film %s rough %s (the first 10 of each file's sha1)" % ((before,) + stills(before)))
seen = {}; changed = []
for w in trials:
    k = stills(w)
    if k in seen: print("\n%s: the same two stills as %s; not read again" % (w, seen[k])); continue
    seen[k] = w; print("\nthe trial: %s, stills film %s rough %s%s" % (w, k[0], k[1], "; the same bytes as the pair before's" if k == stills(before) else "")); R = []
    for nm, p, cut, c in tools:
        out = os.path.join(tmp, "o.json"); env = dict(os.environ, PYTHONDONTWRITEBYTECODE="1"); env.pop("OUTLINE_CUT", None)
        if cut: env["OUTLINE_CUT"] = cut
        r = subprocess.run([sys.executable, "-B", p, before, w, out, commit, "0" if not dirty else "1"], capture_output=True, text=True, env=env); assert r.returncode == 0, r.stderr[-600:]; R.append(json.load(open(out)))
    for t in ("film", "rough"):
        for o in ("allTheSkinAgainstTheMouthsParts", "theSkinBeforeTheLine"):
            v = [r["rows"][t][o] for r in R]; st = ["MET" if x["shiftPx"] is not None and x["shiftPx"] <= 2.0 else "NOT MET" for x in v]
            print("  %-5s %-32s cut from x 400: %7s px %-7s -> %7s px %-7s | cut from x 300: %7s px %-7s -> %7s px %-7s | px of the opening before and after, cut from x 300: %s -> %s" % (t, o, v[0]["shiftPx"], st[0], v[2]["shiftPx"], st[2], v[1]["shiftPx"], st[1], v[3]["shiftPx"], st[3], v[1].get("pxOfTheOpeningBeforeAndAfter", v[1].get("pxBeforeAndAfter")), v[3].get("pxOfTheOpeningBeforeAndAfter", v[3].get("pxBeforeAndAfter"))))
            for a, b, cn in ((0, 2, "x 400"), (1, 3, "x 300")):
                if st[a] != st[b]: changed.append("%s | %s %s, cut from %s: %s px %s -> %s px %s" % (w, t, o, cn, v[a]["shiftPx"], st[a], v[b]["shiftPx"], st[b]))
        for i, cn in ((2, "x 400"), (3, "x 300")):
            for s, d in R[i]["theHeadsOwnPxAlone"]["leftOut"][t].items(): print("        left out, cut from %s, %s: %d px %s, box %s; the skin's flat grey %s, %d px in its largest piece" % (cn, s, d["pxOfTheOpeningsColoursOrTheBlueInTheCutLeftOut"], json.dumps(d["byColour"]), d["theirBoxPx"], d["theSkinsFlatGrey"], d["pxOfItsLargestPiece"]))
print("\nROWS WHOSE STATE DIFFERS BETWEEN BEFORE AND AFTER THE MEND UNDER THE SAME CUT: %d" % len(changed))
for c in changed: print("  " + c)
subprocess.run(["rm", "-rf", tmp])
