#!/bin/bash
# SCRATCH m2.sh (B5753, bar M2): the merge's own pipeline/mouth (git archive of the merge, no knob, no scratch copy of a tool) over 010bfedb's head files.
# Out: /tmp/s112/m2.<tier>.glb. Nothing in the clone is touched. Disk read before and after each tier; stops under 3,000 MB.
H=/tmp/s112/mm/pipeline/mouth; D=/tmp/s112; rm -f $D/m2.out $D/m2.done
/usr/local/bin/python3 -B $H/make_piece.py $H/built >/dev/null 2>$D/m2.piece.err
for t in rough film; do
  f=$(df -m / | awk 'NR==2{print $4}'); echo "disk before $t: $f MB" >> $D/m2.out; [ "$f" -ge 3000 ] || { echo "STOP under the floor before $t" >> $D/m2.out; break; }
  /usr/local/bin/python3 -B $H/fit_mouth.py --man donnie --tier $t --in /tmp/pit/in/donnie-head.$t.glb --out $D/m2.$t.raw.glb --report $D/m2.$t.json --from 010bfedb68fc9e6fb0690e6cd57d84b8f469d16e >/dev/null 2>$D/m2.$t.err || { echo "$t fit failed: $(tail -2 $D/m2.$t.err)" >> $D/m2.out; continue; }
  /usr/local/bin/python3 -B $H/teeth_nodes.py $D/m2.$t.raw.glb $D/m2.$t.glb --material donnie_clay_teeth --report $D/m2.$t.nodes.json >/dev/null 2>>$D/m2.$t.err; rm -f $D/m2.$t.raw.glb
  echo "m2 $t $(sha256sum $D/m2.$t.glb | cut -c1-8) $(stat -c %s $D/m2.$t.glb) B; disk after: $(df -m / | awk 'NR==2{print $4}') MB; $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/m2.out
done
echo done > $D/m2.done
