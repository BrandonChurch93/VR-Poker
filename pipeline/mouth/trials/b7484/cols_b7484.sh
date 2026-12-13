#!/bin/bash
# B7484 (3)(a): a second plain reader, for long lines. The first reader cuts each line at 240; the lines that
# hold the shader's words are longer. This prints ONE line of a file of the pair by number, whole, folded at
# 200 letters. Asks: PATH LINE [PATH LINE ...]. Each ask is written into the print. No page; no head's file.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
echo "cols_b7484.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p'); pair $A; asks: $*"
N=0
while [ $# -ge 2 ]; do
  F="$1"; n="$2"; shift 2
  echo "## $F line $n, whole, folded at 200; letters: $(git -C $C show "$A:$F" | sed -n "${n}p" | wc -c)"
  git -C $C show "$A:$F" | sed -n "${n}p" | fold -w 200
  N=$((N + 1))
done
echo "lines asked on the pair in this call: $N"
