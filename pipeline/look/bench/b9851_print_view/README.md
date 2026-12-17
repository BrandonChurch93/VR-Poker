# Seat view of the served camera (B9851, B9882)

Proof only, not build input. Clean source 759601b5bdb00fed5b3b4e42e8880d739bbc91db.
Both full images are unmodified 2720 × 1530 film eye frames, seed 1987,
night.later, frame 630 (tick 1260). The player orders at 30, the camera
rests on the felt by 851, and the shop shutter press is at 960. The lens
draws at 962; development finishes at 1200. The camera faces back toward
the player. This checks the print shader, not a portrait or hand pickup.

- developed-print.png: default hands; fingers over part of the picture.
- open-hand.png: same shutter press, open wrist retreats on ticks 990–1079.
- Each .record.json identifies the renderer, take, exact input and output hash.
- rough.log and film.log cover the default take. Rough needs consecutive lens
  draws (481–486) before the final frame; its intermediate PNGs are not kept.
  The rough record's image digest refers to the in-memory rough output only.
- clear.log is the film run with the open wrist. The checks intercept WebGL2
  compile and link before startup and inspect active print samplers, GL errors,
  the actual drawn row, browser console, page errors and missing requests.

## Reproduce

Use a separate clean sparse checkout of the source commit with installed
dependencies and a verified regular-file reference copy at out/work/b8778/ref.
Set PROOF to this folder in a separate proof checkout. In a fresh workspace:

```sh
mkdir -p out/work/b9851 out/work/b8778
cp "$PROOF"/{proof,clear}.ts out/work/b9851/
cp "$PROOF"/guard.mjs out/work/b8778/
export VRPOKER_REFERENCE_COPY="$PWD/out/work/b8778/ref" VRPOKER_AGENT=night_exit_builder TMPDIR=/dev/shm
node out/work/b8778/guard.mjs node_modules/.bin/tsx out/work/b9851/proof.ts rough
node out/work/b8778/guard.mjs node_modules/.bin/tsx out/work/b9851/proof.ts film
node out/work/b8778/guard.mjs node_modules/.bin/tsx out/work/b9851/clear.ts film
sha256sum out/work/b9851/*.png
```
