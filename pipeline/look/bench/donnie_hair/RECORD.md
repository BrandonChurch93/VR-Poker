# Donnie's hair, fringe and brows: proofs

Branch `agent/head-donnie-hair`, started from `4a1eada6` of `agent/head-donnie`. Every claim is labelled MEASURED, STATED or UNKNOWN.

## How the pairs are made (STATED: the commands; MEASURED where a number is given)

- `tools/render3x.sh <head> <out> <samples>` runs the head's own `pipeline/heads/donnie/render_proofs.py` with the head's own `shots.json` (camera, lamp, sky, small mirror lamp), both unchanged. The one number that differs is `pxPerMm`: 6 instead of 2 (three times), changed in a copy written to the work folder at run time.
- `tools/pair3x.py` cuts the sheet's panel with the head's own `compose_proofs.panel` (imported) from copies in `/tmp/ref` (never from `references/approved`), at the same 6 px/mm with the eye line on the same row, and puts it left of the render. Front box: 300 x 245 mm; side box: 420 x 380 mm.

## Starting point (commit 4a1eada6, the shipped `public/assets/men/donnie-head.film.glb`, nothing of mine in it)

| Picture | What | Samples |
|---|---|---|
| `start_4a1eada6.front.3x.jpg` | left F3 rest panel, right the shipped film head, front | 48 |
| `start_4a1eada6.side.3x.jpg` | left P3 profile panel, right the shipped film head, side | 48 |

MEASURED: a build of `build_head.py` at 4a1eada6 on this machine wrote a film file of 9,208,476 bytes, the same size as the shipped one.
