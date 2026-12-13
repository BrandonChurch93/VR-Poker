#!/usr/bin/env python3
# c300.py <limit> <label> <tree json of c299.py> <local git dir> <local commit> <prefix> [<prefix> ...]
# B7410 (1): names. It reads the list c299.py wrote (a print of mine) and "git ls-tree -r <local commit>" (GIT_NO_LAZY_FETCH=1, no checkout),
# and names, under each prefix, every file that differs by git id, is on the remote commit alone, or is in the local commit alone, with its bytes there.
# A prefix of "=" + path asks one file's state alone. No gh call, no start, no tree made, nothing changed, nothing deleted. Writes /tmp/l99/c300py.<label>.full.txt.
import sys, os, json, subprocess
LIM = int(sys.argv[1]); LAB = sys.argv[2]; TJ = sys.argv[3]; GDIR = sys.argv[4]; LCOM = sys.argv[5]; PRE = sys.argv[6:]
FULL = "/tmp/l99/c300py.%s.full.txt" % LAB
if os.path.exists(FULL):
    print("c300.py: label %s used; nothing run." % LAB); sys.exit(3)
J = json.load(open(TJ)); R = {}; RS = {}
for e in J.get("tree", []):
    if e.get("type") == "blob": R[e["path"]] = e["sha"]; RS[e["path"]] = int(e.get("size") or 0)
ENV = dict(os.environ); ENV["GIT_NO_LAZY_FETCH"] = "1"
r = subprocess.run(["git", "-C", GDIR, "ls-tree", "-r", LCOM], capture_output=True, timeout=30, env=ENV)
L = {}
for ln in r.stdout.decode("utf-8", "replace").splitlines():
    if "\t" not in ln: continue
    meta, pth = ln.split("\t", 1); m = meta.split()
    if len(m) >= 3 and m[1] == "blob": L[pth] = m[2]
out = ["c300.py: remote list %s (%d files) beside %s of %s (ls-tree rc %d, %d files)." % (TJ, len(R), LCOM[:8], GDIR, r.returncode, len(L))]
def st(p):
    if p in R and p in L: return "same" if R[p] == L[p] else "DIFFERS"
    if p in R: return "THERE ALONE"
    if p in L: return "HERE ALONE"
    return "in neither"
for pre in PRE:
    if pre.startswith("="):
        p = pre[1:]; out.append("ONE FILE %s: %s; there %s, id %s; here id %s" % (p, st(p), ("%d bytes" % RS[p]) if p in RS else "-", R.get(p, "-")[:12], L.get(p, "-")[:12])); continue
    ps = sorted(p for p in set(R) | set(L) if (p.startswith(pre) if pre != "." else "/" not in p) and st(p) != "same")
    out.append("UNDER %s: %d files not the same (%d bytes there):" % (pre, len(ps), sum(RS.get(p, 0) for p in ps)))
    for p in ps: out.append("   %s: %s%s" % (st(p), p, (" %d bytes" % RS[p]) if p in RS else ""))
open(FULL, "w").write("\n".join(out) + "\n")
for ln in out[:LIM]: print(ln[:300])
print("lines left out: %d (the whole print: %s, %d lines)" % (max(0, len(out) - LIM), FULL, len(out)))
