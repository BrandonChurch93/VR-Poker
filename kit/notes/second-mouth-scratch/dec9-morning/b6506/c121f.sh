#!/bin/bash
# SCRATCH c121f.sh <ref> <print limit> [<regex>]: the names of the files a commit changed, by the GitHub API (no fetch into my clone).
# Prints the names that match the regex up to the limit and the count left out.
REF=$1; LIM=$2; RX=${3:-.}
timeout 40 gh api "repos/BrandonChurch93/VR-Poker/commits/$REF" --jq '.files[].filename' > /tmp/l99/c121f.raw 2> /tmp/l99/c121f.err || { echo "STOPPED: the read failed: $(head -c 200 /tmp/l99/c121f.err)"; exit 2; }
M=$(grep -c -E "$RX" /tmp/l99/c121f.raw); echo "commit $REF: $(wc -l < /tmp/l99/c121f.raw) files; $M match; limit $LIM"
grep -E "$RX" /tmp/l99/c121f.raw | head -n "$LIM" | cut -c1-240; L=$((M - LIM)); [ $L -lt 0 ] && L=0; echo "names left out: $L"
