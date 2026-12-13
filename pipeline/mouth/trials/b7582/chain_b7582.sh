#!/usr/bin/env bash
# chain_b7582.sh <check|tip|draw|back> (B7582, B7596 (4); WORDS_b7582.md and NEXT_b7592.md pushed first; written in the form of my chain_b7552.sh). Pushed alone. Not run until the lead rules on the start.
# check: by file, no page: bash -n of this chain, node --check of the drawer, python's compile of the reader (nothing written). tip, back: chain_b6232.sh's own stages (the scratch clone to the pair 0743e0b4 and back).
# draw: the ONE start, T7: ONE rough page from the clone on the pair, no line off the pair, tdraw_b7582.mjs, the kept rough head by route, 12 stills, ended from outside at 375 s. No retry.
# No start with root's free or memory's available under 1,640 MB (my words). Kept from chain_b7552.sh and said: /dev/shm under 1,000 MB, load over 4, a browser of the shell running, a node that is not the vite of /tmp/wt26.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b7582; O=$S/draw; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b7582; D=$T/tdraw_b7582.mjs; R=$T/read_b7582.py; BOUND=375
export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-16; }; now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
HF=/dev/shm/mi/b6374/draw/vince_tip.rough.glb; TM=/dev/shm/mi/b6374/draw/tipmap.txt
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b7582 pipeline/mouth/trials/b6232)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W ls-remote origin refs/heads/agent/mouth-inside-trials | cut -f1)" ]; }
shells() { ps -eo args | grep -v grep | grep -c chrome-headless-shell; }
nums() { echo "root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB, load $(cut -d' ' -f1 /proc/loadavg)"; }
gates() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
  echo "$(now) before the page: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 1640 ] && [ "$m" -ge 1640 ] && [ "$s" -ge 1000 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED: a guard does not hold"; return 9; }
  [ "$(shells)" = 0 ] || { echo "STOPPED: a browser of the shell is running"; return 9; }; }
watch() { while [ ! -e $O/exit_rough ]; do echo "$(now) shell $(shells), node $(ps -eo comm | grep -c '^node'), $(nums)" >> $O/watch.txt; sleep 5; done; }
stage() {
case "${1:-}" in
check) pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
  bash -n "$T/chain_b7582.sh"; e0=$?; echo "bash -n of this chain as pushed (sha256 $(sha $T/chain_b7582.sh)): exit $e0"
  node --check $D; e1=$?; echo "node --check of the drawer as pushed (sha256 $(sha $D), $(wc -l < $D) lines): exit $e1"
  python3 -c "import sys; compile(open(sys.argv[1]).read(), sys.argv[1], 'exec')" $R; e2=$?; echo "python's compile of the reader as pushed, nothing written (sha256 $(sha $R), $(wc -l < $R) lines): exit $e2"; exit $(( e0 + e1 + e2 ));;
tip|back) bash $W/pipeline/mouth/trials/b6232/chain_b6232.sh $1; exit $?;;
draw) cd $C; echo "the clone: HEAD $(git rev-parse HEAD); status [$(git status --short | tr '\n' ' ')] (STATED by these two prints; not MEASURED blob by blob)"
  [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the pair"; exit 2; }; [ -e $O ] && { echo "STOPPED: the start has been made already; ONE"; exit 6; }
  [ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
  [ -s $C/tools/lib/page.mjs ] || { echo "STOPPED: no page lib in the clone"; exit 3; }
  [ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }; for f in $HF $TM $D $R; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
  pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }; echo "the drawer sha256 $(sha $D); the reader sha256 $(sha $R); the browser $($VRPOKER_BROWSER --version 2>&1 | awk 'NR<=1')"
  echo "pgrep before the page: node [$(pgrep -a node | cut -c1-110 | tr '\n' ';')]; chrome [$(pgrep -a chrome | cut -c1-80 | tr '\n' ';')]; python [$(pgrep -a python | cut -c1-80 | tr '\n' ';')]"
  [ "$(pgrep -a node | grep -v -c /tmp/wt26/)" = 0 ] || { echo "STOPPED: a node process other than the vite of /tmp/wt26 is running"; exit 9; }
  gates || exit 9
  [ "$(sha $HF)" = cf2fda54cd2315dc ] && [ "$(stat -c %s $HF)" = 3539896 ] || { echo "STOPPED: the rough head is not cf2fda54cd2315dc of 3539896 bytes: $(sha $HF), $(stat -c %s $HF) bytes"; exit 3; }
  echo "the rough head before the page: $HF, $(stat -c %s $HF) bytes, sha256 $(sha $HF) (read as bytes; not opened; given to the rough page by route)"
  mkdir -p $O; t0=$(date +%s); watch & wp=$!
  timeout -k 15 $BOUND node $D --pagelib $C/tools/lib/page.mjs --tier rough --preset night.first --line C6.21 --head $HF --tipmap $TM --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --out $O 2>&1 | grep -v '^$' | tee $O/log_rough.txt; e=${PIPESTATUS[0]}
  echo $e > $O/exit_rough; kill $wp 2>/dev/null; wait $wp 2>/dev/null; echo "the rough page: exit $e (124: ended from outside at the bound of $BOUND s; 7: the drawer's own stop or a failure), $(( $(date +%s) - t0 )) s"
  echo "$(now) after the rough page: $(nums); processes of the shell left: $(shells); node other than /tmp/wt26's: $(pgrep -a node | grep -v -c /tmp/wt26/)"
  echo "the watch ($(wc -l < $O/watch.txt) lines): least root $(grep -o 'root [0-9]*' $O/watch.txt | awk '{print $2}' | sort -n | awk 'NR==1') MB, least memory $(grep -o 'memory [0-9]*' $O/watch.txt | awk '{print $2}' | sort -n | awk 'NR==1') MB"; cat $O/watch.txt
  echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sk $O | cut -f1) KB"; sha256sum $O/*.png | cut -c1-16,65-
  echo "the clone after: status [$(git status --short | tr '\n' ' ')]"; exit $e;;
*) echo "no such stage"; exit 1;;
esac
}
case "${1:-}" in check|tip|draw|back) stage "$1" 2>&1 | tee $S/stage_$1.out; exit ${PIPESTATUS[0]};; *) echo "no such stage"; exit 1;; esac
