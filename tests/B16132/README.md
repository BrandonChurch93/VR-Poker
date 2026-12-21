# B16132 — Eight plain loops, both shipped sets

Base Y `be61dcd31b388503a3d80c32b745618ba23bf5f3`. One focused run: **8/8 passed**, 16 paths. Each piece is index 0 with no listed LUFS. Both `liveLevelOf` and shipped `mixerGainOf` classified each as sound and gave 0 dB (difference 0 dB), before event trim, spatial effects, filtering and ducking. This checks B60, not a mix, playback device or listening experience.

The live URL, selected gain file, mixer input, recorded path, byte length and listed 16-hex SHA-256 prefix matched for every file. The test prints full hashes. Opus used normal priority; MP3 used only the actual second set in memory. No files were hidden or rewritten.

Decoded **sample peaks** in dBFS on the repeating stretch: native left/right from FFmpeg without downmix, then the stock mixer’s mono fold. Full-file values were identical to six decimals except as noted below.

| Loop | Set | SHA-256 prefix | L | R | Fold |
|---|---|---|---:|---:|---:|
| pour.stream | Opus | 325436a34d745492 | -18.330958 | -20.044608 | -19.145590 |
| pour.stream | MP3 | bb96b6357aaf9907 | -18.554790 | -20.365638 | -19.413109 |
| lighter.flame | Opus | b5b5a3e4c93208c4 | -7.131168 | -6.769754 | -6.948582 |
| lighter.flame | MP3 | 45e4b70455df7b47 | -6.845369 | -7.258329 | -7.086349 |
| tape.hiss | Opus | bf617b91c1016b11 | -34.384794 | -34.934948 | -34.993523 |
| tape.hiss | MP3 | c2d8ff1bc87f7a05 | -34.427721 | -35.650190 | -35.017466 |
| spray.stream | Opus | f89c2441bb486761 | -10.875084 | -9.485608 | -12.909207 |
| spray.stream | MP3 | 4db7c75eb108b7e9 | -10.500256 | -9.467253 | -12.903541 |
| flare.burn | Opus | 139c13a54b24a4f0 | -24.852251 | -23.309100 | -24.618697 |
| flare.burn | MP3 | 86e66d9eadaded46 | -24.681368 | -24.183171 | -25.258220 |
| ext.blast | Opus | f961ce4fa9afbcf1 | -0.618670 | -0.502337 | -1.792854 |
| ext.blast | MP3 | f31c3ef34a357408 | -1.515364 | -1.110777 | -2.369760 |
| clip.buzz | Opus | 9354bb86471d3ca2 | -26.334791 | -26.785457 | -29.162030 |
| clip.buzz | MP3 | 4c7c30d3a34441db | -27.258441 | -26.198282 | -30.195299 |
| clip.cut | Opus | 2cabc3c64c02b300 | -26.135231 | -28.460093 | -29.998000 |
| clip.cut | MP3 | a936bbaea7dcde7b | -26.518828 | -28.909906 | -29.994720 |

Full-file exceptions: spray.stream Opus L -10.786709, fold -12.601945; MP3 L -9.647739. ext.blast MP3 fold -1.966770. clip.buzz Opus fold -29.161931. clip.cut MP3 L -26.518828, fold -29.768899.

Only ext.blast Opus exceeded the B59 -1 dB shipped-file limit on native samples, including inside frames [24000, 408000) of 432000 at 48 kHz. Its R peak was 0.497663 dB above the limit even though the fold was below. Review this asset’s shipping check per channel, not the shared gain rule. No true-peak measurement or claim of audible clipping.

    timeout --signal=KILL 120s node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/B16132/loop-parity.test.ts

One sparse preparation (1.004 s, 15480463360 bytes free) and one test (8.324 s wall, 15393914880 bytes free), both estimated 60 s, 120 s group cutoff. Reused matching dependencies and a manifest-verified external reference copy via VRPOKER_REFERENCE_COPY.
