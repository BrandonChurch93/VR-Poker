#!/usr/bin/env bash
# chain_b6338k.sh prep | d <70|35|30|40|13.3> (B6338 (5), read K; WORDS_b6338_k.md pushed first). One stage a call, one process at a time.
# prep: the tip's own Vince rough head out of the scratch clone by its blob's name, into shared memory, checked. d: ONE lit still by
# b5700/drawk.sh's own call, unchanged, on the tip. In the scratch clone on the tip (chain_b6232.sh tip before, back after); every write in /dev/shm.
set -u; C=/dev/shm/c79; W=/home/user/workspace/VR-Poker; O=/dev/shm/mi/b6338k; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; B=b8de1b3f95d5de4ba7b3567688b892013957f8fc; H=$O/vince_tip.rough.glb
export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR $O; cd $C; [ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "STOPPED: the clone is not on the tip"; exit 2; }
r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before stage ${1:-} ${2:-}: root $r MB, /dev/shm $s MB, load $(cut -d' ' -f1 /proc/loadavg), memory $(free -m | awk '/^Mem:/{print $7}') MB"
[ "$r" -ge 500 ] && [ "$s" -ge 900 ] || { echo "STOPPED: a guard does not hold"; exit 9; }
case "${1:-}" in
prep) t=$(GIT_NO_LAZY_FETCH=1 git ls-tree $TIP public/assets/men/vince-head.rough.glb | awk '{print $3}'); echo "the tip's blob for public/assets/men/vince-head.rough.glb: $t"; [ "$t" = "$B" ] || { echo "STOPPED: not the named blob"; exit 3; }
  GIT_NO_LAZY_FETCH=1 git cat-file blob $B > $H || { echo "STOPPED: the blob is not in the clone"; exit 3; }; echo "the head: $H, $(stat -c %s $H) B, sha256 $(sha256sum $H | cut -c1-16)";;
d) a=${2:?angle}; l=b6338k_r$(echo $a | tr -d .); [ -e $H ] || { echo "STOPPED: no head; prep first"; exit 4; }; [ -e /dev/shm/mi/lit/$l ] && { echo "STOPPED: $l has run already; ONE"; exit 6; }
  bash $W/pipeline/mouth/trials/b5700/drawk.sh $l $H $a 1280 720; P=/dev/shm/mi/lit/$l/vince_rough_cam_laugh.png
  [ -e $P ] && echo "the still: $P, $(stat -c %s $P) B, sha256 $(sha256sum $P | cut -c1-16)" || echo "NO STILL at $P: $(ls /dev/shm/mi/lit/$l | tr '\n' ' ')"
  echo "FAILED lines in the log: $(grep -c FAILED /dev/shm/mi/lit/$l/log.rough.laugh.txt 2>/dev/null); the clone's status [$(git status --short | tr '\n' ' ')]";;
*) echo "no such stage"; exit 1;; esac
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
