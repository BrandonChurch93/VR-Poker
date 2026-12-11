#!/bin/bash
# laststep.sh: a read at rest of the game's lines at one commit. It prints lines; it writes nothing but its own print.
# use: bash laststep.sh /home/user/workspace/vr-poker bcbbbe7c
R="$1"; C="$2"
cd "$R" || exit 2
show() { GIT_NO_LAZY_FETCH=1 timeout 20 git show "$C:$1" 2>/dev/null; }
echo "COMMIT $(GIT_NO_LAZY_FETCH=1 timeout 20 git rev-parse --short=8 "$C")"
for f in src/capture/api.ts src/core/headsetgrade.ts src/world/index.ts config/look.json; do
  n=$(show "$f" | wc -l); echo "FILE $f: $n lines at $C"
done
echo "PART 1, api.ts: the lines that name the graded quad, the tone step and the grade:"
show src/capture/api.ts | grep -n -i -E 'graded|fullscreen|quad|toneMapping|exposure|gradeNumbers|grade\(|grade:|saturation|gain|lift|import .*(grade|post|quad|screen)' | cut -c1-240 | head -60
echo "PART 2, which files of src at $C hold the grade's shader words:"
GIT_NO_LAZY_FETCH=1 timeout 20 git grep -l -i -E 'uGain|uLift|uSaturation|saturation' "$C" -- src 2>&1 | cut -c1-160 | head -30
echo "PART 3, where gradeNumbers is written:"
GIT_NO_LAZY_FETCH=1 timeout 20 git grep -n -E 'gradeNumbers' "$C" -- src 2>&1 | cut -c1-220 | head -20
echo "PART 4, config/look.json: the lines that name the grade, the exposure and the tone:"
show config/look.json | grep -n -i -E '"grade"|exposure|tone|gain|lift|saturation' | cut -c1-240 | head -30
