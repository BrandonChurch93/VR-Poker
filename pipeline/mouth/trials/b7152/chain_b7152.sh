#!/usr/bin/env bash
# chain_b7152.sh <ps|check|draw> (WORDS_b7152.md pushed first; B7152 (4): chain_b7138.sh by content, written by mk_b7152.py: names, folders; the plan is frame 20, c1, px (472, 535), the depth read with none out, then the halving over part 5's triangles (11 reads by forecast), the list read back; forecast 315 to 350 s; before it the words of chain_b7138.sh stand: B7138 (2): chain3_b7118.sh by content, written by mk_b7138.py: names, folders; the plan is frame 20, c1, px (472, 535), faces 9586 and 9690 left out TOGETHER at the depth read's still, then none, no colour still of one face, the list read back; forecast 264 to 290 s; before it the words of chain3_b7118.sh stand: B7118 (3): chain_b7101.sh by content, written by mk_b7118.py: names, folders; the plan is frame 20, c1, px (472, 535), faces 9586 and 9690 left out in turn at two colour stills and at the depth read's still, the depth read made three times, where the words below say c3, frame 46, C8, face 8765 or 7 stills; forecast 264 to 290 s; before it the words of chain_b7101.sh stand: face 8765 is left out of the head's list at one colour still and at the depth read's still, where the words below say no list is changed; forecast 270 s; the plan is frame 46, c3, px (497, 527) and (528, 556), where the words below say frame 20, c1). chain_b7019.sh, its lines as they stood, written by mk_gdraw_b7058.py, changed by content: the names,
# the folders, the bound, the words of the stages. Each stage is one thing; its print is kept as it came in /dev/shm/mi/b7152/stage_d_<stage>.out
# (tee); the stage's exit is the call's.
# ps:    a look, nothing started: the processes by memory, the load, the memory, the disks.
# check: by file, no page: `bash -n` of this chain and `node --check` of the drawer, both as pushed (each parses a file and runs nothing).
# draw:  ONE stage, ONE process: one rough page, frames 0 to 52, then frame 46 asked again (the aim is made there, as before), then frame 20: at
#        c1 a plain still read at the head's draw, ONE still with the stored depth and the sample places read at the head's draw, and a plain
#        still after; before it ONE still more, the watch (the stored depth at the px's samples before and after every
#        draw of a thing under the head's root) and ONE still more, the with still (what the page draws the head with, read
#        at the head's own draw, nothing set) and ONE still more, the gpu still (the GPU's own point buffer and shapes' texture read back at the
#        head's own draw, nothing of the scene set) and ONE still more, the corner still (the GPU's own face list read back and gl_Position of
#        every point taken with the head's own vertex text, no px filled, nothing of the scene set): ldraw_b7152.mjs, 7 stills, no paint shown in any, no list of the head's changed. On the tip, in the scratch clone on the tip
#        (chain_b6232.sh tip before, back after); every write in shared memory. Forecast 290 s; ended from outside at 360 s by the wall (1.24
#        times the forecast, B7058 (2)); the drawer begins no cell past 300 s; ended from outside it writes its print.
#        No start under root 1,640 MB, under /dev/shm 1,000 MB, under memory 1,500 MB, over load 4.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b7152; O=$S/draw; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b7152; D=$T/ldraw_b7152.mjs
BOUND=360
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b7152 pipeline/mouth/trials/b7138 pipeline/mouth/trials/b7118 pipeline/mouth/trials/b7101 pipeline/mouth/trials/b7058 pipeline/mouth/trials/b7019 pipeline/mouth/trials/b6984 pipeline/mouth/trials/b6956 pipeline/mouth/trials/b6936 pipeline/mouth/trials/b6921 pipeline/mouth/trials/b6907 pipeline/mouth/trials/b6889 pipeline/mouth/trials/b6832 pipeline/mouth/trials/b6803 pipeline/mouth/trials/b6374)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W rev-parse origin/agent/mouth-inside-trials)" ]; }
H=/dev/shm/mi/b6374/draw/vince_tip.rough.glb
ARGS="--pagelib $C/tools/lib/page.mjs --preset night.first --line C6.21 --head $H --tipmap /dev/shm/mi/b6374/draw/tipmap.txt --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --frames 46 --withinstant --last 52"
stage() {
case "${1:-}" in
ps)
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') a look: load $(cat /proc/loadavg); memory free $(free -m | awk '/^Mem:/{print $7}') MB; root $(df -m / | awk 'NR==2{print $4}') MB; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
ps -eo pid,etimes,pcpu,rss,args --sort=-rss | cut -c1-150 | head -14; echo "processes of the shell: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)";;
check)
pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
bash -n "$T/chain_b7152.sh"; e0=$?; echo "bash -n of this chain as pushed (sha256 $(sha $T/chain_b7152.sh | cut -c1-16), $(wc -l < $T/chain_b7152.sh) lines): exit $e0"
node --check $D; e=$?; echo "node --check of the drawer as pushed (sha256 $(sha $D | cut -c1-16), $(wc -l < $D) lines): exit $e"; exit $(( e0 + e ));;
draw)
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O ] && { echo "STOPPED: the run has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }
for f in $H /dev/shm/mi/b6374/draw/tipmap.txt /dev/shm/mi/b6374/draw/print.json /dev/shm/mi/b6537/draw/probe.json; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
pushed || { echo "STOPPED: the tools are not as pushed"; exit 3; }
r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the page run of B7058 (2), C8, the stored depth at (497, 527) and (528, 556), frame 46, c3, the sample places, C5's counts and C7's slopes in the depth read's hook: root $r MB, /dev/shm $s MB, load $l, memory $m MB; the browser $VRPOKER_BROWSER ($($VRPOKER_BROWSER --version 2>&1 | head -1)); the drawer sha256 $(sha $D | cut -c1-16)"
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
case "${1:-}" in ps|check|draw) stage "$1" 2>&1 | tee $S/stage_d_$1.out; exit ${PIPESTATUS[0]};; *) echo "no such stage"; exit 1;; esac
