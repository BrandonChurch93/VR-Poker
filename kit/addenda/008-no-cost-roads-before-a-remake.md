# 008 · No-cost roads come before a remake

Project: VR Poker. Addendum 008, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's call M16 (Dec 2, 2026, sent to the build chat at 1:40 AM MT; the build's log gives the time it read it). It changes when the one remake of `kit/12-SOUND.md`, sections 4 and 6, is bought for a take that failed only a check of its shape. It holds the Builder's Decisions B20 and B22, which stand. Everything else in the kit stands.

## 1. What Brandon said

- Dec 1, 2026, about 5:08 PM MT: "don't sacrifice the sound quality to make it work. Just let me know" and "so we don't burn all of our tokens randomly".
- `kit/shared/HOUSE-RULES.md`, rule 17: "Stay inside the budget, do not regenerate the same audio over and over, and report credits used."
- Nothing about these checks. The call is the manager's, and he can reverse it.

## 2. What was measured

MEASURED by the manager, Dec 2, 2026, 1:37 to 1:40 AM MT, on the buyer's branch `agent/pipeline-sound` at 9cc47f5 (ledger of 64 rows, 4,599 credits; the records and the kept source files), roughly, in slices of 10 ms with silence 40 dB under the file's own peak. The buyer's own numbers win where they differ.

- `dice.floor`: four calls, 112 credits, every one failed `one sound, no hole`. Each take holds the die's bounces in its first 0.5 to 0.85 s, then more than a second of silence, then a tick or two of 0.01 to 0.06 s near 2 s. The main stretch alone is one sound. The three calls after the first bought the same shape again.
- `beer.cap`, take 2 and its remake: two sounds 0.9 and 1.0 s apart in each. That may be the cap coming off and then landing, which is one event of two sounds.
- `pour.stream`: both takes failed `the loop's two ends` (2.24 dB and 2.97 dB between the first and the last second, the buyer's numbers; 1 dB is allowed). A steady stretch inside a take can be a loop. A second take was bought before that was tried.

## 3. The rule

### 3.1 The take already bought is tried again first

- A take that fails only a check of its shape buys no remake at once. The checks of shape are `one` (a hole), `loop` (its two ends) and `perf` (separate pieces, where `kit/addenda/007-quiet-takes-and-rows-of-several-pieces.md`, section 3.3, already says so).
- The take already bought is tried again at no cost by the roads below. The one remake of `kit/12-SOUND.md`, section 4, is bought only if no cut of that take passes. Where the row has a remake already, both takes are tried.
- A take that fails any other check (it does not decode, its length, clipping, `not silent` under -45 dB, a blind description that fails as `kit/addenda/006-a-description-is-asked-again.md` has it) is remade as the kit says.
- A row's planned takes are still bought as planned. This file is about remakes.
- The spec does not move: `sounds_like` and `must_not` hold for every road, and `sound/sounds.json` is not edited by the build.

### 3.2 A `one` row with a hole (the Builder's Decision B22, which stands)

- Where `sounds_like` names an event of more than one sound, the take is not cut inside. If its one hole is longer than `oneSilenceMaxSeconds` and no longer than 1.5 s, and the whole take, described blind, misses nothing in `sounds_like` and names nothing in `must_not`, the row gets its own `oneSilenceMaxSeconds` (the measured hole rounded up to 0.05 s), logged with the reason. The config's number does not move.
- Where `sounds_like` names one sound, the take is cut at the hole, and the loudest whole stretch is kept and described blind by itself.
- A stray tick after the main sound is trimmed away with the tail. It is not a second sound.
- The 1.5 s is the Builder's starting number.

### 3.3 A `loop` row whose two ends differ (the Builder's Decision B20, which stands, with two changes)

- B20: the longest stretch of the take, at least half of the row's `seconds`, whose first and last second are within `loopEndsLoudnessMaxDb`; its ends joined by a crossfade of at most 0.25 s; both loop checks of `kit/12-SOUND.md`, section 6, run unchanged on the result and again on both files that ship.
- Change 1: this is tried on the first take, before a remake is bought, not after.
- Change 2: one check more, because a crossfade passes the two loop checks by the way it is made. The level across the crossfade must not stand out from the rest of the loop. A starting measure: its level lies inside the range of the levels of stretches of the same length elsewhere in the loop. If it stands out, the other fade law is tried (equal power suits noise, equal gain a steady tone), and the record says which was kept. If neither passes, another stretch is tried.

### 3.4 What goes with every road

- The length check is run on the take as it comes back. What a road keeps may be shorter.
- A row passed by one of these roads is named among those to listen to first at Review stop 2, and its record says what was cut away, with the numbers.
- If no road gives a take that passes, and the remake does not either, the row is failed, nothing of it ships, and it comes to the manager as `kit/12-SOUND.md`, section 4, says. No third buy without the manager's answer.

### 3.5 The takes already bought

- `dice.floor` (four takes), `beer.cap` (take 2 and its remake) and `pour.stream` (two takes) go through these roads now. No further call is made for those rows before that.

## 4. Why

- A remake with the same words tends to give the same shape again: four calls of `dice.floor` did. Looking at the take first costs nothing and often finds the sound already there.
- Nothing is given up in what the game sounds like. What ships must still pass the kit's checks, the spec is untouched, every such row is listened to first, and Brandon hears every sound at Review stop 2.

## 5. What the build does with it

- The buying command holds 3.1 in code, with two tests: a `one` take with a hole starts no remake before the roads of 3.2 were tried; a `loop` take that fails only its two ends starts no remake before the cut of 3.3 was tried.
- Every credits line still gives the credits that went to takes not kept (`kit/addenda/007-quiet-takes-and-rows-of-several-pieces.md`, section 3.5).
