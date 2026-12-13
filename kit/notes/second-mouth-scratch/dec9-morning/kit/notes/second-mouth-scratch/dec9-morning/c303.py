#!/usr/bin/env python3
# c303.py <limit> <label> <mode> ...   B7429 (3), (4), (5). No start in any mode.
#  paths  <tree dir>                       (4): every path config/showcase.json names for the startup check of src/core/validate.ts (keys.*.file,
#                                          look.file, talk.reviewSet, music), each standing or MISSING in <tree dir> with size and sha256; every other
#                                          string of the config that reads as a path of the repo; the lines of tools/lib/facts.mjs that say what it gives.
#  copy   <tree json> <git dir> <tree dir> (3): the approved pictures config/showcase.json names and MANIFEST.sha256, each written NEW under
#                                          <tree dir>/references/approved from git's objects by the git id 07307998's list names (git cat-file blob,
#                                          GIT_NO_LAZY_FETCH=1). The clone's folder references/approved is never opened. Each copy's sha256 beside the
#                                          manifest's line; rc 6 if one differs or an object is not there.
#  uncopy <tree dir>                       (3): deletes the copies under <tree dir>/references/approved and the two empty folders; nothing else.
#  drop   <file>=<commit>:<path> ...       (5): deletes a kept file of mine ONLY IF its git id is the id the remote holds at <commit>:<path>
#                                          (gh api contents); it refuses anything under /tmp/t073, /tmp/wtJ, /tmp/wt26, /home.
import sys, os, json, subprocess, hashlib, re
LIM = int(sys.argv[1]); LAB = sys.argv[2]; MODE = sys.argv[3]; A = sys.argv[4:]
FULL = "/tmp/l99/c303py.%s.full.txt" % LAB
if os.path.exists(FULL): print("c303.py: label %s used; nothing run." % LAB); sys.exit(3)
REPO = "repos/BrandonChurch93/VR-Poker"
out = []; rc = 0
def P(s): out.append(s)
def free(): s = os.statvfs("/"); return s.f_bavail * s.f_frsize // 1048576
def bid(d): return hashlib.sha1(b"blob %d\0" % len(d) + d).hexdigest()
def s256(f):
    h = hashlib.sha256()
    with open(f, "rb") as fh:
        for b in iter(lambda: fh.read(1 << 20), b""): h.update(b)
    return h.hexdigest()
def state(tree, p):
    f = os.path.join(tree, p)
    if os.path.isfile(f): return "stands, %d bytes, sha256 %s" % (os.path.getsize(f), s256(f)[:12])
    if os.path.isdir(f): return "stands, a folder of %d names" % len(os.listdir(f))
    return "MISSING"
def get(o, path):
    for k in path.split("."):
        if not isinstance(o, dict) or k not in o: return None
        o = o[k]
    return o
if MODE == "paths":
    tree = A[0]; cfg = json.load(open(os.path.join(tree, "config/showcase.json")))
    P("c303.py paths, label %s: %s/config/showcase.json, sha256 %s. Root free %d MB." % (LAB, tree, s256(os.path.join(tree, "config/showcase.json"))[:12], free()))
    P("WHAT THE CHECK DOES (src/core/validate.ts lines 163 to 172, read by c298.py t4): for each key of keys it asks that keys.<k>.file is in the list of")
    P("  files that exist (have.has(file)); the same for look.file and talk.reviewSet. It reads no size and no sha256. Every problem is said in one error.")
    keys = cfg.get("keys") or {}; miss = 0; missOther = []
    P("KEYS (%d):" % len(keys))
    for k, v in keys.items():
        f = str(v.get("file")) if isinstance(v, dict) else str(v); st = state(tree, f); miss += st == "MISSING"
        P("   %s: %s: %s" % (k, f, st))
    for pth in ("look.file", "talk.reviewSet", "music.sourceDir"):
        f = get(cfg, pth)
        st = state(tree, f) if isinstance(f, str) else "not a string in the config (%s)" % json.dumps(f)[:60]
        if st == "MISSING": missOther.append("%s names %s" % (pth, f))
        P("   %s: %s: %s" % (pth, f, st))
    sd = get(cfg, "music.sourceDir"); radio = get(cfg, "music.radio") or []; tape = get(cfg, "music.tape")
    names = set(os.listdir(os.path.join(tree, sd))) if isinstance(sd, str) and os.path.isdir(os.path.join(tree, sd)) else None
    P("   music.radio and music.tape: %d and %s; the folder's names: %s" % (len(radio), json.dumps(tape)[:60], "NOT THERE" if names is None else "%d there" % len(names)))
    seen = set(); other = []
    def walk(o, path):
        if isinstance(o, dict):
            for k, v in o.items(): walk(v, path + "." + k if path else k)
        elif isinstance(o, list):
            for i, v in enumerate(o): walk(v, "%s[%d]" % (path, i))
        elif isinstance(o, str) and re.match(r"^(src|public|config|tools|tests|kit|out|audio|sound|script|scripts|parts|pipeline|references)/[^ ].*", o) and o not in seen:
            seen.add(o); other.append((path, o))
    walk(cfg, "")
    om = [(p, o) for p, o in other if state(tree, o) == "MISSING"]
    P("EVERY STRING of the config that begins with a folder of the repo: %d; standing %d; MISSING %d:" % (len(other), len(other) - len(om), len(om)))
    for p, o in om: P("   MISSING: %s = %s" % (p, o[:110]))
    fm = os.path.join(tree, "tools/lib/facts.mjs")
    if os.path.isfile(fm):
        L = open(fm).read().splitlines()
        hit = [(i + 1, l) for i, l in enumerate(L) if re.search(r"existsSync|readdirSync|musicFiles|files:|reviewSet|sourceDir|readFileSync", l)]
        P("tools/lib/facts.mjs (%d lines), its %d lines that say what it gives the check:" % (len(L), len(hit)))
        for i, l in hit[:26]: P("   %d: %s" % (i, l.strip()[:170]))
    P("SUM: of the %d pictures of keys %d are MISSING; look.file, talk.reviewSet, music.sourceDir missing: %s." % (len(keys), miss, "; ".join(missOther) or "none"))
elif MODE == "copy":
    J = json.load(open(A[0])); GDIR = A[1]; tree = A[2]
    ids = {e["path"]: (e["sha"], int(e.get("size") or 0)) for e in J["tree"] if e["type"] == "blob" and e["path"].startswith("references/approved/")}
    cfg = json.load(open(os.path.join(tree, "config/showcase.json")))
    want = sorted(set(str(v.get("file")) for v in (cfg.get("keys") or {}).values() if isinstance(v, dict)) | {"references/approved/MANIFEST.sha256"})
    ENV = dict(os.environ); ENV["GIT_NO_LAZY_FETCH"] = "1"
    P("c303.py copy, label %s: %d files wanted (the config's keys and the manifest), %.1f MB by the list. Root free %d MB before." % (LAB, len(want), sum(ids.get(w, (0, 0))[1] for w in want) / 1048576.0, free()))
    made = []
    for w in want:
        t = os.path.join(tree, w)
        if not w.startswith("references/approved/") or w not in ids: P("   %s: NOT IN 07307998's LIST; not copied" % w); rc = 6; continue
        if os.path.lexists(t): P("   %s: stands already; not written" % w); made.append(w); continue
        r = subprocess.run(["git", "-C", GDIR, "cat-file", "blob", ids[w][0]], capture_output=True, timeout=120, env=ENV)
        if r.returncode != 0 or bid(r.stdout) != ids[w][0]: P("   %s: git's objects do not hold id %s whole; not copied" % (w, ids[w][0][:12])); rc = 6; continue
        os.makedirs(os.path.dirname(t), exist_ok=True)
        with open(t, "xb") as f: f.write(r.stdout)
        made.append(w)
    mf = os.path.join(tree, "references/approved/MANIFEST.sha256"); man = {}
    if os.path.isfile(mf):
        for l in open(mf).read().splitlines():
            m = re.match(r"^([0-9a-f]{64})\s+\*?(.+)$", l)
            if m: man[m.group(2).strip().lstrip("./")] = m.group(1)
    P("THE COPIES beside the manifest's lines (%d lines in the manifest):" % len(man))
    agree = 0
    for w in made:
        n = os.path.basename(w)
        if n == "MANIFEST.sha256": P("   %s: copy sha256 %s (the manifest itself)" % (n, s256(os.path.join(tree, w)))); continue
        mine = s256(os.path.join(tree, w)); theirs = man.get(n)
        ok = theirs == mine; agree += ok
        if not ok: rc = 6
        P("   %s: copy %s | manifest %s | %s" % (n, mine, theirs or "NO LINE", "AGREE" if ok else "DIFFER"))
    P("SUM: %d copies of pictures, %d agree with the manifest's line, %d do not. Root free %d MB after. rc %d." % (len([w for w in made if not w.endswith("MANIFEST.sha256")]), agree, len([w for w in made if not w.endswith("MANIFEST.sha256")]) - agree, free(), rc))
elif MODE == "uncopy":
    tree = A[0]; d = os.path.join(tree, "references/approved")
    if not tree.startswith("/tmp/t073"): print("c303.py: uncopy is for /tmp/t073 alone; nothing run."); sys.exit(2)
    P("c303.py uncopy, label %s: %s. Root free %d MB before." % (LAB, d, free()))
    n = 0; by = 0
    if os.path.isdir(d):
        for f in sorted(os.listdir(d)):
            q = os.path.join(d, f)
            if os.path.isfile(q) and not os.path.islink(q): by += os.path.getsize(q); os.remove(q); n += 1; P("   deleted the copy %s" % f)
        for q in (d, os.path.join(tree, "references")):
            try: os.rmdir(q); P("   removed the empty folder %s" % q)
            except OSError as e: P("   folder %s NOT removed: %s" % (q, e)); rc = 7
    P("SUM: %d copies deleted, %d bytes; references in the tree now: %s. Root free %d MB after." % (n, by, "stands" if os.path.exists(os.path.join(tree, "references")) else "not there", free()))
elif MODE == "drop":
    P("c303.py drop, label %s. Root free %d MB before." % (LAB, free()))
    for a in A:
        f, place = a.split("=", 1); com, pth = place.split(":", 1)
        if f.startswith(("/tmp/t073", "/tmp/wtJ", "/tmp/wt26", "/home")) or not os.path.isfile(f) or os.path.islink(f): P("   %s: REFUSED or not a file; kept" % f); rc = 8; continue
        size = os.path.getsize(f); mine = bid(open(f, "rb").read())
        r = subprocess.run(["gh", "api", "%s/contents/%s?ref=%s" % (REPO, pth, com), "--jq", ".sha"], capture_output=True, timeout=90)
        theirs = r.stdout.decode().strip()
        if r.returncode == 0 and theirs == mine:
            os.remove(f); P("   DELETED %s, %d bytes, sha256 was counted by c275.sh k20; it stands byte for byte (git id %s) on the remote at %s:%s" % (f, size, mine[:12], com[:9], pth))
        else: P("   KEPT %s: my id %s, the remote's %s (gh rc %d)" % (f, mine[:12], theirs[:12] or "none", r.returncode)); rc = 8
    P("Root free %d MB after." % free())
else:
    print("c303.py: no such mode"); sys.exit(2)
open(FULL, "w").write("\n".join(out) + "\n")
for l in out[:LIM]: print(l[:400])
print("lines left out: %d (the whole print: %s, %d lines)" % (max(0, len(out) - LIM), FULL, len(out)))
sys.exit(rc)
