#!/bin/bash
# partsread2.sh: a read at rest, second part. It prints lines; it writes nothing but its own print.
# use: bash partsread2.sh /tmp/l41/mouthpage.ts /home/user/workspace/vr-poker bcbbbe7c
F="$1"; R="$2"; C="$3"
echo "PART 4, the test's lines round each read of a code:"
for a in 512,522 588,596 664,672 1058,1070; do echo "-- lines $a"; sed -n "${a}p" "$F" | cut -c1-330; done
echo "PART 5, where the test uses a code-3 count (lower teeth) by name:"
grep -n -E 'darkUnderBy|\bby\[3\]|insideBy|darkBy|PART_NAMES\[' "$F" | cut -c1-260 | head -40
echo "PART 6, the game's own lines at $C that could spread or shift a colour in a still (names only, not mine, not opened for writing):"
cd "$R" || exit 2
GIT_NO_LAZY_FETCH=1 timeout 20 git grep -n -i -E 'halation|bloom|chromatic|aberration|glow|vignette' "$C" -- src config 2>&1 | cut -c1-200 | head -40
echo "PART 7, files of src that hold the still:"
GIT_NO_LAZY_FETCH=1 timeout 20 git grep -l -E 'still\(' "$C" -- src 2>&1 | cut -c1-200 | head -20
