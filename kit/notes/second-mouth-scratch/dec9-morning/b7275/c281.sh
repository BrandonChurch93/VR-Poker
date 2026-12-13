# c281.sh <limit> <label>
# The compile of the scratch check again WITH A CONTROL (B7275 (4)), since c279.sh's compile said exit 0 in 0 s and that alone does
# not show the files were read. Same folder plan as c279.sh, a new folder /tmp/l99/tsc_<label>, and a third file beside the two:
# tests/world.donnie.mouthpage.control.test.ts = the scratch check with ONE line added at its end that must not compile
# (a number given a string). tsc, no output written (noEmit), with --listFiles. It draws nothing, starts no page.
# What the control shows: if tsc names that one line and no other, the files are read and typed, and the scratch check has no error.
# Nothing is laid in any tree, nothing deleted. Bound 170 s.
LIM="$1"; LAB="$2"
D=/tmp/l99/tsc_$LAB; C=/home/user/workspace/vr-poker; FULL=/tmp/l99/c281sh.$LAB.full.txt
if [ -e "$D" ] || [ -e "$FULL" ]; then echo "c281.sh: label $LAB used; nothing run."; exit 3; fi
{
M=$(free -m | awk 'NR==2{print $7}'); R=$(df -m / | awk 'NR==2{print $4}')
echo "c281.sh: label $LAB. BEFORE at $(TZ=America/Boise date '+%-I:%M:%S %p'): memory $M MB free; root $R MB free."
if [ "$M" -lt 1640 ] || [ "$R" -lt 3250 ]; then echo "NOT STARTED: under a gate."; else
mkdir -p $D/tests
cp /tmp/l99/b7261/world.donnie.mouthpage.test.ts $D/tests/world.donnie.mouthpage.test.ts
cp $C/tests/world.donnie.mouthpage.test.ts $D/tests/world.donnie.mouthpage.was.test.ts
cp /tmp/l99/b7261/world.donnie.mouthpage.test.ts $D/tests/world.donnie.mouthpage.control.test.ts
NL=$(wc -l < $D/tests/world.donnie.mouthpage.control.test.ts)
printf '%s\n' "export const c281Control: number = 'not a number';" >> $D/tests/world.donnie.mouthpage.control.test.ts
ln -s $C/src $D/src; ln -s $C/tools $D/tools; ln -s /tmp/wtJ/node_modules $D/node_modules; ln -s $C/tsconfig.json $D/tsconfig.base.json
printf '%s\n' '{ "extends": "./tsconfig.base.json", "compilerOptions": { "noEmit": true, "preserveSymlinks": true, "skipLibCheck": true, "incremental": false, "composite": false }, "include": [], "files": ["tests/world.donnie.mouthpage.test.ts", "tests/world.donnie.mouthpage.was.test.ts", "tests/world.donnie.mouthpage.control.test.ts"] }' > $D/tsconfig.json
echo "the three files: scratch $(sha256sum $D/tests/world.donnie.mouthpage.test.ts | cut -c1-12), as f0e620d0 holds it $(sha256sum $D/tests/world.donnie.mouthpage.was.test.ts | cut -c1-12), control = scratch and line $((NL + 1)); tsc $(node $D/node_modules/typescript/bin/tsc -v 2>&1 | head -1)"
T0=$(date +%s%N)
( cd $D && timeout 170 node node_modules/typescript/bin/tsc -p tsconfig.json --pretty false --listFiles ) > $D/tsc.out 2>&1; RC=$?
T1=$(date +%s%N)
grep -E 'error TS' $D/tsc.out > $D/tsc.err
grep -vE 'error TS' $D/tsc.out > $D/tsc.files
echo "THE COMPILE WITH THE CONTROL: exit $RC, $(( (T1 - T0) / 1000000 )) ms (bound 170 s). Error lines: $(wc -l < $D/tsc.err). Files tsc lists as read: $(wc -l < $D/tsc.files)."
echo "   errors that name the control: $(grep -c 'mouthpage.control.test.ts' $D/tsc.err), of them on its added line $((NL + 1)): $(grep -c "mouthpage.control.test.ts($((NL + 1))," $D/tsc.err); that name the scratch check: $(grep -c 'tests/world.donnie.mouthpage.test.ts' $D/tsc.err); the check as it was: $(grep -c 'mouthpage.was.test.ts' $D/tsc.err); another file: $(grep -vc 'world.donnie.mouthpage\.' $D/tsc.err)"
echo "   listed as read: the scratch check $(grep -c 'tests/world.donnie.mouthpage.test.ts' $D/tsc.files), the check as it was $(grep -c 'mouthpage.was.test.ts' $D/tsc.files), the control $(grep -c 'mouthpage.control.test.ts' $D/tsc.files); files of vitest $(grep -c '/vitest/' $D/tsc.files); tools/lib/page $(grep -c 'tools/lib/page' $D/tsc.files); files under src $(grep -c '/src/' $D/tsc.files)"
echo "   the error lines, the first 6:"; head -n 6 $D/tsc.err | cut -c1-260 | sed 's/^/      /'
fi
echo "AFTER at $(TZ=America/Boise date '+%-I:%M:%S %p'): memory $(free -m | awk 'NR==2{print $7}') MB free; root $(df -m / | awk 'NR==2{print $4}') MB free; processes of tsc left: $(pgrep -fc 'typescript/bin/tsc')."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
echo "A compile alone: nothing drawn, no page, nothing laid in a tree, nothing deleted. It calls nothing MET."
} > "$FULL" 2>&1
N=$(wc -l < "$FULL"); head -n "$LIM" "$FULL" | cut -c1-330
LEFT=$((N - LIM)); [ "$LEFT" -lt 0 ] && LEFT=0
echo "($LEFT lines left out of $N; limit $LIM; the whole print in $FULL)"
