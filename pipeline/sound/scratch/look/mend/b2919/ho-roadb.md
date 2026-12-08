### THE MIX FROM THE SHIPPED FILES (the lead's B2933 (3)), AND THE 88 ROWS VOICE ALONE (written Dec 7, 2026, 5:08 PM MT): newer than the sections below

- WHY (STATED by the lead, B2933 (3)): "the clip tool mixes the source wav and the page plays the shipped file, up to 3.03 dB apart in true peak ... A Test Talk is what Brandon hears of the game, so it must be mixed from what the page plays." "Road "a" stays for comparison. Until then every clip's line to me says: mixed from the source files, not the shipped ones."
- WHAT IS BUILT (on this branch; not on main until the join takes it):
  - `tools/mix.mjs` has the switch `--shipped`, and `mixTake(take, cfg, { shipped: true })`. With it every row's input is the list's shipped file as ffmpeg decodes it (first set `public/audio/opus/...`, the second set if the first is not on the disk), for lines, sounds, beds and music alike. A looped row is the stretch `piece.loop.start` to `piece.loop.end` of that file, as the page loops it. Without the switch nothing changes: the source files, as before.
  - THE NAMES. The mixer already had per-sound roads named "a", "b" and "whole" (a cut, a stretch of the whole file, the whole file); they keep their meaning. So the lead's road "b" is NOT named "b" in the code: the per-sound road of a shipped input is `"shipped"`, and the mix's record carries `mixedFrom`: `"the shipped files"` or `"the source files"` (`MIXED_FROM` of tools/mix.mjs) and `roads`, the count of sounds by road (`roadsOf`). I told the lead these names at 5:00 PM MT and went on "unless you say otherwise"; his answer is UNKNOWN as this is written.
  - `tools/clip.mjs` has the switch `--shipped`; it goes into the request's signature only when set (an older clip's signature does not change) and the clip's record carries `sound.mixedFrom` and `sound.roads`.
  - `mixerInputOf(row, cfg, { shipped })` of tools/mix.mjs is the one place that picks a row's input; the test reads it.
  - `pipeline/sound/reports/levels/count.mjs` has `--shipped` too (the record's `file` block still measures the SOURCE wav; `mixedFrom` and `file.road` say what was mixed).
- THE TEST: `tests/sound.mix-shipped.test.ts`, 14 tests. MEASURED: seen failing before the change with the input function in place and `shipped` ignored (7 failed, 7 passed, vitest exit 1: the five rows got `audio/voice/cuts/<id>.wav`); after it 14 passed, exit 0. The five rows of the lead's order, the shipped opus as decoded, its sample peak beside the list's `peakDb` (bar: within 0.1 dB): C6.09 -5.138 / -5.1; H2.07 -1.195 / -1.2; D3.23 -2.454 / -2.5; D2.r04 -11.415 / -11.4; H2.05 -2.073 / -2.1.
- WHAT IT DOES NOT MEND (MEASURED 5:07 PM MT, the five rows, each alone in its take, the mix's true peak before the tool's own gain; the page's is count 3's render with no guard):

  | row | from the source | from the shipped | the page | page minus source | page minus shipped |
  |---|---|---|---|---|---|
  | C6.09 | +0.10 | +0.53 | +0.419 | +0.32 | -0.11 |
  | H2.07 | +0.05 | +0.24 | +0.048 | -0.00 | -0.19 |
  | D3.23 | -0.08 | -0.13 | -1.406 | -1.33 | -1.28 |
  | D2.r04 | -0.47 | -0.10 | -3.496 | -3.03 | -3.40 |
  | H2.05 | -0.82 | -1.03 | -0.533 | +0.29 | +0.50 |

  The file is so the smaller part of what parts the page from the mixer on D3.23, D2.r04 and H2.05. The rest (the head model, the room) is the lead's B2919 (4), owed after this push: by parts on C6.09, D2.r04 and H2.05, numbers only.
- NO Test Talk is made on the shipped files yet. Test Talk 25 onward is made with `--shipped`, for the rows the lead names. Until a clip is made with it, its line to the lead says: mixed from the source files, not the shipped ones.
- THE 88 ROWS WHERE THE PAGE'S LIMITER TAKES 1 dB OR MORE, VOICE ALONE (the lead's 4:49 PM mail; MEASURED 5:00 to 5:02 PM MT, 0 failed; `pagecount.mjs --voice-alone`, `alonesum.mjs`, `count-3-voice-alone-88-records.jsonl`, `count-3-voice-alone-88-summary.txt`): the voice alone is over -1 dB in 88 of 88 and over 0 dB in 82; the limiter takes 1 dB or more in 81 and 0.9 dB or more in 86; the whole take minus the voice alone, true peak: -0.333 to +0.282 dB. The beds and the radio are so not the cause in any of the 88.
- STILL IN FORCE: "No change to the list. No level changed." and "the rule's line is not reworded and no gain moves" (B2933 (1), (2)); the lead's ruling on the place's 1.1 dB was promised by 5:20 PM MT. "one heavy run on a machine at a time" (B2954 (3)).
- A FAULT OF MINE to know of (told to the lead at 5:00 PM MT): I pushed after a fetch that showed main had moved, without merging it. Mended at once (merged, tsc, fetched again, pushed). The push must hang on the merge check in ONE command: fetch one ref, then `git merge-base --is-ancestor FETCH_HEAD HEAD && git push ...`, and merge first when it is not.

