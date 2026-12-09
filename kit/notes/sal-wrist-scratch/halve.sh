#!/bin/sh
# Halving over the first-parent links of the join's line between 86510875 (said green) and 7c35cf9c2 (read red), B4620.
# links.txt: line 1 the newest (7c35cf9c2), line 24 the oldest; line 25 would be 86510875 itself.
cd /home/user/workspace/VR-Poker
red=1; green=25; : > /tmp/zz/halve.out
while [ $((green - red)) -gt 1 ]; do
  mid=$(( (red + green) / 2 ))
  h=$(sed -n "${mid}p" /tmp/zz/links.txt)
  sh /tmp/zz/run_link.sh $h
  sed 's/\x1b\[[0-9;]*m//g' /tmp/zz/link.$h.log > /tmp/zz/link.$h.txt
  if grep -q "× night.first seed 3: his right elbow's move in one off-step tick" /tmp/zz/link.$h.txt; then red=$mid; echo "$mid $h RED" >> /tmp/zz/halve.out
  elif grep -q "^EXIT=0" /tmp/zz/link.$h.txt; then green=$mid; echo "$mid $h GREEN" >> /tmp/zz/halve.out
  else echo "$mid $h OTHER" >> /tmp/zz/halve.out; break; fi
done
echo "END red=$red green=$green" >> /tmp/zz/halve.out
touch /tmp/zz/halve.done
