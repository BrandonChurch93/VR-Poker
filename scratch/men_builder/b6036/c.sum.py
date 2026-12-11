# The six reads of the clean pair: of each read the four "us a sum" and the us a sum over all its sums; of each tip the mean and the spread.
import re, sys, glob
S = "/dev/shm/men_builder-b6106"
rows = {}
for f in sorted(glob.glob(S + "/c.[123].*.raw.txt")):
    i, tip = re.search(r"c\.(\d)\.([0-9a-f]{8})\.raw", f).groups()
    us, n, faces, most = [], [], [], []
    for line in open(f, errors="replace"):
        if not line.startswith("MEASURED"): continue
        m = re.search(r"head summed (\d+) times.*?asked \d+ times, ([0-9.]+) a sum, (\d+) at the most.*?; (\d+) us a sum", line)
        n.append(int(m.group(1))); faces.append(m.group(2)); most.append(m.group(3)); us.append(int(m.group(4)))
    assert len(us) == 4, (f, len(us))
    whole = sum(a * b for a, b in zip(us, n)) / sum(n)
    rows.setdefault(tip, []).append((int(i), us, whole, faces, most))
    print(f"read {i} on {tip}: us a sum {us[0]}, {us[1]}, {us[2]}, {us[3]} (Vince seed 2, Donnie seed 2, Vince seed 1987, Donnie seed 1987); over all its sums {whole:.1f}; faces a sum {', '.join(faces)}; the most {', '.join(most)}")
tips = list(rows)
stat = {}
for tip in tips:
    cols = [[r[1][k] for r in rows[tip]] for k in range(4)] + [[r[2] for r in rows[tip]]]
    stat[tip] = [(sum(c) / len(c), max(c) - min(c)) for c in cols]
    print(f"{tip}: reads {len(rows[tip])}; means " + ", ".join(f"{m:.1f}" for m, _ in stat[tip]) + "; spreads (most less least) " + ", ".join(f"{s:.1f}" for _, s in stat[tip]) + "; counted the same in every read: " + str(all(r[3] == rows[tip][0][3] and r[4] == rows[tip][0][4] for r in rows[tip])))
old = [t for t in tips if t.startswith("e9fbd4a3")][0]; new = [t for t in tips if t != old][0]
names = ["Vince seed 2", "Donnie seed 2", "Vince seed 1987", "Donnie seed 1987", "over all sums"]
for k in range(5):
    d = stat[new][k][0] - stat[old][k][0]; lim = min(stat[new][k][1], stat[old][k][1]); wide = max(stat[new][k][1], stat[old][k][1])
    print(f"{names[k]}: new tip's mean less e9fbd4a3's {d:+.1f} us; the smaller spread {lim:.1f}, the larger {wide:.1f}; {'RED BY NAME (higher by more than the smaller spread)' if d > lim else 'not red'}{'; red also by the larger spread' if d > wide else ''}")
