# Served camera, two film stills (B9742, B9765)

Development proof only. Both complete player-eye images are from clean
298506c84a9260700571516857abf21774fb94bc. Neither is a public build capture.
The camera rests on the felt. The take uses the shop purchase and snap presses,
not a hand-held shutter or a print pickup. The camera points at the player;
the developed picture includes the glass and fingers, not a portrait.

- developed-print.png: default hands. The player's right fingers obscure part of the print.
- open-hand.png: after the same snap the open right wrist arcs back from ticks 990–1079.
  Nothing moves the print; it settles at the same position in both takes.

Each PNG's .record.json gives the command, environment, hashes, exact inputs,
and WebGL state. Seed 1987, night.later, order on tick 30, served at rest by
851, shutter 960, first lens draw 962 (frame 481), developed at 1200,
saved at 1260 (frame 630). The first frame is checked, not saved.

## Reproduce

Use a clean sparse checkout at the exact commit above with installed dependencies,
the approved directory excluded and an existing verified regular-file reference
copy at out/work/b8778/ref. Set PROOF to the absolute path to this folder in a
separate checkout. Use a fresh sibling output folder so prior evidence stays intact.

```sh
mkdir ../B9742
mkdir -p out/work/b9742
cp "$PROOF/guard.mjs.txt" out/work/b8778/guard.mjs
cp "$PROOF/proof.ts.txt" out/work/b9742/proof.ts
cp "$PROOF/clear.ts.txt" out/work/b9742/clear.ts
export VRPOKER_REFERENCE_COPY="$PWD/out/work/b8778/ref" VRPOKER_AGENT=night_exit_builder TMPDIR=/dev/shm
node out/work/b8778/guard.mjs node_modules/.bin/tsx out/work/b9742/proof.ts
node out/work/b8778/guard.mjs node_modules/.bin/tsx out/work/b9742/clear.ts
```
