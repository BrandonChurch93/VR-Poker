# B14836 — separate pour episodes

Clean product d7736904576f080921a73463f92395986826870e on a7c4262982f7448abafb93f32b838c61effde1e0. Base 4ffd995fb6558cbd0eaa52077213395e5bde631e plus only the unchanged B14834 test from 04d29f18c4fc4921e34e30c75146c19d6822e7cd at 9cfd9c5d1e861998f296953408b826700a56f527 (tests/pour-episodes/pour.test.ts blob 9ec0ab61672cfe29bf0227456cac58a186f4da7b).

- pourred.log: 2/3; the second actual pour did not register. pourgreen1.log: first implementation failed 89-tick restart wetting/sound. No test expectations changed.
- pourgreen2.log: Vitest run --maxWorkers=1 tests/pour-episodes/ tests/pour-hearing/ passed 8/8. One grip: sustained flow through 1269 gives only 1160. With 120 dry ticks both 1160 and 1292 sound, wet and raise temper. Start spacing 89 vs 90 gives one vs two. Controlled observations cover 59/60 dry ticks, regrip, off-target flow, two vessels and separate men.
- pourstock2.log: 41/41 unit cases passed (table.pour, table.drinks, table.beercap, table.shortpour, table.beer, shop.wetglass, whiskey-source, shop.drinksound); two browser cases failed loading models omitted by sparse checkout. npm run typecheck exited 0 (pourtypes2.log).

- After including tracked assets, pourshader2.log shows rough 142 compiled / 71 linked, no shader or GL errors, six slots and developed photo; outer timeout interrupted film before overall result. Final unchanged film-only test (pourfilm2.log) passed 216/108 without errors. Not a single combined green run.

The system passes the existing config. Each tick updates known streams from table flow. Only a positive held spill can select a target; the dry gap alone does not create an event. The per-man start gate applies before wetting or sound.
