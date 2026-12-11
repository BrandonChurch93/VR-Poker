#!/usr/bin/env bash
# chain_b6315.sh read (B6315 (2); WORDS_b6315.md pushed first). ONE process, print only: the tip's page, the take of night.first on F1.03 at frame 124.
# In the scratch clone on the tip (chain_b6232.sh tip before, back after); the make by route; the sound by the tip's blobs from the root clone's
# files; no file of the clone changed; no still. Every write in shared memory.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; T=$W/pipeline/mouth/trials/b6315; O=/dev/shm/mi/b6315; M=/dev/shm/mi/b6255/made/sal-head.rough.glb; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; D=pipeline/mouth/takeread_b6315.mjs
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $O; sha() { sha256sum "$1" | cut -c1-64; }
[ "${1:-}" = read ] || { echo "no such stage"; exit 1; }
cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }; [ -e $O/run ] && { echo "STOPPED: the read has run already; ONE"; exit 6; }
[ -z "$(git status --short | grep -v '^?? pipeline/mouth/proofb29.mjs$')" ] || { echo "STOPPED: the clone is not as it stands: [$(git status --short | tr '\n' ' ')]"; exit 2; }
[ "$(sha $M)" = "11352250144f610e124edf80d7d467fa0c7c9a3961e04367e500fef89bc7a5b3" ] || { echo "STOPPED: the make is not 11352250"; exit 4; }
r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk '/^Mem:/{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the ONE read of B6315 (2): root $r MB, /dev/shm $s MB, load $l, memory $m MB"
[ "$r" -ge 500 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && [ "$(echo "$l <= 4" | bc)" = 1 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
echo "the clone: HEAD $(git rev-parse --short=8 HEAD); its own rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16); the make $(stat -c %s $M) B, sha256 $(sha $M)"
mkdir -p $O/run
GIT_NO_LAZY_FETCH=1 git ls-tree -r $TIP | awk '$4 ~ /^public\/audio\/[a-z0-9]+\/voice\/.*\.json$/ {print $3, $4}' > $O/run/tipmap.txt; echo "the tip's voice json paths: $(wc -l < $O/run/tipmap.txt); F1.03: $(grep -c '/F1\.03\.json$' $O/run/tipmap.txt)"
cp $T/takeread_b6315.mjs $D; t0=$(date +%s)
node $D --head $M --preset night.first --line F1.03 --frame 124 --tipmap $O/run/tipmap.txt --rootpublic $W/public --out $O/run --tier rough --size 1080 > $O/run/log.txt 2>&1; e=$?
echo $e > $O/run/exit; rm -f $D; echo "the read: exit $e, $(( $(date +%s) - t0 )) s"; grep -v '^$' $O/run/log.txt | grep -v WARN | cut -c1-3000
echo "files: $(ls -la $O/run | awk 'NR>1{print $5, $9}' | tr '\n' ';'); png written: $(ls $O/run | grep -c '\.png$')"; echo "the clone after: status [$(git status --short | tr '\n' ' ')]; its rough head $(sha public/assets/men/sal-head.rough.glb | cut -c1-16)"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after the read: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
