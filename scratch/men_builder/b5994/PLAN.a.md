# B5994 (6)(a): tests/men.pacestep read with the faces' c1c16b694 out and 2bad8517 in. A read; it rules nothing.

Written 5:07 PM MT, Dec 10, 2026, by the men's builder, before the run. Free disk 1838 MB; floor 1,800 MB; printed before the run.
It moves no pin, no mark and no bar. Nothing of it is committed; the working tree is put back after and git status prints nothing.

WHERE. On 7ca88c0a1 detached (the commit that pinned the rows, Dec 8), the tree the three reads of 12:57 PM MT today
were made on (both in; 2bad8517 out; both out: out/work/men/b5951/pace/, pace4.sh). Not on the joined tip: 19 later
commits touch src/faces/live.ts there.

WHY BY HAND. c1c16b694 is the older of the two and 2bad8517 rewrote the lines it added (the three lines that read
HEAD_SHARE_BY_MAN became baseHeadShare / baseComfortYaw), so c1c16b694 does not come out by git alone with
2bad8517 kept. The lead's B5994 (6)(a) asks for the read; I lay its change out by hand, in the working tree alone,
and print the diff so the hand can be read.

LAID OUT (c1c16b694's change to what the game runs), in the working tree alone:
1. config/showcase.json, faces.live: headShare 0.6 -> 0.8 and eyeComfortDegrees.yaw 22 -> 10 (the two numbers as
   they were before c1c16b694).
2. src/faces/live.ts: the table HEAD_SHARE_BY_MAN (Donnie: headShare 0.8, eyeComfortYawDeg 10) and its comment go;
   "const manShare = HEAD_SHARE_BY_MAN[man];" goes; baseHeadShare becomes L.headShare and baseComfortYaw becomes
   L.eyeComfortDegrees.yaw * RAD (every man reads the config's two numbers, as before c1c16b694).
NOT laid out, because the pace-step file does not read them: c1c16b694's changes to tests/faces.config.test.ts and
tests/faces.head-share-you.test.ts stay as they are and are not run.

LAID IN (kept as on 7ca88c0a1): all of 2bad8517 in src/faces/live.ts: YOU_LOOK_HEAD_SHARE 0.96,
YOU_LOOK_EYE_COMFORT_YAW_DEG 2, youBlendAt, headOf(g, aimPoint), headPitchShare.

THE RUN. One: NO_COLOR=1 npx vitest run --project unit tests/men.pacestep.test.ts (about 15 s). Then the tree is put
back and my scratch branch checked out again at 32f7f3ad.

WHAT I WILL PRINT
- the tree line: the commit, git status, the blobs of live.ts, showcase.json and the test; the working tree's diff whole;
- the totals: failed | passed | expected fail, of 21 rows;
- for each of the 7 rows "the read is made, and its count is the one the row below says": the count read against
  the count pinned (Vince from his rest, cutting sip.1, sip.2; Donnie from his rest, cutting sip.1, sip.2, sip.3);
- for each of the 7 rows "start by start, the one pinned": same or not, and the starts read where they differ;
- beside them the same counts of the three reads of 12:57 PM MT (both in; 2bad8517 out; both out), so the four
  stand in one table.
No number of them is a bar. Headset: UNKNOWN by name; nothing here runs on one.
