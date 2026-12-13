#!/usr/bin/env bash
# chain_b7552.sh <check|tip|draw|back> (B7543 (4); WORDS_b7552.md pushed first; made from chain_b7543.sh by sed: the names alone, and b7543 added to the trees that must be as pushed: the names, the ROUGH head of Vince as b7419 gave it, memory 3,000 MB, pgrep printed first).
# check: by file, no page: bash -n, node --check. tip, back: chain_b6232.sh's own stages (the scratch clone to the pair 0743e0b4 and back).
# The copy /tmp/b7419 is b7419's own, as kept (its lights.ts sha 042b23e8d7dc50d7, ONE line 1068 off the pair); no copy is made and no line changed here.
# draw: the ONE start: ONE rough page from the copy, ddraw_b7552.mjs, the rough head by route, four stills with the counts by map and mesh, ended from outside at 112 s. No start under root 1,640 MB, memory 3,000 MB, /dev/shm 1,000 MB, over load 4.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b7552; O=$S/draw; K=/tmp/b7419; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b7552; D=$T/ddraw_b7552.mjs
export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b7552 pipeline/mouth/trials/b7543 pipeline/mouth/trials/b7529 pipeline/mouth/trials/b7419 pipeline/mouth/trials/b7511 pipeline/mouth/trials/b6232)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W ls-remote origin refs/heads/agent/mouth-inside-trials | cut -f1)" ]; }
HF=/dev/shm/mi/b6374/draw/vince_tip.rough.glb; TM=/dev/shm/mi/b6374/draw/tipmap.txt
gates() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 1640 ] && [ "$s" -ge 1000 ] && [ "$m" -ge 3000 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED: a guard does not hold"; return 9; }
  [ "$(ps -eo args | grep -v grep | grep -c chrome-headless-shell)" = 0 ] || { echo "STOPPED: a browser of the shell is running; one process"; return 9; }; }
differs() { echo "the copy against the clone: src files that differ $(diff -rq $C/src $K/src | wc -l) [$(diff -rq $C/src $K/src | tr '\n' ' ')]; lines of lights.ts that differ $(diff $C/src/world/lights.ts $K/src/world/lights.ts | grep -c '^>') at [$(diff $C/src/world/lights.ts $K/src/world/lights.ts | grep -E '^[0-9]' | tr '\n' ' ')]; tools $(diff -rq $C/tools $K/tools | wc -l); config $(diff -rq $C/config $K/config | wc -l); root files $(for f in index.html package.json tsconfig.json vite.config.ts; do cmp -s $C/$f $K/$f || echo $f; done | wc -l)"; }
watch() { while [ ! -e $O/exit_rough ]; do echo "$(TZ=America/Boise date '+%-I:%M:%S %p') shell $(ps -eo args | grep -v grep | grep -c chrome-headless-shell), node $(ps -eo comm | grep -c '^node'), memory $(free -m | awk '/^Mem:/{print $7}') MB, root $(df -m / | awk 'NR==2{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg)" >> $O/watch.txt; sleep 10; done; }
stage() {
case "${1:-}" in
check) pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
  bash -n "$T/chain_b7552.sh"; e0=$?; echo "bash -n of this chain as pushed (sha256 $(sha $T/chain_b7552.sh | cut -c1-16)): exit $e0"
  node --check $D; e=$?; echo "node --check of the drawer as pushed (sha256 $(sha $D | cut -c1-16), $(wc -l < $D) lines): exit $e"; exit $(( e0 + e ));;
tip|back) bash $W/pipeline/mouth/trials/b6232/chain_b6232.sh $1; exit $?;;
draw) cd $C; echo "the clone: HEAD $(git rev-parse HEAD); status [$(git status --short | tr '\n' ' ')] (STATED by these two prints; not MEASURED blob by blob)"
  [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the pair"; exit 2; }; [ -e $O ] && { echo "STOPPED: the start has been made already; ONE"; exit 6; }
  [ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
  [ -s $K/tools/lib/page.mjs ] || { echo "STOPPED: no copy at $K"; exit 3; }; differs; echo "the copy's lights.ts: sha256 $(sha $K/src/world/lights.ts | cut -c1-16) (as b7419 kept it: 042b23e8d7dc50d7)"
  [ "$(sha $K/src/world/lights.ts | cut -c1-16)" = 042b23e8d7dc50d7 ] && [ "$(diff -rq $C/src $K/src | wc -l)" = 1 ] && [ "$(diff $C/src/world/lights.ts $K/src/world/lights.ts | grep -c '^>')" = 1 ] && [ "$(diff $C/src/world/lights.ts $K/src/world/lights.ts | grep -c '^1068c1068$')" = 1 ] || { echo "STOPPED: the copy is not as b7419 kept it, or differs from the pair by other than the ONE line 1068"; exit 4; }
  [ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }; for f in $HF $TM; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
  pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }; echo "the drawer sha256 $(sha $D | cut -c1-16); the browser $($VRPOKER_BROWSER --version 2>&1 | awk 'NR<=1')"
  echo "pgrep before the page: node [$(pgrep -a node | cut -c1-110 | tr "\n" ";")]; chrome [$(pgrep -a chrome | cut -c1-80 | tr "\n" ";")]; python [$(pgrep -a python | cut -c1-80 | tr "\n" ";")]"; [ "$(pgrep -a node | grep -v -c /tmp/wt26/)" = 0 ] || { echo "STOPPED: a node process other than the vite of /tmp/wt26 is running"; exit 9; }
  gates "the rough page" || exit 9
  [ "$(sha $HF | cut -c1-16)" = cf2fda54cd2315dc ] && [ "$(stat -c %s $HF)" = 3539896 ] || { echo "STOPPED: the rough head is not cf2fda54cd2315dc of 3539896 bytes: $(sha $HF | cut -c1-16), $(stat -c %s $HF) bytes"; exit 3; }
  echo "the rough head before the page: $HF, $(stat -c %s $HF) bytes, sha256 $(sha $HF | cut -c1-16) (read as bytes; not opened; given to the rough page by route)"
  echo "node processes before the page: $(ps -eo pid,etimes,args | grep -v grep | grep -E '(^| |/)node ' | cut -c1-160 | tr '\n' ';')"
  mkdir -p $O; t0=$(date +%s); watch & wp=$!
  timeout -k 15 112 node $D --pagelib $K/tools/lib/page.mjs --tier rough --preset night.first --line C6.21 --head $HF --tipmap $TM --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --out $O 2>&1 | grep -v '^$' | tee $O/log_rough.txt; e=${PIPESTATUS[0]}
  echo $e > $O/exit_rough; kill $wp 2>/dev/null; wait $wp 2>/dev/null; echo "the rough page: exit $e (124: ended from outside at the bound of 112 s; 8: ended from outside, the print written; 7: the drawer's own stop or a failure), $(( $(date +%s) - t0 )) s"
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the rough page: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB; processes of the shell left: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)"
  echo "the watch ($(wc -l < $O/watch.txt) lines):"; cat $O/watch.txt
  echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sk $O | cut -f1) KB; the copy $(du -sm $K | cut -f1) MB"; sha256sum $O/*.png | cut -c1-16,65- ; differs; echo "the copy's lights.ts after: sha256 $(sha $K/src/world/lights.ts | cut -c1-16)"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; the root tree after: status [$(git -C $W status --short | tr '\n' ' ')]"; exit $e;;
*) echo "no such stage"; exit 1;;
esac
}
case "${1:-}" in check|tip|draw|back) stage "$1" 2>&1 | tee $S/stage_$1.out; exit ${PIPESTATUS[0]};; *) echo "no such stage"; exit 1;; esac
