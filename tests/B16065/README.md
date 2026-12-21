# U: both encoded files and matching face data for 25 cues

The [single offline comparison](check.mjs) found 24 recorded F1 rows and Vince's C6.21 in the preserved [B16043 play package](../B16043/README.md). All 50 Opus/MP3 slices and 50 full timing JSON slices matched the corresponding tracked public files byte for byte. All 25 faces matched the source JSON structurally, were marked non-silent, and agreed with the script speaker and face index. These are metadata and file-presence findings, not playback results.

## Evidence

[Raw records](result.ndjson) contain the summary followed by one record for C6.21 and each of F1.01–46. Each positive has production pack path, offset, length, source and slice SHA256 values for both codecs and their timing metadata. Faces are entries in JSON maps, not audio byte ranges. The source-file and reserialized face hashes need not match because formatting can differ; the comparison uses deep equality of parsed values.

- The [inventory](../B16043/U.tsv) SHA256 was 3976f5c22606603a3f88c39a540bd27689bb8265d3382c7cecb5d0bd75c68162. All 128 sizes and hashes matched; the ordered site seal was 3deff4590eefc49e168e074d444aae3d688678fe6de425ae37c0cf6febd8ff87.
- 11 Vince, 8 Sal, 6 Donnie. Both archived timing records per cue identify the expected speaker. All 50 specify model eleven_v4. The recorded sceneFile and manifest source fields are metadata paths, not inspected WAVs or independent proof of generation.
- Zero duration differences, maximum absolute difference 0 s, comparing each shipped manifest value directly with the public manifest, packed face, index and two timing records (125 comparisons). C6.21 is 3.91 s throughout. No decoding, codec padding measurement, listening, runtime synchronization or assessment of voice identity.
- 22 F1 rows remain unrecorded: 07, 09–15, 17, 21, 28, 30, 36–44, 46. No manifest entries or corresponding indexed voice media or timing files. All have matching silent faces and index entries at 1.2 s (44 comparisons, zero differences). They are not counted as recorded cues. The unrelated tape.load is outside scope.

## Execution record

From clean U ba78d060fb91e3c572c35cbac211088c4c00a130: `node ../receipt-U/tests/B16065/check.mjs`, stdout captured once on the evidence branch. Free bytes 14,728,036,352 before start; estimate 10 s, group SIGKILL deadline 19 s. Python wait reported PID/PGID 13126, Node exit 0, elapsed 0.665253 s. **The outer shell tool reported exit 1**, cause unknown. The child's 48-line output is complete with empty faults and deltas; this is not a claim of a clean wrapper exit. Subsequent git status returned 0 and clean. No retry, install, rebuild, host, browser, game, Credits or test suite. The earlier build compared members to staging before removal; this read used final package offsets against tracked public sources and checked the cross-file semantic matches.

Result SHA256 c4ef24cae40266df69964cfc73172e4e1c46dc020d6e448ad10fb654de95b6cf. Comparison SHA256 f300de4a0f61b16cfa750ee0b268e08aacd7eced68e0b365605c776de2139509.
