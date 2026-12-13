#!/usr/bin/env bash
# find2_b7529.sh (B7529 (4); a SECOND reader, pushed before it runs, run ONCE: the first's list of lines that name the head's file was cut at 50 and did not reach Vince's own loader,
# and it did not look for a count's limit outside src/faces). By file alone: the pair's src by number in the scratch clone (no lazy fetch). Opens no head's file. Changes nothing.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; export GIT_NO_LAZY_FETCH=1; g() { git -C $C "$@"; }; strip() { sed "s|^$P:||"; }
echo "$(TZ=America/Boise date '+%-I:%M:%S %p')"
echo "==== who calls loadHead( under src (not .md): $(g grep -n -E 'loadHead\(' $P -- src | grep -vc '\.md:')"; g grep -n -E 'loadHead\(' $P -- src | strip | grep -v '\.md:' | cut -c1-260 | awk 'NR<=20'
echo "==== files under src whose name holds vince: $(g ls-tree -r --name-only $P -- src | grep -ci vince)"; g ls-tree -r --name-only $P -- src | grep -i vince | awk 'NR<=30' | tr '\n' ' '; echo
F=$(g grep -l -E 'loadHead\(' $P -- src | strip | grep -v '\.md$' | grep -i -E 'vince|men/' | awk 'NR<=3')
for f in $F; do echo "==== $f: $(g show $P:$f | wc -l) lines; its lines that hold tier, rough, film, throw, castShadow, name tests or a count's test:"; g show $P:$f | grep -n -i -E 'tier|rough|film|throw |castShadow|\.name ===|getObjectByName|\.length [<>]|count [<>]|pack|merge' | cut -c1-260 | awk 'NR<=45'; done
echo "==== a limit of triangles or draws that stops a page (src, not .md, not tests): lines holding 200000, 200_000, maxTriangles, MAX_TRI, triangleBudget, drawBudget, 'triangles >' or 'draws >': $(g grep -n -E '200000|200_000|maxTriangles|MAX_TRI|triangleBudget|drawBudget|triangles >|draws >' $P -- src | grep -v '\.md:' | wc -l)"
g grep -n -E '200000|200_000|maxTriangles|MAX_TRI|triangleBudget|drawBudget|triangles >|draws >' $P -- src | strip | grep -v '\.md:' | cut -c1-240 | awk 'NR<=20'
echo "==== src/faces/head.ts 66 to 100 and 186 to 210 on the pair"; g show $P:src/faces/head.ts | awk '(NR>=66 && NR<=100) || (NR>=186 && NR<=210) {print NR": "$0}' | cut -c1-240
echo "==== PARTS and the eyes' names (src/faces/names.ts or where PARTS is made)"; g grep -n -E 'PARTS\b.*=|eyeLeft:|eyeRight:|head: \"' $P -- src/faces | strip | grep -v '\.md:' | cut -c1-220 | awk 'NR<=12'
echo "==== headHasOwnMouthShade and manKeyOfHead in lights.ts"; g show $P:src/world/lights.ts | grep -n -E 'headHasOwnMouthShade|manKeyOfHead' | cut -c1-240 | awk 'NR<=8'
