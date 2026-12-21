# BJ opening headroom only

PASS. One invocation (rc 0; 6.432 s; 60/120 s bounds), no retries. Stock BJ 4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487 clean before and after. The frozen driver and prefix are in 4ffc5dcf0b1c270d0a5d98e1f06521da6124930c. The B15789 audio.tsv SHA256 check gates the manifest, both V4 sidecars and 18 actual browser-decoded files, not a test of the packaged loader. Memory and disk checks precede bundle, launch and all three serial renders (loadPlaces, Opus, MP3). No media saved.

Historical pipeline/sound/scratch/look/mend/b4566/join.night.first.s2.take.json blob 2dec322bdb29aed3184f828715603deedd204b27, SHA256 30631a9b0db456aa5bbf71995b912c441a014d4fb8d204c2ff4c89f33f62b69a. The list read (633/657 in full take). Prefix through tick 251 inclusive at 60 Hz: unchanged slices, first five soundCount entries and first nine rows. Removed full-take end metadata; 1/60 s tail for 201600 frames/ear before E1.02 sync. Four beds sync 0, radio and Donnie E1.01 sync 1, fan ticks sync 80/160/240. Native levels, master open, room and guard enabled. Each pre/post pair comes from one render.

| Codec | Pre dBTP | Post dBTP | Pre sample dBFS | Post sample dBFS |
|---|---:|---:|---:|---:|
| Opus | -2.5407128960382686 | -2.5407145279608105 | -2.6189489904465466 | -2.6189503902655704 |
| MP3 | -2.976975924167184 | -2.9769756338669833 | -2.9780342586709843 | -2.9780335292200144 |

Stock truePeakDb and takepeakVerdict on unrounded post-guard values: true peak ≤ -1 dBTP and sample minus (-1 dBFS) ≤ 0.00001 dB. Both verdicts 0, no hair used. Both 9/9 started, limiter on, zero holds and zero unseen seconds. This does not measure listening quality, a live visit or a whole session.

SHA256: prefix.json 6e779a43bdbadfb82000fb4c39465d0257539039241911e46681fab81f7d10bb; read.mjs 54a7d7ab4be5c14bc1cfee6a4bae3885a5fc091e6143f277a2cddc5ee972fbaf; result.json b8ec2e22dc5db4885b3ec8aaed36d9b79ec1072fa82fff12adc2af6921cb41f0.
