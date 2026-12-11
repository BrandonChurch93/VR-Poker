#!/bin/bash
# SCRATCH c122.sh <ref> <regex of paths> <regex of lines> <print limit> <most files>: by file, no draw. The names of the tree's
# files at a commit (git ls-tree in my main clone, names only) that match the path regex; each is read by the GitHub API (no
# fetch into my clone) and its lines that match the line regex are printed, numbered, cut at 300 letters, up to the limit;
# then the count of lines left out. Writes /tmp/l99/c122.raw only.
REF=$1; PRX=$2; LRX=$3; LIM=$4; MF=${5:-12}
cd /home/user/workspace/vr-poker || exit 1
GIT_NO_LAZY_FETCH=1 timeout 20 git ls-tree -r --name-only "$REF" 2>/dev/null | grep -E "$PRX" > /tmp/l99/c122.names
N=$(wc -l < /tmp/l99/c122.names); echo "paths at $REF that match: $N; read: the first $MF at most"
: > /tmp/l99/c122.hits
head -n "$MF" /tmp/l99/c122.names | while read -r P; do
  timeout 30 gh api -H "Accept: application/vnd.github.raw" "repos/BrandonChurch93/VR-Poker/contents/$P?ref=$REF" > /tmp/l99/c122.raw 2>/dev/null || { echo "$P: the read failed" >> /tmp/l99/c122.hits; continue; }
  echo "$P: $(wc -l < /tmp/l99/c122.raw) lines, $(grep -c -E "$LRX" /tmp/l99/c122.raw) match" >> /tmp/l99/c122.hits
  grep -n -E "$LRX" /tmp/l99/c122.raw | cut -c1-300 | sed "s#^#   #" >> /tmp/l99/c122.hits
done
T=$(wc -l < /tmp/l99/c122.hits); head -n "$LIM" /tmp/l99/c122.hits; L=$((T - LIM)); [ $L -lt 0 ] && L=0; echo "lines left out: $L of $T; paths not read: $(( N > MF ? N - MF : 0 ))"
