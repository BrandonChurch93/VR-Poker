# B7876 6, own list: A CENSUS of the stills kept under /dev/shm/s1, by ls and by the records beside them (json, read BY KEY; no px of any still read here).
# For each folder holding a png: the pngs (bytes), and from each *.json beside: every string or number found under a key that names what was changed
# (what, zero, asked, edit, change, scratch, head, url, sha, tier, tick, felt, scale, light, paint, set, pose), cut at 160 characters.
# Pushed BEFORE it is run. No start, nothing removed, nothing moved; it writes only its own text file.
# usage: python3 -B b7876.census.py /dev/shm/s1 out.txt
import os, sys, json, re
root, outp = sys.argv[1], sys.argv[2]; KEY = re.compile(r"what|zero|asked|edit|change|scratch|head|url|sha|tier|tick|felt|scale|light|paint|^set|pose|bounce|fill", re.I); L = []
def walk(o, path, acc, depth=0):
    if depth > 5: return
    if isinstance(o, dict):
        for k, v in o.items(): walk(v, path + [str(k)], acc, depth + 1)
    elif isinstance(o, list):
        for i, v in enumerate(o[:6]): walk(v, path + [str(i)], acc, depth + 1)
    elif isinstance(o, (str, int, float)) and not isinstance(o, bool):
        if any(KEY.search(p) for p in path) and len(acc) < 40: acc.append("/".join(path)[-70:] + " = " + str(o)[:160].replace("\n", " "))
n = 0
for d in sorted(os.listdir(root)):
    p = os.path.join(root, d)
    if not os.path.isdir(p): continue
    pn = sorted(f for f in os.listdir(p) if f.endswith(".png"))
    if not pn: continue
    L.append("## " + p); n += len(pn)
    for f in pn: L.append("  png %9d  %s" % (os.path.getsize(os.path.join(p, f)), f))
    for f in sorted(f for f in os.listdir(p) if f.endswith(".json")):
        try: o = json.load(open(os.path.join(p, f)))
        except Exception as e: L.append("  json %s NOT PARSED %s" % (f, type(e).__name__)); continue
        acc = []; walk(o, [], acc); L.append("  json %s" % f); L += ["     " + a for a in acc]
L.insert(0, "pngs in folders one deep under %s: %d" % (root, n)); open(outp, "w").write("\n".join(L) + "\n"); print(L[0], "| lines", len(L))
