#!/bin/bash
# mask92.sh: the one-sided masks of the made file (b5266/shares_cull.sh's way and tool copy), after the draws; the placed file's and ad91a0d7's are B5266 (4)'s.
cd /dev/shm/mi/vh2; G=/dev/shm/mi/vt92/VT92r/vince-head.rough.glb; O=/dev/shm/mi/vt92/shares; mkdir -p $O
LMR_OUT=$O/laugh.rough.made.npz python3 lip_mid_read.cull.py $G page_weights.laugh.rough.placed.json "the laugh's still (C6.21, tick 60)" 585,340,680,400 > $O/laugh.rough.made.txt 2> $O/laugh.rough.made.err || echo "STOPPED laugh: $(tail -1 $O/laugh.rough.made.err | cut -c1-200)"
LMR_OUT=$O/wide.rough.made.npz python3 lip_mid_read.cull.py $G page_weights.rest.rough.placed.json "the widest speech over the rest's still" 595,345,695,410 viseme_aa=1 jawOpen=0.749 > $O/wide.rough.made.txt 2> $O/wide.rough.made.err || echo "STOPPED wide: $(tail -1 $O/wide.rough.made.err | cut -c1-200)"
python3 - <<'PY'
import numpy as np
for p in ("laugh", "wide"):
    a = np.load(f"/dev/shm/mi/vt92/shares/{p}.rough.made.npz"); b = np.load(f"/dev/shm/mi/lit/shares_cull/{p}.rough.fitted.npz")
    print(f"{p}: the made file's shares against ad91a0d7's: {'the same px for px' if (a['share'] == b['share']).all() else 'DIFFER on ' + str(int((a['share'] != b['share']).any(2).sum())) + ' px'}; box {a['box'].tolist()}; unlit luma differs on {int((np.abs(a['lum'] - b['lum']) > 0.5).sum())} px")
PY
echo d > /dev/shm/mi/vt92/mask92.done
