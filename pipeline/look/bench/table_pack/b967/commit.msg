Table, rough tier: one caster for what never moves, four small kinds cast nothing at rest, three pictures at 256 (B967, B978, B982)

On the rough tier only, on unless asked off (?tableOneCaster=0, ?tableRestNoShadow=none or a list; film: nothing).

The lamp's pass (src/scenes/table/farcast.ts, the hunk in draw.ts with the table's builder's YES of 12:30 PM MT):
- table.caster: the table's own shapes, the beer case and the ashtray drawn into the lamp's shadow picture in one
  draw. It hangs beside the table's group, casts only while that group is shown, makes no draw of the main pass.
  A member says userData.castsThrough = "table.caster" and has no second shadow of its own.
- cap, matchbook, bottle_opener, cigar_cutter cast nothing while every one of the kind is at rest; the keys keep theirs.
- The builder's condition 2: at rest is also not on a path and asleep, so a thing the world itself moves (a slide,
  a push, a tip, a roll) casts by itself: a pushed ashtray leaves the caster on the first moving tick and is back
  on the tick it sleeps; a pushed cap casts for as long (tests/table.far.test.ts).
- The builder's condition 3: a shape casts if any thing drawn from it does.
- The caster's box and sphere are computed each time it is written (tests/table.perf-and-culling.test.ts).

The pictures (the lead's B967 (3)): table.table.mat (body and chairs), table.side-crate.mat and prop.ashtray.mat
from 512 to 256 in the two rough files, made from the committed files by
  python3 pipeline/look/bench/table_pack/far_pictures.py <in> <out> --half "table.table.mat;table.side-crate.mat"
  python3 pipeline/look/bench/table_pack/far_pictures.py <in> <out> --half "prop.ashtray.mat"
(agent/table-pack), each run twice with the same sha256 both times:
  table.rough.glb        1,731,920 -> 1,615,008 bytes  cb9d6bebfc6adfcec8fe3721807b9c6654741942b29baef8498f532dc5589ace
  table_props.rough.glb  2,469,392 -> 2,389,724 bytes  2975c5a6df481e6735b41d929972a55326f5c76140d8d8706c308ebc6cf3409a
No film file was opened by the tool or written. The felt, the die and the side table stay as they were.

The stats files (the builder's condition 4, the lead's B982 (2)), restated by
  python3 pipeline/look/bench/table_pack/restate_stats.py public/models/table/<name>.rough.glb pipeline/blender/table/<name>.rough.stats.json
which writes sizeBytes and sizeMb from the file on disk by the build scripts' own words and no other field:
  table.rough.stats.json        sizeBytes 1731920 -> 1615008, sizeMb 1.652 -> 1.54
  table_props.rough.stats.json  sizeBytes 2469392 -> 2389724, sizeMb 2.355 -> 2.279
The stats' own tool is the Blender build, which this machine has not; the build scripts' sizes are the builder's,
in a commit of his after this one.

tests/table.pbr-and-budget.test.ts (the builder's words of 12:30 PM MT, the lead's B982 (1)): a shape that casts
through the caster is held on the rough tier only, with the caster in the scene, seen and casting, no shadow of
its own, and the caster's triangles equal to the sum of the shapes that say so; film has none. One pin restated
by B584 (c), the lead's B967 (2b): before, every solid shape but the five flat ones casts on rough; after, the
four small kinds at rest are named one by one beside the five and cast nothing on rough; the floor of 23 audited
is the same. No bar moved, no limit lengthened.

New tests: tests/table.far.test.ts (the table's lamp's pass 8 draws with picture T at rest, 19 with both asked
off; a hand; a push; film) and tests/table.far.browser.test.ts (the page, hand.before-draw frame 33: the lamp's
pass 8 or fewer and the frame 100 or fewer; not on the BROWSER_TESTS list until the joiner adds its line).

Co-authored-by: Perplexity <noreply@perplexity.ai>
