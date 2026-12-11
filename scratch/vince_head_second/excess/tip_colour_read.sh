#!/bin/bash
# tip_colour_read.sh -- the text read of tip_colour_words.txt (pushed before this tool existed). Reads text of the export /tmp/vh/tip and of
# my clone; opens no still; changes no file; prints whole lines (none cut). Usage: tip_colour_read.sh
# SECOND FORM: (E) and (F) added after the first run was read (the words' second form says why and when); (A) to (D) are not changed.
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
echo "(E) THE EXPORT'S src/world/lights.ts, whole lines (SECOND FORM; the words' second form says why and when):"
LT=$E/src/world/lights.ts
i0=$(grep -n -m1 'export interface MenSkinGradeSpec' $LT | cut -d: -f1); c0=$(awk -v n=$i0 'NR < n && /^\/\*\*/ {s = NR} END {print s}' $LT)
echo "   the comment over the interface, lines $c0 to $i0:"; sed -n "${c0},${i0}p" $LT | awk -v n=$c0 '{printf "      %d: %s\n", n + NR - 1, $0}'
t0=$(grep -n -m1 'export const MEN_SKIN_GRADE' $LT | cut -d: -f1); v0=$(awk -v n=$t0 'NR > n && /^  vince: \{/ {print NR; exit}' $LT); v1=$(awk -v n=$v0 'NR > n && /^  \},/ {print NR; exit}' $LT)
echo "   the table's line $t0 and its block vince, lines $v0 to $v1:"; sed -n "${t0}p" $LT | awk -v n=$t0 '{printf "      %d: %s\n", n, $0}'; sed -n "${v0},${v1}p" $LT | awk -v n=$v0 '{printf "      %d: %s\n", n + NR - 1, $0}'
echo "   the lines that take grade and mouthBox from the table:"; grep -n -E 'skinSpec\.grade;|skinSpec\.mouthBox;|const skinSpec = ' $LT | sed 's/^/      /'
g0=$(grep -n -m1 '"world.lights:headSkinGrade"' $LT | cut -d: -f1); g1=$(awk -v n=$g0 'NR > n && /diffuseColor\.rgb = mix\(/ {print NR; exit}' $LT)
echo "   the block world.lights:headSkinGrade, lines $g0 to $g1:"; sed -n "${g0},${g1}p" $LT | awk -v n=$g0 '{printf "      %d: %s\n", n + NR - 1, $0}'
echo "   my clone's src/world/lights.ts: lines that hold MEN_SKIN_GRADE or headSkinGrade: $(grep -c -E 'MEN_SKIN_GRADE|headSkinGrade' $C/src/world/lights.ts)"
echo "(F) THE SUM:"
hx=$(sed -n 7,10p $E/config/look.json | grep -m1 -o -E '"colour": "#[0-9a-fA-F]{6}"' | grep -o -E '#[0-9a-fA-F]{6}'); gl=$(sed -n "${v0},${v1}p" $LT | grep -m1 -E '^ *grade: \[' | grep -o -E '\[[^]]*\]' | tr -d '[] ')
D=/tmp/vh/u1; SETS=$(for o in bcr_close_rough bcr_close_film bcr_seat_rough bcr_seat_film; do grep -E "^===== " $D/$o.out; done | grep -o -E "all its px: the ratio X / a: R [0-9.]+, G [0-9.]+, B [0-9.]+; its G/R [0-9.]+, B/R [0-9.]+")
echo "$SETS" | awk -v r=$((16#${hx:1:2})) -v g=$((16#${hx:3:2})) -v b=$((16#${hx:5:2})) -v hx="$hx" -v gl="$gl" 'function lin(c) {c = c / 255; return c <= 0.04045 ? c / 12.92 : exp(2.4 * log((c + 0.055) / 1.055))}
  {gsub(",", ""); gsub(";", ""); G = $(NF - 2); B = $NF; if (NR == 1) {g0 = g1 = G; b0 = b1 = B}; if (G < g0) g0 = G; if (G > g1) g1 = G; if (B < b0) b0 = B; if (B > b1) b1 = B}
  END {split(gl, q, ","); R = lin(r); Gn = lin(g); Bn = lin(b); pg = q[2] * Gn / (q[1] * R); pb = q[3] * Bn / (q[1] * R);
    printf "   the lamp\047s colour in the export\047s config/look.json: %s, made linear R %.4f, G %.4f, B %.4f | Vince\047s grade as (E) prints it: %s, %s, %s | the product: R %.4f, G %.4f, B %.4f; its G/R %.3f, B/R %.3f\n", hx, R, Gn, Bn, q[1], q[2], q[3], q[1] * R, q[2] * Gn, q[3] * Bn, pg, pb;
    printf "   addendum Y\047s %d set lines: the ratio X / a\047s G/R from %.3f to %.3f, B/R from %.3f to %.3f | the product\047s G/R inside that: %s | its B/R inside that: %s\n", NR, g0, g1, b0, b1, (pg >= g0 && pg <= g1) ? "YES" : "NO", (pb >= b0 && pb <= b1) ? "YES" : "NO"}'
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
