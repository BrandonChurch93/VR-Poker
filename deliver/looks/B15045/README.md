# B15045 — D, fixed actor studies

The build is on the left, the corresponding R4 picture on the right. Inspect the full PNG at 100%; the 1920-wide JPEG is a smaller copy for sharing. These are technical comparisons, not judgments, grades or a Look lock.

| Actor | Expressions | Front, side, back |
| --- | --- | --- |
| Sal | [F1](sal.faces-F1.png) | [P1](sal.sheet-P1.png) |
| Vince | [F2](vince.faces-F2.png) | [P2](vince.sheet-P2.png) |
| Donnie | [F3](donnie.faces-F3.png) | [P3](donnie.sheet-P3.png) |

[L — Vince, Sal, Donnie](men.lineup-L.png) is the separate height comparison, not a fourth actor still or a numeric measure.

## At the table

[Sal straight ahead, V1](room.v1-V1.png) reuses the exact B15038 still and record from film_commit_referee, renamed here to room.v1. No second render. PNG SHA-256 `d2faef2f8b0859d30fae2fed8d3466251f0f38454084e3296cd184cbf7205fa7`; record `554f0028f613d217c2d4331b8ff731ccf9dd1662f8f1fc7219a5a6f6b63fbf9e`.

Seated images use the same take as the studies but with frame 33, format seatStill (2720×1530), 70° vertical field. The room cameras double as actor seat cameras in `src/capture/views.ts:125–128`; V1 uses yaw 0°, pitch −10.1° (`src/scenes/room/fit.ts`, FITTED). Take SHA-256 `8bb66381c4aaa9df914f4ded7247dbefeb589355a4a981ee80bbc783283a9beb`.

## Capture

Clean D `df7cd43343ac660a526380394ec247e0c1c9a1b0` throughout. See the original adjacent still and compare records for the short commit, timings, source paths, hashes, pixel sizes, frame, browser and tier. Config SHA-256 `3d02c4f1ecc29e5f5b276bf289e4aaa58d3cf542f89f97a8852d39cd8080f591`; look SHA-256 `e592d9238f788de881a9e7deccc53e2bde2441c5f9ffaea37f42d15e94382a50`. External reference copy bound to `out/work/keys-b15045`, exported from tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`. No production changes.

Each unpaired study is 2400×1792, film, 16 samples. Stock command: `npm run still -- --view VIEW --tier film --format sheetStill --preset hand.before-draw --seed 1987 --frame 0 --out out/work/B15045/VIEW.png`. The studies use the shipped bodies and Tripo heads under studio lights, not the room's light or a gameplay pose. See `src/capture/studies/actors/index.ts:26–55,73–159` for assembly, level camera at 60 times the larger extent and framing span of 1.055 times the larger of height or width/aspect. Expression order is neutral, open laugh, scowl, sceptical side-eye (`pose.ts:61` in that folder).

Stock `node tools/compare.mjs --frame FRAME --picture R4_COPY --view "VIEW / ID" --max 5600x2000 --out PAIR.png` uses the external file, so the record's key is null; the ID is in the view, filename and picture path. Both images are placed at their native dimensions. The paired PNG is then reduced once with `magick PAIR.png -resize 1920x -sampling-factor 4:4:4 -quality 95 PAIR.jpg`. No crops, retouching or substitutions. A still alone does not verify motion, voice, lip sync or clip coverage.
