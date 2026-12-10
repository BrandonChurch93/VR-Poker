# three_frames.py (run as t3.py): one table of the right cuff at frames 833, 400, 1500 from tt2_833.txt (hemtab.py), tt2_400.txt, tt2_1500.txt (fN.py). A read; no bar is called MET on it.
import re
BARS = {"rim": (1.279, 1.403), "width": (0.026, 0.034), "last3": (0.936, 1.168), "shade": (0.360, 0.574)}
NAMES = [("as_it_stands", "as it stands"), ("after_all_back", "lip 06, 28, 18, 18; no turn"), ("t_u0628", "lip 06, 28, 18, 18; turn"), ("t_04_14_10_10", "lip 04, 14, 10, 10; turn"),
         ("t_06_18_12_12", "lip 06, 18, 12, 12; turn"), ("t_04_20_14_08", "lip 04, 20, 14, 08; turn"), ("t_08_24_16_12", "lip 08, 24, 16, 12; turn")]
def rows(path, right):
    out = {}
    for line in open(path, errors="replace"):
        head = line.split("|")[0].strip()
        if right and not head.endswith("right cuff"): continue
        name = head.split(",")[0].strip(); d = {}
        for key in BARS:
            m = re.search(key + r" ([0-9., ]+);", line)
            if m: d[key] = [float(x) for x in m.group(1).split(",") if x.strip()]
        out[name] = d
    return out
T = {833: rows("tt2_833.txt", False), 400: rows("tt2_400.txt", True), 1500: rows("tt2_1500.txt", True)}
def cell(v, key):
    lo, hi = BARS[key]; a, b = min(v), max(v); s = "%.3f to %.3f" % (a, b)
    if a < lo: s += " (under by %.3f)" % (lo - a)
    if b > hi: s += " (over by %.3f)" % (b - hi)
    return s
for key in BARS:
    print("\n%s, bar %.3f to %.3f\n" % (key, *BARS[key])); print("| form | frame 833 (four lines) | frame 400 (three lines) | frame 1500 (three lines) | least to most over the three |"); print("|---|---|---|---|---|")
    for name, said in NAMES:
        alls = [x for f in (833, 400, 1500) for x in T[f][name][key]]
        print("| %s | %s | %s | %s | %.3f to %.3f |" % (said, cell(T[833][name][key], key), cell(T[400][name][key], key), cell(T[1500][name][key], key), min(alls), max(alls)))
