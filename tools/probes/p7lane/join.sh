#!/bin/bash
# A probe, not a gate: join the pieces of one take into one file without redrawing (B8524, B8531, B8679).
#   bash tools/probes/p7lane/join.sh OUT.mp4 WHOLE.wav LANE1.mp4:KEEP LANE2.mp4:KEEP ...
# KEEP = frames kept from the start of that quarter (a multiple of 15: a piece edge, a key frame).
# Pictures are stream-copied; the sound is the one whole-take mix. Then every decoded frame of the joined
# file is compared with the same frame of its quarter (framemd5).
set -euo pipefail
out=$1; wav=$2; shift 2
w=$(dirname "$out")/.join.$$; mkdir -p "$w"; : > "$w/list.txt"; : > "$w/want.md5"; n=0; total=0
for q in "$@"; do
  f=${q%%:*}; keep=${q##*:}; n=$((n+1))
  ffmpeg -v error -nostdin -y -i "$f" -map 0:v:0 -c:v copy -frames:v "$keep" "$w/p$n.mp4"
  got=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$w/p$n.mp4")
  [ "$got" = "$keep" ] || { echo "FAIL: $f kept $got frames, not $keep"; exit 1; }
  echo "file '$(realpath "$w/p$n.mp4")'" >> "$w/list.txt"
  ffmpeg -v error -nostdin -i "$f" -map 0:v:0 -f framemd5 - | grep -v '^#' | awk -F, '{print $6}' | head -n "$keep" >> "$w/want.md5"
  total=$((total+keep))
done
ffmpeg -v error -nostdin -y -f concat -safe 0 -i "$w/list.txt" -i "$wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$out"
ffmpeg -v error -nostdin -i "$out" -map 0:v:0 -f framemd5 - | grep -v '^#' | awk -F, '{print $6}' > "$w/got.md5"
frames=$(wc -l < "$w/got.md5")
steps=$(ffprobe -v error -select_streams v:0 -show_entries packet=pts_time -of csv=p=0 "$out" | awk 'NR>1{d=$1-p; if (d<0.0333||d>0.0334) c++} {p=$1} END{print c+0}')
if cmp -s "$w/got.md5" "$w/want.md5"; then same=yes; else same=NO; fi
echo "joined $out: $frames frames (asked $total); decoded frames equal to the quarters': $same; uneven steps: $steps; sha256 $(sha256sum "$out" | cut -c1-64)"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -of compact "$out"
rm -rf "$w"
[ "$same" = yes ] && [ "$frames" = "$total" ] && [ "$steps" = 0 ]
