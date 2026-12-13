#!/bin/bash
# B7484: a plain reader. Prints lines FROM to TO of a file of the pair by number (pair:<path>), or of a kept
# file of mine (an absolute path under /dev/shm/mi or the repo's pipeline/mouth/trials). Asks: FILE FROM TO ...
# Each ask is written into the print. No page; nothing written but the print. Lines cut at 240.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
echo "lines_b7484.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p'); pair $A; asks: $*"
N=0
while [ $# -ge 3 ]; do
  F="$1"; a="$2"; b="$3"; shift 3
  echo "## $F $a to $b"
  case "$F" in
    pair:*) git -C $C show "$A:${F#pair:}" | sed -n "${a},${b}p" | cut -c1-240 | awk -v a="$a" '{printf "%d: %s\n", a+NR-1, $0}'; N=$((N + b - a + 1));;
    /dev/shm/mi/*|/home/user/workspace/VR-Poker/pipeline/mouth/trials/*) sed -n "${a},${b}p" "$F" | cut -c1-240 | awk -v a="$a" '{printf "%d: %s\n", a+NR-1, $0}';;
    *) echo "NOT READ: the reader does not open this place";;
  esac
done
echo "lines asked on the pair in this call: $N"
