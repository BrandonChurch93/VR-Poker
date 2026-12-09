#!/usr/bin/env bash
# run_gate.sh <folder with the pair>: B1474's gate on the pair laid over the heads' newest merge in /tmp/vh/gate
set -u; R=/home/user/workspace/VR-Poker; G=/tmp/vh/gate; P="$1"; cd "$G"
cp "$P/vince-head.film.glb" public/assets/men/vince-head.film.glb; cp "$P/vince-head.rough.glb" public/assets/men/vince-head.rough.glb
cp "$R/tests/faces.head.vince.test.ts" tests/faces.head.vince.test.ts
mkdir -p pipeline/heads/vince/tripo; cp "$R/pipeline/heads/vince/presets.json" pipeline/heads/vince/presets.json; cp "$R"/pipeline/heads/vince/tripo/*.json pipeline/heads/vince/tripo/
# the eyeballs' ring row reads fit_head.json beside the pair in pipeline/heads/vince/tripo/built (B3121 (3)): the pair's own, else the one it was built with
F="$P/fit_head.json"; [ -f "$F" ] || F="$R/out/work/vince_tripo/767622c2/pair/fit_head.json"; mkdir -p pipeline/heads/vince/tripo/built; cp "$F" pipeline/heads/vince/tripo/built/fit_head.json
npx tsc --noEmit -p . > /tmp/vh/gate.tsc.log 2>&1; echo "tsc $?" > /tmp/vh/gate.result
NO_COLOR=1 npx vitest run $(ls tests/faces.*.test.ts) tests/talk.mouth-drawn.test.ts $(ls tests/scene.vince*.test.ts tests/scene.men.*.test.ts 2>/dev/null) > /tmp/vh/gate.test.log 2>&1; echo "vitest $?" >> /tmp/vh/gate.result
