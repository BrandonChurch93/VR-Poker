#!/usr/bin/env python3
# c299.py <limit> <label> <remote full sha> <local git dir> <local commit> <node_modules dir> <check file>=<its place> [mine:<regex>] [need:<text> ...]
# B7410 (1): reads by file. No start, no tree made, no clone, no fetch into any clone, no checkout, nothing changed, nothing deleted.
#  1. the tree of <remote full sha> by ONE gh api call (git/trees, recursive) set beside "git ls-tree -r <local commit>" of <local git dir>:
#     per folder, the files that are the same by git id, that differ, that are on the remote commit alone; the thin tree's bytes = differ + alone.
#  2. package.json of both: the lists side by side with what differs; each package the remote lists set against what <node_modules dir> holds.
#  3. the check file: its git id against its place in both trees; its relative imports followed (the local commit's text), each named same, differs or alone;
#     its bare imports against <node_modules dir>; tests whose path meets mine:<regex>, each that differs or is new named; need:<text> looked for.
# Writes: /tmp/l99/c299py.<label>.tree.json, .remote.<name> for each small text read, .full.txt. It refuses references/approved and every picture.
import sys, os, json, subprocess, hashlib, re, posixpath
LIM = int(sys.argv[1]); LAB = sys.argv[2]; RSHA = sys.argv[3]; GDIR = sys.argv[4]; LCOM = sys.argv[5]; NM = sys.argv[6]; CHK = sys.argv[7]; REST = sys.argv[8:]
REPO = "repos/BrandonChurch93/VR-Poker"
D = "/tmp/l99"; FULL = "%s/c299py.%s.full.txt" % (D, LAB)
if os.path.exists(FULL):
    print("c299.py: label %s used; nothing run." % LAB); sys.exit(3)
out = []
def P(s=""): out.append(s)
ENV = dict(os.environ); ENV["GIT_NO_LAZY_FETCH"] = "1"
def run(cmd, t):
    try:
        r = subprocess.run(cmd, capture_output=True, timeout=t, env=ENV)
        return r.returncode, r.stdout, r.stderr.decode("utf-8", "replace")
    except subprocess.TimeoutExpired:
        return 124, b"", "timeout %d s" % t
def mb(n): return "%.1f MB" % (n / 1048576.0)
TEXT = (".ts", ".mjs", ".js", ".json", ".html", ".cjs", ".tsx")
def refused(p): return ("references/approved" in p) or (not p.endswith(TEXT))
def blobid(data): return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()

# ---- 1. the two trees
rc, so, se = run(["gh", "api", "%s/git/trees/%s?recursive=1" % (REPO, RSHA)], 120)
TJ = "%s/c299py.%s.tree.json" % (D, LAB)
open(TJ, "wb").write(so)
if rc != 0:
    P("1. THE REMOTE TREE: gh api rc %d: %s. Nothing more read." % (rc, se[:200]))
    open(FULL, "w").write("\n".join(out) + "\n"); print("\n".join(out)); print("lines left out: 0"); sys.exit(1)
J = json.loads(so)
R = {}; RS = {}
for e in J.get("tree", []):
    if e.get("type") == "blob":
        R[e["path"]] = e["sha"]; RS[e["path"]] = int(e.get("size") or 0)
rc, so, se = run(["git", "-C", GDIR, "ls-tree", "-r", LCOM], 30)
L = {}
for ln in so.decode("utf-8", "replace").splitlines():
    if "\t" not in ln: continue
    meta, pth = ln.split("\t", 1); m = meta.split()
    if len(m) >= 3 and m[1] == "blob": L[pth] = m[2]
P("1. THE TWO TREES. Remote %s by ONE gh api call: %d files, %s, truncated by GitHub: %s; the list's own file %d bytes. Local %s of %s: git ls-tree rc %d, %d files." % (RSHA[:8], len(R), mb(sum(RS.values())), J.get("truncated"), os.path.getsize(TJ), LCOM[:8], GDIR, rc, len(L)))
if J.get("truncated"): P("   THE REMOTE LIST IS NOT WHOLE: every count under is of the part GitHub gave.")
def grp(pth, depth):
    parts = pth.split("/")
    if len(parts) <= depth: return "/".join(parts[:-1]) + "/(files)" if len(parts) > 1 else "(root files)"
    return "/".join(parts[:depth])
def table(depth, prefix):
    T = {}
    for pth, i in R.items():
        if prefix and not pth.startswith(prefix): continue
        g = grp(pth, depth); t = T.setdefault(g, [0, 0, 0, 0, 0, 0, 0])
        t[0] += 1; t[1] += RS[pth]
        if pth not in L: t[4] += 1; t[5] += RS[pth]
        elif L[pth] != i: t[2] += 1; t[3] += RS[pth]
    for pth in L:
        if prefix and not pth.startswith(prefix): continue
        if pth not in R: T.setdefault(grp(pth, depth), [0, 0, 0, 0, 0, 0, 0])[6] += 1
    return T
T1 = table(1, "")
thinF = sum(t[2] + t[4] for t in T1.values()); thinB = sum(t[3] + t[5] for t in T1.values())
sameF = sum(t[0] - t[2] - t[4] for t in T1.values())
P("   THE THIN TREE (files that differ by git id or are on %s alone): %d files, %s (%d bytes). Same by id (links, not written): %d files. In the local commit alone: %d files." % (RSHA[:8], thinF, mb(thinB), thinB, sameF, sum(t[6] for t in T1.values())))
P("   folder: files there, MB there | differ, MB | alone there, MB | THIN MB | alone here")
def rows(T, floor):
    left = 0
    for g, t in sorted(T.items(), key=lambda kv: -(kv[1][3] + kv[1][5])):
        if t[3] + t[5] < floor and t[2] + t[4] == 0 and t[6] == 0: left += 1; continue
        P("   %s: %d, %s | %d, %s | %d, %s | %s | %d" % (g, t[0], mb(t[1]), t[2], mb(t[3]), t[4], mb(t[5]), mb(t[3] + t[5]), t[6]))
    if left: P("   (%d folders the same in every file, not named)" % left)
rows(T1, 1)
for g, t in sorted(T1.items(), key=lambda kv: -(kv[1][3] + kv[1][5])):
    if t[3] + t[5] >= 5 * 1048576 and g != "(root files)":
        P("   INSIDE %s:" % g); rows(table(2, g + "/"), 1)
big = sorted([p for p in R if p not in L or L[p] != R[p]], key=lambda p: -RS[p])[:10]
P("   the 10 largest files of the thin tree: " + "; ".join("%s %s" % (p, mb(RS[p])) for p in big))

# ---- remote and local text of one path
def rtext(pth):
    if refused(pth): return None, "refused"
    if pth not in R: return None, "not there"
    if RS[pth] > 400000: return None, "over 400,000 bytes, not read"
    f = "%s/c299py.%s.remote.%s" % (D, LAB, pth.replace("/", "__"))
    if not os.path.exists(f):
        rc, so, se = run(["gh", "api", "%s/git/blobs/%s" % (REPO, R[pth]), "-H", "Accept: application/vnd.github.raw"], 90)
        if rc != 0: return None, "gh api rc %d" % rc
        open(f, "wb").write(so)
    data = open(f, "rb").read()
    return data, ("id as listed" if blobid(data) == R[pth] else "ID NOT AS LISTED")
def ltext(pth):
    if pth not in L: return None
    rc, so, se = run(["git", "-C", GDIR, "show", "%s:%s" % (LCOM, pth)], 30)
    return so if rc == 0 else None
def status(pth):
    if pth in L and pth in R: return "same" if L[pth] == R[pth] else "DIFFERS"
    if pth in R: return "on %s ALONE" % RSHA[:8]
    if pth in L: return "in the local commit ALONE (not on %s)" % RSHA[:8]
    return "in neither"

# ---- 2. package.json
P("")
rd, rw = rtext("package.json"); ld = ltext("package.json")
P("2. PACKAGE.JSON: remote %s (%s), local %s; by id: %s." % (("%d bytes" % len(rd)) if rd else "NOT READ", rw, ("%d bytes" % len(ld)) if ld else "NOT READ", status("package.json")))
def ver(s):
    m = re.match(r"^\D*(\d+)\.(\d+)\.(\d+)", s or "")
    return tuple(int(x) for x in m.groups()) if m else None
def meets(rng, inst):
    v = ver(inst); r = ver(rng); rng = rng.strip()
    if rng in ("*", "latest", ""): return True
    if v is None or r is None or " " in rng or "|" in rng: return None
    if rng.startswith("^"):
        if r[0] > 0: return v[0] == r[0] and v >= r
        if r[1] > 0: return v[:2] == r[:2] and v >= r
        return v == r
    if rng.startswith("~"): return v[:2] == r[:2] and v >= r
    if rng.startswith(">="): return v >= r
    if rng[0].isdigit(): return v == r
    return None
def installed(name):
    f = os.path.join(NM, name, "package.json")
    try: return json.load(open(f)).get("version", "no version")
    except Exception: return None
RP = {}; LP = {}
if rd and ld:
    RP = json.loads(rd); LP = json.loads(ld)
    for sec in ("dependencies", "devDependencies", "optionalDependencies", "scripts"):
        a = RP.get(sec, {}) or {}; b = LP.get(sec, {}) or {}
        onlyA = sorted(set(a) - set(b)); onlyB = sorted(set(b) - set(a)); dif = sorted(k for k in set(a) & set(b) if a[k] != b[k])
        P("   %s: %d there, %d here; the same %d; differ %d; there alone %d; here alone %d." % (sec, len(a), len(b), len(set(a) & set(b)) - len(dif), len(dif), len(onlyA), len(onlyB)))
        cut = (lambda s: s) if sec != "scripts" else (lambda s: s[:70])
        for k in dif: P("      differs: %s: there %s | here %s" % (k, cut(a[k]), cut(b[k])))
        for k in onlyA: P("      there alone: %s %s" % (k, cut(a[k])))
        for k in onlyB: P("      here alone: %s %s" % (k, cut(b[k])))
    oth = sorted(k for k in set(RP) | set(LP) if k not in ("dependencies", "devDependencies", "optionalDependencies", "scripts") and RP.get(k) != LP.get(k))
    P("   other keys that differ: %s." % (", ".join("%s (there %s | here %s)" % (k, json.dumps(RP.get(k))[:60], json.dumps(LP.get(k))[:60]) for k in oth) or "none"))
    allr = {}
    for sec in ("dependencies", "devDependencies"): allr.update(RP.get(sec, {}) or {})
    ok = 0; bad = []
    for k in sorted(allr):
        iv = installed(k)
        if iv is None: bad.append("%s %s: NOT in %s" % (k, allr[k], NM)); continue
        m = meets(allr[k], iv)
        if m is True: ok += 1
        elif m is False: bad.append("%s asks %s, %s holds %s: NOT MET" % (k, allr[k], NM, iv))
        else: bad.append("%s asks %s, held %s: NOT JUDGED by my rule" % (k, allr[k], iv))
    P("   the %d packages %s lists, against %s: %d held at a version its range takes; not so: %s." % (len(allr), RSHA[:8], NM, ok, "; ".join(bad) or "none"))

# ---- 3. the check
P("")
cf, place = CHK.split("=", 1)
cd = open(cf, "rb").read(); cid = blobid(cd)
P("3. THE CHECK %s (%d bytes, git id %s) at its place %s: on %s %s; in the local commit %s." % (cf, len(cd), cid[:12], place, RSHA[:8],
  ("NOT THERE" if place not in R else ("the same id" if R[place] == cid else "another file, id %s, %d bytes" % (R[place][:12], RS[place]))),
  ("not there" if place not in L else ("the same id" if L[place] == cid else "another file, id %s" % L[place][:12]))))
IMP = re.compile(r"""(?:from\s+|import\s+|import\(\s*|require\(\s*)["']([^"']+)["']""")
def resolve(base, spec, S):
    p = posixpath.normpath(posixpath.join(posixpath.dirname(base), spec))
    c = [p, p + ".ts", p + ".mjs", p + ".js", p + ".tsx", p + "/index.ts"]
    if p.endswith(".js"): c.append(p[:-3] + ".ts")
    for x in c:
        if x in S: return x
    return None
seen = {}; bare = set(); todo = [(place, cd.decode("utf-8", "replace"), 0)]
while todo:
    base, txt, dep = todo.pop(0)
    for spec in IMP.findall(txt):
        if not spec.startswith("."):
            if not spec.startswith("node:"): bare.add(spec)
            continue
        p = resolve(base, spec, L) or resolve(base, spec, R)
        if p is None: seen.setdefault("%s (from %s)" % (spec, base), ("NOT FOUND in either tree", dep)); continue
        if p in seen: continue
        seen[p] = (status(p), dep)
        if dep < 4 and p in L and p.endswith(TEXT) and not refused(p):
            t = ltext(p)
            if t: todo.append((p, t.decode("utf-8", "replace"), dep + 1))
P("   its relative imports, followed 4 deep in the local commit's text: %d files; same %d; not the same: %s." % (len(seen), sum(1 for v in seen.values() if v[0] == "same"),
  "; ".join("%s %s" % (k, v[0]) for k, v in sorted(seen.items()) if v[0] != "same") or "none"))
for k, v in sorted(seen.items()):
    if v[0] == "same": P("      same: %s" % k)
bl = []
for b in sorted(bare):
    name = "/".join(b.split("/")[:2]) if b.startswith("@") else b.split("/")[0]
    rng = (RP.get("dependencies", {}) or {}).get(name) or (RP.get("devDependencies", {}) or {}).get(name)
    lr = (LP.get("dependencies", {}) or {}).get(name) or (LP.get("devDependencies", {}) or {}).get(name)
    bl.append("%s (there %s, here %s, held %s)" % (name, rng or "not listed", lr or "not listed", installed(name) or "NOT HELD"))
P("   its bare imports: %s." % ("; ".join(bl) or "none"))
for a in REST:
    if a.startswith("mine:"):
        rx = re.compile(a[5:]); paths = sorted(p for p in set(R) | set(L) if p.startswith("tests/") and rx.search(p))
        st = {}
        for p in paths: st.setdefault(status(p), []).append(p)
        P("   TESTS whose path meets %s: %d; %s." % (a[5:], len(paths), "; ".join("%s %d" % (k, len(v)) for k, v in sorted(st.items()))))
        for k, v in sorted(st.items()):
            if k == "same": continue
            for p in v: P("      %s: %s%s" % (k, p, (" (%d bytes)" % RS[p]) if p in RS else ""))
    elif a.startswith("need:"):
        nd = a[5:]
        rc, so, se = run(["git", "-C", GDIR, "grep", "-l", "-F", "-e", nd, LCOM, "--", "src", "vite.config.ts", "index.html", "tools/lib"], 30)
        lp = [x.split(":", 1)[1] for x in so.decode("utf-8", "replace").splitlines() if ":" in x]
        said = []
        for p in lp[:8]:
            s = status(p)
            if s == "DIFFERS":
                d, w = rtext(p)
                s += (", there %d times" % d.decode("utf-8", "replace").count(nd)) if d is not None else (", there NOT READ (%s)" % w)
            lt = ltext(p)
            said.append("%s (here %s times; %s)" % (p, lt.decode("utf-8", "replace").count(nd) if lt else "?", s))
        P("   NEED \"%s\": git grep rc %d%s; in %d local files%s: %s." % (nd, rc, (" " + se[:120]) if rc not in (0, 1) else "", len(lp), " (the first 8 named)" if len(lp) > 8 else "", "; ".join(said) or "none"))
P("")
P("Written by this read under %s: %d files of c299py.%s.*, %d bytes in all. No start, no tree made, no clone, nothing changed, nothing deleted." % (D, len([f for f in os.listdir(D) if f.startswith("c299py.%s." % LAB)]) + 1, LAB, sum(os.path.getsize(os.path.join(D, f)) for f in os.listdir(D) if f.startswith("c299py.%s." % LAB))))
open(FULL, "w").write("\n".join(out) + "\n")
for ln in out[:LIM]: print(ln[:600])
print("lines left out: %d (the whole print: %s, %d lines)" % (max(0, len(out) - LIM), FULL, len(out)))
