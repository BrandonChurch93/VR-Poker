#!/usr/bin/env bash
# chain_b7511.sh <check|tip|draw|back> (B7511 (3), (4); WORDS_b7511.md pushed first; made from chain_b7325.sh by content: its lines but for the names, the bound, the head's byte count, the watch). One stage a call; its print kept as it came in /dev/shm/mi/b7511/stage_<stage>.out.
# check: by file, no page: bash -n, node --check. tip, back: chain_b6232.sh's own stages (the scratch clone to the pair 0743e0b4 and back).
# draw: the ONE start: ONE film page, mdraw_b7511.mjs, ONE still, ended from outside at 293 s. No start under root 1,640 MB, memory 1,600 MB, /dev/shm 1,000 MB, over load 4.
# The watch: every 15 s while the page runs, a line in $O/watch.txt: the shell's processes, node processes, memory, root (reads only; it starts no page).
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b7511; O=$S/draw; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b7511; D=$T/mdraw_b7511.mjs
export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b7511 pipeline/mouth/trials/b7493 pipeline/mouth/trials/b7325 pipeline/mouth/trials/b6232)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W ls-remote origin refs/heads/agent/mouth-inside-trials | cut -f1)" ]; }
HF=$C/public/assets/men/vince-head.film.glb; TM=/dev/shm/mi/b6374/draw/tipmap.txt
gates() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 1640 ] && [ "$s" -ge 1000 ] && [ "$m" -ge 1600 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED: a guard does not hold"; return 9; }
  [ "$(ps -eo args | grep -v grep | grep -c chrome-headless-shell)" = 0 ] || { echo "STOPPED: a browser of the shell is running; one process"; return 9; }; }
watch() { while [ ! -e $O/exit_film ]; do echo "$(TZ=America/Boise date '+%-I:%M:%S %p') shell $(ps -eo args | grep -v grep | grep -c chrome-headless-shell), node $(ps -eo comm | grep -c '^node'), memory $(free -m | awk '/^Mem:/{print $7}') MB, root $(df -m / | awk 'NR==2{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg)" >> $O/watch.txt; sleep 15; done; }
onepage() { tier=$1; h=$2; want=$3; bound=$4; gates "the $tier page" || return 9
  [ "$(sha $h | cut -c1-16)" = "$want" ] && [ "$(stat -c %s $h)" = 9989532 ] || { echo "STOPPED: the $tier head is not $want of 9989532 bytes: $(sha $h | cut -c1-16), $(stat -c %s $h) bytes"; return 3; }
  echo "the $tier head before the page: $h, $(stat -c %s $h) bytes, sha256 $(sha $h | cut -c1-16) (read as bytes; not opened)"; echo "node processes before the page: $(ps -eo pid,etimes,args | grep -v grep | grep -E '(^| |/)node ' | cut -c1-160 | tr '\n' ';')"
  t0=$(date +%s); watch & wp=$!
  timeout -k 15 $bound node $D --pagelib $C/tools/lib/page.mjs --tier $tier --preset night.first --line C6.21 --head $h --tipmap $TM --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --out $O 2>&1 | grep -v '^$' | tee $O/log_$tier.txt; e=${PIPESTATUS[0]}
  echo $e > $O/exit_$tier; kill $wp 2>/dev/null; wait $wp 2>/dev/null; echo "the $tier page: exit $e (124: ended from outside at the bound of $bound s; 8: ended from outside, the print written; 7: the drawer's own stop or a failure), $(( $(date +%s) - t0 )) s"
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the $tier page: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB; processes of the shell left: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)"
  echo "the watch ($(wc -l < $O/watch.txt) lines):"; cat $O/watch.txt; return $e; }
stage() {
case "${1:-}" in
check) pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
  bash -n "$T/chain_b7511.sh"; e0=$?; echo "bash -n of this chain as pushed (sha256 $(sha $T/chain_b7511.sh | cut -c1-16)): exit $e0"
  node --check $D; e=$?; echo "node --check of the drawer as pushed (sha256 $(sha $D | cut -c1-16), $(wc -l < $D) lines): exit $e"; exit $(( e0 + e ));;
tip|back) bash $W/pipeline/mouth/trials/b6232/chain_b6232.sh $1; exit $?;;
draw) cd $C; echo "the clone: HEAD $(git rev-parse HEAD); status [$(git status --short | tr '\n' ' ')] (STATED by these two prints; not MEASURED blob by blob)"
  [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the pair"; exit 2; }; [ -e $O ] && { echo "STOPPED: the start has been made already; ONE"; exit 6; }
  [ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
  [ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }; for f in $HF $TM; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
  pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }; echo "the drawer sha256 $(sha $D | cut -c1-16); the browser $($VRPOKER_BROWSER --version 2>&1 | awk 'NR<=1')"
  mkdir -p $O; onepage film $HF 29570caa9cfa7558 293; e=$?
  echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sk $O | cut -f1) KB"; sha256sum $O/*.png | cut -c1-16,65- ; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; the root tree after: status [$(git -C $W status --short | tr '\n' ' ')]"; exit $e;;
*) echo "no such stage"; exit 1;;
esac
}
case "${1:-}" in check|tip|draw|back) stage "$1" 2>&1 | tee $S/stage_$1.out; exit ${PIPESTATUS[0]};; *) echo "no such stage"; exit 1;; esac
