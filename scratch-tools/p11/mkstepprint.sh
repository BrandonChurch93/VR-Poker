#!/bin/bash
# builds /tmp/scratch/p11/stepw.vince.print.txt from the step window's output and the merge's log
set -e
O=/tmp/scratch/p11/stepw.vince.print.txt
{
echo "VINCE'S TRIAL bd5c1fa1cd15afd74500e53aaf196a87396a9f8f: THE WRIST'S STEP ONTO TICK 52,344, THE 0.15 mm IN PX BY SUM, AND THE READ OF Z94'S FILES ON THE SCRATCH MERGE (B5273 (3))"
echo "Made $(TZ=America/Boise date '+%Y-%m-%d %H:%M:%S') Mountain Time by men_glass_holds_builder. A print, not a proof; no picture drawn; nothing named to the joiner."
echo
echo "1. THE STEP WINDOW, MEASURED on clean bd5c1fa1 (probe zz.stepw.vince.test.ts, tsc 0, 1 passed, 27 s), seed 3, rough, ticks 52,300 to 52,364:"
grep -E '^(tick|IN THE WINDOW)' /tmp/scratch/p11/stepw.vince.R.txt | cut -c1-400
echo
echo "   Read: the trial's smooth step is larger than the file's on FOUR steps (onto 52,332 +0.1498, 52,336 +0.1499, 52,340 +0.1500, 52,344 +0.1500 mm); the step onto 52,344 is the first after the 16 ticks; onto 52,328 it is 0.6028 mm smaller; from 52,348 on equal. On every tick the trial's smooth step equals the join in steps'."
echo
echo "2. PX AT THE SEAT, BY SUM (no picture drawn):"
grep -E '^PX BY SUM' /tmp/scratch/p11/stepw.vince.R.txt | cut -c1-600
echo "   by depth, 720 / 1080 / 2160 high: 0.1500 mm = 0.0934 / 0.1401 / 0.2801 px; 0.6028 mm = 0.3752 / 0.5628 / 1.1257 px; the file's 0.7881 mm apart = 0.4906 / 0.7359 / 1.4717 px."
echo "   The eye is STATED from src/capture/views.ts (room.v1); which height is meant by a drawn px is UNKNOWN to the builder."
echo
echo "3. THE SCRATCH MERGE 2dc51d153e287d52d7804b4ce1af2a499d500f01 (bd5c1fa1 x Z94 963c2c052da1996f8885eb55832a4120b3353fe1; git merge-tree exit 0; differs from Z94 only in src/scenes/vince/built/man.ts and tests/men.reachjoins.test.ts), each file alone, clean tree, MEASURED:"
cut -c1-200 /tmp/scratch/mv.log
echo
echo "   Beside it, MEASURED on clean Z94 963c2c05 this morning (11:33 to 11:56): tsc 0 (7 s); scene.men.holds 15/15 (11 s); men.headcost 4 passed, 2 expected fail (28 s); men.outsidesip 2/2 (126 s; 0.2304 tick 62,848 / 0.2331 tick 49,652 / 0.2377 tick 20,188); men.headturn 2/2 (216 s); men.sip 5/5 (250 s); men.pacejoin 3/3 (70 s); men.joinread 3/3 (458 s); men.siprelease 10/10 (202 s). men.moneyhand was not read on Z94 by this builder. men.reachjoins is not in Z94; on aa3c5c76 both rows were red (Vince 16 ticks 0.7881 mm, Donnie 16 ticks 0.1227 mm)."
echo "   men.outsidesip on the merge:"
grep -hoE '0\.2[0-9]{3} rad at tick [0-9]+' /tmp/scratch/mv/men.outsidesip.txt | sort -u | sed 's/^/     /'
echo "   men.reachjoins on the merge:"
grep -hE '^MEASURED' /tmp/scratch/mv/men.reachjoins.txt | cut -c1-260 | sed 's/^/     /'
} > $O
wc -l $O
