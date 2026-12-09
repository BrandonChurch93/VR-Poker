#!/bin/bash
# print_shut_lines_flecks_without_the_normal_picture.sh STILLSDIR PROOFDIR (the list's line "the shut line's flecks"; a print of its
# cause before any bar): both readers of sheet m343 name light flecks on the shut line on both tiers. Read before (483fc3d02,
# 8d2985211): the fleck px are the head's skin; COLOR_0 is no part; UNKNOWN: the normal picture's part and the light's.
# Here: TEST COPIES of the standing fitted pair whose material donnie_clay_face has no normalTexture (nothing else changed; the
# copies lie in /dev/shm/x/nn, outside the tree; no kind, never placed, never named as a head), drawn at the page's closed smile
# as the standing stills were (gl, the seat, setCamera 26.3), then the same reading by the same reader in the same box
# (712,512 to 894,532; a line px stands 20 Lum or more over both neighbours across). No head file is changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; F=/dev/shm/f; N=/dev/shm/x/nn; O=/tmp/rr/nn; S=$1; G=$2; mkdir -p $N $O $S $G; L=$G/log.txt; cd $D || exit 1
SH='{"mouthSmileLeft":0.74,"mouthSmileRight":0.74,"cheekSquintLeft":0.48,"cheekSquintRight":0.48}'; : > $G/jobs.txt
for t in film rough; do
  python3 -B second_builder/test_copy_without_the_normal_picture.py --glb $F/w7.n.$t.glb --material donnie_clay_face --out $N/test.$t.glb > $G/test_copy_$t.json 2>> $L; echo "copy $t exit $?" >> $L
  echo "testNoNormalPicture.$t.smile|$t|$N/test.$t.glb|gl|26.3|pageSmileDonnie01cede1a|$SH" >> $G/jobs.txt
done
bash second_builder/stills_by_jobs.sh $G/jobs.txt $S 4643; echo "stills exit $?" >> $L
for t in film rough; do n=testNoNormalPicture.$t.smile
  python3 -B trace_box.py --still $S/$n.png --glb $N/test.$t.glb --box 712,512,894,532 --out $O/$n.tr.json > $O/$n.tr.log 2>&1; echo "trace $t exit $?" >> $L
  python3 -B second_builder/thin_pale_line_px_by_part.py --still $S/$n.png --trace $O/$n.tr.json --box 712,512,894,532 --over 20 \
    --says "the shut line's light flecks on a TEST COPY of the standing fitted $t whose face material has no normal picture (no kind; a print's file alone), the page's closed smile, gl, the seat, 26.3; the same box and rule as 483fc3d02" \
    --out $G/shut_lines_flecks_without_the_normal_picture_$t.json >> $G/print.txt 2>&1; echo "read $t exit $?" >> $L
done
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
