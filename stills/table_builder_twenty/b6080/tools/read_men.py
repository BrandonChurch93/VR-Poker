# Reads a zz_s21men log: for each card, the tick it leaves as drawn, Sal's action then, how far his holds are
# from it then, and the tick and distance of each hold's nearest approach while the card is still at its start.
import re, sys
P = re.compile(r"^ZZP (card\.\d+) tick (\d+): step ([\d.NaN]+) mm; drawn \(([^)]*)\); world \(([^)]*)\); onmove (.*?); steps (.*?); stamp (.*?); fan")
H = re.compile(r'^ZZH (card\.\d+) tick (\d+): Sal "([^"]+)"\.(\d+) since (\d+) until (\d+); the drawn card to Sal\'s R hold ([\d.]+) mm, to his L hold ([\d.]+) mm; where (\w+), spot (\w+), path (\w+); giver\'s steps (.*)$')
rows = {}
for line in open(sys.argv[1], encoding="utf-8", errors="replace"):
    line = re.sub(r"\x1b\[[0-9;]*m", "", line.rstrip("\n"))
    m = P.match(line)
    if m:
        rows.setdefault(m.group(1), {}).setdefault(int(m.group(2)), {}).update(step=m.group(3), drawn=m.group(4), onmove=m.group(6), steps=m.group(7), stamp=m.group(8))
    m = H.match(line)
    if m:
        rows.setdefault(m.group(1), {}).setdefault(int(m.group(2)), {}).update(action=m.group(3), variant=m.group(4), since=int(m.group(5)), R=float(m.group(7)), L=float(m.group(8)), spot=m.group(10), path=m.group(11), giver=m.group(12))
acts = []
for card, ticks in sorted(rows.items(), key=lambda kv: int(kv[0].split(".")[1])):
    ts = sorted(ticks)
    leave = next((t for t in ts if ticks[t].get("step") not in (None, "NaN") and float(ticks[t]["step"]) > 0.5), None)
    onpath = next((t for t in ts if ticks[t].get("path") == "true"), None)
    givers = sorted({ticks[t].get("giver", "?")[:60] for t in ts if ticks[t].get("path") == "true"})
    onm = sorted({ticks[t].get("onmove", "?").split(" ")[0] for t in ts if ticks[t].get("path") == "true"})
    print(f"{card}: on a path from tick {onpath}; leaves as drawn on tick {leave}" + (f" (step {ticks[leave]['step']} mm; Sal \"{ticks[leave]['action']}\" since {ticks[leave]['since']}; his R hold {ticks[leave]['R']} mm from it, his L hold {ticks[leave]['L']} mm; the tick before R {ticks[leave-1]['R']} mm, L {ticks[leave-1]['L']} mm)" if leave else " never in the read"))
    before = [t for t in ts if onpath and t >= onpath and (leave is None or t < leave)]
    if before:
        r = min(before, key=lambda t: ticks[t]["R"]); l = min(before, key=lambda t: ticks[t]["L"])
        print(f"   while it stands on its path: R hold nearest {ticks[r]['R']} mm on tick {r}; L hold nearest {ticks[l]['L']} mm on tick {l}")
    after = [t for t in ts if leave and t >= leave]
    if after:
        r = min(after, key=lambda t: ticks[t]["R"]); l = min(after, key=lambda t: ticks[t]["L"])
        big = max(after, key=lambda t: float(ticks[t]["step"]) if ticks[t]["step"] != "NaN" else 0)
        last = next((t for t in after if t > leave and float(ticks[t]["step"]) < 0.05), None)
        print(f"   after it leaves: R hold nearest {ticks[r]['R']} mm on tick {r}; L hold nearest {ticks[l]['L']} mm on tick {l}; its largest step {ticks[big]['step']} mm on tick {big}; first tick at rest again {last}")
    print(f"   the giver's answers while on its path: {givers}; the reader's part: {onm}; stamp at the last tick: {ticks[ts[-1]].get('stamp','?')[:110]}")
some = rows[sorted(rows)[0]]
prev = None
for t in sorted(some):
    a = (some[t].get("action"), some[t].get("variant"), some[t].get("since"))
    if a != prev: acts.append(f"tick {t}: \"{a[0]}\".{a[1]} since {a[2]}"); prev = a
print("Sal's action by tick, where it changes: " + "; ".join(acts))
