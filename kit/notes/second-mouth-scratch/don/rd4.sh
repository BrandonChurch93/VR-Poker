#!/bin/bash
# SCRATCH rd4.sh <log>: the short rows of a try4 log
L=$1; cat $L.done; grep -aE "Tests " $L
grep -aE "Over all" $L | sed -E 's/.*(close|from the seat) \(.*px in all: (gum [0-9]+, hollow [0-9]+).*/band \1: \2/' | cut -c1-100
grep -aE "the share [0-9.]+ \(bar 0.27" $L | sed -E 's/.*(rough|film), (close|from the seat).*tallest column ([0-9]+) px; the opening.s tallest column ([0-9]+) px; the share ([0-9.]+).*/height \2: \3 of \4 = \5/' | cut -c1-100
grep -aoE "Donnie (rough|film), from the (seat|face): upper row columns [0-9]+ to [0-9]+, opening [0-9]+ to [0-9]+ in rows [0-9]+ to [0-9]+; reach [0-9.]+, dark at the picture's left [0-9.]+, right [0-9.]+" $L | cut -c1-200
grep -aE "^ +× " $L | sed -E 's/ +/ /g' | cut -c1-190
grep -aE "^AssertionError" $L | cut -c1-230
grep -a -A 30 "px of his teeth behind the hollow's wall, by mouth" $L | grep -E "^[-+] +\"" | cut -c1-70
python3 - $L <<'P'
import re,sys
s=open(sys.argv[1],errors='replace').read()
for m in re.finditer(r"Donnie (?:rough|film), the (six of most jawOpen|other six of the 12, of most chin drop), (\S+ frame \d+) \([^)]*\): the seat's eye, close \(26\.3 degrees\): the upper row before (\d+) px, tallest column (\d+) px; now (\d+) px, tallest column (\d+) px.*?the seat's eye at 70 degrees: the upper row before (\d+) px, tallest column (\d+) px; now (\d+) px, tallest column (\d+) px", s):
    g=m.groups(); print(g[0][:3], g[1], 'close %s (%s) -> %s (%s); seat %s (%s) -> %s (%s)'%g[2:])
P
