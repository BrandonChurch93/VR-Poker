# B16895 · Quick Play from an open cassette door through playback

The load route already exists. No extra trigger is needed. A made-up manifest entry reaches the ordinary player exactly once alongside a separate button press. Without that entry the player starts the button, hiss and music only, counts one unknown and requests no load file. This is a control for the held row, not a change to the list or a new check of deployed files.

## Reproduction

From the root with locked dependencies: `node_modules/.bin/tsx tests/B16895/deck.ts`. Clean tested commit 2ec4a17cb91b9fe840c1b5c9c43de9afbb331e54, tree 5ff147b827f759bd8951659034a5b31630aace0c on B16893 27fbd0d7e69980c619680ffa57400b2eb479f479. Node 20.20.2. Combined output SHA-256 b55d5cc185b6daf7d16c96052782c02c3a93be66bfa100343f90a11fb9e14ec2.

The live-mode simulation has silent line lengths, not the public list. Seed 877, night.later, shop.buy:boombox at input sample 30. The mouse acquires the delivered box as in B16883. Every transport command then uses the mouse, not shop.use. Shift+T reaches the other hand to Eject. T down and up in one tick on the open deck gives a squeeze lasting one sample; release on the next sample does not undo Play or duplicate the press. Unlike B16892's shut-deck test, these presses start with an open door.

The test passes the resulting deck rows and snapshots, not other game audio, into createSound with the project's FakeAudio and in-memory madeUpSite. It draws each snapshot twice. No real music, file decode, audio synthesis, browser, network or listener. No claim about cold streaming, radio-static deferral, actual channel separation at the ears, or a complete game session. Eight resident graph cases and the missing-file control passed.

## Observations

All four cycles issued one each of tape.buttons, tape.load, tape.hiss and tape.donnie at the Play tick from thing:bought.1. The load requests piece 0 once, at offset 0, rate 1, with no loop or key. Both fake codec selections use the full 57,600-frame stereo buffer at 48 kHz. The initial gain preserves two channels before HRTF positioning at the actual deck [0.0460665, 1.0000002, 0.5034754]. The button and load are mechanical effects, not two starts of the same clip. The music uses config.music.tape.id and its 192.1 s length; music and looping hiss have separate keyed sources through 90–9000 Hz speaker filters. The button clunk is not the missing cassette.

| Play tick | Action | Observed result in both resident graph selections |
|---|---|---|
| 1798 | Let load finish | Connected at 70 ticks, naturally disconnected by 76, no stop call. |
| 2079 | Quick Stop at +6 | Music and hiss end at 150 ms including fade. Load plays out. |
| 2340 | Shift+T at +2; actual Eject contact +60 | Music and hiss end at 1050 ms. Load plays out even as door opens. |
| 2541 | Call sound.standUp at +6 | All three scheduled to stop at 150 ms. This tests the audio shutdown boundary, not the UI farewell delay before it. |

The offline mixer's voicesOf independently returned four initial voices, plus one extra button for Stop or Eject, ending exactly the two keyed voices on contact. Offline decoding in tools/lib/loader.mjs deliberately averages stereo to one positional source. This is schedule evidence only, not a waveform comparison or offline page-cache test.

## Timing discrepancy

The door shuts in 15 ticks at 60 Hz (250 ms) in every case. Music and hiss start on the Play command, not after the door closes. There is no event-region synchronization inside the one-shot. Using B16888's synthetic timing only, T1 open starts at 0, T2 drop at 460 ms and T3 shut at 960 ms. That would put the shut onset 710 ms after the visible door shuts. Even the shortest permitted pair of gaps alone takes 300 ms. The open sound would also come on closing, not on the earlier Eject. The game has no authentic load recording in this proof, so this is a future synchronization risk, not an audible defect measured in a released build. A policy change would need to reconcile the single close-trigger rule with regional motion and decide whether transport should cancel the keyless mechanical effect.

## Limits

Dec 21, 2026 MT. Three starts including setup (8/16 min), execution (10/20 min; graph 16.640 s), scoped type check (90/180 s). No overruns or renders. Full tsc reported missing unrelated sparse-checkout imports including public face data, hands fittings and kit notes; no type pass claimed. The scoped compiler API attempt stopped before analysis because the installed TypeScript import had no sys.readFile. No fourth start. M50 stayed closed.
