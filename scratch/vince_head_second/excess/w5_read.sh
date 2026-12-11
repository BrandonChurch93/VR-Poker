#!/bin/bash
# w5_read.sh -- the reads of the trial W5 (w5_words.txt). No draw, no page. It prints, whole and with no line cut:
#  1 the logs of the runs of w5_draw.sh as they were kept (the line changed, K1, K2, K3, the row B4816's numbers, the blob put back);
#  2 lines 12 and 11 by the tools of record (lips_line_rest.py, upper_lip_red_row.py) on the seat stills of k00, k15, k25, k35 (K4, K5);
#  3 box_dark and box_red by box_dark_read_w5.py and box_red_read_w5.py (the tools of record with the ways named asis, k00, k15, k25, k35) (K6).
# Every python under ulimit -v 3000000, python3 -B; refuses beside another run.
U=/tmp/vh/u2; J=/tmp/vh/joinrest; export PYTHONDONTWRITEBYTECODE=1
py () { ( ulimit -v 3000000; python3 -B "$@" ); }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz|w5_chain' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
echo "w5_read.sh | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
echo "the tools: w5_draw.sh $(git hash-object $U/w5_draw.sh) | w5_still.mjs $(git hash-object $U/w5_still.mjs) | w5_chain.sh $(git hash-object $U/w5_chain.sh) | w5_words.txt $(git hash-object $U/w5_words.txt) | lips_line_rest.py $(git hash-object /tmp/vh/lipline/lips_line_rest.py) | upper_lip_red_row.py $(git hash-object /tmp/vh/ulrow/upper_lip_red_row.py) | box_dark_read_w5.py $(git hash-object $U/box_dark_read_w5.py) | box_red_read_w5.py $(git hash-object $U/box_red_read_w5.py) | w5_read.sh $(git hash-object $U/w5_read.sh)"
echo "######## 0. THE CHAIN'S OWN LOG"; cat $U/w5_chain.log
echo "######## 1. THE RUNS OF w5_draw.sh, their kept logs whole, in the order they were made (the still tool's first line names itself b4816_still.mjs: it is w5_still.mjs, whose text of that line was not changed)"
for f in $(ls $U/w5/draw.*.log | sort); do echo "===== $(basename $f) ($(wc -l < $f) lines, $(wc -c < $f) B)"; cat $f; done
echo "######## 2. LINES 12 AND 11 BY THE TOOLS OF RECORD, seat stills, each rung (K4, K5); asis is the kept still of part_fall, read in the ways print"
for w in k00 k15 k25 k35; do F=$J/V_${w}_film/vince_film_seat_rest.png; R=$J/V_${w}_rough/vince_rough_seat_rest.png
  echo "===== rung $w: film $F | rough $R"
  if [ -f $F ] && [ -f $R ]; then
    echo "== LINE 12: lips_line_rest.py"; py /tmp/vh/lipline/lips_line_rest.py $F $R $U/w5/lips_line_rest.$w.json w5_$w 0; echo "exit $?"
    echo "== LINE 11: upper_lip_red_row.py"; py /tmp/vh/ulrow/upper_lip_red_row.py $F $R $U/w5/upper_lip_red_row.$w.json w5_$w 0; echo "exit $?"
  else echo "NOT DRAWN: the rung's two seat stills are not both there; nothing is read of it"; fi
done
echo "######## 3. box_dark AND box_red (K6: no greater than 28 rough and 0 film; 60 rough and 36 film on the close still, R/G over 2.0)"
echo "== box_dark_read_w5.py"; py $U/box_dark_read_w5.py; echo "exit $?"
echo "== box_red_read_w5.py"; py $U/box_red_read_w5.py; echo "exit $?"
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $(df -m / | awk 'NR==2{print $4}') MB"
