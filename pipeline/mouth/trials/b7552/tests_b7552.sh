#!/usr/bin/env bash
# tests_b7552.sh (B7552 (6); WORDS_b7552.md pushed first; pushed before it runs; run ONCE). By file: limit lines on draws or triangles in the pair's tests named m to w. No cap cuts a list without saying how many it cut. Opens no head's file. Starts nothing.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; export GIT_NO_LAZY_FETCH=1 GIT_OPTIONAL_LOCKS=0; g() { git -C $C "$@" 2>/dev/null; }; t0=$(date +%s)
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB"
echo "tests on the pair: $(g ls-tree -r --name-only $P -- tests | wc -l) files; named m to w: $(g ls-tree -r --name-only $P -- tests | grep -c -E '^tests/[m-w]'); of those that hold drawCalls, triangles, draws or budgets: $(g grep -l -i -E 'drawCalls|triangles|draws|budgets' $P -- 'tests/[m-w]*' | wc -l)"
g grep -c -i -E 'drawCalls|triangles|draws|budgets' $P -- 'tests/[m-w]*' | cut -c42- | tr '\n' ' '; echo
PAT='(expect|toBeLessThan|toBeGreaterThan|toBe\(|toEqual|<=|>=|budgets\.)'
echo "==== A. lines that hold drawCalls, draw calls, draws or triangles AND a test's word or budgets.: $(g grep -n -i -E 'drawCalls|draw calls|draws|triangles|tris\b' $P -- 'tests/[m-w]*' | grep -c -E "$PAT")"
g grep -n -i -E 'drawCalls|draw calls|draws|triangles|tris\b' $P -- 'tests/[m-w]*' | grep -E "$PAT" | cut -c42- | cut -c1-300
echo "==== B. every line that names budgets.rough or config.budgets in tests m to w: $(g grep -n -E 'budgets\.rough|config\.budgets|budgets\[' $P -- 'tests/[m-w]*' | wc -l)"
g grep -n -E 'budgets\.rough|config\.budgets|budgets\[' $P -- 'tests/[m-w]*' | cut -c42- | cut -c1-300
echo "==== C. tests/room.pbr-and-budget.test.ts 360 to 420 ($(g show $P:tests/room.pbr-and-budget.test.ts | wc -l) lines)"; g show $P:tests/room.pbr-and-budget.test.ts | awk 'NR>=360 && NR<=420 {print NR": "$0}' | cut -c1-260
echo "==== seconds $(( $(date +%s) - t0 )); root $(df -m / | awk 'NR==2{print $4}') MB"
