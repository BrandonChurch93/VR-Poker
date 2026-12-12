#!/bin/bash
# the printed lines of a run, with the times, the head and the tick marks taken out
clean() { sed 's/\x1b\[[0-9;]*m//g' "$1" | grep -v -E "^\s*$|✓|Test Files|^\s+Tests |Start at|Duration|^exit |^ RUN |^commit " ; }
for f in handsteps touchtick touchlate turnshort twonights; do
  n=/dev/shm/b6717i/$f.new.out.txt; o=/dev/shm/b6717i/$f.old.out.txt
  [ -f "$n" ] && [ -f "$o" ] || { echo "$f: not both"; continue; }
  sn=$(clean "$n" | sha256sum | cut -c1-16); so=$(clean "$o" | sha256sum | cut -c1-16)
  pn=$(sed 's/\x1b\[[0-9;]*m//g' "$n" | grep -E "^\s+Tests " | tr -s ' '); po=$(sed 's/\x1b\[[0-9;]*m//g' "$o" | grep -E "^\s+Tests " | tr -s ' ')
  echo "$f: new [$pn] sum $sn lines $(clean "$n" | wc -l) | old [$po] sum $so lines $(clean "$o" | wc -l) | differing lines $(diff <(clean "$n") <(clean "$o") | grep -c '^[<>]')"
done
