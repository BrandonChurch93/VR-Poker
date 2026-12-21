# B16441 · Native decoding of every player audio slice

MEASURED locally on Chromium 159.0.8154.6: **1,892 of 1,892 indexed audio files decoded**, counting 945 content pieces and a probe in each codec. The files represent 772 player items, not 1,892 different sounds. This is a Web Audio buffer check, not a claim about listening, volume after mixing, player startup, fallback selection, delivery from a host, sign-in or other browsers.

## Inputs

Clean base cece056a0cf90915b5db718778a6035ee3182cf6, tree 7ae22a67a48c0a6f40cfacb523113a6811a54023. The public/audio tree is 52c2ca7e1468807d1468c8da4fbdc947368fc2a3, tools/pack-assets.mjs blob 7785933d06821ccc2b27fb65656dfbd91a5e6ff8. The build stamp and hashes of both manifests, the exact audio index and every archive are in archives.json as [bytes, SHA-256]. The outer pack manifest includes the abbreviated build commit; compare the inner index and archive digests separately across revisions.

The compact audio index is packs/audio-index.1ed9ac90.json, SHA-256 1ed9ac90af835baa27316bc120ec3c60d05dcb933aafd43d9b5cdff35690a4e8. Its 21 archives total 93,489,495 bytes. All 3,162 indexed slices matched public files byte for byte, including 1,270 JSON timing slices, which are not audio. Archive 20 contains only timing data. The stock embedded member reader checked contiguous ranges, pack-name hash prefixes, sizes and direct probe copies. The player manifest's items and sets matched the source; the stock URL helpers generated exactly the indexed audio URLs, with no missing, extra or repeated names.

## Native results

| Codec | Lines | Other sounds | Loops | Music | Probes | Mono / stereo | Smallest channel peak | Largest absolute duration delta |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Opus | 635 | 292 | 13 | 5 | 1 | 635 / 311 | 0.01791648 | 0.395834 ms |
| MP3 | 635 | 292 | 13 | 5 | 1 | 635 / 311 | 0.01650024 | 0.395834 ms |

Both maximum differences were at radio.niles_blues; none exceeded 1 ms against the player list. The check allowed 30 ms against both the player and per-encoding record, compared channel counts to the shipped record (probe channels from its recorded identical source), and required 48 kHz, positive length, all finite values and a positive absolute peak in each channel. Each codec produced 217,251,228 channel samples, none nonfinite. The browser received each archive in memory, sliced the actual indexed bytes, and called native AudioContext.decodeAudioData in order on one slice at a time. Each audio-bearing archive had a fresh blank page in the same offline browser context, closed after that archive. No application page, browser requests, source nodes, rendering, PCM export or playback.

The raw slices.tsv.gz has one row per URL with archive number, offset, length, digest, expected and measured duration inputs, channel peaks and nonzero sample counts. Decode seconds = frames / hz. The uncompressed SHA-256 is 060102b1c18f08448af0d42e0da037a02f6994a7a44274356c5faa0b3600446d. See summary.json and decode.log for totals and command output.

## Starts · December 21, 2026, America/Boise

1. History and setup, estimated 3 minutes / 6 cap, 06:50:31–06:50:58, initially 15,958,482,944 bytes available. Shallow local history, remote branch names and relevant receipt inspection found no equivalent; B16370 checked compact bytes but targeted five voices, not all pieces. The standalone local indexes lacked packed MP3. Inventory glob diagnostics: `ls: cannot access 'dist*': No such file or directory` and `ls: cannot access '../out/*play*': No such file or directory`. The exact player site path was absent. External copy verification passed; see setup.log.
2. Single clean stock player build, estimated 5 minutes / 10 cap, 06:51:10–06:51:18, exit 0. Command: `VRP_SKIP_LOBBY_STILL=1 npm run build:play`. The approved nonvisual switch avoided the lobby capture, not any sound or pack checks. See build.log.
3. One offline decode batch, estimated 2 minutes / 4 cap, 06:51:45–06:52:07, exit 0. Command: `node --import tsx tests/B16441/decode.mjs ../out/b16441-measured` against that unchanged output with a fresh evidence directory. No retries. The script is evidence code added after the clean build; a reproduction requires that base build, not a re-stamped build at the evidence commit.
