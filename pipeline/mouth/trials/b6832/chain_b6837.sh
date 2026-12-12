#!/usr/bin/env bash
# chain_b6837.sh <ps|check|draw> (B6837 (4); WORDS_P_b6837.md pushed first). chain_b6803d.sh's own form and guards, for the ONE page run of
# B6837 (4). Each stage is one thing; its print is kept as it came in /dev/shm/mi/b6837/stage_p_<stage>.out (tee); the stage's exit is the call's.
# ps:    a look, nothing started: the processes by memory, the load, the memory, the disks.
# check: by file, no page: `bash -n` of this chain and `node --check` of the drawer, both as pushed (each parses a file and runs nothing).
# draw:  ONE stage, ONE process: one rough page, frames 0 to 52, then frame 46 asked again; at c2 and c3 a plain still read at the head's draw,
#        a plain still with the px's part left out of the head's list, one with each named triangle alone left out, and a plain still after; then
#        frame 20 and the same at c1 (no named triangle): w6draw_b6837.mjs, 14 stills, no paint shown in any. On the tip, in the scratch clone on
#        the tip (chain_b6232.sh tip before, back after); every write in shared memory. Forecast 285 s; ended from outside at 356 s by the wall
#        (1.25 times the forecast, B6837 (4)); the drawer begins no cell past 330 s; ended from outside it writes its print. No second start.
#        No start under root 1,640 MB, under /dev/shm 1,000 MB, under memory 1,500 MB, over load 4.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b6837; O=$S/draw; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b6832; D=$T/w6draw_b6837.mjs
BOUND=356
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b6832 pipeline/mouth/trials/b6803 pipeline/mouth/trials/b6374)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W rev-parse origin/agent/mouth-inside-trials)" ]; }
H=/dev/shm/mi/b6374/draw/vince_tip.rough.glb
ARGS="--pagelib $C/tools/lib/page.mjs --preset night.first --line C6.21 --head $H --tipmap /dev/shm/mi/b6374/draw/tipmap.txt --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --frames 46 --withinstant --last 52"
stage() {
case "${1:-}" in
ps)
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') a look: load $(cat /proc/loadavg); memory free $(free -m | awk '/^Mem:/{print $7}') MB; root $(df -m / | awk 'NR==2{print $4}') MB; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
ps -eo pid,etimes,pcpu,rss,args --sort=-rss | cut -c1-150 | head -14; echo "processes of the shell: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)";;
check)
pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
bash -n "$T/chain_b6837.sh"; e0=$?; echo "bash -n of this chain as pushed (sha256 $(sha $T/chain_b6837.sh | cut -c1-16), $(wc -l < $T/chain_b6837.sh) lines): exit $e0"
node --check $D; e=$?; echo "node --check of the drawer as pushed (sha256 $(sha $D | cut -c1-16), $(wc -l < $D) lines): exit $e"; exit $(( e0 + e ));;
draw)
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O ] && { echo "STOPPED: the run has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }
for f in $H /dev/shm/mi/b6374/draw/tipmap.txt /dev/shm/mi/b6374/draw/print.json /dev/shm/mi/b6537/draw/probe.json; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the ONE page run of B6837 (4), W6 at the five px with W8's read and W9: root $r MB, /dev/shm $s MB, load $l, memory $m MB; the browser $VRPOKER_BROWSER ($($VRPOKER_BROWSER --version 2>&1 | head -1)); the drawer sha256 $(sha $D | cut -c1-16)"
[ "$r" -ge 1640 ] && [ "$s" -ge 1000 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
[ "$(ps -eo args | grep -v grep | grep -c chrome-headless-shell)" = 0 ] || { echo "STOPPED: a browser of the shell is running; one process"; exit 9; }
[ "$(sha $H | cut -c1-16)" = cf2fda54cd2315dc ] || { echo "STOPPED: the head is not cf2fda54"; exit 3; }
lib=$(node --input-type=module -e "const m = await import('file://$C/tools/lib/page.mjs'); console.log(Object.keys(m).sort().join(' '));" 2>&1 | tail -1); echo "the tip's page lib by its path gives: $lib"
case " $lib " in *" openPage "*) ;; *) echo "STOPPED: the page lib does not give openPage by its path"; exit 4;; esac; case " $lib " in *" pngOf "*) ;; *) echo "STOPPED: no pngOf"; exit 4;; esac
mkdir -p $O; t0=$(date +%s)
timeout -k 15 $BOUND node $D $ARGS --out $O 2>&1 | tee $O/log.txt; e=${PIPESTATUS[0]}
echo $e > $O/exit; echo "the run: exit $e (124: ended from outside at the bound of $BOUND s; 8: ended from outside, the print written; 7: the drawer's own stop or a failure, see the log), $(( $(date +%s) - t0 )) s"
echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sm $O | cut -f1) MB"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; the root tree after: status [$(git -C $W status --short | tr '\n' ' ')]"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the run: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB; processes of the shell left: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)";;
*) echo "no such stage"; exit 1;;
esac
}
case "${1:-}" in ps|check|draw) stage "$1" 2>&1 | tee $S/stage_p_$1.out; exit ${PIPESTATUS[0]};; *) echo "no such stage"; exit 1;; esac
