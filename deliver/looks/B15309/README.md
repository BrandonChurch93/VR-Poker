# B15309 — Vince, paid cut at ante to paid restoration during pot

Passed on the only launch. The right-hand smoothing target arrived before the words. No missing reply, duplicate charge, lost card or blocked next turn observed in this trajectory. This is a simulation observation, not rendered proof or a timing waiver.

## Provenance

- V lead/join-b15305 23ba1ce767353ddc89cc44add14a86de5d8c37d6, verified tree e424c92fa5b8ca607dc1fd281b21ba2b127ad6cc. Frozen child 082f1b563942d673a3758e0c83e7203b6139f7f5 changed only tests/B15309/regrow.test.ts, SHA-256 001dbabf9c31bc1b20df4c637492caa314902a78186bf9d397f6e2effb624c5b before and after. Pushed before launch. No edits to the test after freeze.
- No earlier matching paid ante cut → paid pot restoration attempt found. One B15309 start, 1/1 passed, no retries. Related nonmatches: B14791 7ec8b3961 ante action presses (two public drafts, then two documented final build runs); B14868 69ff148a8 mouse ante repairs (three runs); B15081 7d2e8ae69 uncut Vince pot G5.17 (one pot cell, separate ante reader interruptions); B15120 82bb476cc single-tool cut mechanics. None relaunched. No Donnie or third paid path.
- Strict isolated TypeScript check passed. 17 GiB free before both commands; existing dependencies, separate out/work copy with 15 SHA-256 checks and VRPOKER_REFERENCE_COPY set. Vitest exit 0; 24.44 s tests, 28.14 s total. See [console receipt](receipt.md) for the captured Vitest result and JSON. No timing or runner overrides.

```sh
node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --resolveJsonModule --isolatedModules src/core/facts.d.ts tests/B15309/regrow.test.ts
NO_COLOR=1 node_modules/.bin/vitest run tests/B15309/regrow.test.ts
```

## Observed sequence

Live night.later, seed 1060, byHands, no autoplay. Scripted fingers, right fingertip taps, paid deliveries, measured grip offsets and tracked crown-relative wrist approaches. Accepted poker shortcuts only for poker. No synthetic G5, state injection, controller or headset proof, physical betting claim, rendering, playback or mix; readTheList supplies metadata. Times below are ticks, not replay targets.

| Tick | Observation |
|---|---|
| 340–758 | Card pick, Bad ideas, clippers, BUY 652, $30 debit 700, back. |
| 1233–1568 | Settled 1233, right fist bought.1 at 1294, full blend at 1368, left free. Motor on and Vince hair cut 1448, game 1449, gesture 1452, motor off 1450, put down and release 1560. G5.m04/G5.06 starts 1568. |
| 1639–2492 | Tonic tile, BUY 1745, $30 debit 1746, back 1849. Settled 2277, right fist bought.2 at 2338, full blend 2412, left free. Open at 2492. |
| 2494–6116 | Ante, first deal 2830, turn 3418, draw 4140, turn 4925, show 5727, pot 6116. Right keeps tonic and left stays empty. |
| 6117–6562 | One shake, 0.3034 m measured pre-dip range, Vince hair restored. use.tonic.grow.vince delivered 6118. G5.m10/G5.12 tied to 6117; gesture since 6120. Full-share right target crosses from +103 to −65.75 mm relative to head X over 6224–6248, no left target, last positive share sampled 6316. Line starts 6562 with pot push, 445 ticks after use in this run. No G5.17 or shuffle. |
| 6812–8132 | Hand ends, second ante input 7276, deal 7577, five settled player cards and live You turn 8132. Right still holds bought.2 in fist at blend 1, left free. No further turn input attempted. |

The trace records L then R for player grips; Vince's sweep is a separate read of linePoseAt, not final mesh displacement. See src/shop/items.ts:893–904, src/scenes/men/physicals.ts:23–28 and src/scenes/men/lineplay.ts:203–206. This gap does not establish universal synchronization or a universal delay.

## Reconciliation

All 8,132 steps retained 52 unique physical IDs and rank/suit pairs. All four hands' physical IDs matched their second-deal seat cards. The running seat ledger plus pot and charges remained $800; physical stacks matched each seat and the pot at hand end and next turn.

| Point | Sal | Donnie | Vince | You | Pot | House |
|---|---:|---:|---:|---:|---:|---:|
| Before shake | 160 | 160 | 160 | 100 | 160 | 60 |
| Hand end | 160 | 160 | 160 | 260 | 0 | 60 |
| Next turn | 150 | 140 | 150 | 250 | 50 | 60 |

Each seat put in four $10 stacks in hand one. You won the $160 showdown pot with two pair, so $200 less $60 purchases and $40 betting plus $160 payout equals $260. No product change proposed from this case alone.
