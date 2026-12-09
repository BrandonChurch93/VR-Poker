# onerow.sh <folder with the pair>: only B1804 (2)'s rows of tests/faces.head.vince.test.ts on the pair laid over the gate's tree; not a gate
set -u; G=/tmp/vh/gate; P="$1"; cd "$G"; cp "$P/vince-head.film.glb" public/assets/men/vince-head.film.glb; cp "$P/vince-head.rough.glb" public/assets/men/vince-head.rough.glb
NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "B1804 \(2\)" 2>&1 | rg "opening from the seat|FAIL|Tests " | cut -c1-260
