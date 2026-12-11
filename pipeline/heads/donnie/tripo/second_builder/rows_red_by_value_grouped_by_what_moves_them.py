"""rows_red_by_value_grouped_by_what_moves_them.py: the rows red by value, counted in the groups a paper names (no render, no run of a row).

    python3 -B rows_red_by_value_grouped_by_what_moves_them.py --there rhf6/unit_by_value/standing_folder.rows.json
        --now x5/unit_by_value/x5.rows.after7d.vs_folder.json --groups b6356/groups_by_what_moves_them.json --out b6356/table.json

--there  suite_rows.py's rows of the standing folder (its failedByValue holds each red row's own message, with the value and the bar).
--now    suite_rows.py's rows of the copy read last; a row red by value now and not red by value there is counted on its own line
         (its message is the copy's and may hold the copy's own artefacts, so its value is printed and put in no group's worst).
--groups a json {group: [the start of a row's name after "Donnie's ", ...]}. WHICH GROUP A ROW STANDS IN IS THE WRITER'S HOLDING (STATED),
         not a measure. This tool only counts: every red row there must start with exactly one of the starts, or the tool stops.
The value and the bar are cut from the message's first line ("expected V to be less than B" and its kin). For each start: the count by
tier (the first of the words film, rough after the start; a start that begins "rough head" is rough), and the row furthest over its bar (bar 0 or 'to be N': the largest V; an upper bar: the largest V; a lower bar: the smallest V).
For each group: the count, the largest V over a bar of 0, and the row with the largest share over a bar that is not 0 (V over B, or B
over V for a lower bar; a V under 0 against a lower bar of 0 is printed apart). The tool calls nothing met and no look good.
"""
import argparse, json, re, hashlib

P = re.compile(r"AssertionError: (?:(.*?): )?expected (\S+) to (be less than or equal to|be less than|be greater than or equal to|be greater than|be) (\S+)")
OPS = {"be less than or equal to": "<=", "be less than": "<", "be greater than or equal to": ">=", "be greater than": ">", "be": "="}


def cut(says):
    m = P.match(says.split("\n")[0])
    if not m:
        return None
    try:
        return {"label": (m.group(1) or "")[-70:], "value": float(m.group(2)), "op": OPS[m.group(3)], "bar": float(m.group(4))}
    except ValueError:
        return None


def tier(rest):
    """the first of the words film, rough in the row's name after its start; '-' where neither stands there."""
    m = re.search(r"\b(film|rough)\b", rest)
    return m.group(1) if m else "-"


def over(c):
    """the share over the bar, larger is further; None where the bar is 0."""
    v, b = c["value"], c["bar"]
    if c["op"] in ("<", "<=", "="):
        return None if b == 0 else v / b
    return None if (b == 0 or v <= 0) else b / v


def main():
    ap = argparse.ArgumentParser()
    for a in ("there", "now", "groups", "out"):
        ap.add_argument("--" + a, required=True)
    q = ap.parse_args()
    there, now, groups = (json.load(open(p)) for p in (q.there, q.now, q.groups))
    starts = [(s, g) for g, ss in groups["groups"].items() for s in ss]
    out = {"tool": "pipeline/heads/donnie/tripo/second_builder/rows_red_by_value_grouped_by_what_moves_them.py",
           "says": "counts by the groups a paper names; which group a row stands in is the writer's holding (STATED), the counts and the values are cut from the rows' own messages",
           "there": {"file": q.there, "sha256": hashlib.sha256(open(q.there, "rb").read()).hexdigest(), "folderRead": there["folderRead"], "rough": there["rough"], "film": there["film"],
                     "rows": there["rows"], "passed": there["passed"], "redByValue": len(there["failedByValue"]), "unread": len(there["failedWithNoReadingOfThisFile"])},
           "now": {"file": q.now, "sha256": hashlib.sha256(open(q.now, "rb").read()).hexdigest(), "folderRead": now["folderRead"], "rough": now["rough"], "film": now["film"],
                   "rows": now["rows"], "passed": now["passed"], "redByValue": len(now["failedByValue"]), "unread": len(now["failedWithNoReadingOfThisFile"])},
           "groupsFile": {"file": q.groups, "sha256": hashlib.sha256(open(q.groups, "rb").read()).hexdigest()}, "groups": {}}
    by = {g: {} for g in groups["groups"]}
    for r in there["failedByValue"]:
        name = r["name"]
        rest = name[len("Donnie's "):] if name.startswith("Donnie's ") else name
        hit = [(s, g) for s, g in starts if rest.startswith(s)]
        if len(hit) != 1:
            raise SystemExit(f"{len(hit)} starts for the row: {name[:200]}")
        s, g = hit[0]
        c = cut(r["says"])
        if c is None:
            raise SystemExit(f"no value cut from: {r['says'][:200]}")
        by[g].setdefault(s, []).append({"tier": "rough" if s.startswith("rough head") else tier(rest[len(s):]), **c, "name": name})
    for g, kinds in by.items():
        rows = [x for v in kinds.values() for x in v]
        zero = [x for x in rows if x["bar"] == 0 and x["op"] != ">=" and x["op"] != ">"]
        shares = [(over(x), x) for x in rows if over(x) is not None]
        under0 = [x for x in rows if x["op"] in (">", ">=") and x["value"] <= 0]
        G = {"count": len(rows), "film": sum(x["tier"] == "film" for x in rows), "rough": sum(x["tier"] == "rough" for x in rows), "noTierInTheName": sum(x["tier"] == "-" for x in rows),
             "largestOverABarOf0": None, "largestShareOverABarNot0": None, "under0AgainstALowerBar": [{"value": x["value"], "bar": x["bar"], "name": x["name"][:160]} for x in under0], "starts": {}}
        if zero:
            w = max(zero, key=lambda x: x["value"])
            G["largestOverABarOf0"] = {"value": w["value"], "tier": w["tier"], "name": w["name"][:200]}
        if shares:
            sh, w = max(shares, key=lambda t: t[0])
            G["largestShareOverABarNot0"] = {"share": round(sh, 3), "value": w["value"], "op": w["op"], "bar": w["bar"], "tier": w["tier"], "label": w["label"], "name": w["name"][:200]}
        for s, v in kinds.items():
            low = v[0]["op"] in (">", ">=")
            w = (min if low else max)(v, key=lambda x: x["value"])
            G["starts"][s] = {"count": len(v), "film": sum(x["tier"] == "film" for x in v), "rough": sum(x["tier"] == "rough" for x in v),
                              "furthest": {"value": w["value"], "op": w["op"], "bar": w["bar"], "tier": w["tier"]}, "values": [x["value"] for x in v], "bars": sorted({x["bar"] for x in v})}
        out["groups"][g] = G
    fold = now["folderRead"]
    names_there = {r["name"] for r in there["failedByValue"]}
    new = [r for r in now["failedByValue"] if r["name"].replace(fold, there["folderRead"]) not in names_there and r["name"] not in names_there]
    kinds_new = {}
    for r in new:
        rest = r["name"][len("Donnie's "):]
        hit = [s for s, _ in starts if rest.startswith(s)] + [s for s in groups.get("startsOfRowsRedNowAlone", []) if rest.startswith(s)]
        kinds_new[hit[0] if hit else rest[:90]] = kinds_new.get(hit[0] if hit else rest[:90], 0) + 1
    out["redByValueNowAndNotThere"] = {"count": len(new), "byStart": kinds_new}
    out["sums"] = {"inGroups": sum(G["count"] for G in out["groups"].values()), "redByValueThere": len(there["failedByValue"]), "redByValueNow": len(now["failedByValue"])}
    json.dump(out, open(q.out, "w"), indent=1)
    print(f"there: passed {out['there']['passed']}, red by value {out['there']['redByValue']}, unread {out['there']['unread']} of {there['rows']}; now: {out['now']['passed']}, {out['now']['redByValue']}, {out['now']['unread']}")
    for g, G in out["groups"].items():
        z, s = G["largestOverABarOf0"], G["largestShareOverABarNot0"]
        print(f"{G['count']:>4} (film {G['film']}, rough {G['rough']}, no tier {G['noTierInTheName']})  {g}")
        print(f"       over a bar of 0 at most: {(str(z['value']) + ' ' + z['tier'] + ' | ' + z['name'][9:95]) if z else 'none'}")
        print(f"       largest share over a bar not 0: {(str(s['share']) + ' times: ' + str(s['value']) + ' ' + s['op'] + ' ' + str(s['bar']) + ' ' + s['tier'] + ' | ' + s['name'][9:80]) if s else 'none'}")
        for u in G["under0AgainstALowerBar"]:
            print(f"       under 0 against a lower bar: {u['value']} against {u['bar']} | {u['name'][9:80]}")
        for st, k in G["starts"].items():
            f = k["furthest"]
            print(f"         {k['count']:>3} (f {k['film']}, r {k['rough']}) furthest {f['value']} {f['op']} {f['bar']} {f['tier']} | {st[:78]}")
    print(f"in groups {out['sums']['inGroups']} of {out['sums']['redByValueThere']} red by value there; red by value now and not there: {len(new)}")
    for s, n in kinds_new.items():
        print(f"         {n:>3} | {s[:100]}")


if __name__ == "__main__":
    main()
