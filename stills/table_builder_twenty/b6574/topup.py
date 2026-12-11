# topup.py <log>: for each thing read, when it is first drawn, when it first moves as drawn, its largest step, its stamp and the giver's steps.
import re, sys
P = {}; H = {}
for l in open(sys.argv[1], errors="replace"):
    m = re.match(r"ZZP (\S+) tick (\d+): step ([\d.]+) mm; drawn (\([^)]*\)|not drawn)[^;]*; world [^;]*; onmove (\S+).*?stamp \S+ (\S+) first (\d+) known (\S+) since (\S+) action (.*?) alone (\S+) cut (\S+) ", l)
    if m: P.setdefault(m[1], []).append((int(m[2]), float(m[3]), m[4], m[5], m[10], m[9], m[12])); continue
    m = re.match(r"ZZH (\S+) tick (\d+): Sal \"(.*?)\"\.\d+ since (\d+) until (\d+); the drawn card to Sal's R hold (\S+) mm, to his L hold (\S+) mm;.*giver's steps (.*)$", l)
    if m: H.setdefault(m[1], {})[int(m[2])] = (m[3], m[6], m[7], m[8].strip())
key = lambda s: int(s.rsplit(".", 1)[1])
for c in sorted(P, key=key):
    rows = P[c]
    drawn = next((t for t in sorted(H.get(c, {})) if H[c][t][1] != "not"), None)
    moves = [t for t, s, *_ in rows if s > 0.05]
    g = sorted({v[3] for v in H.get(c, {}).values()})
    st = sorted({(a, si, cu) for *_, a, si, cu in rows if si != "undefined"})
    holds = [min(float(H[c][t][1]), float(H[c][t][2])) for t in moves if t in H.get(c, {}) and H[c][t][1] != "not"]
    print(f"{c}: first drawn {drawn}; moves {moves[0] if moves else None} to {moves[-1] if moves else None}; largest step {max(s for _, s, *_ in rows):.1f} mm; nearer hold while moving, least {min(holds) if holds else 'none'} mm; stamp {st}; giver {g}")
