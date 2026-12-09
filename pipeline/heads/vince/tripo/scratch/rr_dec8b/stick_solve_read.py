#!/usr/bin/env python3
"""stick_solve_read.py <name> [n]: reads /dev/shm/vh/solve/<name>.jsonl (stick_solve.sh) with its candidates file; a line a candidate, fewest red rows first.
Also holds what the search (stick_solve_search.py) reads: parse() of one candidate's two tiers and cost()."""
import json, re, sys

ROWS = ["cells", "lip", "tooth", "end", "out"]
BARS = {"thick": 0.015, "outside": 0.06, "slope": 5.0}


def parse(said):
    o = {"cells": {}, "lip": None, "shown": [], "crossed": [], "end": [], "out": {}, "rise": [], "gap": []}
    for s in said:
        m = re.search(r"head, (laugh|rest|scowl|sideEye): the seat's eye .*thickness ([\d.]+) of it \(F2 ([\d.]+)\), its length outside the lips ([\d.]+) \(F2 ([\d.]+)\), its slope ([-\d.]+) degrees \(F2 ([\d.]+)\)", s)
        if m:
            o["cells"][m.group(1)] = {"thick": float(m.group(2)) - float(m.group(3)), "outside": float(m.group(4)) - float(m.group(5)), "slope": float(m.group(6)) - float(m.group(7))}
            continue
        m = re.search(r"stands ([-\d.]+) mm clear of the lower jaw's skin at ([\d.]+) mm along", s)
        if m and "jawOpen 0.50" in s:
            o["lip"] = float(m.group(1))
            continue
        if "times the toothpick's middle line passes through a row's surface" in s:
            for m in re.finditer(r"(\d\.\d): upper (\d+)[^;]*? of which (\d+) show, lower (\d+)[^;]*? of which (\d+) show", s):
                o["crossed"].append(int(m.group(2)) + int(m.group(4)))
                o["shown"].append(int(m.group(3)) + int(m.group(5)))
            continue
        if "places of its inner end open to the seat's eye" in s:
            o["end"] = [int(x) for x in re.findall(r"\d\.\d: (\d+) of 13", s)]
            continue
        m = re.search(r"head, (rest|scowl|sideEye|smile): the toothpick .*comes within ([\d.]+) mm of the upper lip's showing skin \(at ([\d.]+) mm along\) and ([\d.]+) mm of the lower lip's \(at ([\d.]+) mm\); radius ([\d.]+) mm; past the lips it stays ([-\d.]+) mm clear", s)
        if m:
            o["out"][m.group(1)] = {"upper": float(m.group(2)), "upperAt": float(m.group(3)), "lower": float(m.group(4)), "lowerAt": float(m.group(5)), "radius": float(m.group(6)), "past": float(m.group(7))}
            continue
        if s.startswith("STICK_RISE"):
            o["rise"] = [[float(x) for x in part.split()] for part in s.split(" ", 2)[2].split("; ")]
        if s.startswith("STICK_GAP"):
            o["gap"] = s.split(" ", 2)[2].split("; ")
    return o


def cost(red, o):
    """ten a red row, and under it how far each row stands from its bar"""
    c = 10.0 * len(red)
    if o["lip"] is not None:
        c += 3 * max(0.0, o["lip"] - 0.4, -0.2 - o["lip"])
    c += 1.5 * sum(o["shown"]) + sum(o["end"]) / 13.0
    for f in o["out"].values():
        c += 2 * (max(0.0, f["upper"] - f["radius"]) + max(0.0, f["lower"] - f["radius"]) + max(0.0, -f["past"]))
    for f in o["cells"].values():
        c += 3 * sum(max(0.0, abs(f[k]) / BARS[k] - 1) for k in BARS)
    if o["rise"]:
        clear = o["rise"][-1][1]
        c += 0.5 * max(0.0, clear - 0.8, -0.6 - clear)
    return c


def load(name):
    by = {}
    for l in open(f"/dev/shm/vh/solve/{name}.jsonl"):
        j = json.loads(l)
        by.setdefault(j["c"], {})[j["tier"]] = (j["red"], parse(j["said"]))
    return by


def line(cand, tiers):
    said = [f"{cand['pose'][0]:g},{cand['pose'][1]:g},{cand['pose'][2]:g} mm, {cand['pose'][3]:g} deg; outer {cand['more']:g} mm, inner cut {cand['cut']:g} mm; moves added {json.dumps(cand['ride'], separators=(',', ':'))}"]
    said.append(f"{sum(len(t[0]) for t in tiers.values())} red")
    for tier in ("film", "rough"):
        if tier not in tiers:
            continue
        red, o = tiers[tier]
        out = min((f["past"] for f in o["out"].values()), default=float("nan"))
        said.append(f"{tier}: red {','.join(red) or 'none'}; lip at 0.50 {o['lip']}; teeth showing crossed by tenths {'/'.join(map(str, o['shown']))}; end open by tenths {'/'.join(map(str, o['end']))}; least clear past the lips {out}; "
                    f"at the faces' full laugh {o['rise'][-1][1] if o['rise'] else '?'} mm clear of the jaw's skin, {o['rise'][-1][3] if o['rise'] else '?'} mm from the upper teeth")
    return " | ".join(said)


if __name__ == "__main__":
    name = sys.argv[1]
    cands = json.load(open(f"/tmp/vh/rr/solve.{name}.cands.json"))
    by = load(name)
    order = sorted(by, key=lambda c: (sum(len(t[0]) for t in by[c].values()), sum(cost(*t) for t in by[c].values())))
    print(f"candidates read: {len(by)}; fewest red first. Bars: lip at 0.50 within -0.3 to 0.5 mm; no tooth showing crossed; end open 0 at every tenth; past the lips 0 or more.")
    for c in order[: int(sys.argv[2]) if len(sys.argv) > 2 else len(order)]:
        print(line(cands[c], by[c]))
