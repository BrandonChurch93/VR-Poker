# line_height_panel.sh -- lays the copy under /dev/shm, cuts F2's rest panel, runs line_height_panel.py under the cap, deletes every copy, counts them.
# Run from the clone. The approved file is read by cp alone (never opened for writing, never handed to a tool); nothing runs beside.
export PYTHONDONTWRITEBYTECODE=1; D=/dev/shm/vh_f2u; U=/tmp/vh/u1
df -m / /dev/shm | awk 'NR>1{print $6, $4" MB free"}'; free -m | awk 'NR==2{print "mem avail "$7" MB"}'
mkdir -p $D && cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" $D/f2.png && chmod u+w $D/f2.png
(ulimit -v 3000000; python3 -B -c "
from PIL import Image
im = Image.open('$D/f2.png'); assert im.size == (2400, 1792), im.size; im.crop((0, 0, 1200, 896)).save('$D/rest_panel.png')") ; echo "cut exit $?"
rm -f $D/f2.png
(ulimit -v 3000000; python3 -B $U/line_height_panel.py $D/rest_panel.png > $U/lhp.out 2> $U/lhp.err); echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" > $U/lhp.done
rm -rf $D; echo "copies left under /dev/shm/vh_f2u: $(ls $D 2>/dev/null | wc -l)"; bash /tmp/vh/linepaint5/lp_draw5.sh count
git status --short references/approved | wc -l; (cd references/approved && sha256sum -c MANIFEST.sha256) | awk '{print $NF}' | sort | uniq -c
