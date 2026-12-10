#!/bin/bash
# join_rest_read1.sh -- B5938 (2), the first readers on the four draws of the export (stills alone, no draw, no page): line 12 by lips_line_rest.py
# and line 11 by upper_lip_red_row.py, as pushed (agent/head-vince-lipline-bars 246ee094) and unchanged, bars as written. Each on two pairs:
#   TIP    = film as the tip stands (D3, ce2108cb) + rough as the tip stands (D1, b8de1b3f)
#   PLACED = film 4bcaaff2 given to the tip's page (D4) + the same rough (D1): the placed pair 85a2bb58 on the join's line
# Beside them, with no bar: how many px differ between D3 and D4, and between each new seat still and the bare-rest still I hold of the same head
# file (film 4bcaaff2: drawB; rough: draw1_rough_placed), whole picture and in the mouth's box x 600..690, y 340..395.
J=/tmp/vh/joinrest; export PYTHONDONTWRITEBYTECODE=1; ulimit -v 3000000
R=$J/D1_rough/vince_rough_seat_rest.png; FT=$J/D3_film_tip/vince_film_seat_rest.png; FP=$J/D4_film_placed/vince_film_seat_rest.png
for p in "TIP $FT bfa3d3fa" "PLACED $FP 85a2bb58"; do set -- $p
  echo "===== $1: film $2 | rough $R"
  echo "== LINE 12: lips_line_rest.py"; python3 -B /tmp/vh/lipline/lips_line_rest.py $2 $R $J/lips_line_rest.$1.json $3 0; echo "exit $?"
  echo "== LINE 11: upper_lip_red_row.py"; python3 -B /tmp/vh/ulrow/upper_lip_red_row.py $2 $R $J/upper_lip_red_row.$1.json $3 0; echo "exit $?"
done
python3 -B - <<'PY'
import numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"
def d(a, b, nm):
    A = np.asarray(Image.open(a).convert("RGB")).astype(int); B = np.asarray(Image.open(b).convert("RGB")).astype(int); m = np.abs(A - B).max(2); box = m[340:396, 600:691]
    print("   %s: px that differ %d of %d (greatest %d levels); in the mouth's box %d of %d (greatest %d, by more than 8 levels %d)" % (nm, int((m > 0).sum()), m.size, int(m.max()), int((box > 0).sum()), box.size, int(box.max()), int((box > 8).sum())))
print("== px counts, no bar")
d(J + "/D3_film_tip/vince_film_seat_rest.png", J + "/D4_film_placed/vince_film_seat_rest.png", "film on the join's line, the tip's ce2108cb against the placed 4bcaaff2, seat")
d(J + "/D4_film_placed/vince_film_seat_rest.png", "/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "film 4bcaaff2, the join's line against my bare rest (drawB), seat")
d(J + "/D1_rough/vince_rough_seat_rest.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "rough b8de1b3f, the join's line against my bare rest, seat")
PY
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p')"
