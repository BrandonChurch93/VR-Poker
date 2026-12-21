# B16081 · Does a paid raise change stereo placement?

Yes, by a small amount under a fixed listener. The guest raised $40 at raw tick 12120. With the listener held at the stock fallback seat [0, 1.2, 0.9] m, the direct sound went from centered to 0.061958 dB higher on the left than on the right. This is not the guest's measured head, a perception result, device playback, or a claim that the change would be noticeable.

## Inputs

The [baseline and child logs](https://github.com/BrandonChurch93/VR-Poker/tree/d8687b4796d06f1ca81fb943a8d2c08ec7697567/tests/B16063) supply the two actual money.push receipts at tick 12120. The [comparison](spatial.mjs) verifies both SHA-256 digests and the full observations, allowing only the coordinate change. The two isolated rows use the same new time origin (tick 0), seat:You, gain 0.390801, rate 1 and take index 0. No world, recorded head, other sounds, new gameplay or take file. The fixed listener comes from [listenerOf](https://github.com/BrandonChurch93/VR-Poker/blob/5ca14a9a225317f5ee9ebfea832f401e537fb703/tools/mix.mjs#L297-L315) without a head track. The player graph uses a neutral forward orientation.

The [child](https://github.com/BrandonChurch93/VR-Poker/commit/5ca14a9a225317f5ee9ebfea832f401e537fb703) and V have identical mixer, player, manifest, configuration and selected file. The shipped loader mixerInputOf with shipped:true selected the complete first Opus piece of money.push, blob 2f951982c2c196e462796fde6d7f6090f002f14d, 10,329 bytes, 38,880 mono samples at 48 kHz. The same decoded samples fed both paths. No replacement recording.

## Measurements

All RMS levels are pre-program-gain dBFS across the same two seconds, including silence and room decay. The difference ratios are left RMS over right RMS in dB. The dry run is a control; the room run includes the stock two-ear response.

| Path | Position | Left | Right | L/R |
|---|---|---:|---:|---:|
| Dry | V seat | −53.248304 | −53.248304 | 0.000000 |
| Dry | Paid center | −53.217435 | −53.279393 | 0.061958 |
| Room | V seat | −53.139203 | −53.203045 | 0.063842 |
| Room | Paid center | −53.108837 | −53.233856 | 0.125019 |

The old coordinate [0, 0.74, 0.4] m was 0.679412 m from the controlled listener; the new [−0.003828775, 0.776, 0.0568676] m was 0.943749 m away. Both were within the 1 m reference, with gain factor 1 from distance. The [offline equal-power split](https://github.com/BrandonChurch93/VR-Poker/blob/5ca14a9a225317f5ee9ebfea832f401e537fb703/tools/lib/mixer.mjs#L322-L337) predicted the measured dry ratios to within 0.00001 dB. The [player](https://github.com/BrandonChurch93/VR-Poker/blob/5ca14a9a225317f5ee9ebfea832f401e537fb703/src/sound/player.ts#L862-L870) connected each started source to exactly one panner with its respective coordinate, HRTF, inverse distance, reference 1 and rolloff 1. FakeAudio and an already-loaded buffer provider measured graph binding only, not browser HRTF output.

The [master stage](https://github.com/BrandonChurch93/VR-Poker/blob/5ca14a9a225317f5ee9ebfea832f401e537fb703/tools/lib/mixer.mjs#L876-L894) selects one scalar, including peak restraint, then multiplies both channels by that scalar without a sample limiter or clip. The probe divided by the exact returned programGain as in mixerRoomOf, not rounded dB. Float32 rounding prevents bit-exact inversion; all four recovered pairs reproduced both pre-program true peak and integrated loudness within 0.00501 dB of the stock two-decimal reports. No extra normalization, matching, WAV conversion or playable export.

## Receipt

On Dec 21, 2026 UTC, [prep](prep.log) 09:33:02, 16,413,085,696 bytes free, 20/40 s estimate/kill, 0.704 s exit 0. The sparse worktree lacked the shipped blob locally. GitHub Contents base64 bytes matched the pinned blob. Before proof, Git refused a local operation with lazy fetch disabled. Stored the verified bytes locally under their existing object ID and confirmed zero tracked audio diff. No second retrieval or proof start.

[Proof](proof.log) 09:33:45, 16,412,954,624 bytes free, external reference verification 15/15, 45/90 s estimate/kill, 2.906 s exit 0. One supervised invocation; neither process group remained. Untracked B16063 proof file present but neither imported nor run. No stock commands, world steps or retries. SHA-256:

    11de289fc8ecb44a2e80eed64c309dc618fd0fa34c63f918ff9dc992a1baab9a  prep.log
    9b11b91dbce487210243139a3b604e2e7cbff6aa02f5f2d86b57b9a7c34a90a7  proof.log
