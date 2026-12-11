# B6203 (9): the one read by files left on the black px row. Written 6:42 AM MT, Dec 11 (the clock read first)

A slip of mine, owned: WORDS_list_9.md's title says "written 6:41 AM MT". The clock read 6:38 AM when it was pushed; I wrote the time
before I read it. The file's words stand; the time is 6:38 AM.

The read, by `git show` and `git rev-parse` in the scratch clone, no file written, no draw, no build (MEASURED):
- config/showcase.json on the joined tip 0743e0b4e: tiers.rough.samples is 4 ("4x hardware MSAA ... in one pass"); film 16.
- src/core/sampler.ts on the tip, line 101: `vec3 c = max(texture2D(tSum, vUv).rgb, vec3(0.0));` The last pass floors the sum at 0.
- Both files are the same blobs on the tip as on the base tree b581e6db, where RESULT_1.md's stills were drawn: showcase.json 2874227e,
  sampler.ts d5263df2.
So the two things b5700/RESULT_1.md STATED from the game's files stand on the tip, unchanged. RESULT_1.md names the lines as 101 to 106;
the floor itself is line 101.

What this does not say: the cause of the black px. It stays UNKNOWN by the rule worded before those draws. The row stays NOT MET by name.
Not read: film (16 samples; no still of film was read for px of [0, 0, 0] by a print I can name), and the code's seat eye.
