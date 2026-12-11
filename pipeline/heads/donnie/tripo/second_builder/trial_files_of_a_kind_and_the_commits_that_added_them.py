"""trial_files_of_a_kind_and_the_commits_that_added_them.py: for each kind of one group of the table with at least --rows rows, the files
named trial or not_landed that the index found, each with the commit that first added it (hash, day, subject). No run of a row.

    python3 -B trial_files_of_a_kind_and_the_commits_that_added_them.py --index b6356/kinds_and_the_files_that_name_their_rulings.json
        --group "the head's shape" --rows 3 --out OUT.json

A commit's subject is the words of the builder who made it (STATED), not a measure. The file's name and its adding commit are read
from git (MEASURED that they stand so in history). Nothing is called met; nothing is built.
"""
import argparse, json, os, subprocess

ap = argparse.ArgumentParser()
ap.add_argument("--index", required=True)
ap.add_argument("--group", required=True)
ap.add_argument("--rows", type=int, default=3)
ap.add_argument("--out", required=True)
a = ap.parse_args()
d = json.load(open(a.index))
folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
g = [x for x in d["groups"] if x.startswith(a.group)]
assert len(g) == 1, g
out = {"tool": "pipeline/heads/donnie/tripo/second_builder/trial_files_of_a_kind_and_the_commits_that_added_them.py", "index": a.index, "group": g[0], "atLeastRows": a.rows,
       "says": "a commit's subject is its builder's words (STATED); a file found is a place to read, not a finding", "kinds": []}
memo = {}
for kind, v in sorted(d["groups"][g[0]].items(), key=lambda kv: -kv[1]["rows"]):
    if v["rows"] < a.rows:
        continue
    files = []
    for f in v["trialOrNotLandedFilesThatNameThemOrThoseTools"]:
        if f not in memo:
            r = subprocess.run(["git", "log", "--diff-filter=A", "--follow", "--format=%h|%ad|%s", "--date=format:%b %-d", "--", f], cwd=folder, capture_output=True, text=True).stdout.strip().splitlines()
            h, day, subj = (r[-1].split("|", 2) if r else ("", "", ""))
            memo[f] = {"file": f, "addedBy": h, "day": day, "subject": subj}
        files.append(memo[f])
    commits = sorted({(x["addedBy"], x["day"], x["subject"]) for x in files})
    out["kinds"].append({"kind": kind, "rows": v["rows"], "rulings": v["rulings"], "files": files, "commits": len(commits)})
    print(f"{v['rows']} rows | {kind[:58]} | {len(files)} files of {len(commits)} commits")
    for h, day, subj in commits:
        print(f"    {h} {day}: {subj[:110]}")
json.dump(out, open(a.out, "w"), indent=1)
print("files in all:", len(memo))
