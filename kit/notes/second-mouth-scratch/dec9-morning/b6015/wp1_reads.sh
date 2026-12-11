#!/bin/bash
# SCRATCH wp1_reads.sh (B6015 (1)): the bars' reads on the make wp1 after its draws, each by the tool its bar names, as the tools lie. Nothing is drawn or built here.
D=/tmp/l27; S=$D/str; export PYTHONPATH=/tmp/t2d/gl PYTHONDONTWRITEBYTECODE=1; K=/tmp/l18/str/base_rough_hold_seat26.3.png
python3 -B /tmp/l10/farlog.py $D/far_wr2b.rough.log > $D/far.wr2b.out 2>&1; python3 -B /tmp/l10/farlog.py $D/far_wp1.rough.log > $D/far.wp1.out 2>&1
python3 -B $D/b/wp1_pxdiff.py $S > $D/e.out 2>&1
timeout 250 python3 -B /tmp/l17/b5995/t2_g.py /tmp/t2d/gl /tmp/l18/wr2.rough.glb /tmp/l11/wr1.rough.glb /tmp/l17/far_keep $D/wp1.rough.glb $S/base_rough_spoken_seat26.3.png.record.json $S/base_rough_spoken_seat26.3.png $S/wp1_rough_spoken_seat26.3.png > $D/g.out 2> $D/g.err; echo "g exit $?" > $D/reads.prog
{ echo "== R2, R3 as worded: wp1's hold still against 695d329a's kept still ($(sha256sum $K | cut -c1-8))"; timeout 200 python3 -B /tmp/s113/ps1_read.py $K.record.json /tmp/s113/base.rough.glb $D/wp1.rough.glb $K $S/wp1_rough_hold_seat26.3.png
  echo "== beside, no bar: wp1's hold still against wr2's of the same run ($(sha256sum $S/base_rough_hold_seat26.3.png | cut -c1-8))"; timeout 200 python3 -B /tmp/s113/ps1_read.py $S/base_rough_hold_seat26.3.png.record.json /tmp/l18/wr2.rough.glb $D/wp1.rough.glb $S/base_rough_hold_seat26.3.png $S/wp1_rough_hold_seat26.3.png; } > $D/r23.out 2> $D/r23.err; echo "r23 exit $?" >> $D/reads.prog
{ echo "== R9 as worded: wp1's hold still against 695d329a's kept still"; timeout 200 python3 -B /tmp/s113/pr1_row9.py $K.record.json /tmp/s113/base.rough.glb $K $S/wp1_rough_hold_seat26.3.png; echo "exit $?"; } > $D/r9.out 2> $D/r9.err; echo "r9 done" >> $D/reads.prog
