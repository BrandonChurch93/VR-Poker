# THE FOLD'S FORECAST (the lead's B5180 (1); bars kit/notes/men_fold_hand_bars2.txt): by arithmetic on the left wrist as it is
# drawn today on every tick around every fold (folds.jsonl, written by zz_foldcast.test.ts on a tree without any change).
# For each form the form's share is added to today's places; nothing is built.  usage: forecast.py <folds.jsonl> <out.txt>
import json, math, sys
K = 4            # ticks a whole step
BAR = 55.0       # N1, mm
HALF = {"Vince": 70.8 / 2, "Donnie": 59.9 / 2}  # half his ante's travel, MEASURED on the takes hand.whole (foldhand.ts' header, Dec 9)
folds = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
out = open(sys.argv[2], "w")
def P(*a): out.write(" ".join(str(x) for x in a) + "\n")
mm = lambda v: [x * 1000 for x in v]
dist = lambda a, b: math.dist(a, b)
def nOf(tick, stamp): return tick // K - stamp // K
def shareFA(n): return 0.0 if n <= 0 else max(0.0, 1 - (n - 1) / 3)
def shareFC(n): return 0.0 if n <= 0 else (n / 2 if n <= 2 else max(0.0, 1 - (n - 2) / 4))
def laid(f, share, go):
    """today's places with `go(n1 info)` mm x share laid flat toward the card's landing place; returns {tick: place mm}"""
    rows = {r["tick"]: mm(r["L"]) for r in f["rows"]}
    to = mm(f["to"])
    res = {}
    for t, p in rows.items():
        s = share(nOf(t, f["stamp"]))
        if s <= 0: res[t] = p; continue
        dx, dz = to[0] - p[0], to[1] - p[2]; far = math.hypot(dx, dz)
        g = min(go * s, far) if far > 1e-3 else 0.0
        res[t] = [p[0] + dx / far * g, p[1], p[2] + dz / far * g] if far > 1e-3 else p
    return res
def steps(places, a, b):
    return {t: dist(places[t], places[t - 1]) for t in range(a, b + 1) if t in places and t - 1 in places}
def goFB(f, bar=BAR):
    rows = {r["tick"]: mm(r["L"]) for r in f["rows"]}
    t1 = next((t for t in sorted(rows) if nOf(t, f["stamp"]) == 1), None)
    if t1 is None or t1 - 1 not in rows: return 0.0
    p, q = rows[t1], rows[t1 - 1]; to = mm(f["to"])
    dx, dz = to[0] - p[0], to[1] - p[2]; far = math.hypot(dx, dz)
    if far < 1e-3: return 0.0
    u = [dx / far, 0.0, dz / far]; d = [p[i] - q[i] for i in range(3)]
    du = sum(d[i] * u[i] for i in range(3)); disc = du * du - sum(x * x for x in d) + bar * bar
    if disc < 0: return 0.0
    g = max(0.0, min(40.0, -du + math.sqrt(disc), far))
    # (the most for which the step is AT MOST the number: stepped down by the float's own grain until it is, not rounded)
    while g > 0 and math.dist([p[i] + g * u[i] for i in range(3)], q) > bar: g = math.nextafter(g, 0.0)
    return g
tot = {}
P(f"FOLDS READ: {len(folds)} (seeds {sorted({f['seed'] for f in folds})}); by man: " + ", ".join(f"{m} {sum(1 for f in folds if f['man'] == m)}" for m in ("Vince", "Donnie")))
P("FB50 (added after the first print of FA to FD was read, before any build): FB with the step onto the go's step at most 50.0 mm in place of 55.0.")
P("Each fold: today's left wrist; then each form: the largest step on N1's ticks (from the stamp to the last tick with a share: 3 whole steps for FA, FB, FD and for today's line, 5 for FC; bar 55.0 mm) and with the step after it, the steps onto the 6 whole steps after the stamp, the travel over ticks stamp+1 to stamp+5 (half his ante's on the takes: Vince 35.4, Donnie 29.95 mm).")
for f in sorted(folds, key=lambda f: (f["seed"], f["stamp"], f["man"])):
    rows = {r["tick"]: r for r in f["rows"]}
    st = f["stamp"]; last = max(rows)
    today = {t: mm(r["L"]) for t, r in rows.items()}
    at = rows.get(st) or rows[min(rows, key=lambda t: abs(t - st))]
    stepTicks = [t for t in sorted(rows) if t > st and t % K == 0][:6]
    own = steps(today, st + 1, st + 5)
    ownWin = sum(own.values())
    forms = {
        "today": today,
        "FA": laid(f, shareFA, 40.0),
        "FB": laid(f, shareFA, goFB(f)),
        "FC": laid(f, shareFC, 40.0),
        "FD": today if ownWin >= HALF[f["man"]] else laid(f, shareFA, 40.0),
        "FB50": laid(f, shareFA, goFB(f, 50.0)),
    }
    on = f.get("stampOn", {})
    offAt = [int(t) for t, c in on.items() if c == 0 and int(t) > st]
    P(f"\nseed {f['seed']} {f['man']} stamp {st} (seen {f['seenAt']}), {f['cards']} cards, {at['action']}, clip {at['name']} step {at['step']}; rows {min(rows)} to {last}; the stamp off his cards from tick {min(offAt) if offAt else '-'}; FB's go {goFB(f):.2f} mm, FB50's {goFB(f, 50.0):.2f} mm; FD {'no change (his own travel in the window %.1f mm)' % ownWin if ownWin >= HALF[f['man']] else 'as FA (his own travel in the window %.1f mm)' % ownWin}")
    for name, pl in forms.items():
        s = steps(pl, st + 1, last)
        # N1's ticks: from the stamp to the last tick on which a share lies (FA, FB, FD: 3 whole steps; FC: 5); "+1": with the step back onto the first tick without a share.
        nLast = 5 if name == "FC" else 3
        inBar = {t: v for t, v in s.items() if nOf(t, st) <= nLast}
        plus = {t: v for t, v in s.items() if nOf(t, st) <= nLast + 1}
        most = max(inBar.values()) if inBar else float("nan"); mostAt = max(inBar, key=inBar.get) if inBar else None
        most1 = max(plus.values()) if plus else float("nan")
        win = sum(v for t, v in s.items() if st + 1 <= t <= st + 5)
        P(f"  {name:5s} N1's ticks (to step {nLast}): largest {most:6.2f} mm at tick {mostAt}; with the step after {most1:6.2f} | onto {', '.join(f'{t}: {s.get(t, float('nan')):.2f}' for t in stepTicks)} | window travel {win:6.2f} mm")
        k = tot.setdefault(name, {"n": 0, "over": 0, "over1": 0, "most": 0.0, "mostAt": "", "short": 0, "overMen": {"Vince": 0, "Donnie": 0}})
        k["n"] += 1
        if most > BAR: k["over"] += 1; k["overMen"][f["man"]] += 1
        if most1 > BAR: k["over1"] += 1
        if most > k["most"]: k["most"] = most; k["mostAt"] = f"seed {f['seed']} {f['man']} tick {mostAt}"
        if win < HALF[f["man"]]: k["short"] += 1
P("\nSUMMARY (by form)")
for name, k in tot.items():
    P(f"  {name:5s} folds {k['n']}; with a step over 55.0 mm on N1's ticks: {k['over']} (Vince {k['overMen']['Vince']}, Donnie {k['overMen']['Donnie']}), the largest {k['most']:.2f} mm ({k['mostAt']}); with the step after counted too: {k['over1']}; window travel under half: {k['short']}")
out.close()
print(open(sys.argv[2]).read()[-1500:])
