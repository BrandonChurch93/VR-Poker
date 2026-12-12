#!/usr/bin/env bash
# chain_b6777c.sh <check|draw> (B6777 (2); WORDS_C_b6777.md pushed first). chain_b6754k.sh's own form, for the count at other moments.
# check: by file, no page: `node --check` of the drawer as pushed and a python parse of result_c_b6777.py as pushed (each parses a file and runs nothing).
# draw:  ONE stage, ONE process: one rough page, frames 0 to 52, then b6374's own stills (plain and parts 1 to 5 painted) at c1 to c4 at the frames
#        named in FRAMES, 72 stills: countdraw_b6777.mjs, on the tip, in the scratch clone on the tip (chain_b6232.sh tip before, back after); every
#        write in shared memory; nothing is copied into the clone or the root tree. The run is stopped at 600 s (timeout), the lead's own limit
#        (B6777 (2)); the drawer itself begins no still past 560 s. If the stop ends it there is no second start.
#        No start under root 1,640 MB, under /dev/shm 1,000 MB, under memory 1,500 MB, over load 4.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b6777; O=$S/drawc; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b6777; D=$T/countdraw_b6777.mjs
FRAMES=15,9,20
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b6777)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W rev-parse origin/agent/mouth-inside-trials)" ]; }
H=/dev/shm/mi/b6374/draw/vince_tip.rough.glb
ARGS="--pagelib $C/tools/lib/page.mjs --preset night.first --line C6.21 --head $H --tipmap /dev/shm/mi/b6374/draw/tipmap.txt --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --frames $FRAMES --last 52"
case "${1:-}" in
check)
pushed || { echo "STOPPED: the drawer is not as pushed"; exit 3; }
node --check $D; e=$?; echo "node --check of the drawer as pushed (sha256 $(sha $D | cut -c1-16), $(wc -l < $D) lines): exit $e"
R=$T/result_c_b6777.py; python3 -B -c "import ast, sys; ast.parse(open(sys.argv[1], encoding='utf-8').read())" $R; e2=$?; echo "python parse of result_c_b6777.py as pushed (sha256 $(sha $R | cut -c1-16), $(wc -l < $R) lines): exit $e2"; exit $(( e + e2 ));;
draw)
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O ] && { echo "STOPPED: the run has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }
for f in $H /dev/shm/mi/b6374/draw/tipmap.txt; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
pushed || { echo "STOPPED: the drawer is not as pushed"; exit 3; }
r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the ONE page run of B6777 (2), the count at frames $FRAMES: root $r MB, /dev/shm $s MB, load $l, memory $m MB; the browser $VRPOKER_BROWSER ($($VRPOKER_BROWSER --version 2>&1 | head -1)); the drawer sha256 $(sha $D | cut -c1-16)"
[ "$r" -ge 1640 ] && [ "$s" -ge 1000 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
[ "$(ps -eo args | grep -v grep | grep -c chrome-headless-shell)" = 0 ] || { echo "STOPPED: a browser of the shell is running; one process"; exit 9; }
[ "$(sha $H | cut -c1-16)" = cf2fda54cd2315dc ] || { echo "STOPPED: the head is not cf2fda54"; exit 3; }
lib=$(node --input-type=module -e "const m = await import('file://$C/tools/lib/page.mjs'); console.log(Object.keys(m).sort().join(' '));" 2>&1 | tail -1); echo "the tip's page lib by its path gives: $lib"
case " $lib " in *" openPage "*) ;; *) echo "STOPPED: the page lib does not give openPage by its path"; exit 4;; esac; case " $lib " in *" pngOf "*) ;; *) echo "STOPPED: no pngOf"; exit 4;; esac
mkdir -p $O; t0=$(date +%s)
timeout -k 15 600 node $D $ARGS --out $O > $O/log.txt 2>&1; e=$?
echo $e > $O/exit; echo "the run: exit $e (124: stopped by the clock at 600 s; 7: the drawer's own stop or a failure, see the log), $(( $(date +%s) - t0 )) s"
echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sm $O | cut -f1) MB"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; the root tree after: status [$(git -C $W status --short | tr '\n' ' ')]"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the run: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB; processes of the shell left: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)";;
*) echo "no such stage"; exit 1;;
esac
