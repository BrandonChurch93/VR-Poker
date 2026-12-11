#!/bin/bash
# groupread.sh <new log> <old log>: the group's lines of one build against another's, times struck.
N=$1; O=$2
rg "^HEAD|^START|^EXIT|^END|Test Files|Tests  " $N | cut -c1-200
f() { rg "\|(unit|nights)\| tests/table\.[A-Za-z0-9.\-]+\.test\.ts \(" $1 | sed -E 's/ [0-9]+ms$//; s/^ *[✓❯×] *//' | sort; }
f $N > /tmp/keysa/g.new; f $O > /tmp/keysa/g.old
echo "file lines new $(wc -l < /tmp/keysa/g.new) old $(wc -l < /tmp/keysa/g.old)"
echo "differ (old < , new >):"; diff /tmp/keysa/g.old /tmp/keysa/g.new | rg "^[<>]" | cut -c1-200
echo "red rows new:"; rg "^ +× " $N | cut -c1-170 | sort -u
echo "red rows old:"; rg "^ +× " $O | cut -c1-170 | sort -u
