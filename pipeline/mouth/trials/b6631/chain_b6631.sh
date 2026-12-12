#!/usr/bin/env bash
# chain_b6631.sh draw (B6631 (4); WORDS_b6631.md pushed first). ONE process: one rough page, frames 0 to 52, one cell (c3), three stills
# (plain, the own pane, the plain again), on the tip, in the scratch clone on the tip (chain_b6232.sh tip before, back after); every write in
# shared memory. The browser: the headless shell on disk, named to the repo's driver by VRPOKER_BROWSER (no file of the repo changed).
# No start under root 1,500 MB (B6631 (4)).
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b6631; O=$S/draw; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; D=pipeline/mouth/tracedraw_b6631.mjs
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
[ "${1:-}" = draw ] || { echo "no such stage"; exit 1; }
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O ] && { echo "STOPPED: the draw has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }
r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the ONE trace draw of B6631 (4): root $r MB, /dev/shm $s MB, load $l, memory $m MB; the browser $VRPOKER_BROWSER ($($VRPOKER_BROWSER --version 2>&1 | head -1)); the drawer sha256 $(sha $S/tracedraw_b6631.mjs | cut -c1-16)"
[ "$r" -ge 1500 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
H=/dev/shm/mi/b6374/draw/vince_tip.rough.glb; [ "$(sha $H | cut -c1-16)" = cf2fda54cd2315dc ] || { echo "STOPPED: the head is not cf2fda54"; exit 3; }
mkdir -p $O; cp $S/tracedraw_b6631.mjs $D; t0=$(date +%s)
node $D --preset night.first --line C6.21 --head $H --tipmap /dev/shm/mi/b6374/draw/tipmap.txt --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --sets /dev/shm/mi/b6596/sets_b6596.json --last 52 --out $O > $O/log.txt 2>&1; e=$?
echo $e > $O/exit; rm -f $D; echo "the draw: exit $e, $(( $(date +%s) - t0 )) s"
echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sm $O | cut -f1) MB"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the draw: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB; processes of the shell left: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)"
