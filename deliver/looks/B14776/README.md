# B14776 · Desktop guest night

The guest played five hands to a lost-keys ending. All 21 player prompts advanced on the first submitted action, and all five payouts reconciled. This is a local desktop action check, not a headset, performance, art, audio or live-site sign-off.

## Method

On Dec 20, 2026, in a fresh Chrome for Testing 159.0.8154.6 context, the default local play page returned HTTP 200. The visitor clicked Sit down without an account, URL parameters, a forced seed or a saved night. The game chose seed 2452885425. See build.json for the clean source and build fingerprints.

An external diagnostic used the project's visitor pointer, projection and frame-drain routines. The browser sent mouse and keyboard events, not scripted game moves. The game's visitor clock advanced by ticks between inputs; no game state, settings, script or tests were edited. The diagnostic used the local build on loopback only, with the project's software WebGL browser. This is not a wall-clock latency measurement.

The mouse pressed canvas#view at (292, 441), held stack.You.14 in the left hand, crossed the line and released near (458, 404). The ante reduced cash from $200 to $190 and took the pot from $30 to $40. Twenty subsequent decisions used 28 keyboard presses: A to ante, B to bet, raise or make a short call, X to fold hand 2, 2 then 4 then D to exchange cards, S to show and Y to stake the keys. There was no resubmission. Each prompt advanced its game step, and all four draws replaced only positions 2 and 4. In hand 1, 3h and 3s became 3c and 9c; 2s, 10h and 6d stayed put.

## Reconciliation

| Hand | Pot | Winner | Guest cash after payout |
| --- | ---: | --- | ---: |
| 1 | $240 | Vince | $140 |
| 2 | $140 | Sal | $130 |
| 3 | $180 | Donnie | $60 |
| 4 | $200 | Vince | $0 |
| 5 | $150 | Vince | $0 |

The four cash balances plus pot equaled $800 at all 53 recorded before, after and photo entries, including overlapping entries. No top-ups occurred. Contributions, shares, push recipients and next balances matched for all five pots. The shown hands contained no duplicate cards within each showdown, and an independent check of the rank groups and kickers confirmed every winner. None of the shown hands was a straight or flush.

Hand 4 illustrates a short call: the guest faced $20 with only $10 left. The call took cash to zero; Vince and Sal each recovered $10, reducing the pot from $210 to $200. The keys offer followed at the next ante, not midway through the hand. In hand 5 the three men matched $50 each. Vince's pair of aces beat Sal's queens, Donnie's twos and the guest's ace high. Final balances were Donnie $120, guest $0, Vince $580 and Sal $100, with an empty pot.

## Exit and return

The lost_keys_hand result at tick 26417 preceded the end screen at 26775. The guest was no longer seated, and Sit down returned. Clicking it on the same page started night 2, seed 1969051993, with one night remembered. Reloading and clicking it again started night 1, seed 4260067259, with zero remembered, consistent with the storage-free play build. Both reached the first ante with $200, no cards and $30 in the middle. No page or console errors, HTTP errors or missing paths were recorded.

## Evidence

The 960 × 540 JPEGs are uncropped browser screenshots. Follow grip, bet, draw, replaced, show, reveal, keys5, ending, farewell, second and reload in that order. A screenshot marks a point in play; animation can still be in progress, and the game does not display every balance or card face. For exact values use run.json: photos maps each basename to its state, rows pairs each prompt and action with the resulting state, and events samples selected happenings during waits, not a continuous event log. checks.json summarizes the independent comparisons. Run sha256sum -c SHA256SUMS in this folder to verify the files.
