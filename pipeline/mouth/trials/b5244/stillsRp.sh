#!/bin/bash
# stillsRp.sh: B5244 (4), trial VT90Rp: reads the ONE draw's stills (/dev/shm/mi/v79/stills/vt90Rp) against BARS_l.md's (E1) to (E5) and (N2), VT90L's
# stills of 9:3x AM (/tmp/mouth-proof/vparts/vt90L) beside. Draws nothing, fits nothing; root is not written.
cd /home/user/workspace/VR-Poker; B=pipeline/mouth/trials; V=/dev/shm/mi/v79; S=$V/stills; O=$V/rp; L=/tmp/mouth-proof/vparts/vt90L
python3 $B/b5057/lowertop.py vt90Rp_film_seat6 $S/vt90Rp/vince_film_seat6_laugh.png $S/vt90Rp/vince_film_seat6_laugh.parts.png 0,0,1080,1080 vt90Rp_film_seat $S/vt90Rp/vince_film_seat_laugh.png $S/vt90Rp/vince_film_seat_laugh.parts.png 0,0,1080,1080 > $O/lowertop.vt90Rp.json 2> $O/lowertop.vt90Rp.err || echo "lowertop stopped: $(tail -1 $O/lowertop.vt90Rp.err)"
python3 - $O/lowertop.vt90Rp.json $B/b5160/lowertop.vt90L.json <<'P'
import json, sys
for p in sys.argv[1:]:
    for k, v in json.load(open(p)).items():
        print(f"{k}: step {v['stepPx']} px at column {v['stepAtColumn']}, joint's step {v['jointStepPx']} px at column {v['jointStepAtColumn']}, row {v['rowPx']} px, W {v['W']}")
P
(cd $S && ln -sfn $L vt90L && python3 /home/user/workspace/VR-Poker/$B/b5098/endpieces.py vt90Rp/vince_film_seat6_laugh.parts.png vt90Rp/vince_film_seat_laugh.parts.png vt90L/vince_film_seat6_laugh.parts.png vt90L/vince_film_seat_laugh.parts.png) > $O/endpieces.vt90Rp.laugh.txt 2>&1; cat $O/endpieces.vt90Rp.laugh.txt
python3 $B/b5136/outside.py $L $S/vt90Rp > $O/outside.vt90L_vt90Rp.txt 2>&1; cat $O/outside.vt90L_vt90Rp.txt
python3 $B/b5188/diffby.py $L $S/vt90Rp vince_film_seat6_laugh vince_film_seat_laugh > $O/diffby.vt90L_vt90Rp.txt 2>&1; head -c 1500 $O/diffby.vt90L_vt90Rp.txt
python3 $B/b5136/outside.py /tmp/mouth-proof/vparts/vt90R $S/vt90Rp > $O/outside.vt90R_vt90Rp.txt 2>&1; echo "beside, against the refit's stills of 11:09 AM:"; grep -v "^   " $O/outside.vt90R_vt90Rp.txt
echo d > $V/stillsRp.done
