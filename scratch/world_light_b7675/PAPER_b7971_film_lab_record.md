# B7971 Item 3(a): tools/record-film-lab.mjs and pipeline/look/film-lab-record.json (Clone 9724e9031)

1. Reads (tools/record-film-lab.mjs):
- 15 TRACKED_INPUTS hashed via sha256File (l.18-35, 51-52, 65-68): 6 film GLBs (sal-{body,head}, {left,right}-hand, room, table), config/look.json, src/world/{lights,look,materials}.ts, src/hands/{built,sleeve}.ts, src/scenes/sal/{built/man,puppet/system}.ts, src/capture/focus.ts.
- pipeline/look/bench/hands_tools/skin_measure.py (l.16, 54-63, 250-254), plus live Vite dev server (l.72-76) + headless Chromium (l.103) drawing 3 page loads / 4 stills (l.115-245).

2. Writes (tools/record-film-lab.mjs):
- Temp (removed in finally at l.283): <tmpdir>/b2230-film-record-*/seat_film.png (l.246,248) and seat_film_cuff_mask.png (l.247,249).
- Persistent: pipeline/look/film-lab-record.json (l.15, 277; currently 3,566 B).

3. What a rebuilt record holds (l.257-276):
- script, resolution ([1280,720]), sha256 (all 15 TRACKED_INPUTS), salBodymask (hand.ante seed 42 step 2 eyes: filmLab for tie/shirt/vest/handL/handR + roughHands for handL/handR), handSkinSeat (hand.before-draw seed 1987 step 30 eyes: film skin_measure on left_hand/right_hand/cuffs).

4. Which tests read pipeline/look/film-lab-record.json (repo-wide rg):
- tests/world.sal.bodymask.test.ts and tests/world.sal.bodymask.whole.test.ts (both via tests/world.sal.bodymask.helpers.ts:17,28-33), and tests/world.hand.skin.seat.test.ts:16,42-48.

5. Kit words on who may rebuild it and when:
- Explicit kit rule naming film-lab-record.json or record-film-lab.mjs: NOT FOUND in kit/ or AGENTS.md.
- Nearest kit words: kit/07-QUALITY-BAR.md:88 ("When a shared change can affect a previously judged unit, compare fresh evidence with the kept evidence... A change to config/look.json, src/world/ or src/faces/ can affect every unit."); kit/PROGRESS.md:53,71 logs historical rebuilds by the joiner at merge (and standing ruling B3478 requires rebuilding in the same commit when offered/landed).
