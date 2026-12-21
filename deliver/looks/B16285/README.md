# B16285 · Stock shop captures

The source for these records is clean `lead/join-b16287`, commit `a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2`, tree `8ff94b7304a1f567dd63456a6a474b8ec25b9c32`. Capture only: no judging, QA, proof of readability, Look lock or release claim. The source commit differs from the evidence commit. Each stock operation wrote to an external directory before copying the records here.

## Stock rows and tonic

| Kit view | Original | Recorded state |
| --- | --- | --- |
| shop.things | [PNG](shop.things.png) · [record](shop.things.png.record.json) · [small](small/shop.things.jpg) | show.things, frame 4, film 16 samples; three film men built, zero page flags, 23 sound stand-ins in the register |
| shop.hair | [JPEG](hair/gag.use.tonic.grow.sal.film.jpg) · [record](hair/gag.use.tonic.grow.sal.film.jpg.record.json) · [small](small/shop.hair.jpg) | gag.use.tonic.grow.sal, room.v1, tonic bought at 850, frame 682 during Sal G5.13, G5.m11; [tool summary](hair/gags.film.json) reports zero errors |

Both originals are 2720×1530, film tier, seed 1987. The configured film tier is 16 samples; only the still tool reports the measured count. Small JPEGs are 1280×720 ImageMagick reductions of the originals, no cropping or annotation, sampling factor 4:4:4 and quality 90. [Hashes](SHA256-pair.txt) cover the files and [stock log](pair.log).

Start 1 stopped after the 15/15 object-copy check because this Git does not accept an additional non-cone switch on sparse-checkout add. Start 2 used the already non-cone checkout without the redundant switch and ran the following commands serially, with a free-space check immediately before each. The start lasted 426.3 s (600 estimated, 1200 limit) including the checkout. Both tools logged a Vite deprecation warning.

```sh
node tools/still.mjs --view shop.things --preset show.things --frame 4 --tier film --format seatStill --seed 1987 --out "$OUT/shop.things.png"
node pipeline/look/bench/shop_tools/gags.mjs --out "$OUT/hair" --tier film --gags use.tonic.grow.sal --seed 1987
```
