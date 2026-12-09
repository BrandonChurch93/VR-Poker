# scratch: with q's numbers, the lip against the teeth at jawOpen 1 by the step's share (laughJawOpen 0.5 kept: the step at the laugh is share / 2 of the whole)
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; T=pipeline/heads/vince/tripo
for S in 1.0 1.2 1.4 1.5 1.6; do
python3 -B $T/upper_front.py /tmp/vh/fl/sh/m3 /dev/shm/vh/sh_$S /dev/shm/vh/sh_$S.json "{\"jawsMoveNotUnderM\": 0, \"lowestEdgeOfTheLipsSkinAlone\": true, \"jawUnderM\": -0.015, \"leaveM\": 0.0001, \"share\": $S}" > /dev/null 2>&1
echo "share $S: $(python3 -B $T/lip_teeth_row.py /dev/shm/vh/sh_$S /dev/shm/vh/lt_$S.json | grep -v 'NOT MET' | sed -E 's/lip_teeth_row //' | tr '\n' '|' | cut -c1-600)"
rm -rf /dev/shm/vh/sh_$S
done
rm -rf $T/__pycache__
