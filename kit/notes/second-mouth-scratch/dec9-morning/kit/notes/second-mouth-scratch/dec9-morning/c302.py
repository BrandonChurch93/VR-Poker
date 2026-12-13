#!/usr/bin/env python3
# c302.py <limit> <label> <count|make> <tree json of c299.py> <git dir for objects> <target dir> <root floor MB> <prefix> [<prefix> ...] [link:<name>=<path>]
# B7421 (2), (3): a thin tree by COPIES, no links between the tree's files and any other tree. For each file of the remote commit's list under a prefix
# ("." = the files of the root; "x/" = folder x): its bytes come from the object store of <git dir> by its git id (git cat-file --batch,
# GIT_NO_LAZY_FETCH=1; no checkout, no fetch, the work tree of <git dir> not read and not written), or, where the store does not hold that id,
# from the remote by gh api git/blobs. Every file's git id is counted again from the bytes written. count: writes nothing. make: writes under <target dir> alone,
# stops before a write that would leave root under <root floor MB>. link:<name>=<path>: one symbolic link <target dir>/<name> to <path> (node_modules).
# It refuses references/. It deletes nothing and overwrites nothing: a file that stands with the listed bytes is left.
import sys, os, json, subprocess, hashlib
LIM = int(sys.argv[1]); LAB = sys.argv[2]; MODE = sys.argv[3]; TJ = sys.argv[4]; GDIR = sys.argv[5]; TGT = sys.argv[6]; FLOOR = int(sys.argv[7]); ARGS = sys.argv[8:]
FULL = "/tmp/l99/c302py.%s.full.txt" % LAB
if os.path.exists(FULL): print("c302.py: label %s used; nothing run." % LAB); sys.exit(3)
PRE = [a for a in ARGS if not a.startswith("link:")]; LINKS = [a[5:] for a in ARGS if a.startswith("link:")]
for p in PRE:
    if p.startswith("references"): print("c302.py: %s is refused; nothing run." % p); sys.exit(2)
REPO = "repos/BrandonChurch93/VR-Poker"
out = []
def P(s): out.append(s)
def free(): s = os.statvfs("/"); return s.f_bavail * s.f_frsize // 1048576
def bid(d): return hashlib.sha1(b"blob %d\0" % len(d) + d).hexdigest()
def mb(n): return "%.1f MB" % (n / 1048576.0)
J = json.load(open(TJ)); E = []
for e in J["tree"]:
    if e["type"] != "blob": continue
    p = e["path"]
    for pre in PRE:
        if (pre == "." and "/" not in p) or (pre != "." and p.startswith(pre)): E.append((p, e["sha"], int(e.get("size") or 0), e.get("mode"), pre)); break
ENV = dict(os.environ); ENV["GIT_NO_LAZY_FETCH"] = "1"
ck = subprocess.run(["git", "-C", GDIR, "cat-file", "--batch-check"], input="".join(x[1] + "\n" for x in E).encode(), capture_output=True, timeout=120, env=ENV)
have = set(l.split()[0] for l in ck.stdout.decode().splitlines() if l.endswith("missing") is False and " blob " in l)
P("c302.py %s, label %s: %d files of the list under %s; %s by the list. Root free %d MB before; floor %d MB." % (MODE, LAB, len(E), " ".join(PRE), mb(sum(x[2] for x in E)), free(), FLOOR))
for pre in PRE:
    S = [x for x in E if x[4] == pre]; H = [x for x in S if x[1] in have]; M = [x for x in S if x[1] not in have]
    P("   %s: %d files, %s; in the object store of %s by git id %d, %s; to read from the remote %d, %s; links in the list (not made) %d" % (pre, len(S), mb(sum(x[2] for x in S)), GDIR, len(H), mb(sum(x[2] for x in H)), len(M), mb(sum(x[2] for x in M)), sum(1 for x in S if x[3] == "120000")))
rc = 0
if MODE == "make":
    b = subprocess.Popen(["git", "-C", GDIR, "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, env=ENV)
    n = {"store": 0, "remote": 0, "stood": 0, "failed": 0, "skipped link": 0}; by = {"store": 0, "remote": 0}; bad = []; stopped = ""
    for p, sha, size, mode, pre in E:
        if mode == "120000": n["skipped link"] += 1; continue
        t = os.path.join(TGT, p)
        if os.path.lexists(t):
            if os.path.isfile(t) and not os.path.islink(t) and os.path.getsize(t) == size: n["stood"] += 1
            else: n["failed"] += 1; bad.append("%s stands otherwise" % p)
            continue
        if free() - size // 1048576 - 1 < FLOOR: stopped = "STOPPED before %s: root %d MB free, floor %d MB" % (p, free(), FLOOR); rc = 4; break
        d = None; src = "store"
        if sha in have:
            b.stdin.write((sha + "\n").encode()); b.stdin.flush(); h = b.stdout.readline().decode().split()
            if len(h) == 3 and h[1] == "blob":
                d = b.stdout.read(int(h[2])); b.stdout.read(1)
        if d is None:
            src = "remote"
            r = subprocess.run(["gh", "api", "%s/git/blobs/%s" % (REPO, sha), "-H", "Accept: application/vnd.github.raw"], capture_output=True, timeout=180)
            d = r.stdout if r.returncode == 0 else None
        if d is None or bid(d) != sha: n["failed"] += 1; bad.append("%s: %s" % (p, "no bytes" if d is None else "id not as listed")); continue
        os.makedirs(os.path.dirname(t) or TGT, exist_ok=True)
        with open(t, "xb") as f: f.write(d)
        if mode == "100755": os.chmod(t, 0o755)
        n[src] += 1; by[src] += len(d)
    b.stdin.close(); b.wait()
    for l in LINKS:
        name, path = l.split("=", 1); t = os.path.join(TGT, name)
        if os.path.lexists(t): P("   LINK %s stands already: %s" % (t, os.readlink(t) if os.path.islink(t) else "NOT A LINK"))
        else: os.symlink(path, t); P("   LINK made: %s -> %s (one symbolic link; no file of %s written)" % (t, path, path))
    P("   WRITTEN under %s: from the object store %d files, %s; from the remote %d files, %s; stood already %d; links of the list not made %d; FAILED %d%s" % (TGT, n["store"], mb(by["store"]), n["remote"], mb(by["remote"]), n["stood"], n["skipped link"], n["failed"], (": " + "; ".join(bad[:12])) if bad else ""))
    if n["failed"]: rc = 5
    if stopped: P("   " + stopped)
    blocks = 0; files = 0
    for dp, dn, fn in os.walk(TGT):
        for f in fn:
            q = os.path.join(dp, f)
            if not os.path.islink(q): blocks += os.lstat(q).st_blocks; files += 1
    P("   THE TREE NOW: %d files, %s on disk. Every file written had its git id counted again from its bytes: as listed, or it is under FAILED." % (files, mb(blocks * 512)))
P("Root free %d MB after. Nothing deleted, nothing overwritten, no checkout, no fetch into a clone." % free())
open(FULL, "w").write("\n".join(out) + "\n")
for l in out[:LIM]: print(l[:500])
print("lines left out: %d (the whole print: %s, %d lines)" % (max(0, len(out) - LIM), FULL, len(out)))
sys.exit(rc)
