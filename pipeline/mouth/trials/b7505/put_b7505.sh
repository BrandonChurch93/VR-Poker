#!/bin/bash
# B7505 (4): puts the scratch folder's lights.ts back as b7419 kept it, by a file copy from the kept copy. No start; no other file copied.
export GIT_NO_LAZY_FETCH=1
K=/dev/shm/mi/b7493/lights.ts.b7419_kept; P=/tmp/b7419/src/world/lights.ts; C=/dev/shm/c79; A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; WANT=042b23e8d7dc50d7
T0=$(date +%s.%N); sha() { sha256sum "$1" | cut -c1-16; }
echo "put_b7505.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p')"
[ -s $K ] && [ -s $P ] || { echo "STOPPED: a file is not there; nothing copied"; exit 3; }
kb=$(sha $K); pb=$(sha $P)
echo "before: the kept copy $K: sha256 $kb, $(wc -c < $K) bytes, $(wc -l < $K) lines; the placed file $P: sha256 $pb, $(wc -c < $P) bytes, $(wc -l < $P) lines"
[ "$kb" = "$WANT" ] || { echo "STOPPED: the kept copy is not $WANT; nothing copied"; exit 4; }
cp -p $K $P; e=$?; echo "cp -p: exit $e"
ka=$(sha $K); pa=$(sha $P)
echo "after: the kept copy: sha256 $ka; the placed file: sha256 $pa, $(wc -c < $P) bytes, $(wc -l < $P) lines; the two agree: $([ "$ka" = "$pa" ] && echo YES || echo NO); the kept copy unchanged: $([ "$ka" = "$kb" ] && echo YES || echo NO)"
git -C $C show $A:src/world/lights.ts > /dev/shm/mi/tmp/put_b7505.pair; echo "the pair's lights.ts by number: blob $(git -C $C hash-object /dev/shm/mi/tmp/put_b7505.pair)"
echo "the placed file against the pair's: lines that differ $(diff /dev/shm/mi/tmp/put_b7505.pair $P | grep -c '^>'); at: $(diff /dev/shm/mi/tmp/put_b7505.pair $P | grep -E '^[0-9]' | tr '\n' ' ')"
rm -f /dev/shm/mi/tmp/put_b7505.pair
echo "seconds $(echo "$(date +%s.%N) - $T0" | bc -l | cut -c1-5)"
[ "$ka" = "$pa" ] && [ "$e" = 0 ]
