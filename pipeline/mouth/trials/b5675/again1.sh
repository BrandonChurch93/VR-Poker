#!/bin/bash
# again1.sh (WORDS_again.md, pushed before this tool): ONE draw of today's film file at the widest speech close on b581e6db into lmB_f13_again, then the px that differ.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/vt99; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp; GLB=/dev/shm/mi/vt96/made/vince-head.film.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; L=lmB_f13_again
fin() { cd $C && git checkout -q --detach $BACK; echo "the scratch clone is back at $(git rev-parse HEAD)"; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the draw: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB; today's file sha256 $(sha256sum $GLB | cut -c1-64)"
[ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED (the guard)"; exit 7; }
[ -e /dev/shm/mi/lit/$L ] && { echo "the label $L is there already"; exit 6; }
cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }
echo "the base tree: HEAD $(git rev-parse HEAD)"
bash $T/b5288/tongue/drawlit94c.sh $L film $GLB wide 13.3 > $O/again1.draw.out 2>&1; grep " s; " $O/again1.draw.out | cut -c1-200
if grep -q FAILED $O/again1.draw.out || [ ! -f /dev/shm/mi/lit/$L/vince_film_cam_aaWidest.png ]; then echo "STOPPED: the draw failed; no second try"; tail -3 $O/again1.draw.out | cut -c1-300; fin drawfailed 5; fi
python3 - <<'PY'
import numpy as np, os, hashlib
from PIL import Image
a = "/dev/shm/mi/lit/lmB_f13/vince_film_cam_aaWidest.png"; b = "/dev/shm/mi/lit/lmB_f13_again/vince_film_cam_aaWidest.png"
for p in (a, b): print(f"{p}: {os.path.getsize(p)} B, sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()}")
A = np.asarray(Image.open(a).convert("RGB")).astype(int); B = np.asarray(Image.open(b).convert("RGB")).astype(int); d = np.abs(A - B).max(2); n = int((d > 0).sum())
print(f"px of the whole {A.shape[1]} x {A.shape[0]} still that differ at all between the still in hand and the still drawn anew: {n}")
if n:
    ys, xs = np.where(d > 0); c = d[240:690, 310:1030]; print(f"   in x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; the greatest step {d.max()} of 255; over 2 of 255: {int((d > 2).sum())} px; in the sheet's close cell: {int((c > 0).sum())} px, over 2 there: {int((c > 2).sum())}")
print("by the lead's rule: " + ("0 px: the choice stands and the sheet stands" if n == 0 else "px differ: THE SHEET IS VOID"))
PY
fin done 0
