# B16370 · Native first-night playback with a slow effects response

MEASURED: On this seed and browser, all five target lines started with real decoded audio while the effects response was still incomplete. Normal Opus, slow Opus and slow MP3 each produced five nonzero source signals. This is an observation of actual AudioBufferSourceNode output before the mixer, not a listening test or proof of sound at a physical device.

## Pin and method

The clean input was `ec1ae6db99ab41a1a05ff7e6ecb04c64c1e4c37b`, tree `2da2f58b2829fbba125e46687223602d44b9e7ff`, candidate parent `a0a505593d5f923537dc32c7754069673b516e43`. No runtime edits. The fixture and logs are confined to tests/B16370. The stock compact packer produced 946 Opus and 946 MP3 members. The server compared every encoded slice with its public file. The loader used the stock compact index; no loose clips served. Native decode observers hash the input before transfer and associate the actual returned buffer with that digest. The five target hashes are unique among the shipped voices of each codec. Probe content can share a digest with an effect, so pack summaries label identical bytes with the last matching name; the loader's choice.probes records the actual probe choice.

One fresh document per arm, browser reporting Chrome 156, 48 kHz AudioContext. A trusted Sit down click resumed audio. The MP3 control deliberately declined only the first probe after native Opus decoding succeeded, not an actual codec failure. Native decoding of the second probe and subsequent MP3 clips was unmodified. The only network restraint was the selected effects response in the two slow arms: 4,096 bytes immediately, then 4,096 each second until reset. The ordinary first-night prefetch ran without awaiting the complete night or manually requesting lines.

The headless game model used live mode, night.first seed 16363, hands on, autoplay off. Only input: the game's A shortcut at the first pending player ante. No events, dialogue, timeouts or entropy injected. The harness used 5,400 steps at the configured 60 Hz and the 2/1/4/3 frame grouping, 2,160 sound draws. No clock mocking, no requirement to meet a millisecond threshold, no draw waiting on a decode. Only the sound draw ran, not WebGL, facial asset gating or a full game. No production timing or preset changed.

## Witness

| Observation | Opus normal | Opus slow | MP3 slow |
| --- | ---: | ---: | ---: |
| First observed loaded D1.08 / .09 / .10 (ticks) | 0 / 0 / 0 | 93 / 97 / 100 | 93 / 97 / 100 |
| A6.23 loaded | 0 | 280 | 272 |
| All D1 + A6 loaded | 0 | 337 | 330 |
| First A2.01 decode begins | 0 | 67 | 67 |
| First-night group no longer resident | 0 | 983 | 972 |
| B6.01 fetched, not decoded | 0 | 712 | 700 |
| B6.01 decoder time, ms | 4.2 | 4.1 | 3.1 |
| Native decoder calls incl probes | 556 | 259 | 261 |
| Observed peak simultaneous decodes, all packs | 4 | 4 | 4 |
| Peak decoded line MiB at draws | 95.946 | 95.946 | 95.946 |
| Pack buffers peak / pre-reset | 1 / 1 | 5 / 3 | 7 / 4 |
| Distinct asset responses | 11 | 10 | 12 |
| Asset body bytes sent, including lists and faces | 35,463,888 | 24,599,487 | 24,439,644 |
| Effects bytes sent / whole file | 6,344,489 / 6,344,489 | 380,928 / 6,344,489 | 380,928 / 8,276,780 |

Both pools were fully decoded (60 + 35) by ante tick 3569, D1 readiness read 3796 and A6 read 4530. Each arm logged 208 first-night native decodes. On the slow arms, the first-night pack was initially complete and resident; its release preceded the ante. The later B6.01 remained fetched at the first policy read (5250), decoded on demand on 5252 and started at 5253. Neither slow response had completed. No failed audio asks, duplicate asset URLs, undecodable members or unmatched decode digests.

| Naturally chosen line | Native start tick, all arms | First observed source signal tick, all arms |
| --- | ---: | ---: |
| D1.08 | 3800 | 3802 |
| D1.09 | 3957 | 3960 |
| D1.10 | 4062 | 4063 |
| A6.23 | 4543 | 4547 |
| B6.01 | 5253 | 5257 |

Every listed native start returned successfully at offset zero with a running context. An analyser tap with no path to the destination observed absolute sample values above 0.002. Signal times are first sampled evidence, not sample-accurate onset. On stand-up and reset the generation advanced, watched transfers and retained packs reached zero, and no additional decode began over the next 350 ms. The context still reported running before explicit close; reset alone is not a context close.

All three arms agreed on 28 speech records, pot 50, the combined per-tick input/hands/talk/captions digest and final six named stream-state digest (deal, pace, player and three men). Per-tick game SHA-256 `6b9ada81e47c825c35e06c16da20d02d367c2f3c0d3b875efb079dad2016dd78`, event, sound and seat hashes also matched the existing B16363 normal log. No claim about private RNG streams, other seeds, a partial voice pack, a slow decoder, actual heard mix or headset. The loader's draw-sampled line accounting is not RSS or total PCM: packed and fetched bytes, audio nodes, observers, tracing and transient copies are outside it. Body totals exclude harness HTML, JS, transport overhead and receipt POST.

## Reproduction and launch accounting

From the pinned checkout with its locked dependencies and stock verified reference copy, bring only this test directory alongside. Run `node tests/B16370/serve.mjs` from root. Use the loopback server at 127.0.0.1 port 18670, opening /normal/, /slow/ and /mp3/ consecutively, once each. Click Sit down when offered and wait for Recorded before opening the next. The last receipt closes the server. The captured stdout and stderr are in native.log (SHA-256 `5e4dcc05cc66114dfdbbc02cde4fe6d4a892d690dec5bdac81fda0aeec628e5e`). Run `node tests/B16370/audit.mjs` to verify stored results without any new simulation.

1. Dec 21 2026, 05:39:48 MT. Setup 6 min estimate, 12 min cutoff. 9,272,475,648 bytes free. Exact pinned checkout and inspection, unchanged dependencies; no install. No standalone rerun of B16363.
2. 05:40:48–05:45:46 MT, 12 min estimate, 24 min cutoff, exit 0. One serial matrix. Space recorded directly before each pack/build and arm in native.log, minimum 9,095,200,768 bytes. Temporary fixture preserved under ignored out/work after the run.
3. 05:46:05 MT. Offline receipt audit 30 s estimate, 60 s cutoff. 9,095,118,848 bytes free, 0.306 s, exit 0 (audit.log). No overruns or retries.
