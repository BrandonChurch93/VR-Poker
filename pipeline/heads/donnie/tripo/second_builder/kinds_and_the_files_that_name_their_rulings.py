"""kinds_and_the_files_that_name_their_rulings.py: for each kind of row red by value, the files of the head's folder that name the kind's
own ruling numbers (the B numbers in the row's name), so a trial made before can be found by file before one is named (no run of a row).

    python3 -B kinds_and_the_files_that_name_their_rulings.py --table b6356/rows_red_by_value_grouped_by_what_moves_them.json
        --rows rhf6/unit_by_value/standing_folder.rows.json --folder .. --out OUT.json

--table  the record of rows_red_by_value_grouped_by_what_moves_them.py (its groups and starts); --rows the standing folder's rows.
For each start: the B numbers in the names of its red rows (a 'B' and digits, with a following '(n)' kept when it stands there); then,
in --folder itself (not its sub-folders): the .py files whose text holds one of those numbers as written, and the files whose NAME
holds 'not_landed' or 'trial' and whose text holds one of them or the name of one of those .py files. A file found is a place to read,
not a finding: the tool says nothing of what a trial did or why it ended. Text is matched as written (B1971 (3) is not B1971 (4)).
"""
import argparse, hashlib, json, os, re

ap = argparse.ArgumentParser()
for k in ("table", "rows", "folder", "out"):
    ap.add_argument("--" + k, required=True)
a = ap.parse_args()
table, rows = json.load(open(a.table)), json.load(open(a.rows))
names = [r["name"] for r in rows["failedByValue"]]
files = sorted(f for f in os.listdir(a.folder) if os.path.isfile(os.path.join(a.folder, f)))
py = {f: open(os.path.join(a.folder, f), errors="replace").read() for f in files if f.endswith(".py")}
tr = {f: open(os.path.join(a.folder, f), errors="replace").read() for f in files if ("not_landed" in f or "trial" in f) and not f.endswith(".py") and os.path.getsize(os.path.join(a.folder, f)) < 20_000_000}
B = re.compile(r"B\d+(?: \(\d+\))?")
out = {"tool": "pipeline/heads/donnie/tripo/second_builder/kinds_and_the_files_that_name_their_rulings.py",
       "says": "a file found is a place to read, not a finding; text matched as written", "folder": os.path.abspath(a.folder).split("VR-Poker/")[-1],
       "table": {"file": a.table, "sha256": hashlib.sha256(open(a.table, "rb").read()).hexdigest()}, "pyFilesRead": len(py), "trialOrNotLandedFilesRead": len(tr), "groups": {}}
for g, G in table["groups"].items():
    out["groups"][g] = {}
    for start, k in G["starts"].items():
        mine = [n for n in names if (n[len("Donnie's "):] if n.startswith("Donnie's ") else n).startswith(start)]
        nums = sorted({m for n in mine for m in B.findall(n)})
        tools = sorted(f for f, t in py.items() if any(x in t for x in nums))
        trials = sorted(f for f, t in tr.items() if any(x in t for x in nums) or any(p in t for p in tools))
        out["groups"][g][start] = {"rows": k["count"], "rulings": nums, "pyFilesThatNameThem": tools, "trialOrNotLandedFilesThatNameThemOrThoseTools": trials}
json.dump(out, open(a.out, "w"), indent=1)
print(f"{len(py)} .py files and {len(tr)} files named trial or not_landed read in {out['folder']}")
for g, K in out["groups"].items():
    print(g)
    for start, k in K.items():
        print(f"  {k['rows']:>3} | {start[:52]:<52} | {', '.join(k['rulings'])[:40]:<40} | py {len(k['pyFilesThatNameThem']):>2} | trial files {len(k['trialOrNotLandedFilesThatNameThemOrThoseTools']):>2}")
