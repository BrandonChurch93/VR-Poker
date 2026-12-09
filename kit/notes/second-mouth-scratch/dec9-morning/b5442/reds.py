# SCRATCH reds.py <vitest json>: the failed rows of a vitest json print, one line each: file, the row's name (cut), the first line of its failure (cut).
import json, sys, re
j = json.load(open(sys.argv[1])); n = 0
print("total", j.get("numTotalTests"), "failed", j.get("numFailedTests"), "passed", j.get("numPassedTests"), "pending", j.get("numPendingTests"), "todo", j.get("numTodoTests"))
for f in j["testResults"]:
    name = re.sub(r"^.*/tests/", "tests/", f["name"])
    for a in f["assertionResults"]:
        if a["status"] == "failed":
            n += 1; m = (a.get("failureMessages") or [""])[0].split("\n")[0]
            print(f"{n}. {name} | {a['fullName'][:150]} | {m[:230]}")
