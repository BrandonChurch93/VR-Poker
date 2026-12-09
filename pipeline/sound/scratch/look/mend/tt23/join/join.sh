#!/bin/sh
# Test Talk 23 as one file: the nine clips' picture streams copied as the clip tool drew them (row 8 to frame 70), the sound
# each row's mix before the coder (made again and proven against the clip's packets by remix.mjs), end to end, one gain, coded ONCE.
# join.sh <gain dB> <out>
set -e
cd /tmp/look/mend/tt23/join; S=/tmp/look/send/tt23; G="$1"; OUT="$2"
ffmpeg -v error -y -i "$S/TT23 row 8 - C10.11 Donnie on the faces 7d6df7bd6.mp4" -an -c:v copy -frames:v 71 row8v.mp4
: > list.txt
for b in "TT23 row 1 - seed 3 B12.05 to B12.07" "TT23 row 1b - seed 3 nobody plays on B12.05 B12.06 B12.07" "TT23 row 2 - D2.79 Sal" "TT23 row 3 - C5.05 Vince" "TT23 row 4 - E4.09 Donnie" "TT23 row 5 - A10.23 Sal on the faces 7d6df7bd6" "TT23 row 6 - A7.12 Sal on the faces 7d6df7bd6" "TT23 row 7 - D1.106 Vince on the faces 7d6df7bd6"; do echo "file '$S/$b.mp4'" >> list.txt; done
echo "file '$PWD/row8v.mp4'" >> list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -an -c:v copy video.mp4
ffmpeg -v error -y -i 1.wav -i 1b.wav -i 2.wav -i 3.wav -i 4.wav -i 5.wav -i 6.wav -i 7.wav -i 8.wav -filter_complex "[8:a]atrim=end_sample=113600[c];[0:a][1:a][2:a][3:a][4:a][5:a][6:a][7:a][c]concat=n=9:v=0:a=1[j];[j]volume=${G}dB[o]" -map "[o]" -c:a pcm_s16le all.wav
ffmpeg -v error -y -i video.mp4 -i all.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate,sample_rate,channels,duration -of csv=p=0 "$OUT"
