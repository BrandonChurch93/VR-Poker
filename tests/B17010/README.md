# B17010 — existing quiet guards and the shortest intact F1.46

The radio-on hum and radio-off whistle already have separate clocks. Keep the existing checks rather than adding a second selector. Neither has an approved audio pair. The only repository yawn source cannot meet the observed 53-tick window without touching the marked burst. Nothing is activated.

## What is already checked

On the gameplay base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3, src/faces/witness.ts checks the exact 72-tick countdown, active hand, pose, busy state, quiet tell, repeated hand, speech, radio, boombox and interruptions. Late phase takes priority. A station must already be playing before the hum begins. A new radio state interrupts rather than switching gestures in flight. src/faces/gesture-cue.ts excludes speech on the published draw, including speech beginning after the puppet step. The optional table-scope predicate in src/sound/wordless-reservation.ts checks imminent competing speech against the measured burst. These are distinct from the actual player, which can also deny an occupied sink. No audio entitlement follows from a valid upper-face clock.

The test projects the recorded fields of tests/B16998 into private, isolated input fixtures, not a second game simulation. It reproduces the recorded outcomes of 27 edges (including repeated observations across schedules): eight starts, nineteen blocked, five interruptions. It also checks 25 individual onset vetoes, 18 in-progress cuts and six explicit competing-line reservations (Sal, Vince and Donnie against both radio states). The radio-off alternative at a hum onset selects the whistle instead of falsely reporting a veto. The test checks missed countdowns, siren, a broken countdown which then returns, natural and fixture interruptions, and same-draw speech. The default reader is absent, alias map empty, all three canonical files silent, production manifest missing all three IDs. There is no mock approval or invented recording. These tests do not claim audio starts or the acoustic quality of a gesture.

## Why a shorter cut does not work

Only F1.46.take1 is present for the row under audio/voice/source at this base. The voice package engineer reported no alternate in the private packages. The test pins the SHA-256 of the source, cut and both metadata files. Both WAVs decode to mono 48 kHz. The source has 72,960 samples. The 68,160-sample cut covers source [1,920, 70,080); 431 samples differ outside the burst. There are zero differences across its marked burst: cut [7,200, 51,840), source [9,120, 53,760), length 44,640 samples (930 ms).

At night.later seed 3 draw 67227, the observed clock lasted 53 ticks before the hair action, or 42,400 samples. With the existing lead the burst ends 9,440 samples too late. Removing every exterior sample still misses by 2,240 samples (46.67 ms), before reserving any fade. The face's eased release and the later start of Sal's D5.05 are not permission to run over the hair action. This is a fit test for this actual window, not a claim that every future yawn has the same duration. Do not recut, retime, reclassify or register this file for that window.

## Ledger

Dec 21 2026, America/Boise. Setup 12:52:19–12:52:49, estimate 2 min, cap 4. Tests 12:53:05–12:53:09, estimate 1 min, cap 2. Two tests passed in one invocation. Two of three starts used. No rerun of live prefixes, private media commit, paid action, render or gameplay change.

Run B17010=1 node_modules/.bin/vitest run tests/B17010/quiet.test.mjs from a checkout with the pinned source and cut present. Without the environment switch the paid-take comparison is skipped.
