#!/bin/sh
# the plates strip of a part again, without joining again. usage: sh plates.sh <part>
set -e
D=/tmp/look/mend/tt24; N=$1; OUT="/tmp/look/send/tt24/Test Talk 24 - part $N of 5.mp4"
rm -f $D/every/p$N/mid-*.png
i=0; ins=""; while read row f; do i=$((i+1)); ffmpeg -nostdin -v error -y -i "$OUT" -vf "select=eq(n\,$f),crop=960:260:160:330,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf:text='$row frame $f':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black" -frames:v 1 $D/every/p$N/mid-$i.png; ins="$ins -i $D/every/p$N/mid-$i.png"; done < $D/every/p$N/mid.txt
ffmpeg -nostdin -v error -y $ins -filter_complex "vstack=inputs=$i" -q:v 2 $D/every/p$N/plates.jpg
echo "$i plates"
