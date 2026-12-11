#!/bin/bash
# SCRATCH wr07_make.sh (B6285 (4), the lead's word, 8:41 AM MT Dec 11): two makes in /tmp, one after the other, NO draw.
#  1 the control wb07: bcbbbe7c's own fit through this road, to see whether it gives the base film byte for byte
#    (/tmp/s113/base.film.glb, sha256 1b847a62...). It is deleted after its sha and size are printed.
#  2 the trial wr07: the same fit with ONE number changed: upperRowWideIn.film.mouthSmileRight 1.19 -> 1.07.
# The tool is the copy of pipeline/mouth used for w11 (/tmp/l90/tool; fit_mouth.py, teeth_nodes.py, make_piece.py and glbio.py
# read the same sha256 as bcbbbe7c's), the road is l11_make.sh as for w13 and w11 (in /tmp/l38/in.film.glb, from 708fd212).
# Nothing in the clone is touched; nothing is carried, placed or named. One process at a time. Stops under the floors.
D=/tmp/l99; C=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; O=$D/wr07.make.out; : > $O
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }; MF(){ free -m | awk 'NR==2{print $7}'; }
echo "start $(CK) disk $(DF) memory $(MF)" >> $O
[ $(MF) -ge 1500 ] && [ $(DF) -ge 3250 ] || { echo "STOPPED under a floor" >> $O; exit 1; }
[ $(pgrep -f 'vitest|t17_chain|cap.sh|onec.sh' | wc -l) -eq 0 ] || { echo "STOPPED: a draw is open" >> $O; exit 1; }
rm -rf $D/wb07tool $D/wr07tool; cp -r /tmp/l90/tool $D/wb07tool; cp -r /tmp/l90/tool $D/wr07tool
cp $D/base.fit.donnie.json $D/wb07tool/fit/donnie.json
python3 -B $D/wr07fit.py $D/base.fit.donnie.json $D/wr07tool/fit/donnie.json >> $O 2>&1 || { echo "STOPPED: the fit's one change did not land" >> $O; exit 1; }
echo "fits: base $(sha256sum $D/base.fit.donnie.json | cut -c1-8), control $(sha256sum $D/wb07tool/fit/donnie.json | cut -c1-8), trial $(sha256sum $D/wr07tool/fit/donnie.json | cut -c1-8)" >> $O
bash /tmp/l11/l11_make.sh wb07 $D/wb07tool film /tmp/l38/in.film.glb $C
echo "control: $(tail -n 1 /tmp/l11/wb07.film.log | cut -c1-120); the base film $(sha256sum /tmp/s113/base.film.glb | cut -c1-8) $(stat -c %s /tmp/s113/base.film.glb) B; same bytes: $(cmp -s /tmp/l11/wb07.film.glb /tmp/s113/base.film.glb && echo YES || echo NO)" >> $O
rm -f /tmp/l11/wb07.film.glb
[ $(MF) -ge 1500 ] && [ $(DF) -ge 3250 ] || { echo "STOPPED under a floor before the trial's make" >> $O; exit 1; }
bash /tmp/l11/l11_make.sh wr07 $D/wr07tool film /tmp/l38/in.film.glb $C
echo "trial: $(tail -n 1 /tmp/l11/wr07.film.log | cut -c1-120); exits: $(grep -c 'exit 0' /tmp/l11/wr07.film.log) of 3 at 0" >> $O
rm -rf $D/wb07tool
echo "end $(CK) disk $(DF) memory $(MF)" >> $O
