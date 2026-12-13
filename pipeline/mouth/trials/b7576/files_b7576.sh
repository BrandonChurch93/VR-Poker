#!/usr/bin/env bash
# files_b7576.sh (B7576 (5); WORDS_b7576.md pushed first; pushed before it runs; run ONCE). Reads my own pushed *.md under pipeline/mouth alone. Opens no head's file, no src, not the pair. Asks no port. Changes nothing. Starts nothing. Where a list is cut the count is printed first.
set -u; W=/home/user/workspace/VR-Poker; M=pipeline/mouth; cd $W; t0=$(date +%s)
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB"
echo "==== A. *.md under $M: $(find $M -name '*.md' | wc -l); that hold (D6): $(grep -rl --include='*.md' -F '(D6)' $M | wc -l); (D7): $(grep -rl --include='*.md' -F '(D7)' $M | wc -l)"
echo "-- the first 12 and the last 12 by name, with the lines that hold (D6) and (D7):"
grep -rc --include='*.md' -E '\(D6\)|\(D7\)' $M | grep -v ':0$' | sort -V > /dev/shm/mi/b7576_list.txt 2>/dev/null || { mkdir -p /dev/shm/mi; grep -rc --include='*.md' -E '\(D6\)|\(D7\)' $M | grep -v ':0$' | sort -V > /dev/shm/mi/b7576_list.txt; }
awk 'NR<=12' /dev/shm/mi/b7576_list.txt; echo "   ..."; tail -n 12 /dev/shm/mi/b7576_list.txt
echo "==== B. lines that hold (D1), (D2), (D3), (D4), (D5), (D6), (D7) at least four together, or (D6) with: is, asks, reads, says, means, bar: $(grep -rn --include='*.md' -E '\(D[1-7]\).*\(D[1-7]\).*\(D[1-7]\).*\(D[1-7]\)|\(D6\) (is|asks|reads|says|means)|\(D6\):|bar \(D6\)' $M | wc -l)"
grep -rn --include='*.md' -E '\(D[1-7]\).*\(D[1-7]\).*\(D[1-7]\).*\(D[1-7]\)|\(D6\) (is|asks|reads|says|means)|\(D6\):|bar \(D6\)' $M | sort -V | cut -c1-420 | awk 'NR<=24'
echo "-- (D7) with: is, asks, reads, says, means, as worded: $(grep -rn --include='*.md' -E '\(D7\) (is|asks|reads|says|means)|\(D7\):|\(D7\) as worded|\(D7\), as worded' $M | wc -l)"
grep -rn --include='*.md' -E '\(D7\) (is|asks|reads|says|means)|\(D7\):' $M | sort -V | cut -c1-420 | awk 'NR<=16'
echo "==== C. c1 to c4: names found: $(grep -rhoE --include='*.md' '\bc[1-4]_[a-z0-9]+' $M | sort | uniq -c | tr '\n' ';')"
echo "-- lines that hold c1, c2, c3 and c4 together: $(grep -rn --include='*.md' -E '\bc1\b.*\bc2\b.*\bc3\b.*\bc4\b' $M | wc -l); the first 8 and the last 10 by name:"
grep -rn --include='*.md' -E '\bc1\b.*\bc2\b.*\bc3\b.*\bc4\b' $M | sort -V | cut -c1-420 > /dev/shm/mi/b7576_c.txt; awk 'NR<=8' /dev/shm/mi/b7576_c.txt; echo "   ..."; tail -n 10 /dev/shm/mi/b7576_c.txt
echo "==== D. the last 40 lines by name that hold (D6) or (D7) with a number beside c2, c3 or c4:"
grep -rn --include='*.md' -E '\(D[67]\)' $M | grep -E '\bc[1-4]\b' | grep -E '[0-9]{2}' | sort -V | cut -c1-420 | tail -n 40
echo "==== E. PAPER_b7445.md: its heads, and its lines that hold 4 (b), HALF, found or FOUND: $(grep -c -E '^#|4 \(b\)|HALF|[Ff]ound|FOUND' $M/trials/b7445/PAPER_b7445.md)"
grep -n -E '^#|4 \(b\)|HALF|[Ff]ound|FOUND' $M/trials/b7445/PAPER_b7445.md | cut -c1-420 | awk 'NR<=45'
echo "==== F. roads ruled shut or parked, the last line by name that holds each word with (D6) or (D7) or NOT MET or CLOSED or parked:"
for w in 'lining' 'gums' 'lower set' 'weight over 1' '0\.278' 'part 5' 'limit of 32' 'tongue' 'cavity' 'teeth'; do echo "-- $w: $(grep -rn --include='*.md' -E "$w" $M | grep -c -E 'NOT MET|CLOSED|parked|LEAVE|\(D[67]\)')"; grep -rn --include='*.md' -E "$w" $M | grep -E 'NOT MET|CLOSED|parked|LEAVE|\(D[67]\)' | sort -V | tail -n 2 | cut -c1-420; done
echo "==== seconds $(( $(date +%s) - t0 )); root $(df -m / | awk 'NR==2{print $4}') MB"
