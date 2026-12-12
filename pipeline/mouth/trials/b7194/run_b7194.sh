#!/bin/bash
# run_b7194.sh (words of the reader pass through: RB_RULE, RB_OUT): B7194 (3). cp of the approved F1 and the MANIFEST to /dev/shm/mi/b7194 (the approved folder is read by cp alone), then read_b7194.py on the copy.
set -u; A=/home/user/workspace/VR-Poker/references/approved; O=/dev/shm/mi/b7194; mkdir -p $O
[ -e $O/F1.png ] || { cp "$A/VR Poker - R4 F1 - 2400x1792.png" $O/F1.png && cp $A/MANIFEST.sha256 $O/MANIFEST.sha256 || exit 3; }
python3 "$(dirname "$0")/read_b7194.py"
