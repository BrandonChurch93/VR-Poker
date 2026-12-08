#!/bin/sh
# Test Talk 24, one part of 6 rows (the lead's B2770 (2)). usage: sh part.sh <part number from 1>
# Joins the part (join.mjs), makes sheets of every frame (8x6 tiles of 320x180, the join's frame number under each) and one
# strip of plates: the middle frame of each row, cropped to the plate's place at full size.
set -e
D=/tmp/look/mend/tt24; N=$1; S=/tmp/look/send/tt24; mkdir -p $S $D/every/p$N
OUT="$S/Test Talk 24 - part $N of 5.mp4"
cd /home/user/workspace/VR-Poker
VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 node $D/join.mjs "$OUT" $(( (N-1)*6 )) 6 p$N > $D/join-p$N.out 2> $D/join-p$N.err
rm -f $D/every/p$N/*.jpg
ffmpeg -v error -y -i "$OUT" -vf "scale=320:180,pad=320:204:0:0:black,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf:text='%{eif\:n\:d}':x=4:y=184:fontsize=16:fontcolor=white,tile=8x6" -q:v 3 "$D/every/p$N/sheet-%02d.jpg"
# the plates: the middle frame of each row
node -e '
const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));
console.log(j.parts.map(p=>p.row+" "+(p.firstFrameInTheJoin+Math.floor(p.frames/2))).join("\n"))' $D/join-p$N/join.json > $D/every/p$N/mid.txt
i=0; ins=""; while read row f; do i=$((i+1)); ffmpeg -nostdin -v error -y -i "$OUT" -vf "select=eq(n\,$f),crop=960:260:160:330,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf:text='$row frame $f':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black" -frames:v 1 $D/every/p$N/mid-$i.png; ins="$ins -i $D/every/p$N/mid-$i.png"; done < $D/every/p$N/mid.txt
ffmpeg -v error -y $ins -filter_complex "vstack=inputs=$i" -q:v 2 $D/every/p$N/plates.jpg
ls $D/every/p$N/ | tr '\n' ' '; echo; echo "part $N joined $(TZ=America/Boise date '+%-I:%M:%S %p MT')"
