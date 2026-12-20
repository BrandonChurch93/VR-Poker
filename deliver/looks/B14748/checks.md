# B14748 · Joined checks, 20 December 2026

These are selected machine outputs, not a full-suite pass. Terminal formatting and directory names are omitted. Digests refer to original compressed logs before excerpting.

## Compared revisions

- Gameplay base: a951fb86ba51bd598e413539e071c51be9aacb1d
- Radio: 6570ac30ca9a180de80399275a30221fa2952422
- First live order cue: 91e66e157716c0f43665e8f590289d905a7627f6
- B14736: b8ebf695158b73e041eddfc1796b60bd8ac13e7f
- B14744: 0478770680be9e9eeaf1b556298faa28dbbace31
- B14744 tree: 5f930e6e67c084ebe43133bba2dd069878b7de60
- B14744 bundle SHA-256: f95acc8b7b7f45e556ad05f6e80921ff2744d2afa09535921d30d7cc5da6f04a

B14744 had zero status entries before and after. The approved subtree matched 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Its separate copy passed 15 hashes and 14 distinct configured picture names.

## Earlier failure: held lines

The existing livesound.heldlines.test.ts negative control at 169:78 failed on both the base and radio revisions. Only NEGATIVE CONTROL was selected, so 12 other tests were not run in these two commands. This is separate from the inventory checks below and was not in the B14744 pack.

Gameplay base, exit 1:

```text
     × NEGATIVE CONTROL, seed 2 at decode time x1: with the older two wants alone the same night holds a later line of a row, and holds lines the page's wants do not 92203ms
AssertionError: the older two wants: later lines of a row held: expected 0 to be greater than 0
 Test Files  1 failed (1)
      Tests  1 failed | 12 skipped (13)
   Duration  96.09s (transform 2.94s, setup 0ms, import 3.68s, tests 92.25s, environment 0ms)
```

Raw gzip SHA-256: `083c0deaba2799090bad062024e6991cc865f9dbe771c69e0fe4c778ab8422a0`

Radio, exit 1:

```text
     × NEGATIVE CONTROL, seed 2 at decode time x1: with the older two wants alone the same night holds a later line of a row, and holds lines the page's wants do not 99193ms
AssertionError: the older two wants: later lines of a row held: expected 0 to be greater than 0
 Test Files  1 failed (1)
      Tests  1 failed | 12 skipped (13)
   Duration  104.54s (transform 4.24s, setup 0ms, import 5.09s, tests 99.24s, environment 0ms)
```

Raw gzip SHA-256: `83c8a777b04dc64380fdf22f008d6cd90536947c71a0f37b5d711ba73a1a883d`

## First joined checks

The first live order cue revision and B14736 both failed livesound.played.test.ts:200:27 and livesound.playedshop.test.ts:220:18. Generated index text no longer matched the checked-in references for bed.radio_static, shop.under and tape.hiss.

First live order cue revision, exit 1:

```text
 Test Files  2 failed | 28 passed (30)
      Tests  2 failed | 268 passed (270)
   Duration  73.95s (transform 6.39s, setup 0ms, import 25.45s, tests 113.76s, environment 9ms)
```

Raw gzip SHA-256: `f00f1d991b444ead8d49a724af636c420dd12c19baa05def7275d67c5e372b8a`

B14736, exit 1:

```text
 Test Files  2 failed | 28 passed (30)
      Tests  2 failed | 330 passed (332)
   Duration  146.17s (transform 10.98s, setup 0ms, import 34.01s, tests 249.29s, environment 3ms)
```

Raw gzip SHA-256: `a56ec54aca1997dae7652407b807d3f4b4c7df536a2f4b68ea473d04dba0a7c3`

## B14744 inventory and type checks

npm run sound:played -- --check · exit 0

```text
sound:played: PLAYED.md is what the tool writes now (89 rows, 89 played today, 0 planned (RULED), 0 UNKNOWN; 532 files read).
```

Raw gzip SHA-256: `32ad9e2f4354fad0ec19d32ff7002b57e564331a7c2bda6c12290c4351739a10`

npm run sound:played -- --shop-music --check · exit 0

```text
sound:played --shop-music: PLAYED-SHOP-MUSIC.md is what the tool writes now (49 rows; PLAYED 48, MADE, NOT PLAYED 0, PLAYED BY THE CODE, NO FILE 1, NOT MADE, NOT PLAYED 0; 9 sounds of the game's own played by a hook of the shop (8 of them by the shop's hooks alone; PLAYED.md counts each as played); 13 hooks with no id read; 532 files read).
```

Raw gzip SHA-256: `4db393f2e6bf096b237aec3f8ae04733edb7e63f147a3057d9ee8f115bca0dd5`

npm run typecheck · exit 0. The first sparse checkout lacked two tracked hand-fit modules, producing TS2307 and secondary TS7006 errors. The same command passed after including their tracked directory at the same revision, without editing files.

```text
> tsc --noEmit
```

Raw gzip SHA-256: `ae0d53b74f113b8d4365a792b9d2419ca907188c5eacf7f966d32cf4cb833945`

## B14744 focused tests

The B14736 selection ran with two workers, now including schedule and return-lift. The following rows give the full selection, including the two formerly failing checks. Exit 0.

```text
 ✓  unit  livesound.player.test.ts (44 tests) 4571ms
 ✓  unit  livesound.played.test.ts (17 tests) 13882ms
 ✓  unit  livesound.loader.test.ts (26 tests) 4557ms
 ✓  unit  hands.shortcuts.test.ts (67 tests) 659ms
 ✓  unit  shop.lateorder.test.ts (12 tests) 21925ms
 ✓  unit  livesound.radio.test.ts (9 tests) 4018ms
 ✓  unit  shop.servehand.test.ts (14 tests) 7122ms
 ✓  unit  shop.serve.test.ts (6 tests) 8903ms
 ✓  unit  table.shortcut-tick.test.ts (5 tests) 52733ms
 ✓  unit  sound.tapekeys.test.ts (2 tests) 4465ms
 ✓  unit  shop.boomkeys.test.ts (4 tests) 3680ms
 ✓  unit  livesound.leastfade.test.ts (10 tests) 1253ms
 ✓  unit  livesound.duck.test.ts (6 tests) 302ms
 ✓  unit  livesound.playedshop.test.ts (11 tests) 2111ms
 ✓  unit  livesound.log.test.ts (17 tests) 263ms
 ✓  unit  livesound.further.test.ts (3 tests) 213ms
 ✓  unit  livesound.return.test.ts (4 tests) 768ms
 ✓  unit  livesound.visibility.test.ts (7 tests) 184ms
 ✓  unit  held-stack-return · carry.test.ts (8 tests) 22569ms
 ✓  unit  landing-input · return.test.ts (6 tests) 44167ms
 ✓  unit  radio-transition · fractional.test.ts (7 tests) 1175ms
 ✓  unit  boombox-replies · playback.test.ts (8 tests) 29157ms
 ✓  unit  livesound.radiofirst.test.ts (4 tests) 7986ms
 ✓  unit  stray-card-deadline · deadline.test.ts (1 test) 4772ms
 ✓  unit  radio-transition · static.test.ts (6 tests) 1312ms
 ✓  unit  return-lift · probe.test.ts (13 tests) 71ms
 ✓  unit  livesound.fadestart.test.ts (4 tests) 126ms
 ✓  unit  shop-under-live · schedule.test.ts (10 tests) 257ms
 ✓  unit  shop-under-live · reach.test.ts (10 tests) 211ms
 ✓  unit  shop.drinksound.test.ts (4 tests) 8ms
 ✓  unit  shop.peanutsound.test.ts (7 tests) 8ms
 ✓  unit  stray-stack-deadline · deadline.test.ts (3 tests) 7667ms
 Test Files  32 passed (32)
      Tests  355 passed (355)
   Duration  148.06s (transform 9.37s, setup 0ms, import 31.46s, tests 251.09s, environment 3ms)
```

Raw gzip SHA-256: `d8cfd2cd6c4ed72da08cb1b50d35def483d94552d34734a7358c1ec675c278ac`

## B14744 room.shaders.test.ts

Both runs used the original unfiltered file. First run alongside other checks, exit 1: film readiness timed out before shader counts were available.

```text
[room.shaders] tier=rough compiled=142 linked=71 shaderErrors=0 consoleShaderErrors=0 wallRgb=[117,84,60] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]
TimeoutError: page.waitForFunction: Timeout 120000ms exceeded.
 Test Files  1 failed (1)
      Tests  1 failed | 1 passed (2)
   Duration  193.48s (transform 9.56s, setup 0ms, import 14.37s, tests 178.69s, environment 0ms)
```

Raw gzip SHA-256: `4f6011102de204e790eb440e84ef3b665bade0b9cd1075a68e5ad5e50e63bf3b`

Independent repeat with no other tests running, same limits and assertions, exit 0:

```text
[room.shaders] tier=rough compiled=142 linked=71 shaderErrors=0 consoleShaderErrors=0 wallRgb=[117,84,60] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]
[room.shaders] tier=film compiled=216 linked=108 shaderErrors=0 consoleShaderErrors=0 wallRgb=[116,83,59] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]
 Test Files  1 passed (1)
      Tests  2 passed (2)
   Duration  210.95s (transform 3.18s, setup 0ms, import 5.66s, tests 205.10s, environment 0ms)
```

Raw gzip SHA-256: `8e2f3a5e07c2d8e78b8fd18a9d1fdc9b2141ce811d918bd4df8edd83a7596cd0`
