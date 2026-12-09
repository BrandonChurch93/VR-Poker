#!/bin/bash
# chain92.sh: BARS_m.md's (W1), (W1c): six rough draws in ONE run, one at a time: the made file (VT92r, 6331d24e), the placed file (cf2fda54), ad91a0d7
# (VT90L's rough, the control's twin), each at the laugh's peak then at the widest speech. Stills to /dev/shm/mi/lit/vt92_{made,placed,was}/.
rm -f /dev/shm/mi/vt92/chain92.done; st=done
for s in made placed was; do for m in laugh wide; do
  case $s in made) G=/dev/shm/mi/vt92/VT92r/vince-head.rough.glb;; placed) G=/dev/shm/mi/v79/in/vince-head.rough.glb;; was) G=/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb;; esac
  bash /dev/shm/mi/vt92/drawlit92.sh vt92_$s rough $G $m
  [ -s /dev/shm/mi/lit/vt92_$s/vince_rough_cam_$([ $m = laugh ] && echo laugh || echo aaWidest).png ] || { echo "NO STILL from $s $m: the chain stops here (no second try)"; st=stopped; break 2; }
done; done
echo $st > /dev/shm/mi/vt92/chain92.done
