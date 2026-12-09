#!/bin/bash
# vt90Lcontrol.sh: a control for the draw's tree. The scratch tree /tmp/wt231 that the draws read was laid to agent/head-vince 7a0b7d32 and back twice
# on Dec 9 (the first lay back filled the disk; 1,181 pictures of pipeline/look and 2,067 sound cuts were taken out again). VT90L's film file, whose
# laugh stills of 9:3x AM stand in /tmp/mouth-proof/vparts/vt90L, is drawn again as the tree stands now into vt90Lc and the two sets are compared px
# for px: 0 px differing says the tree draws as it drew. 900 MB or more free before it or it stops.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/vt90Lcontrol.done
F=$(df -m /tmp | tail -1 | awk '{print $4}'); echo "before draw: $F MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB"
if [ "$F" -lt 900 ]; then echo "under 900 MB: no draw"; echo stopped > /tmp/vinB/vt90Lcontrol.done; exit 1; fi
bash pipeline/mouth/trials/b4213/vparts.sh vt90Lc /tmp/vinB/VT90L/vince-head.film.glb film seat6,seat
python3 - <<'P'
import numpy as np
from PIL import Image
for n in ('vince_film_seat6_laugh.png', 'vince_film_seat6_laugh.parts.png', 'vince_film_seat_laugh.png', 'vince_film_seat_laugh.parts.png'):
    a = np.asarray(Image.open('/tmp/mouth-proof/vparts/vt90L/' + n).convert('RGB')).astype(int); b = np.asarray(Image.open('/tmp/mouth-proof/vparts/vt90Lc/' + n).convert('RGB')).astype(int)
    d = (a != b).any(2); ys, xs = np.nonzero(d)
    print(f"{n}: px differing between the 9:3x AM draw and the draw now {int(d.sum())}" + (f" (x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, greatest step {int(np.abs(a - b).max())})" if d.any() else ""))
P
echo "after: $(df -m /tmp | tail -1 | awk '{print $4}') MB"; echo done > /tmp/vinB/vt90Lcontrol.done
