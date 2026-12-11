#!/bin/bash
# w2_read.sh -- the reads of the trial W2 (w2_words.txt). No draw, no page. It prints, whole and with no line cut:
#  1 the logs of the twenty runs of w2_draw.sh as they were kept (bars A, B, C and B4816's numbers, tier 2 of D);
#  2 lines 12 and 11 by the tools of record (lips_line_rest.py, upper_lip_red_row.py) on the seat stills of s00, s05, s10, s20 (tier 1 of D);
#  3 box_dark and box_red by box_dark_read_w2.py and box_red_read_w2.py (the tools of record with the four ways named asis, s05, s10, s20) (E, no bar).
# Every python under ulimit -v 3000000, python3 -B; refuses beside another run.
U=/tmp/vh/u2; J=/tmp/vh/joinrest; export PYTHONDONTWRITEBYTECODE=1
py () { ( ulimit -v 3000000; python3 -B "$@" ); }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
echo "w2_read.sh | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
echo "the tools: w2_draw.sh $(git hash-object $U/w2_draw.sh) | b4816_still.mjs $(git hash-object $U/b4816_still.mjs) | w2_words.txt $(git hash-object $U/w2_words.txt) | lips_line_rest.py $(git hash-object /tmp/vh/lipline/lips_line_rest.py) | upper_lip_red_row.py $(git hash-object /tmp/vh/ulrow/upper_lip_red_row.py) | box_dark_read_w2.py $(git hash-object $U/box_dark_read_w2.py) | box_red_read_w2.py $(git hash-object $U/box_red_read_w2.py)"
echo "######## 1. THE RUNS OF w2_draw.sh, their kept logs whole, in the order they were made"
for f in $(ls -tr $U/w2/draw.*.log); do echo "===== $(basename $f) ($(wc -l < $f) lines, $(wc -c < $f) B)"; cat $f; done
echo "######## 2. LINES 12 AND 11 BY THE TOOLS OF RECORD, seat stills, each rung (s00 is the page as it stands, drawn again tonight)"
for w in s00 s05 s10 s20; do F=$J/V_${w}_film/vince_film_seat_rest.png; R=$J/V_${w}_rough/vince_rough_seat_rest.png
  echo "===== rung $w: film $F | rough $R"
  echo "== LINE 12: lips_line_rest.py"; py /tmp/vh/lipline/lips_line_rest.py $F $R $U/w2/lips_line_rest.$w.json w2_$w 0; echo "exit $?"
  echo "== LINE 11: upper_lip_red_row.py"; py /tmp/vh/ulrow/upper_lip_red_row.py $F $R $U/w2/upper_lip_red_row.$w.json w2_$w 0; echo "exit $?"
done
echo "######## 3. box_dark AND box_red BESIDE, NO BAR (asis is the kept still of part_fall; bar A reads the s00 stills against it)"
echo "== box_dark_read_w2.py"; py $U/box_dark_read_w2.py; echo "exit $?"
echo "== box_red_read_w2.py"; py $U/box_red_read_w2.py; echo "exit $?"
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $(df -m / | awk 'NR==2{print $4}') MB"
