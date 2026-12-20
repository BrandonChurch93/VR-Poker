# B14958 — One physical Play at the keys decision

Live seed 1, byHands, autoplay off, on B14928 c7b76b5f02d38d0390f1b47365a909325e90fa76. Unchanged src tree e4ed7a0df4d606b41963edeed4fbb84843ba7e4b. This is one input route observed twice, not a full matrix, headset session, audio render or current-join claim. The sound rows describe commands to the mixer, not measured sound pressure.

## Route

Right scripted fingersOnly card taps bought three $50 boomboxes, $10 peanuts and a $40 extinguisher; all $200 went to the house. No supplied shop command, named hold, contact event, game edit or autoplay. Receipts bought.1, bought.2 and bought.3 served at 4704, 5684, 6368. After keys_offered 8415 (world 8416), the left wrist moved continuously down beside the seat. Peak left input reach 0.441 m, lean 0.317 m, speed 0.617 m/s rounded up. Left fingertip contacted Play on bought.2 only, ticks 8515–8519. The ring, prompt and zero balance persisted until the ordinary keyboard Y at 9376; D at 10873, S at 12133.

The only button click, hiss loop and tape play originated from thing:bought.2 at (−0.334, 0.149, 0.86) on tick 8515. One use.boombox.play, given to the game at 8516. Spares silent, radio ducked, same expiry deadline 20042 for 5788 active ticks. G3.m17 setOffTick 8515 for all three: Donnie G3.19 9392–9593, Sal G3.20 9606–9729, Vince G3.21 9775–9845 inclusive. All cutTick null, each seen speaking on its last tick. G3.17 and G3.18 belong to the earlier sale.

Deal 10243, showdown 11992, $150 pot ended 12536, paid to Sal 13827 together with the keys. One ring, 52 unique cards and cash checked each game-view tick. Final physical stacks match You $0, Sal $300, Vince $150, Donnie $150, pot $0; plus shop $200 = $800. No next ante on lost_keys_hand.

Both stop rows in world.sound are at hand_ended 14303; each has the original source and a three-tick fade. Radio duck cleared, no restart. Shop hooks stamped 14304 after engine.step have cause "night ended". Game.endHand sets nightOver immediately on this loss (src/game/game.ts:948–963); the shop checks that flag (src/shop/system.ts:363,1217), not the later night_ended announcement 15115. No Stop, Eject, natural expiry or injected teardown.

## Reproducibility

Clean commits, copied external approval manifest 15/15 including 14 configured keys, >5 GiB before each check. First test 1da62efde5e1c321d5cb281f12d92846a2b73c27: types1 passed, live1 failed my observer's strict 5788 > 5788. It incorrectly expected an extra active tick after the first terminal view. Second test 905b8199e15b8a2feaae7090737cc566369b32df: types2 and targeted2 passed, live2 1/1 passed. Exact gate, both source positions and stop times, and all three full replies asserted. Same route; decision, first play, press, settlement and playback log rows match after omitting the added gate field. No third visit. Tests and logs only.

```sh
npm run typecheck
node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/keys-deck-b14958/*.ts
NO_COLOR=1 npm test -- --maxWorkers=1 tests/keys-deck-b14958/
```

Raw logs in this directory. SHA-256 of passing test 569d44054c1f6d1d82671848edab905d3f193c6d10bf82d2534abef3927f1649; live1 a02d04c67f83e1cd0f5baa17ebe20a1503a95e3982187ee9e529d97c11cfca62; live2 775c219ff9badd1a7facc23d186672c7317d3d0830ae77be4d1ad99fc3a0a93b.
