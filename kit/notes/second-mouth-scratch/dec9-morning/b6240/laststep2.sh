#!/bin/bash
# laststep2.sh: a read at rest of the game's lines at one commit, second part. It prints lines; it writes nothing else.
# use: bash laststep2.sh /home/user/workspace/vr-poker bcbbbe7c
R="$1"; C="$2"
cd "$R" || exit 2
show() { GIT_NO_LAZY_FETCH=1 timeout 20 git show "$C:$1" 2>/dev/null; }
echo "PART 5, config/look.json lines 1 to 5 and 181 to 193 at $C:"
show config/look.json | sed -n '1,5p;181,193p' | cut -c1-160
echo "PART 6, src/core/sampler.ts at $C: the lines of the grade's quad:"
show src/core/sampler.ts | grep -n -i -E 'aces|gain|lift|saturation|toneCurve|exposure|gl_FragColor|linearToOutput|sRGB|colorSpace|toneMapping|pow\(|RRT|luma|dot\(' | cut -c1-260 | head -70
echo "PART 7, src/core/headsetgrade.ts at $C, lines 1 to 86 (the same grade at the end of a material, as its own words say):"
show src/core/headsetgrade.ts | sed -n '1,86p' | grep -n -i -E 'aces|gain|lift|saturation|toneCurve|exposure|gl_FragColor|sRGB|colorspace|tonemapping|luma|dot\(|replace' | cut -c1-260 | head -40
