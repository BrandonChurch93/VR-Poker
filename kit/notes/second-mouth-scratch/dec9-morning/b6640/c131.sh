#!/bin/bash
# c131.sh <new dir> <commit> <path in the commit> <bytes the lead said> <start of the sha256 the lead said> <print limit> [<candidate file> ...]
# B6640 (3): fetch ONE commit alone, at depth 1, with its blobs left out, into a new dir with a .git of its own (it shares
# no .git with any other tree), then take the ONE blob at <path>. Nothing is checked out, nothing is copied to public/assets,
# nothing is built. Prints the disk before and after, the bytes of the .git after each step, the file's bytes and sha256.
# Stops before the fetch if the dir stands already or the disk is under 3,100 MB free; stops before the blob if the
# path is not in the commit. The candidate files (heads I hold already) are only summed: bytes and sha256 start.
# Print limit as an argument; the count of lines left out is printed.
D=$1; C=$2; P=$3; EB=$4; ES=$5; LIM=${6:-14}; shift 6
O=$(mktemp /tmp/l99/c131.XXXXXX)
say() { echo "$*" >> "$O"; }
fin() { head -n "$LIM" "$O" | cut -c1-400; n=$(wc -l < "$O"); echo "(lines left out: $(( n > LIM ? n - LIM : 0 )) of $n; limit $LIM)"; rm -f "$O"; exit 0; }
free_mb() { df -m /tmp | tail -1 | awk '{print $4}'; }
say "before: disk free $(free_mb) MB, memory free $(free -m | awk '/Mem/{print $7}') MB, $(TZ=America/Boise date '+%-I:%M:%S %p')"
for f in "$@"; do
  if [ -f "$f" ]; then say "held already: $f: $(stat -c %s "$f") B, sha256 $(sha256sum "$f" | cut -c1-8)"; else say "held already: $f: no such file"; fi
done
[ -e "$D" ] && { say "$D stands already; nothing fetched"; fin; }
[ "$(free_mb)" -lt 3100 ] && { say "disk under 3,100 MB free; nothing fetched"; fin; }
URL=$(git -C /home/user/workspace/vr-poker remote get-url origin)
mkdir -p "$D" && cd "$D" || { say "no dir; nothing fetched"; fin; }
git init -q . && git config gc.auto 0 && git remote add origin "$URL" && git config remote.origin.promisor true && git config remote.origin.partialclonefilter blob:none
timeout 120 git fetch -q --depth 1 --filter=blob:none --no-tags origin "$C" > "$D/fetch1.err" 2>&1; rc=$?
say "fetch of the one commit at depth 1, blobs left out: rc $rc; .git $(du -sb .git | cut -f1) B; FETCH_HEAD $(git rev-parse FETCH_HEAD 2>/dev/null); shallow lines $(wc -l < .git/shallow 2>/dev/null); err lines $(wc -l < "$D/fetch1.err")"
[ $rc -ne 0 ] && { say "$(head -2 "$D/fetch1.err" | cut -c1-300)"; fin; }
[ "$(git rev-parse FETCH_HEAD)" = "$C" ] || { say "FETCH_HEAD is not the commit named; stop"; fin; }
B=$(git ls-tree FETCH_HEAD -- "$P" | awk '{print $3}')
[ -z "$B" ] && { say "the path is not in the commit; no blob taken"; fin; }
say "the path's blob: $B; siblings in its dir: $(git ls-tree --name-only FETCH_HEAD -- "$(dirname "$P")/" | wc -l)"
timeout 240 git cat-file blob "$B" > "$D/head.scratch.glb" 2> "$D/fetch2.err"; rc=$?
say "the one blob taken: rc $rc; file $(stat -c %s "$D/head.scratch.glb") B (the lead said $EB); sha256 $(sha256sum "$D/head.scratch.glb" | cut -c1-8) (the lead said $ES); .git $(du -sb .git | cut -f1) B; the whole dir $(du -sb "$D" | cut -f1) B"
[ "$(stat -c %s "$D/head.scratch.glb")" = "$EB" ] && [ "$(sha256sum "$D/head.scratch.glb" | cut -c1-${#ES})" = "$ES" ] && say "bytes and sha256 as the lead said: yes" || say "bytes and sha256 as the lead said: NO"
say "packs: $(ls .git/objects/pack/*.pack 2>/dev/null | wc -l); objects in them: $(git count-objects -v | awk '/in-pack/{print $2}'); branches made: $(git for-each-ref | wc -l); files checked out: $(ls | grep -v -c '^head.scratch.glb$\|^fetch[12].err$')"
say "after: disk free $(free_mb) MB, $(TZ=America/Boise date '+%-I:%M:%S %p')"
fin
