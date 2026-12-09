#!/bin/bash
# readall.sh: litopen.py over the eight lit stills (READ A and READ B) and over a copy of F2's laughing mouth (READ B), all in /dev/shm.
cd /dev/shm/mi/lit
for t in film rough; do for k in laugh wide; do for s in placed fitted; do
  if [ $k = laugh ]; then P=$s/vince_${t}_cam_laugh.png; else P=$s/vince_${t}_cam_aaWidest.png; fi
  python3 litopen.py A "$t $k $s" $P shares/$k.$t.$s.npz > read.$t.$k.$s.txt 2> read.$t.$k.$s.err || echo "STOPPED $t $k $s: $(tail -1 read.$t.$k.$s.err | cut -c1-200)"
  grep -v '^{' read.$t.$k.$s.txt
done; done; done
# F2: the copy made by cp into /dev/shm (sha256 as the MANIFEST's line), its laughing mouth's box as it stands, and the same box brought by PIL BOX to the
# page's px across the mouth (the lips' corners: F2 182 px by cornerdark.py's record, the page 59 px by the still: 0.324)
python3 litopen.py B "F2 copy, as it stands" F2copy.png 1700,520,1900,615 > read.F2.txt 2> read.F2.err || echo "STOPPED F2: $(tail -1 read.F2.err | cut -c1-200)"; grep -v '^{' read.F2.txt
python3 -c "
from PIL import Image
im = Image.open('F2copy.png').convert('RGB').crop((1680, 500, 1920, 640)); im.resize((round(240 * 59 / 182), round(140 * 59 / 182)), Image.BOX).save('F2mouth59.png'); print('F2mouth59.png', round(240 * 59 / 182), 'x', round(140 * 59 / 182))"
python3 litopen.py B "F2 copy's mouth at 59 px across" F2mouth59.png 4,4,73,40 > read.F2s.txt 2> read.F2s.err || echo "STOPPED F2s: $(tail -1 read.F2s.err | cut -c1-200)"; grep -v '^{' read.F2s.txt
