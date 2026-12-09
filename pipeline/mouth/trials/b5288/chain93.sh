#!/bin/bash
# chain93.sh: BARS_n.md's (W1), (W1c): six rough draws in ONE run, one at a time: the made file (VT93r), the placed file (cf2fda54), ad91a0d7
# (VT90L's rough, the control's twin), each at the laugh's peak then at the widest speech. Stills to /dev/shm/mi/lit/vt93_{made,placed,was}/.
rm -f /dev/shm/mi/vt93/chain93.done; st=done
for s in made placed was; do for m in laugh wide; do
  case $s in made) G=/dev/shm/mi/vt93/VT93r/vince-head.rough.glb;; placed) G=/dev/shm/mi/v79/in/vince-head.rough.glb;; was) G=/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb;; esac
  bash /dev/shm/mi/vt93/drawlit93.sh vt93_$s rough $G $m
  [ -s /dev/shm/mi/lit/vt93_$s/vince_rough_cam_$([ $m = laugh ] && echo laugh || echo aaWidest).png ] || { echo "NO STILL from $s $m: the chain stops here (no second try)"; st=stopped; break 2; }
done; done
echo $st > /dev/shm/mi/vt93/chain93.done
