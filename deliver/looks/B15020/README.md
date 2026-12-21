# B15020 · Room shader and film checks

MEASURED on 0400f69da12acf40f970f99134dcc52422129481, tree 28bc8fad31072b95219619fdf1d7b2ce1660be57. Git status was empty before both successful commands and after the still. The stock record identifies the clean commit as 0400f69. All output went outside the checkout first.

The first two shader invocations stopped before running any tests: missing local picture objects, then missing sound/sounds.json. The successful run used a separately verified external reference copy and included sound/sounds.json and audio/FORMAT.json in the sparse checkout. No code, test, deadline or dependency changes.

- MEASURED: `npm test -- tests/room.shaders.test.ts` passed both tests in 207.62 seconds. Rough compiled 142 shaders and linked 71 programs, back wall RGB 117/84/60. Film compiled 216 and linked 108, RGB 116/83/59. Both drew the developed print with six sampler slots and no shader, console shader or GL errors.
- MEASURED: `npm run still -- --view room.v1 --tier film --format seatStill --preset hand.before-draw --frame 33 --out '../VR Poker - B15020 Before the draw - 2720x1530.png'` drew 16 samples in 202.84 seconds. Opened the entire PNG: walls, ceiling and fan, alcove, beaded doorway, phone, three men, table and hands visible. No black or absent wall. This is an integration check, not a quality ruling.
- The JPEG is a full-frame resize only (1280×720, 4:4:4, quality 95). PNG, original record, JPEG and successful logs match the external copies byte for byte.
