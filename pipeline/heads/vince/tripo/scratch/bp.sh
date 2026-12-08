# bp.sh <samples>: the brows' proofs from a clean tree: w_proof.sh (A, B, C film), then the rough head's A and B and the film's F, two processes
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
bash /tmp/vh/w_proof.sh $1 > /tmp/vh/wp.out 2>&1
S=$1; W=out/work/vince_head; BL=.tools/blender/blender
F() { python3 pipeline/heads/vince/blind_pack.py frames $W | grep "^frame:$1:"; }
rm -rf /tmp/vh/bp_rough /tmp/vh/bp_f
(VINCE_STILL_OF=rough $BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render /tmp/vh/bp_rough out/work/vince/vince-body.film.glb $S "$(F A)" "$(F B)" > /tmp/vh/bp_rough.log 2>&1 &
 $BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render /tmp/vh/bp_f out/work/vince/vince-body.film.glb $S "$(F F)" > /tmp/vh/bp_f.log 2>&1 &
 wait)
git status --porcelain --untracked-files=no | wc -l; git rev-parse HEAD; date -u
