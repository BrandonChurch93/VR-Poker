#!/usr/bin/env bash
# chain_b6754k.sh draw (B6754 (1); WORDS_K_b6754.md pushed first). chain_b6724b.sh's own lines, for read K: the folder, the drawer, the two flags --bdir and
# --bprint in place of --a, and a check that read B's two 4 mm stills in shared memory are the pushed print's. ONE stage, ONE process: one rough page,
# frames 0 to 52, 20 stills at frame 46 (c2, c3): read K (kread_b6754.mjs), on the tip, in the scratch clone on the tip (chain_b6232.sh tip before, back
# after); every write in shared memory; nothing is copied into the clone or the root tree. The run is stopped at 400 s (timeout); if the stop ends
# it there is no second start. No start under root 1,640 MB, under /dev/shm 1,000 MB, under memory 1,500 MB, over load 4.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b6754; O=$S/drawk; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; T=$W/pipeline/mouth/trials/b6754; D=$T/kread_b6754.mjs
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $S; sha() { sha256sum "$1" | cut -c1-64; }
export VRPOKER_BROWSER=${SHELL_EXE:-$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell}
pushed() { [ -z "$(git -C $W status --short pipeline/mouth/trials/b6754)" ] && [ "$(git -C $W rev-parse HEAD)" = "$(git -C $W rev-parse origin/agent/mouth-inside-trials)" ]; }
NEAR=/dev/shm/mi/b6697/near.json; B97=/dev/shm/mi/b6697/draw/print.json; R2=$W/pipeline/mouth/trials/b6696/out/r2.out; BDIR=/dev/shm/mi/b6724/drawb; BPRINT=$W/pipeline/mouth/trials/b6724/out/b/print.json
ARGS="--pagelib $C/tools/lib/page.mjs --preset night.first --line C6.21 --head /dev/shm/mi/b6374/draw/vince_tip.rough.glb --tipmap /dev/shm/mi/b6374/draw/tipmap.txt --rootpublic $W/public --sound /dev/shm/mi/b6320/sound --sets /dev/shm/mi/b6596/sets_b6596.json --rows /dev/shm/mi/b6537/draw/probe.json --b6374 /dev/shm/mi/b6374/draw/print.json --near $NEAR --b6697 $B97 --r2 $R2 --bdir $BDIR --bprint $BPRINT --last 52"
case "${1:-}" in
draw)
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O ] && { echo "STOPPED: the run has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ -x "$VRPOKER_BROWSER" ] || { echo "STOPPED: no browser at $VRPOKER_BROWSER"; exit 3; }
for f in $NEAR $B97 $R2 $BPRINT $BDIR/c2_seat_r20.before4mm.png $BDIR/c3_seat_l20.before4mm.png; do [ -s $f ] || { echo "STOPPED: no $f"; exit 3; }; done
[ "$(sha $B97)" = "$(sha $W/pipeline/mouth/trials/b6697/out/print.json)" ] || { echo "STOPPED: b6697's print in shared memory is not the pushed one"; exit 3; }
for k in c2_seat_r20 c3_seat_l20; do grep -q "\"sha256\": \"$(sha $BDIR/$k.before4mm.png)\"" $BPRINT || { echo "STOPPED: read B's 4 mm still of $k in shared memory is not in the pushed print"; exit 3; }; done
pushed || { echo "STOPPED: the drawer is not as pushed"; exit 3; }
r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the ONE page run of B6754 (1), read K: root $r MB, /dev/shm $s MB, load $l, memory $m MB; the browser $VRPOKER_BROWSER ($($VRPOKER_BROWSER --version 2>&1 | head -1)); the drawer sha256 $(sha $D | cut -c1-16); near.json sha256 $(sha $NEAR | cut -c1-16); b6697's print sha256 $(sha $B97 | cut -c1-16); read B's 4 mm stills sha256 $(sha $BDIR/c2_seat_r20.before4mm.png | cut -c1-16), $(sha $BDIR/c3_seat_l20.before4mm.png | cut -c1-16)"
[ "$r" -ge 1640 ] && [ "$s" -ge 1000 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
[ "$(ps -eo args | grep -v grep | grep -c chrome-headless-shell)" = 0 ] || { echo "STOPPED: a browser of the shell is running; one process"; exit 9; }
H=/dev/shm/mi/b6374/draw/vince_tip.rough.glb; [ "$(sha $H | cut -c1-16)" = cf2fda54cd2315dc ] || { echo "STOPPED: the head is not cf2fda54"; exit 3; }
lib=$(node --input-type=module -e "const m = await import('file://$C/tools/lib/page.mjs'); console.log(Object.keys(m).sort().join(' '));" 2>&1 | tail -1); echo "the tip's page lib by its path gives: $lib"
case " $lib " in *" openPage "*) ;; *) echo "STOPPED: the page lib does not give openPage by its path"; exit 4;; esac; case " $lib " in *" pngOf "*) ;; *) echo "STOPPED: no pngOf"; exit 4;; esac
mkdir -p $O; t0=$(date +%s)
timeout -k 15 400 node $D $ARGS --out $O > $O/log.txt 2>&1; e=$?
echo $e > $O/exit; echo "the run: exit $e (124: stopped by the clock at 400 s), $(( $(date +%s) - t0 )) s"
echo "files: $(ls $O | wc -l), png $(ls $O | grep -c '\.png$'), $(du -sm $O | cut -f1) MB"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; the root tree after: status [$(git -C $W status --short | tr '\n' ' ')]"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the run: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB; processes of the shell left: $(ps -eo args | grep -v grep | grep -c chrome-headless-shell)";;
*) echo "no such stage"; exit 1;;
esac
