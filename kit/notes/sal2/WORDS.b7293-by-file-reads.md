# B7293 (4) and (5): reads by file, said before they are made. 6:09 PM MT, Dec 12, 2026

SLIP, said first: one python read of public/assets/men/sal-body.rough.glb (the keys of sal.action.laugh.3) was made at
6:08 PM before this word was pushed (B6637: say such a read before you make it). It ended on a KeyError after three
lines of print (kit/notes/sal2/prints/b7260/b7293.clip.txt will hold the whole read, those lines among them). No page,
no build, no test run: no start.

WHAT IS READ NOW, nothing started (no vitest, no vite, no chromium, no tsc):
1. python (numpy), read only, of public/assets/men/sal-body.rough.glb and sal-body.film.glb: the clip
   sal.action.laugh.3 (and laugh.1, laugh.2 for the count): its rotation tracks of spine_1, spine_2, chest and the
   shoulders, the key times, the interpolation, the turn from key to key in degrees; rough against film number by number.
2. rg and sed, read only, of files on the tree at rest (ff16c96a) and of the kept copies of 0743e0b4's files under
   /dev/shm/b7223/f: src/core/config.ts and the config json (tickHz, puppetStepHz), src/scenes/sal/built/man.ts
   (clipsOf, pose), src/scenes/men/laughover.ts, laughs.ts, and for (5) the files that aim the head's look
   (src/faces, src/scenes/men/look*.ts, man.ts): read, not changed. git log -1 of each file for whose it is.

FORECASTS
J1. The chest's keys of sal.action.laugh.3 change by 6 deg or more of the chest's own turn on some keys and by under
    1 deg on the keys between: the 12 deg of the mount is the sum down spine_1, spine_2 and chest.
J2. The 16 ticks are two keys of the clip: the clip is kept at a step rate where one key lasts 8 ticks (2 drawn steps)
    and the large turns fall on every second key.
J3. rough and film hold the same numbers for the clip (greatest difference under 1e-6).
J4. The look's rise is made outside src/scenes/sal: in src/faces or src/scenes/men.
Nothing named, offered or laid; no file changed; no bar, limit or test touched.
