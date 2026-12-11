# ticks.py <log> <thing> [from] [to]: one short line a tick for one thing of the seed 21 / seed 15 probe.
import re, sys
log, thing = sys.argv[1], sys.argv[2]; lo = int(sys.argv[3]) if len(sys.argv) > 3 else 0; hi = int(sys.argv[4]) if len(sys.argv) > 4 else 10**9
H = {}; P = {}
for l in open(log, errors="replace"):
    if l.startswith(f"ZZH {thing} tick "):
        m = re.match(r"ZZH \S+ tick (\d+): Sal \"(.*?)\"\.(\d+) since (\d+) until (\d+); the drawn card to Sal's R hold (.*?) mm, to his L hold (.*?) mm; where (\S+), spot (\S+), path (\S+); giver's steps (.*)$", l)
        H[int(m[1])] = m
    if l.startswith(f"ZZP {thing} tick "):
        m = re.match(r"ZZP \S+ tick (\d+): step (\S+) mm; drawn (.*?); world (.*?); onmove (.*?); steps (.*?); stamp (.*?); fan", l)
        P[int(m[1])] = m
last = None
for t in sorted(P):
    if t < lo or t > hi: continue
    h, p = H.get(t), P[t]
    st = re.search(r"known (\S+) since (\S+) action (.*?) alone \S+ cut (\S+)", p[7])
    state = (h[2], h[4], h[8], h[9], h[11].strip(), p[5].split(" p ")[0], p[6], st.groups() if st else p[7])
    mark = "" if state == last else f" | Sal \"{h[2]}\" since {h[4]}; where {h[8]}, spot {h[9]}; giver {h[11].strip()[:70]}; onmove {p[5].split(' p ')[0]}; steps {p[6][:60]}; stamp \"{st[3]}\" written {st[1]} cut {st[4]}" if st else f" | {p[7][:80]}"
    last = state
    print(f"{t}: step {p[2]:>5}; drawn {p[3]}; R {h[6]}, L {h[7]}{mark}")
