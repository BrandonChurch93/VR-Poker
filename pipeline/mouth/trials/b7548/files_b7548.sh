#!/usr/bin/env bash
# files_b7548.sh (B7548 (4); WORDS_b7548.md pushed first; pushed before it runs; run ONCE). By file, the process table, and git reads that write nothing. Opens no head's file. Asks no port. Changes nothing. Starts nothing.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; W=/home/user/workspace/VR-Poker; export GIT_NO_LAZY_FETCH=1 GIT_OPTIONAL_LOCKS=0; g() { git -C $C "$@"; }; t0=$(date +%s)
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB"
echo "==== A. config/showcase.json on the pair ($(g show $P:config/showcase.json | wc -l) lines): lines 1322 to 1348, cut"; g show $P:config/showcase.json | awk 'NR>=1322 && NR<=1348 {print NR": "$0}' | cut -c1-520
echo "-- lines 1383 to 1400"; g show $P:config/showcase.json | awk 'NR>=1383 && NR<=1400 {print NR": "$0}' | cut -c1-420
echo "-- every line of it that holds draw or triangle: $(g show $P:config/showcase.json | grep -c -i -E 'draw|triangle')"; g show $P:config/showcase.json | grep -n -i -E 'draws"|drawCalls|triangles"|maxDraw|maxTri' | cut -c1-150 | awk 'NR<=50'
echo "==== B. other config files: $(g grep -c -i -E 'drawCalls|"draws"|"triangles"' $P -- config | grep -v showcase.json | cut -c42- | tr '\n' ' ')"; g grep -n -i -E 'drawCalls|"draws"|"triangles"' $P -- config ':!config/showcase.json' | cut -c42- | cut -c1-200 | awk 'NR<=16'
echo "==== C. tests: files that hold drawCalls, triangles or shares: $(g grep -l -i -E 'drawCalls|triangles|shares' $P -- tests | wc -l)"; g grep -n -i -E '(drawCalls|triangles|calls|draws)[^;]{0,90}(toBeLessThan|toBeLessThanOrEqual|toBeGreaterThan|toBe\(|toEqual|<=|>=| < | > )' $P -- tests | cut -c42- | cut -c1-250 | awk 'NR<=45'
echo "-- tests: lines that name the shares or a frame's limit"; g grep -n -i -E 'shares\.|budget|quest|limit' $P -- tests | grep -i -E 'draw|triang|share' | cut -c42- | cut -c1-250 | awk 'NR<=30'
echo "==== D. src: lines that name the shares, a budget or a limit of draws or triangles: $(g grep -n -i -E 'shares|budget|maxDraw|maxTri' $P -- src | wc -l)"; g grep -n -i -E 'shares|budget|maxDraw|maxTri' $P -- src | grep -i -E 'draw|triang|share' | cut -c42- | cut -c1-230 | awk 'NR<=30'
echo "==== E. tools and benches that read the shares"; g grep -l -E 'shares' $P -- tools pipeline/look 2>&1 | cut -c42- | cut -c1-160 | awk 'NR<=14'
echo "==== F. src/world/lights.ts 1030 to 1040, 1077 to 1080, and its head 1 to 16"; g show $P:src/world/lights.ts | awk '(NR>=1030 && NR<=1040) || (NR>=1077 && NR<=1080) || NR<=16 {print NR": "$0}' | cut -c1-240
echo "==== G. what casts, by the men's loaders and the table"; echo "-- src/scenes/sal/built/load.ts 40 to 58"; g show $P:src/scenes/sal/built/load.ts | awk 'NR>=40 && NR<=58 {print NR": "$0}' | cut -c1-260
echo "-- src/scenes/donnie/built/load.ts 56 to 76"; g show $P:src/scenes/donnie/built/load.ts | awk 'NR>=56 && NR<=76 {print NR": "$0}' | cut -c1-260
echo "-- src/scenes/table/draw.ts: who casts on a tier"; g show $P:src/scenes/table/draw.ts | grep -n -E 'castsOnTier|tableShapeCasts|"every |`every |shadowDraw' | cut -c1-230 | awk 'NR<=30'
echo "-- src: who is hung under <seat>.built, and shadowDraw"; g grep -n -E '\.built[`"]|shadowDraw' $P -- src | cut -c42- | cut -c1-220 | awk 'NR<=24'
echo "==== H. whose file, by what the tree says"; g ls-tree --name-only $P | grep -i -E 'owner|CODEOWNERS|README' | tr '\n' ' '; echo; g ls-tree -r --name-only $P | grep -i -E 'CODEOWNERS|owners\.(json|md|txt)$' | awk 'NR<=8'
for f in src/world/lights.ts src/faces/headcast.ts config/look.json; do echo "-- last two commits on $f: $(timeout 25 git -C $C log -2 --format='%h %an %ad | %s' --date=short $P -- $f 2>&1 | cut -c1-170 | tr '\n' ';')"; done
echo "==== I. the vite of /tmp/wt26: the process table"; ps -o pid,ppid,user,lstart,etimes,args -p 18990,18985,18698 | cut -c1-200
for p in 18990 18985 18698; do e=$(ps -o etimes= -p $p | tr -d ' '); [ -n "$e" ] && echo "PID $p: started $(TZ=America/Boise date -d @$(( $(date +%s) - e )) '+%b %-d, %-I:%M:%S %p MT'); cwd $(readlink /proc/$p/cwd 2>&1)"; done
echo "all processes whose words hold wt26 or 4607: $(ps -eo pid,args | grep -E 'wt26|4607' | grep -v grep | wc -l)"
echo "==== J. /tmp/wt26 by git, nothing written"; echo "HEAD $(git -C /tmp/wt26 rev-parse HEAD 2>&1); branch by symbolic-ref: [$(git -C /tmp/wt26 symbolic-ref -q HEAD 2>&1)] exit $?; show-current: [$(git -C /tmp/wt26 branch --show-current 2>&1)]"
echo "-- the main tree's list of work trees:"; git -C $W worktree list --porcelain 2>&1 | awk '/wt26/{f=1} f{print} f&&/^$/{exit}' | cut -c1-160
echo "-- refs that point at that commit: [$(git -C $W for-each-ref --points-at $(git -C /tmp/wt26 rev-parse HEAD) --format='%(refname)' 2>&1 | tr '\n' ' ' | cut -c1-400)]"
echo "-- the commit: $(git -C $W log -1 --format='%H | %an | %ad | %s' --date=iso-local $(git -C /tmp/wt26 rev-parse HEAD) 2>&1 | cut -c1-240)"
echo "-- branches that hold it (first 12): $(timeout 20 git -C $W branch -a --contains $(git -C /tmp/wt26 rev-parse HEAD) 2>&1 | awk 'NR<=12' | tr '\n' ';' | cut -c1-500)"
echo "-- .git of /tmp/wt26: $(cut -c1-120 /tmp/wt26/.git 2>&1 | awk 'NR<=1'); its index: $(stat -c '%y %s B' "$(git -C /tmp/wt26 rev-parse --git-dir 2>/dev/null)/index" 2>&1 | cut -c1-60)"
echo "==== seconds $(( $(date +%s) - t0 )); root $(df -m / | awk 'NR==2{print $4}') MB"
