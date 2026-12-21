# B15107 · Room rocket from controller purchase to the next player turn

Seven paid uses passed across eight cases on F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0. Each is an independent night.later live hand (1987). Neither a synthetic launch nor the closed seated-18 desktop firecracker guide #66. B15075 lists room items once per stage, not once per opponent. B15029 used supplied actions. This adapts the F held-late-impact controller taps and pickups without the die obstruction, changing only tests and evidence.

The right index opens the house card, taps Bad ideas, bottle rocket, Buy, Back. A single $30 expense at 194 follows the opening balance snapshot at 121. The rocket is asleep by 881. Stock lighter in right hand, paid rocket in left, both tracked at blend 1. A single trigger flick gives the held flame the following tick. No supplied order, activation, target, forced grip, impact, turn, settlement or world edits. Poker choices are normal shortcuts.

## Actual stage and replies

T is the stage sampled immediately before the held launch that work heard. Poker receives it on T+1. The rocket leaves the grip and its table representation goes away on launch, with rocket.launch and rocket.skitter sound events. The shop pose has 179 integer flight samples before spent at T+180 (three seconds at 60 Hz), announced to poker one tick later. The traces include poses at offsets 1, 24, 107, 179 and 180. No visual, particle, headset or audible playback claim.

| Stage | Flick / stage | T | Spent | Donnie G4.18 | Sal G4.19 | Vince G4.20 |
|---|---|---:|---:|---|---|---|
| ante | 1252 ante | 1253 | 1433 | 1278 ante | 1631 ante | 1898 ante |
| deal | 1552 ante | 1553 | 1733 | 1554 before_draw | 1777 before_draw | 2044 before_draw |
| before_draw | 1554 before_draw | 1555 | 1735 | 1556 before_draw | 1779 before_draw | 2046 before_draw |
| draw | 2806 draw | 2807 | 2987 | 2907 draw | 3520 draw | 3976 after_draw |
| after_draw | 3560 after_draw | 3561 | 3741 | 3670 after_draw | 3976 after_draw | 4477 after_draw |
| showdown | 4371 showdown | 4372 | 4552 | 4472 showdown | 4877 showdown | 5824 pot |
| pot | 4895 pot | 4896 | 5076 | 5437 pot | 5660 none | 5927 none |

G4.15 started at 891 on purchase cause 879. All 14 G4.18/19 starts have cause T; all seven G4.20 starts have cause T+180. The deal launch is one tick after the ante flick, not a before_draw launch. At pot, Sal and Vince start after hand end; none means between hands. Starts do not establish completion or actor motion.

## Restoration boundary and poker

No prop was knocked down by these launches. There were no observed rocket jolts, pending held impacts, impact read receipts or outstanding mounted returns. Launch height 1.11 m is above the 80 mm near-felt jolt window at the skitter checks (src/shop/jolt.ts). The test checks a clean table state before the next deal: both hands free, lighter out, retired rocket away, no pending impact or return. This does not prove an actual displaced object's restoration. No obstruction was added or game state manipulated to create one.

| Stage | Pot decided | Pushed | End | Clean check | Next deal starts | Next player turn | Deck ticks |
|---|---:|---:|---:|---:|---:|---:|---:|
| ante | 5240 | 6110 | 6248 | 6572 | 7090 | 7606 | 7606 |
| deal | 5128 | 5998 | 6136 | 6460 | 6978 | 7494 | 7494 |
| before_draw | 5130 | 6000 | 6140 | 6464 | 6982 | 7498 | 7498 |
| draw | 5471 | 6341 | 6480 | 6804 | 7322 | 7838 | 7838 |
| after_draw | 5499 | 6369 | 6508 | 6832 | 7350 | 7866 | 7866 |
| showdown | 5281 | 5824 | 5964 | 6619 | 7254 | 7770 | 7770 |
| pot | 4894 | 5437 | 5576 | 6496 | 6735 | 7251 | 7251 |

53323 passing ticks verify 52 card identities, ranks and suits. All seven show $160 paid to Vince, final balances $130 You, $320 Vince, $160 each Sal and Donnie, transaction ledger and physical stacks reconciled. Each next player turn checks physical pot and money, the player's five settled row cards and all four seats' five card IDs against the game. No refused inputs.

## Geometry

World coordinates in metres. Rocket centre (−0.246, 1.110, 0.450); lighter centre (−0.131, 1.145, 0.450). Their separation is 120.208 mm against the unchanged 150 mm centre rule, not a claim of mesh-level flame contact. At launch the wrists are (−0.314213, 1.155397, 0.519092) left and (−0.115755, 1.205907, 0.533659) right. Minimum during dual hold 205.302 mm; overall 195.488 mm at tick 51, before purchase with both hands empty. These are wrist distances, not surface clearance.

Maximum fixed-seat shoulder to wrist 784.784 mm left and 660.837 mm right; accounting for measured headset lean, both maxima are 500.0 mm. Launch lean (0, 0, −0.240); at launch left/right body-relative lengths 214.979/378.402 mm. Each max tuple records fixed, head-translated and sleeve shoulder lengths, in that order. No seated human comfort or collision-free finger claim.

## Attempts

rocket-first.log at b51ed4a8fade777291e60139590abdcbe8ff24a9 preserves the before_draw red. Test incorrectly started its account at tick 881 after payment and subtracted the purchase again. rocket-second.log at 7cdd08b20068469256274bdb0af2a345c0cabc33 takes the pre-charge opening balance instead and checks its timing. Same inputs. The first trace's deal_started at 1552 supplied the distinct deal flick timing; actual launch stage still required. rocket-six.log covers the six remaining phases at that same commit. No passing case relaunched.

Dec 20 MT · job / time / estimate and cap seconds / free KiB:

- 65400 18:41:05 30/60 12304204 scoped TS event type narrowing red.
- 42294 18:41:11 30/60 12304204 scoped TS green; 18:41:15 35/70 12304128 before_draw red 17.12 s.
- 87203 18:41:45 30/60 12304120 scoped TS green; 18:41:49 35/70 12304044 before_draw green 17.09 s.
- 25958 18:42:10 135/270 12304040 remaining six green 84.33 s.

Commands and filters in order:

```
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15107/*.ts
node_modules/.bin/vitest run --project unit tests/B15107 -t "$filter" --maxWorkers=1 --reporter=verbose --no-color
paid rocket before_draw
paid rocket before_draw
paid rocket (ante|deal|draw|after_draw|showdown|pot)
```
