#!/usr/bin/env bash
# chain_b7493.sh <check|line|tip|draw|back> (B7493 (4); WORDS_b7493.md pushed first). One stage a call; its print kept as it came in /dev/shm/mi/b7493/stage_<stage>.out.
# check: by file, no page: bash -n, node --check. tip, back: chain_b6232.sh's own stages (the scratch clone to the pair 0743e0b4 and back).
# The copy /tmp/b7419 is b7419's own; no copy is made here. line: its src/world/lights.ts is set to the pair's by number with ONE line changed, 1494 (line_b7493.py); b7419's own file is kept aside. It is checked against the clone before the page.
# draw: the ONE start: ONE rough page from the copy, mdraw_b7493.mjs, three stills, ended from outside at 112 s. No start under root 1,640 MB, memory 1,600 MB, /dev/shm 1,000 MB, over load 4.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b7493; O=$S/draw; K=/tmp/b7419; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b7493; D=$T/mdraw_b7493.mjs
export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b7493 pipeline/mouth/trials/b7419 pipeline/mouth/trials/b7296 pipeline/mouth/trials/b6232)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W ls-remote origin refs/heads/agent/mouth-inside-trials | cut -f1)" ]; }
HR=/dev/shm/mi/b6374/draw/vince_tip.rough.glb; TM=/dev/shm/mi/b6374/draw/tipmap.txt; LB=100e9233f64047534d45888269ca2980d3b27735
gates() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 1640 ] && [ "$s" -ge 1000 ] && [ "$m" -ge 1600 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED: a guard does not hold"; return 9; }
  [ "$(ps -eo args | grep -v grep | grep -c chrome-headless-shell)" = 0 ] || { echo "STOPPED: a browser of the shell is running; one process"; return 9; }; }
differs() { echo "the copy against the clone: src files that differ $(diff -rq $C/src $K/src | wc -l) [$(diff -rq $C/src $K/src | tr '\n' ' ')]; lines of lights.ts that differ $(diff $C/src/world/lights.ts $K/src/world/lights.ts | grep -c '^>'); tools $(diff -rq $C/tools $K/tools | wc -l); config $(diff -rq $C/config $K/config | wc -l); root files $(for f in index.html package.json tsconfig.json vite.config.ts; do cmp -s $C/$f $K/$f || echo $f; done | wc -l)"; }
stage() {
case "${1:-}" in
check) pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
  bash -n "$T/chain_b7493.sh"; e0=$?; echo "bash -n of this chain as pushed (sha256 $(sha $T/chain_b7493.sh | cut -c1-16)): exit $e0"
  node --check $D; e=$?; echo "node --check of the drawer as pushed (sha256 $(sha $D | cut -c1-16), $(wc -l < $D) lines): exit $e"; exit $(( e0 + e ));;
line) pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }; [ -e $S/lights.ts.b7419_kept ] && { echo "STOPPED: the line has been set already"; exit 6; }
  cp -p $K/src/world/lights.ts $S/lights.ts.b7419_kept; echo "kept aside: $S/lights.ts.b7419_kept, sha256 $(sha $S/lights.ts.b7419_kept | cut -c1-16), $(wc -l < $S/lights.ts.b7419_kept) lines (b7419's own file, its line 1068 changed)"
  git -C $C show $TIP:src/world/lights.ts > $S/lights_pair.ts; [ "$(git -C $C hash-object $S/lights_pair.ts)" = $LB ] || { echo "STOPPED: the pair's lights.ts is not blob $LB"; exit 3; }; echo "the pair's lights.ts by number: blob $LB, $(wc -l < $S/lights_pair.ts) lines"
  python3 $T/line_b7493.py $S/lights_pair.ts $K/src/world/lights.ts; e=$?; echo "line_b7493.py: exit $e"; echo "the copy's lights.ts against the pair's (cut at 420):"; diff $S/lights_pair.ts $K/src/world/lights.ts | cut -c1-420
  echo "lines that differ: $(diff $S/lights_pair.ts $K/src/world/lights.ts | grep -c '^>'); at: $(diff $S/lights_pair.ts $K/src/world/lights.ts | grep -E '^[0-9]' | tr '\n' ' ')"; exit $e;;
tip|back) bash $W/pipeline/mouth/trials/b6232/chain_b6232.sh $1; exit $?;;
draw) cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the pair"; exit 2; }; [ -e $O ] && { echo "STOPPED: the start has been made already; ONE"; exit 6; }
  [ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
  [ -s $K/tools/lib/page.mjs ] || { echo "STOPPED: no copy at $K"; exit 3; }; differs
  [ "$(diff -rq $C/src $K/src | wc -l)" = 1 ] && [ "$(diff $C/src/world/lights.ts $K/src/world/lights.ts | grep -c '^>')" = 1 ] && [ "$(diff $C/src/world/lights.ts $K/src/world/lights.ts | grep -c '^1494c1494$')" = 1 ] || { echo "STOPPED: the copy differs from the pair by other than the ONE line 1494"; exit 4; }
  [ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }; for f in $HR $TM; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
  pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }; echo "the drawer sha256 $(sha $D | cut -c1-16); the browser $($VRPOKER_BROWSER --version 2>&1 | head -1)"
  gates "the rough page" || exit 9; [ "$(sha $HR | cut -c1-16)" = cf2fda54cd2315dc ] || { echo "STOPPED: the rough head is not cf2fda54cd2315dc"; exit 3; }; mkdir -p $O; t0=$(date +%s)
  timeout -k 15 112 node $D --pagelib $K/tools/lib/page.mjs --tier rough --preset night.first --line C6.21 --head $HR --tipmap $TM --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --out $O 2>&1 | grep -v '^$' | tee $O/log_rough.txt; e=${PIPESTATUS[0]}
  echo $e > $O/exit_rough; echo "the rough page: exit $e (124: ended from outside at the bound of 112 s; 8: ended from outside, the print written; 7: the drawer's own stop or a failure), $(( $(date +%s) - t0 )) s"
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the rough page: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB; processes of the shell left: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)"
  echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sm $O | cut -f1) MB; the copy $(du -sm $K | cut -f1) MB"; sha256sum $O/*.png | cut -c1-16,65- ; differs; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; the root tree after: status [$(git -C $W status --short | tr '\n' ' ')]"; exit $e;;
*) echo "no such stage"; exit 1;;
esac
}
case "${1:-}" in check|line|tip|draw|back) stage "$1" 2>&1 | tee $S/stage_$1.out; exit ${PIPESTATUS[0]};; *) echo "no such stage"; exit 1;; esac
