#!/bin/bash
# the readings that open the head files alone, read again on this folder's two head files; reread_files.sh [ROUGH_LABEL] [OUT_DIR] [FILM_LABEL] [TEETH_MIXES_JSON]
# (B2529 (1): rough_sha256_205d9630 into /tmp/rr/o; B2711 (1): rough_sha256_fa1c1f2c into /tmp/rr/o7; B2834 (2): rough_sha256_22389dbb and film_sha256_e4ee031d into /tmp/rr/o22)
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; cd $D; O=${2:-/tmp/rr/o}; L=${1:-rough_sha256_205d9630}; FL=${3:-film_sha256_e5d84f06}; MX=${4:-/tmp/land/r/teeth_mixes.json}; H=/tmp/tripo/donnie_head_tripo_5b6fceb5.glb; F=donnie-head.film.glb; R=donnie-head.rough.glb
t() { echo "$1 exit $2 $(date -u +%T)" >> /tmp/rr/done.txt; }
python3 lid_teeth_row.py --film $F --rough $R --his $H --place cut.json --out $O/lid_teeth_on_the_file.json > $O/lt.log 2>&1; t lid_teeth $?
python3 lid_paint_line.py --film $F --rough $R --his $H --place cut.json --kinds donnie.kinds.tri.npz --out $O/lid_paint_line_on_the_file.json > $O/lp.log 2>&1; t lid_paint $?
python3 lid_looks.py --film $F --rough $R --his $H --place cut.json --kinds donnie.kinds.tri.npz --out $O/lid_looks_on_the_file.json > $O/ll.log 2>&1; t lid_looks $?
python3 disc_against_his.py --heads named.rough=$R,named.film=$F --out $O/disc_against_his_on_the_file.json > $O/da.log 2>&1; t disc $?
python3 eye_opening.py --his $H --place cut.json --kinds donnie.kinds.tri.npz --heads $L=$R,$FL=$F --out $O/eye_opening.json > $O/eo.log 2>&1; t eye_opening $?
python3 split_points.py $F $R --report $O/points_that_share_a_place.json > $O/sp.log 2>&1; t split_points $?
python3 teeth_row_centre.py $F $R --mixes $MX --report $O/teeth_rows_side_to_side.json > $O/tr.log 2>&1; t teeth_row $?
rm -rf $D/__pycache__; echo "r1 done $(date -u +%T)" >> /tmp/rr/done.txt
