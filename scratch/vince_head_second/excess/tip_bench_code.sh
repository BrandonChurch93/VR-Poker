#!/bin/bash
# tip_bench_code.sh -- X3 read NOT MET at 11:11 AM (tsc exit 1, 13 lines, every one from tests that import pipeline/look/bench/hands_tools/*, a
# folder I left out of the export). This adds to the export the tip's own .ts and .mts files of pipeline/look/bench (by GitHub's blob read, each
# checked by git blob against the listing of the tip), so that the export holds what tsc reads on the tip. No picture of the bench is taken.
# Nothing of the clone or my game tree is written. Then tip_prepare.sh is run again as it stands for X1 to X3.
T=/tmp/vh/tip; R=repos/BrandonChurch93/VR-Poker
python3 -B - <<'PY' > /dev/shm/vh/bench_code.tsv
import json
j = json.load(open("/dev/shm/vh/tip_tree.json"))
for e in j["tree"]:
    if e["type"] == "blob" and e["path"].startswith("pipeline/look/bench/") and e["path"].rsplit(".", 1)[-1] in ("ts", "mts"): print(e["sha"] + "\t" + e["path"])
PY
echo "files to add: $(wc -l < /dev/shm/vh/bench_code.tsv)"
one() { s="$1"; p="$2"; mkdir -p "/tmp/vh/tip/$(dirname "$p")"; gh api "repos/BrandonChurch93/VR-Poker/git/blobs/$s" -H "Accept: application/vnd.github.raw" > "/tmp/vh/tip/$p" 2>/dev/null; h=$(git hash-object --no-filters "/tmp/vh/tip/$p"); [ "$h" = "$s" ] && echo ok || echo "BAD $p $h"; }
export -f one
tr '\t' ' ' < /dev/shm/vh/bench_code.tsv | xargs -P 6 -L 1 bash -c 'one "$0" "$1"' | sort | uniq -c
echo "the export now: $(du -sm $T | cut -f1) MB; root free $(df -BM / | awk 'NR==2{print $4}'); ended $(TZ=America/Boise date '+%-I:%M:%S %p')"
