#!/bin/bash
# swap.sh <tier> <modified glb> <out png> : one still with a changed copy in the scratch, then the scratch's own file back
cd /tmp/gen/h19L || exit 1
F=public/assets/men/donnie-body.$1.glb; K=/tmp/gen/wr/sheen/keep.$1.glb
want=$(git hash-object "$PWD/$F")
mv "$F" "$K" && cp "$2" "$F.tmp" && mv -f "$F.tmp" "$F"
timeout 300 node tools/still.mjs --tier $1 --format 1360x765 --preset gag.use.flare.strike --frame ${4:-475} --out "$3" 2>&1 | grep -v "page warning" | tail -2 | head -1 | cut -c1-60
mv -f "$K" "$F"; got=$(git hash-object "$PWD/$F"); [ "$want" = "$got" ] && echo "scratch file back, blob $got" || echo "SCRATCH FILE NOT BACK"
