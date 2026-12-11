#!/bin/bash
# fold2c_link.sh begin|end -- the copies' link for the draws of the form C build (fold2c_build_words.txt), in bash alone (no python:
# lp_draw5.sh's begin does the same by a python part that does not go through the guard, B6296 (2)).
# begin: the pictures the export's config/showcase.json names under references/approved/ are copied from the GAME TREE's checkout
#        (/tmp/vh/game) to /dev/shm/vh_appr5/references/approved, and the export /tmp/vh/tip sees them through ONE link. Nothing of the
#        clone's references/approved is opened. The copies are named in no print, pushed nowhere and deleted by end.
# end  : deletes the copies and the link; prints lp_draw5.sh's own count of copies of approved pictures outside the game's tree.
T=/tmp/vh/tip; G=/tmp/vh/game; AP=/dev/shm/vh_appr5; CL=/home/user/workspace/VR-Poker
count () { find /tmp /dev/shm /home/user/workspace \( -path /tmp/vh/game -o -path $CL/references/approved -o -path $CL/references/drafts \) -prune -o \( -path '*references/approved/*' -o -name 'VR Poker - R*' \) \( -type f -o -type l \) -print 2>/dev/null | wc -l; }
say () { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p'): root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; }
case "$1" in
begin) say BEGIN
  [ -e $T/references/approved ] || [ -e $AP ] && { echo "STOP: the link or the copies' folder is there already"; exit 6; }
  mkdir -p $AP/references/approved; n=0
  while IFS= read -r f; do cp "$G/$f" "$AP/$f" || { echo "STOP: a copy failed"; exit 7; }; n=$((n + 1)); done < <(grep -o '"file": *"references/approved/[^"]*"' $T/config/showcase.json | sed -e 's/^"file": *"//' -e 's/"$//')
  ln -s $AP/references/approved $T/references/approved
  echo "copies under $AP (deleted at end): $(ls $AP/references/approved | wc -l) files for $n keys, $(du -sm $AP | cut -f1) MB; the link $T/references/approved -> $(readlink $T/references/approved); copies outside the game's tree by the count: $(count)"
  say "BEGIN done" ;;
end) rm -rf $AP; rm -f $T/references/approved
  echo "the copies' folder there: $([ -e $AP ] && echo yes || echo no); the link there: $([ -e $T/references/approved ] || [ -L $T/references/approved ] && echo yes || echo no); copies of approved pictures outside the game's tree by the count: $(count)"; say "END done" ;;
*) echo "usage: begin|end"; exit 2 ;;
esac
