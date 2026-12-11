"""red_rows_whose_other_tier_passes.py: of the rows red by value, which have a twin row on the other tier (the same name with the
word rough and the word film changed one for the other), and does that twin pass, from a rows record of the suite (no run).

    python3 -B red_rows_whose_other_tier_passes.py --rows ROWS.json --groups b6356/rows_red_by_value_grouped_by_what_moves_them.json --out OUT.json

A twin is found by changing ONE whole word 'rough' to 'film' (or 'film' to 'rough') in the row's name and looking the new name up among
the record's rows (passedRows, failedByValue, failedWithNoReadingOfThisFile). A row with no such twin is written 'no twin'; a row whose
name holds neither word is 'no tier in the name'. Rows are put under the kinds of the table's record by the kind's start in the name.
It counts names; it reads no picture and no head file, holds no bar and calls nothing met. That a twin passes says the bar is reached on
the other tier's file; it does not say the red tier can reach it.
"""
import argparse, hashlib, json, re

ap = argparse.ArgumentParser()
ap.add_argument("--rows", required=True)
ap.add_argument("--groups", required=True)
ap.add_argument("--out", required=True)
a = ap.parse_args()
x = json.load(open(a.rows))
g = json.load(open(a.groups))["groups"]
nm = lambda r: r["name"] if isinstance(r, dict) else r
passed = set(x["passedRows"])
red = {nm(r) for r in x["failedByValue"]}
unread = {nm(r) for r in x.get("failedWithNoReadingOfThisFile", [])}
kinds = [(k, grp.split(" (")[0]) for grp in g for k in g[grp]["starts"]]


def twin(n):
    found = []
    for a_, b_ in (("rough", "film"), ("film", "rough")):
        for m in re.finditer(r"\b%s\b" % a_, n):
            t = n[:m.start()] + b_ + n[m.end():]
            if t in passed or t in red or t in unread:
                found.append((a_, t))
    if not found:
        return (None, "no tier in the name" if not re.search(r"\b(rough|film)\b", n) else "no twin")
    tier, t = found[0]
    return (tier, "twin passes" if t in passed else "twin red by value" if t in red else "twin unread")


out = {"tool": "pipeline/heads/donnie/tripo/second_builder/red_rows_whose_other_tier_passes.py", "rows": a.rows, "rowsSha256": hashlib.sha256(open(a.rows, "rb").read()).hexdigest(), "rough": x.get("rough"), "film": x.get("film"),
       "says": "names counted; a passing twin says the bar is reached on the other tier's file, not that the red tier can reach it", "byKind": {}, "sums": {}}
for n in sorted(red):
    tier, what = twin(n)
    k = [(kk, gg) for kk, gg in kinds if kk in n]
    kind, grp = max(k, key=lambda z: len(z[0])) if k else ("(no kind of the table)", "(none)")
    key = f"{tier or 'none'} red, {what}" if tier else what
    e = out["byKind"].setdefault(kind, {"group": grp})
    e[key] = e.get(key, 0) + 1
    out["sums"][key] = out["sums"].get(key, 0) + 1
    sg = out.setdefault("byGroup", {}).setdefault(grp, {})
    sg[key] = sg.get(key, 0) + 1
print("red by value:", len(red), "|", "; ".join(f"{k} {v}" for k, v in sorted(out["sums"].items())))
for grp, v in out["byGroup"].items():
    print(" ", grp[:34], "|", "; ".join(f"{k} {n}" for k, n in sorted(v.items())))
for kind, e in sorted(out["byKind"].items(), key=lambda kv: -(kv[1].get("rough red, twin passes", 0) + kv[1].get("film red, twin passes", 0))):
    p = {k: v for k, v in e.items() if k != "group" and "twin passes" in k}
    if p:
        print("   ", kind[:62], "|", e["group"][:16], "|", "; ".join(f"{k} {v}" for k, v in p.items()))
json.dump(out, open(a.out, "w"), indent=1)
