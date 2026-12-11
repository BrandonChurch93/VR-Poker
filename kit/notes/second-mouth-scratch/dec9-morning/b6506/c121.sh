#!/bin/bash
# SCRATCH c121.sh <ref> <path in the repo> <print limit> [<regex>]: a read of one file of another builder's tree at a commit,
# by the GitHub API (no fetch into my clone; nothing written but /tmp/l99/c121.raw). Prints the lines (or those that match the
# regex), numbered, each cut at 420 letters, up to the limit, and the count of lines left out.
REF=$1; P=$2; LIM=$3; RX=${4:-.}
timeout 40 gh api -H "Accept: application/vnd.github.raw" "repos/BrandonChurch93/VR-Poker/contents/$P?ref=$REF" > /tmp/l99/c121.raw 2> /tmp/l99/c121.err || { echo "STOPPED: the read failed: $(head -c 200 /tmp/l99/c121.err)"; exit 2; }
T=$(wc -l < /tmp/l99/c121.raw); M=$(grep -n -E "$RX" /tmp/l99/c121.raw | wc -l)
echo "$P at $REF: $T lines, $(wc -c < /tmp/l99/c121.raw) bytes; $M match; limit $LIM"
grep -n -E "$RX" /tmp/l99/c121.raw | head -n "$LIM" | cut -c1-420
L=$((M - LIM)); [ $L -lt 0 ] && L=0; echo "lines left out: $L"
