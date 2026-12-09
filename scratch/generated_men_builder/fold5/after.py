# THE FOLD'S SECOND TRIAL, N1 BY SCRIPT: the left wrist as DRAWN on every tick around every fold of the whole nights of
# seeds 2, 1987 and 3, before (folds.jsonl, a tree without the change) and after (folds.after.jsonl, the trial's tree).
# usage: after.py <before.jsonl> <after.jsonl> <out.txt>
import json, math, sys
sys.path.insert(0, "/tmp/gen/wr/fold5")
K = 4; BAR = 55.0; CUT = 50.0
HALF = {"Vince": 70.8 / 2, "Donnie": 59.9 / 2}
def load(p): return {(f["seed"], f["man"], f["stamp"]): f for f in (json.loads(l) for l in open(p) if l.strip())}
B, A = load(sys.argv[1]), load(sys.argv[2])
out = open(sys.argv[3], "w")
def P(*a): out.write(" ".join(str(x) for x in a) + "\n")
mm = lambda v: [x * 1000 for x in v]
def nOf(t, st): return t // K - st // K
def goFB(f, bar):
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
    while g > 0 and math.dist([p[i] + g * u[i] for i in range(3)], q) > bar: g = math.nextafter(g, 0.0)
    return g
P(f"folds before {len(B)}, after {len(A)}; in one file alone: {len(set(B) ^ set(A))} {sorted(set(B) ^ set(A))[:4]}")
over = 0; most = 0.0; mostAt = ""; short = 0; offTicks = 0; goDiffMost = 0.0; goDiffAt = ""; rOff = 0; actOff = 0; outside = 0; outsideMost = 0.0
for key in sorted(set(B) & set(A)):
    b, a = B[key], A[key]; seed, man, st = key
    rb = {r["tick"]: r for r in b["rows"]}; ra = {r["tick"]: r for r in a["rows"]}
    ticks = sorted(set(rb) & set(ra)); last = max(ticks)
    if set(rb) != set(ra): P(f"  ROWS' TICKS DIFFER seed {seed} {man} {st}: before {min(rb)}..{max(rb)} after {min(ra)}..{max(ra)}")
    pa = {t: mm(ra[t]["L"]) for t in ticks}; pb = {t: mm(rb[t]["L"]) for t in ticks}
    sa = {t: math.dist(pa[t], pa[t - 1]) for t in ticks if t - 1 in pa and t > st}
    inBar = {t: v for t, v in sa.items() if nOf(t, st) <= 3}
    m = max(inBar.values()); mAt = max(inBar, key=inBar.get)
    plus = max(v for t, v in sa.items() if nOf(t, st) <= 4)
    win = sum(v for t, v in sa.items() if st + 1 <= t <= st + 5)
    t1 = next(t for t in ticks if nOf(t, st) == 1)
    built = math.dist(pa[t1], pb[t1]); want = goFB(b, CUT)
    # the laid offset on each whole step n = 1..4, flat and up
    offs = []
    for n in (1, 2, 3, 4):
        tn = t1 + (n - 1) * K
        offs.append(math.dist(pa[tn], pb[tn]) if tn in pa else float("nan"))
    # ticks that are no whole step with a step of the wrist (after)
    off = [t for t, v in sa.items() if t % K != 0 and v > 0.001]
    offTicks += len(off)
    # ticks outside the share's steps where the wrist differs from before
    outs = [(t, math.dist(pa[t], pb[t])) for t in ticks if not (1 <= nOf(t, st) <= 3) and math.dist(pa[t], pb[t]) > 0.001]
    outside += len(outs); outsideMost = max([outsideMost] + [d for _, d in outs])
    rdiff = sum(1 for t in ticks if math.dist(mm(ra[t]["R"]), mm(rb[t]["R"])) > 0.001); rOff += rdiff
    adiff = sum(1 for t in ticks if (ra[t]["action"], ra[t]["name"], ra[t]["step"]) != (rb[t]["action"], rb[t]["name"], rb[t]["step"])); actOff += adiff
    at = rb.get(st) or rb[min(rb, key=lambda t: abs(t - st))]
    P(f"seed {seed} {man} stamp {st} ({at['name']} step {at['step']}): N1's ticks {st + 1} to {max(inBar)}: largest step {m:6.2f} mm at {mAt}; with the step after {plus:6.2f}; window travel {win:6.2f} mm (half the ante {HALF[man]:.2f}); go built at {t1}: {built:6.3f} mm, forecast's {want:6.3f}, apart {abs(built - want):.3f}; offset on steps 1..4: {', '.join(f'{x:.2f}' for x in offs)}; ticks off the whole step with a step: {len(off)}; ticks outside the share differing: {len(outs)}; R wrist ticks differing: {rdiff}; action rows differing: {adiff}")
    if m > BAR: over += 1
    if m > most: most = m; mostAt = f"seed {seed} {man} tick {mAt}"
    if win < HALF[man]: short += 1
    if abs(built - want) > goDiffMost: goDiffMost = abs(built - want); goDiffAt = f"seed {seed} {man} stamp {st} (built {built:.3f}, forecast {want:.3f})"
P(f"\nSUMMARY: folds {len(set(B) & set(A))}; with a step over {BAR} mm on N1's ticks: {over}; the largest {most:.3f} mm ({mostAt}); window travel under half the ante: {short}; the built go farthest from the forecast's: {goDiffMost:.3f} mm ({goDiffAt}); ticks off the whole step with a step of the L wrist: {offTicks}; ticks outside the share where the L wrist differs: {outside} (most {outsideMost:.3f} mm); R wrist ticks differing: {rOff}; action rows differing: {actOff}")
out.close()
print(open(sys.argv[3]).read()[-1400:])
