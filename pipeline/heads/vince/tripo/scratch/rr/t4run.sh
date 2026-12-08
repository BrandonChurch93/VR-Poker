# t4run.sh <name> [<pair folder>]: the faces' two rows of the opening on agent/whole-game-upper f4a01da7 (sparse tree /dev/shm/vh/t4), with the pair laid in; the tree's own pair is put back after
cd /dev/shm/vh/t4
[ -n "$2" ] && { cp $2/vince-head.film.glb $2/vince-head.rough.glb public/assets/men/; }
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > /tmp/vh/rr/t4.$1.blobs
NO_COLOR=1 timeout 170 npx vitest run tests/faces.b3670-vince-opening.test.ts tests/faces.vince-laugh-v1.test.ts > /tmp/vh/rr/t4.$1.log 2>&1; echo "$1 exit $? | blobs $(tr '\n' ' ' < /tmp/vh/rr/t4.$1.blobs)"
rg -n "MEASURED|AssertionError|Test Files|Tests  |✓|×|FAIL|Error" /tmp/vh/rr/t4.$1.log | cut -c1-330 | head -16
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; git status --short | grep -v node_modules | wc -l
