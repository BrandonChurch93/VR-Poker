#!/bin/bash
# scratch (B8524, B8533, B8543): the four quarters into one whole-hand preview, with its proof.
#   bash tools/probes/p7join/assemble.sh Q1.mp4 Q2.mp4 Q3.mp4 Q4.mp4
# Nothing is drawn. Pictures stream-copied (first 1,050 frames of Q1..Q3, all of Q4), one whole-take mix laid on.
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$HERE" rev-parse --show-toplevel)" || exit 1
J=out/work/p7c/join; OUT=$J/p7-whole.mp4; LOG=$J/assemble.log; : > $LOG
say() { echo "$*" | tee -a $LOG; }
Q1=$1; Q2=$2; Q3=$3; Q4=$4
say "== made $(TZ=America/Boise date '+%b %d, %Y, %-I:%M %p MT')"
for q in "$Q1" "$Q2" "$Q3" "$Q4"; do say "source $(sha256sum "$q" | cut -c1-64) $(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$q") frames $q"; done
say "mix $(sha256sum $J/whole.wav | cut -c1-64) $J/whole.wav"
say "== join"
bash $HERE/join.sh $OUT $J/whole.wav "$Q1:1050" "$Q2:1050" "$Q3:1050" "$Q4:1200" 2>&1 | tee -a $LOG; jx=${PIPESTATUS[0]}; say "join exit $jx"
say "== seams (decoded RGB)"
sx=0
python3 $HERE/seamcheck.py "$Q1" "$Q2" 1050 $OUT 1050 2>&1 | tee -a $LOG; sx=$((sx+${PIPESTATUS[0]}))
python3 $HERE/seamcheck.py "$Q2" "$Q3" 1050 $OUT 2100 2>&1 | tee -a $LOG; sx=$((sx+${PIPESTATUS[0]}))
python3 $HERE/seamcheck.py "$Q3" "$Q4" 1050 $OUT 3150 2>&1 | tee -a $LOG; sx=$((sx+${PIPESTATUS[0]}))
say "seam checks failed: $sx"
say "== bounds and timing"
ffprobe -v error -count_packets -show_entries stream=codec_type,codec_name,profile,level,pix_fmt,width,height,r_frame_rate,nb_read_packets,duration,start_time,sample_rate,channels:format=duration,format_name,size -of compact $OUT 2>&1 | tee -a $LOG
say "first and last picture times: $(ffprobe -v error -select_streams v:0 -show_entries packet=pts_time -of csv=p=0 $OUT | sed -n '1p;$p' | tr '\n' ' ')"
say "sound packets first and last: $(ffprobe -v error -select_streams a:0 -show_entries packet=pts_time,duration_time -of csv=p=0 $OUT | sed -n '1p;$p' | tr '\n' ' ')"
say "== sound read back out of the joined file"
ffmpeg -v info -nostdin -i $OUT -map 0:a:0 -af ebur128=peak=true -f null - 2>&1 | grep -A14 "Summary:" | grep -E "I:|Peak:|LRA:" | tr -s ' ' | tee -a $LOG
# the decoded sound against the mix it was coded from (AAC is lossy: a correlation and a lag, not equality)
python3 - $OUT $J/whole.wav <<'P' 2>&1 | tee -a $LOG
import subprocess, sys, numpy as np
def pcm(f): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-nostdin","-i",f,"-map","0:a:0","-ac","1","-ar","48000","-f","f32le","-"],capture_output=True,check=True).stdout, np.float32)
a, b = pcm(sys.argv[1]), pcm(sys.argv[2]); n = min(len(a), len(b))
print(f"sound samples: joined file {len(a)} ({len(a)/48000:.4f} s), mix {len(b)} ({len(b)/48000:.4f} s)")
best = None
for name, s in (("start", 48000*5), ("middle", n//2), ("end", n-48000*9)):
    x = b[s:s+48000*4]; lagmax = 2400; r = []
    for lag in range(-lagmax, lagmax+1, 1):
        y = a[s+lag:s+lag+len(x)]
        if len(y) == len(x): r.append((float(np.dot(x, y) / (np.linalg.norm(x)*np.linalg.norm(y) + 1e-12)), lag))
    c, lag = max(r); print(f"  {name}: the joined file's sound matches the mix best at a lag of {lag} samples ({lag/48:.2f} ms), correlation {c:.4f}")
P
say "== output"
say "sha256 $(sha256sum $OUT | cut -c1-64) bytes $(stat -c %s $OUT) $OUT"
# the record holds the log's sha256, so nothing is written to the log after this line
python3 $HERE/joinrecord.py $OUT $LOG $J/whole.wav "$Q1:1050" "$Q2:1050" "$Q3:1050" "$Q4:1200"
