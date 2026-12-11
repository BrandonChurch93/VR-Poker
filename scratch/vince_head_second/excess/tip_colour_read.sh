#!/bin/bash
# tip_colour_read.sh -- the text read of tip_colour_words.txt (pushed before this tool existed). Reads text of the export /tmp/vh/tip and of
# my clone; opens no still; changes no file; prints whole lines (none cut). Usage: tip_colour_read.sh
E=/tmp/vh/tip; C=/home/user/workspace/VR-Poker
echo "tip_colour_read.sh, run $(TZ=America/Boise date '+%-I:%M:%S %p') MT | the clone's HEAD $(git -C $C rev-parse HEAD) | root $(df -m / | awk 'NR>1{print $4}') MB free"
echo "(A) THE FILES, export against clone:"
dif=""
for f in config/look.json src/core/sampler.ts src/core/headsetgrade.ts src/world/lights.ts src/world/materials.ts src/faces/head.ts src/scenes/vince/built/wear.ts src/scenes/vince/built/load.ts src/scenes/vince/built/man.ts; do
  if [ ! -f $E/$f ] || [ ! -f $C/$f ]; then echo "   $f: NOT THERE in $([ -f $E/$f ] || echo the export) $([ -f $C/$f ] || echo the clone)"; continue; fi
  be=$(git hash-object --no-filters $E/$f); bc=$(git hash-object --no-filters $C/$f)
  if [ "$be" = "$bc" ]; then w="ONE AND THE SAME"; else w="DIFFER"; dif="$dif $f"; fi
  echo "   $f: export $(wc -c < $E/$f) B, blob $be | clone $(wc -c < $C/$f) B, blob $bc | $w"
done
echo "(B) THE DIFFERING FILES' LINES (clone against export; < is the clone, > the export):"
[ -z "$dif" ] && echo "   none differ"
for f in $dif; do
  echo "   $f: differing lines in all: $(diff $C/$f $E/$f | grep -c -E '^[<>]')"
  diff $C/$f $E/$f | grep -E '^[<>]' | grep -E 'exposure|toneCurve|gain|lift|saturation|colour|sky|ground|#[0-9a-fA-F]{6}|0\.59719|1\.60475|0\.0245786|0\.983729' | sed 's/^/      /'
done
echo "(C) THE EXPORT'S src: lines that set how colour is written out or that make a light:"
grep -r -n -E --include='*.ts' --exclude='*.test.ts' 'toneMapping|outputColorSpace|ColorManagement|toneMapped|overrideMaterial|scene\.environment|LightProbe|AmbientLight|SpotLight\(|PointLight\(|HemisphereLight\(|DirectionalLight\(|RectAreaLight\(' $E/src | sed "s#^$E/#   #"
echo "(D) THE EXPORT'S src/faces, src/scenes/vince, src/core, src/world/lights.ts: lines with .color, vertexColors, colorSpace, onBeforeCompile:"
grep -r -n -E --include='*.ts' --exclude='*.test.ts' '\.color\b|vertexColors|colorSpace|onBeforeCompile' $E/src/faces $E/src/scenes/vince $E/src/core $E/src/world/lights.ts | sed "s#^$E/#   #"
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
