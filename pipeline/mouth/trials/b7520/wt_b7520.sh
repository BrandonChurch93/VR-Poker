#!/usr/bin/env bash
# wt_b7520.sh (B7520 (4); WORDS_b7520.md pushed with it; pushed before it runs; run ONCE). Reads only: the process table, /proc/<pid> links, the listening sockets' table,
# /tmp/wt26 by stat, ls and git with no optional locks (no index written), and grep in this repo's pipeline/mouth and /dev/shm/mi. Asks the port nothing. Stops nothing. Writes nothing.
set -u; P=18990; D=/tmp/wt26; W=/home/user/workspace/VR-Poker; export GIT_NO_LAZY_FETCH=1 GIT_OPTIONAL_LOCKS=0; t0=$(date +%s)
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') (UTC $(date -u '+%b %d %H:%M:%S')); me: $(id -un) uid $(id -u)"
echo "==== THE PROCESS"
ps -o pid=,ppid=,user=,lstart=,etimes=,stat= -p $P | awk '{print "pid ppid user lstart(box clock) etimes stat: " $0}'
echo "the box's clock zone: $(date '+%Z %z'); the start in MT: $(TZ=America/Boise date -d "$(ps -o lstart= -p $P)" '+%b %-d, %-I:%M:%S %p' 2>&1)"
echo "command line: $(tr '\0' ' ' < /proc/$P/cmdline 2>&1)"
echo "working folder: $(readlink /proc/$P/cwd 2>&1); exe: $(readlink /proc/$P/exe 2>&1)"
echo "the parents:"; q=$P; n=0; while [ -n "$q" ] && [ "$q" != 0 ] && [ $n -lt 8 ]; do ps -o pid=,ppid=,user=,etimes=,args= -p $q | cut -c1-220 | sed 's/^/     /'; q=$(ps -o ppid= -p $q | tr -d ' '); n=$((n+1)); done
echo "its children: $(ps -o pid=,etimes=,args= --ppid $P | cut -c1-200 | tr '\n' ';')"
echo "other processes whose command line holds wt26: $(ps -eo pid,user,etimes,args | grep -v grep | grep -v wt_b7520 | grep wt26 | grep -v "^ *$P " | cut -c1-200 | tr '\n' ';')"
echo "listening on 4607 (ss -ltnp): $(ss -ltnp 2>&1 | grep ':4607 ' | tr -s ' ' | cut -c1-200 | tr '\n' ';')"
echo "open sockets joined to 4607 now (ss -tn): $(ss -tn 2>&1 | grep -c ':4607 ')"
echo "==== THE FOLDER"
stat -c 'owner %U, kind %F, made/changed %z, modified %y' $D 2>&1
echo "top of the folder ($(ls -A $D | wc -l) names): $(ls -A $D | tr '\n' ' ' | cut -c1-600)"
echo ".git is: $(stat -c %F $D/.git 2>&1); $( [ -f $D/.git ] && cat $D/.git )"
echo "git folder: $(git -C $D rev-parse --git-dir 2>&1); the repo it hangs from: $(git -C $D rev-parse --git-common-dir 2>&1); top: $(git -C $D rev-parse --show-toplevel 2>&1)"
echo "branch: $(git -C $D rev-parse --abbrev-ref HEAD 2>&1); tip: $(git -C $D rev-parse HEAD 2>&1)"
echo "tip's own line: $(git -C $D log -1 --format='%h %ad %an | %s' --date=format-local:'%b %d %H:%M %Z' 2>&1 | cut -c1-240)"
ts=$(date +%s); n=$(git -C $D status --short 2>/dev/null | wc -l); echo "status lines: $n ($(( $(date +%s) - ts )) s; no optional locks); the first 12:"; git -C $D status --short 2>&1 | awk 'NR<=12' | cut -c1-160 | sed 's/^/     /'
echo "work trees of that repo holding wt26: $(git -C $D worktree list 2>&1 | grep wt26 | cut -c1-200 | tr '\n' ';'); work trees in all: $(git -C $D worktree list 2>&1 | wc -l)"
echo "the folder's index after these reads: $(stat -c 'modified %y' "$(git -C $D rev-parse --git-dir 2>/dev/null)/index" 2>&1)"
echo "==== MY PAPERS AND TOOLS"
echo "lines under pipeline/mouth holding 4607: $(grep -rn --exclude-dir=b7520 '4607' $W/pipeline/mouth 2>/dev/null | wc -l); in files: $(grep -rl --exclude-dir=b7520 '4607' $W/pipeline/mouth 2>/dev/null | wc -l)"
grep -rn --exclude-dir=b7520 '4607' $W/pipeline/mouth 2>/dev/null | cut -c1-260 | awk 'NR<=12' | sed 's/^/     /'
echo "lines under pipeline/mouth holding wt26: $(grep -rn --exclude-dir=b7520 'wt26' $W/pipeline/mouth 2>/dev/null | wc -l); in files: $(grep -rl --exclude-dir=b7520 'wt26' $W/pipeline/mouth 2>/dev/null | wc -l)"
grep -rn --exclude-dir=b7520 'wt26' $W/pipeline/mouth 2>/dev/null | cut -c1-260 | awk 'NR<=12' | sed 's/^/     /'
echo "text files under /dev/shm/mi holding 4607 or wt26 (txt, out, json, sh, mjs, py, md): $(grep -rlE --include='*.txt' --include='*.out' --include='*.json' --include='*.sh' --include='*.mjs' --include='*.py' --include='*.md' '4607|wt26' /dev/shm/mi 2>/dev/null | wc -l)"
grep -rlE --include='*.txt' --include='*.out' --include='*.json' --include='*.sh' --include='*.mjs' --include='*.py' --include='*.md' '4607|wt26' /dev/shm/mi 2>/dev/null | awk 'NR<=12' | sed 's/^/     /'
echo "lines in this branch's log (all its commits' messages) holding 4607 or wt26: $(git -C $W log --format='%s %b' | grep -cE '4607|wt26')"
echo "other folders /tmp/wt*: $(ls -d /tmp/wt* 2>/dev/null | wc -l): $(ls -d /tmp/wt* 2>/dev/null | tr '\n' ' ' | cut -c1-300)"
echo "seconds $(( $(date +%s) - t0 ))"
