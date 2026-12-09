#!/bin/bash
# SCRATCH B4454: four reads, one page at a time, 10 s between.
cd /home/user/workspace/vr
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
for job in "ca90e5df4 cand rough" "ca90e5df4 cand film" " tree rough" " tree film" "36c4d519 base rough"; do
  set -- $job; if [ $# -eq 2 ]; then ref=""; dir=$1; tier=$2; else ref=$1; dir=$2; tier=$3; fi
  echo "== $(TZ=America/Boise date '+%-I:%M:%S %p') $dir $tier (head ${ref:-tree})"
  HEADREF=$ref timeout 600 npx tsx /tmp/k/thirteen/slit/slit.mts /tmp/k/thirteen/slit/$dir $tier 2>&1 | grep -v Texture | tail -12
  sleep 10
done
echo "== done $(TZ=America/Boise date '+%-I:%M:%S %p')"
