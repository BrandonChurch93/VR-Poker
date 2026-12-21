set -euo pipefail
date -Ins
ps -o pid,pgid -p $$
export GIT_NO_LAZY_FETCH=1
gate(){ v=$(df -B1 .|awk 'END{print $4}'); echo "$1 $v"; test "$v" -gt 5368709120; }
gate begin
(cd "$VRPOKER_REFERENCE_COPY"; test "$(git hash-object MANIFEST.sha256)" = 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0; sha256sum --strict -c MANIFEST.sha256)
take=$1; wav=$2; work=$3; out=$4
test "$(sha256sum "$wav"|cut -d' ' -f1)" = f7cc74dbffdddfaaec13a4a93ccbbe7363f45e716ee109006c50c39890289045
gate capture
node tests/B16326/capture.mjs "$take" "$work" "$out"
gate encode
ffmpeg -v error -nostdin -n -framerate 30 -start_number 150 -i "$work/%d.png" -i "$wav" +  -map 0:v:0 -map 1:a:0 -af 'atrim=start_sample=240000:end_sample=590400,asetpts=PTS-STARTPTS' +  -c:v libx264 -threads:v 4 -preset medium -crf 17 -pix_fmt yuv420p -bf 0 -g 30 -video_track_timescale 15360 +  -c:a aac -b:a 256k -movflags +faststart "$out/R-eyes.mp4"
gate verify
OPENBLAS_NUM_THREADS=1 python tests/B16326/verify.py "$work" "$out" "$wav"
gate done
date -Ins
