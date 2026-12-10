#!/bin/bash
# SCRATCH t2_tone_proof.sh (B5905 (2)): the proof before the read. On the base without the trial (the head files of bfa3d3fa), the paint tool as it stands and the changed tool
# print the same line, to the last printed digit. $1 = a checkout of bfa3d3fa (read alone). The changed tool is /tmp/t2d/paint_tone.new.py; both run beside the base's own glbio.py.
R=$1; D=/tmp/t2d/pt; rm -rf $D; mkdir -p $D/old $D/new; cd $R || exit 1
cp pipeline/mouth/glbio.py $D/old/; cp pipeline/mouth/glbio.py $D/new/; cp pipeline/mouth/paint_tone.py $D/old/paint_tone.py; cp /tmp/t2d/paint_tone.new.py $D/new/paint_tone.py
echo "B5905 (2) proof, read $(TZ=America/Boise date '+%-I:%M:%S %p') MT, Dec 10. Tree $(git rev-parse HEAD), stray $(git status --short | wc -l)."
echo "The tool as it stands: pipeline/mouth/paint_tone.py sha256 $(sha256sum $D/old/paint_tone.py | cut -c1-12). The changed tool: sha256 $(sha256sum $D/new/paint_tone.py | cut -c1-12). Lines that differ: $(diff $D/old/paint_tone.py $D/new/paint_tone.py | rg -c '^[<>]')."
echo "Arguments: the tone test's own for Donnie (tests/scene.donnie.mouth-tone.test.ts line 31): grade 1.92 2.48 2.28, box 0 -0.084 0.01 0.036 0.012 0.018. Sal's and Vince's files are read with the same arguments, only to hold the two tools to one another on a head whose teeth lie in the head's draw."
bad=0
for man in donnie sal vince; do for tier in rough film; do
  f=public/assets/men/$man-head.$tier.glb; [ -s $f ] || { echo "  $man $tier: NO FILE"; continue; }
  a=$(python3 $D/old/paint_tone.py $f 1.92 2.48 2.28 0 -0.084 0.01 0.036 0.012 0.018 2>&1 | tail -1); ea=$?
  b=$(python3 $D/new/paint_tone.py $f 1.92 2.48 2.28 0 -0.084 0.01 0.036 0.012 0.018 2>&1 | tail -1); eb=$?
  if [ "$a" = "$b" ]; then s="THE SAME, byte for byte"; else s="DIFFER"; bad=$((bad+1)); fi
  echo "  $man $tier ($(sha256sum $f | cut -c1-8)): $s; $(echo "$a" | wc -c) bytes a line"
  echo "    as it stands: $a"
  echo "    changed:      $b"
done; done
echo "files where the two prints differ: $bad"
