# B7968 Item 3(a): Config-Driven Runtime/Build Paths (<= 25 lines, reads only)
Search named: read vite.config.ts:1-103, tools/lib/facts.mjs:1-44, src/core/validate.ts:150-195, tests/world.sal.bodymask*.ts, tools/lib/{frozen,paths,browser}.mjs; plus Python recursive walk of config/showcase.json and config/look.json for all path-like strings.

Build-time & startup-check paths read via config values (vite.config.ts:4,13 -> tools/lib/facts.mjs:11-14,38-43 -> src/core/validate.ts:163-173):
1. config/showcase.json keys.{P1,P2,P3,F1,F2,F3,L,V1,V2,V3,T,H3,H4,H5}.file (14 PNGs under references/approved/) -> tools/lib/facts.mjs:12-13, src/core/validate.ts:165-167 -> ABSENT before copy; PRESENT after cp (test -e TRUE for all 14).
2. config/showcase.json look.file (config/look.json) -> tools/lib/facts.mjs:12,42, src/core/validate.ts:169-171 -> PRESENT (test -e TRUE).
3. config/showcase.json talk.reviewSet (script/review_set.json) -> tools/lib/facts.mjs:12-13, src/core/validate.ts:169-171 -> PRESENT (test -e TRUE).

Other config-driven paths in tools/lib/facts.mjs:18-35 (diskFacts — NOT called by vite.config.ts or tests/world.sal.bodymask*):
4. config/showcase.json music.sourceDir (audio/music/source) + music.radio[*].file + music.tape.file -> tools/lib/facts.mjs:20-21, src/core/validate.ts:174-179 -> ABSENT (not read by pageFacts/buildSite/bodymask).

Runtime browser asset URLs loaded via HTTP from public/ (served by serveDirs([site.dir, site.publicDir]) at tests/world.sal.bodymask.helpers.ts:65):
5. public/assets/men/sal-{body,head}.{rough,film}.glb, public/models/room/room.{rough,film}.glb, public/models/table/table.{rough,film}.glb -> PRESENT via public/ symlink.

What this search CANNOT find:
- Dynamic fetch()/URL paths constructed at runtime inside bundled src/ code from non-config JSONs (e.g. script/lines.json, sound/sounds.json, audio/FORMAT.json) or computed template strings (e.g. `assets/men/${man}-body.${tier}.glb`) — those resolve under public/ (linked whole) or intercepted page.route() (tests/world.sal.bodymask.helpers.ts:183).
- Any future Vite plugin or Node helper outside tools/lib/{facts,frozen,paths,browser}.mjs that reads a new config key.
