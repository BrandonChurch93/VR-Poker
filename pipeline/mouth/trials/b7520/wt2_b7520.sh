#!/usr/bin/env bash
# wt2_b7520.sh (B7520 (4); a SECOND reader, pushed before it runs, run ONCE: the first, wt_b7520.sh, printed only 12 of the 53 and 147 lines, and two of my forecasts fell on them).
# Reads only: this repo's pipeline/mouth by grep, this repo's own .git/worktrees/wt26 (not under /tmp/wt26), its history by git log and git grep with no lazy fetch,
# /tmp/wt26's status by code with no optional locks. Asks the port nothing. Stops nothing. Writes nothing.
set -u; D=/tmp/wt26; W=/home/user/workspace/VR-Poker; M=$W/pipeline/mouth; G=$W/.git/worktrees/wt26; export GIT_NO_LAZY_FETCH=1 GIT_OPTIONAL_LOCKS=0; t0=$(date +%s); X=--exclude-dir=b7520
echo "$(TZ=America/Boise date '+%-I:%M:%S %p')"
echo "==== 4607 IN MY PAPERS AND TOOLS (53 lines by the first reader)"
grep -rn $X '4607' $M > /dev/shm/mi/tmp/b7520_4607.txt 2>/dev/null; A=/dev/shm/mi/tmp/b7520_4607.txt
echo "all: $(wc -l < $A); a process table's line (holds 'vite --port 4607'): $(grep -c 'vite --port 4607' $A); a longer number (a digit or a point beside 4607): $(grep -v 'vite --port 4607' $A | grep -cE '[0-9.]4607|4607[0-9]'); neither: $(grep -v 'vite --port 4607' $A | grep -vcE '[0-9.]4607|4607[0-9]')"
echo "the lines that are neither:"; grep -v 'vite --port 4607' $A | grep -vE '[0-9.]4607|4607[0-9]' | cut -c1-300 | awk 'NR<=20' | sed 's/^/     /'
echo "by kind of file: $(cut -d: -f1 $A | sed 's/.*\.//' | sort | uniq -c | tr '\n' ';')"
echo "the files that hold a process table's line, by trial: $(grep 'vite --port 4607' $A | cut -d: -f1 | sed "s|$M/||" | cut -d/ -f1-2 | sort -u | tr '\n' ' ')"
echo "lines of my tools (sh, mjs, py, js, ts) under pipeline/mouth holding ':4607', 'port 4607', 'port=4607' or 'localhost:4607': $(grep -rnE $X --include='*.sh' --include='*.mjs' --include='*.py' --include='*.js' --include='*.ts' ':4607|port[ =]4607|localhost:4607' $M 2>/dev/null | wc -l)"
echo "lines of my tools holding 'bypass-lock' or 'strictPort': $(grep -rnE $X --include='*.sh' --include='*.mjs' --include='*.py' --include='*.js' --include='*.ts' 'bypass-lock|strictPort' $M 2>/dev/null | wc -l)"
grep -rnE $X --include='*.sh' --include='*.mjs' --include='*.py' --include='*.js' --include='*.ts' 'bypass-lock|strictPort' $M 2>/dev/null | cut -c1-300 | awk 'NR<=10' | sed 's/^/     /'
echo "==== wt26 IN MY PAPERS AND TOOLS (147 lines by the first reader)"
grep -rn $X 'wt26' $M > /dev/shm/mi/tmp/b7520_wt26.txt 2>/dev/null; B=/dev/shm/mi/tmp/b7520_wt26.txt
echo "all: $(wc -l < $B) in $(cut -d: -f1 $B | sort -u | wc -l) files; a process table's line: $(grep -c 'vite --port 4607' $B); lines with 'cd /tmp/wt26': $(grep -c 'cd /tmp/wt26' $B); by kind of file: $(cut -d: -f1 $B | sed 's/.*\.//' | sort | uniq -c | tr '\n' ';')"
echo "my tools (sh, mjs, py) that hold 'cd /tmp/wt26' or run in it: $(grep -l 'cd /tmp/wt26' $(cut -d: -f1 $B | sort -u) 2>/dev/null | wc -l): $(grep -l 'cd /tmp/wt26' $(cut -d: -f1 $B | sort -u) 2>/dev/null | sed "s|$M/||" | tr '\n' ' ' | cut -c1-900)"
echo "lines that hold 'worktree add' with wt26, or 'vite' with wt26 and not a process table's line:"; grep -E 'worktree add|vite' $B | grep -v 'vite --port 4607' | cut -c1-300 | awk 'NR<=12' | sed 's/^/     /'
echo "the first and last commits of this branch that touch a file under pipeline/mouth holding wt26 (git log -S, this branch):"
git -C $W log --format='%h %ad %an' --date=format-local:'%b %d %H:%M UTC' -S'/tmp/wt26' -- pipeline/mouth 2>&1 | awk 'NR==1{l=$0} {f=$0; n=NR} END{print "     commits: " n; print "     the latest: " l; print "     the first: " f}'
echo "==== THE WORK TREE'S OWN RECORD IN THIS REPO (.git/worktrees/wt26; not under /tmp/wt26)"
stat -c 'the record: owner %U, modified %y' $G 2>&1; echo "its files: $(ls $G | tr '\n' ' ')"
echo "its HEAD: $(cat $G/HEAD 2>&1); its log of HEAD: $(wc -l < $G/logs/HEAD 2>/dev/null) lines"
awk 'NR<=3' $G/logs/HEAD 2>/dev/null | cut -c1-12,42-50,83-260 | sed 's/^/     first: /'; tail -n 2 $G/logs/HEAD 2>/dev/null | cut -c1-12,42-50,83-260 | sed 's/^/     last: /'
echo "the times in its log (UTC): first $(awk 'NR==1' $G/logs/HEAD | sed -E 's/.*> ([0-9]+) [+-][0-9]+\t.*/\1/' | xargs -I{} date -u -d @{} '+%b %d %H:%M:%S'), last $(tail -n 1 $G/logs/HEAD | sed -E 's/.*> ([0-9]+) [+-][0-9]+\t.*/\1/' | xargs -I{} date -u -d @{} '+%b %d %H:%M:%S'); names in it: $(sed -E 's/^[0-9a-f]+ [0-9a-f]+ (.*) <.*/\1/' $G/logs/HEAD | sort | uniq -c | tr '\n' ';')"
echo "all 8 work trees of this repo:"; git -C $W worktree list 2>&1 | cut -c1-160 | sed 's/^/     /'
echo "==== /tmp/wt26's STATUS BY CODE (no optional locks)"
git -C $D status --short 2>/dev/null | cut -c1-2 | sort | uniq -c | tr '\n' ';'; echo
echo "tracked files in its tip: $(git -C $W ls-tree -r --name-only b09bcdfe52a3adfe6f39c46996284419596c6aed 2>/dev/null | wc -l); is its tip an ancestor of this branch's tip: $(git -C $W merge-base --is-ancestor b09bcdfe52a3adfe6f39c46996284419596c6aed HEAD 2>/dev/null && echo yes || echo no); branches of origin that hold it (by the refs here): $(git -C $W branch -r --contains b09bcdfe52a3adfe6f39c46996284419596c6aed 2>/dev/null | wc -l)"
echo "what in its tip starts a vite with those flags (git grep in the tip, tools src pipeline package.json):"; git -C $W grep -n -E 'bypass-lock|strictPort' b09bcdfe52a3adfe6f39c46996284419596c6aed -- tools src pipeline package.json vite.config.ts 2>&1 | cut -c42-300 | awk 'NR<=10' | sed 's/^/     /'
echo "the process's start again, set right: lstart $(ps -o lstart= -p 18990) by the box's clock (UTC) = $(TZ=America/Boise date -d "$(ps -o lstart= -p 18990) UTC" '+%b %-d, %-I:%M:%S %p') MT"
echo "the index of /tmp/wt26 after these reads: $(stat -c 'modified %y' $G/index 2>&1); /tmp/wt26 itself: $(stat -c 'modified %y' $D)"
echo "seconds $(( $(date +%s) - t0 ))"
