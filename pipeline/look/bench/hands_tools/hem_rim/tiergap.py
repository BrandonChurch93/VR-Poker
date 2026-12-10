# tiergap.py ROUGH_TABLE FILM_TABLE: per form, rough minus film on each of the lines of one frame's table (hemtab.py or fN.py rows). A read.
import re, sys
def rows(path):
    out = {}
    for line in open(path, errors="replace"):
        head = line.split("|")[0].strip()
        if "left cuff" in head: continue
        name = head.split(",")[0].strip(); d = {}
        for key in ("rim", "last3", "shade", "width"):
            m = re.search(key + r" ([0-9., ]+);", line)
            if m: d[key] = [float(x) for x in m.group(1).split(",") if x.strip()]
        out[name] = d
    return out
R, F = rows(sys.argv[1]), rows(sys.argv[2])
for name in F:
    if name not in R or name == "after_all_back": continue
    s = name
    for key in ("rim", "last3", "shade"):
        d = [a - b for a, b in zip(R[name][key], F[name][key])]
        s += " | %s rough less film %.3f to %.3f" % (key, min(d), max(d))
    print(s)
