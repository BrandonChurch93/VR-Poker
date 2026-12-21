# B15837 · The warm interruption in native stereo

Both sets passed the [precommitted checks](https://github.com/BrandonChurch93/VR-Poker/blob/7388a01f5d09c3338e55340b3c7273463418ef34/tests/B15837/README.md) on the sole authorized browser start (#3 combined). The engine stopped feeding static before feeding the cassette. **A short residual of static does overlap at the ears**, downstream of source gain. This is not a listening verdict, a claim of completely silent speakers at the boundary or a result for the separate grouped-late fixture.

## Scope and schedule

Tested [BM](https://github.com/BrandonChurch93/VR-Poker/commit/8590d04653651f32c63ef0359f52a2b0138fc359) on [clean observer join](https://github.com/BrandonChurch93/VR-Poker/commit/8eddfb0f90085b622901b9ac1c348a7d074b2938), changing only tests/B15837 versus BM. Verified BM tree 77b6aa7e27c017620201032858ef426ba4b30f59, src/sound f7e74294184e855f409ca118ccc83e44dfb2aea1, player e04457b699de8d17addc158227184264f4f00d06. Chromium 159.0.8154.6, native OfflineAudioContext, one rendering per codec at 48 kHz, no device. The MP3 run withheld the first probe locally. Engine tick 4885 is frame 0. Stop tick 4984 landed at 79232, not 79200, due to render quantum alignment. Play tick 4985 landed at 80000. Both sets replaced the scheduled static end at 93632 with 82400 (1.716667 s), from interpolated gain 0.41657853 over 50 ms. Both cassette sources began there; the music kept file offset zero and hiss kept its 0.5 s loop start.

Raw numeric receipt in only.jsonl, SHA-256 2e816b7c79813caa89e4c9d3ca9815464d7d254c35ee9e423406c70ec1567eac. UTC 2026-12-21 07:14:45.850685367 to 07:14:50.471396893; timed command 4.616 s, exit 0 (45/90 s). Disk free 17508548608 before and 17508528128 bytes after, plus per-set values in receipt. No audio output files.

## Stereo evidence

First/last means absolute PCM above 1e-8. Peak values are absolute linear amplitude, not dB. Residual windows are the first 0.5 s from frame 82400. The room-only diagnostic equaled the actual stereo room return sample for sample before the handoff.

| Measurement | Opus | MP3 |
|---|---:|---:|
| Static source peak from release; cassette peaks before release | 0; 0, 0 | 0; 0, 0 |
| Static maximum error against uninterrupted prefix and shortened ramp | 7.204e-9 | 7.280e-9 |
| Static adjacent step into release | 8.336e-9 | 2.028e-8 |
| Music first post-gain frame; peak in first 50 ms | 82482; 0.162070 | 82400; 0.152489 |
| Hiss first post-gain frame; peak in first 50 ms | 82401; 0.005300 | 82401; 0.005158 |
| Music maximum error vs decoded PCM from sample zero | 1.4251e-8 | 1.4100e-8 |
| Hiss maximum error vs decoded PCM with 50 ms rise | 8.310e-10 | 8.762e-10 |
| Static direct last frame L/R | 82942 / 83029 | 82929 / 82945 |
| Hiss direct first frame L/R | 82687 / 82687 | 82687 / 82687 |
| Music direct first frame L/R | 82788 / 82788 | 82685 / 82685 |
| Static direct residual peak L/R | 0.00080291 / 0.00050893 | 0.00074910 / 0.00045921 |
| Static room residual peak L/R | 0.00043574 / 0.00032053 | 0.00041651 / 0.00031815 |
| Full room residual-window peak L/R | 0.00742447 / 0.00547531 | 0.00728660 / 0.00543555 |
| Guarded stereo residual-window peak L/R | 0.149508 / 0.153059 | 0.140030 / 0.143545 |
| Measured master-to-output delay L/R | 432 / 432 | 432 / 432 |

The static direct channels subsequently reached zero; the static-only room still peaked below 6.1e-7 in the later window. The 432-frame delay is 9 ms including the limiter and curve, not an assumption about HRTF. Both ears and both sets correlated above 0.999999 with the delayed master. No rerun of [B15831's separate grouped case](https://github.com/BrandonChurch93/VR-Poker/blob/080fbbac1aa4e55b94f4a4d217728bd8278913c4/tests/B15831/second.log) or offline command-line mixer is implied.
