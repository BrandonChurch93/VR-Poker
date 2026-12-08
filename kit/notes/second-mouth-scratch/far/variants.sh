#!/bin/bash
# variants.sh <head.glb> <prefix>: the four head files fardots_j.py's stills are drawn from, for a head whose teeth are meshes of their own:
#   <prefix>.mask.glb    maskhead.py, then join_variants.py teethflat          (flat colours by part)
#   <prefix>.nopiece.glb join_variants.py nopiece                               (the piece's triangles made to nothing)
#   <prefix>.nomask.glb  maskhead.py of nopiece, then teethflat                 (flat colours without the piece)
# The plain head is the file itself. Tools of the print, never shipped.
H=$1; P=$2; D=/tmp/far
python3 $D/maskhead.py $H $P.m0.glb > $P.mask.note 2>&1 && python3 $D/join_variants.py $P.m0.glb $P.mask.glb teethflat >> $P.mask.note 2>&1 || echo "FAILED mask"
python3 $D/join_variants.py $H $P.nopiece.glb nopiece > $P.nopiece.note 2>&1 || echo "FAILED nopiece"
python3 $D/maskhead.py $P.nopiece.glb $P.n0.glb > $P.nomask.note 2>&1 && python3 $D/join_variants.py $P.n0.glb $P.nomask.glb teethflat >> $P.nomask.note 2>&1 || echo "FAILED nomask"
rm -f $P.m0.glb $P.n0.glb; rm -rf $D/__pycache__
sha256sum $P.mask.glb $P.nopiece.glb $P.nomask.glb | cut -c1-12 | tr '\n' ' '; echo
