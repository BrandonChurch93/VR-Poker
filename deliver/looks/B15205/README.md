# B15205 · Table Test 50 · The house card and the flare

This is a scripted Phase 6 preview, not a live user, a review or a new take. The producer is 857045c7e38d7f54ffc6482d2c20773db3620ee7 (tree 616d0cb7e804c5e98f046ab92c3f51592187b1c1). The historical M receipt is at 6ab0e8c78c0196c42e2cd0c42702189acb3f9475:deliver/looks/B15163/phase6.menu-in-hand.s15163.take.json.record.json. No raw take is included here.

## Preflight and timing

MEASURED Dec 20, 2026 MT. The clean, detached checkout matched the full producer ID. The clip process alone used a ten-character Git display length to match the recording prefix 857045c7e3. The approved tree was 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; all 15 manifest rows and 14 configured pictures checked on a fresh external archive copy. Code, config and look hashes match the recording sidecar. All 30 distinct shipped Opus files used across the full take, and all 12 actor GLBs, matched the producer blobs. The three rough Tripo heads and 28 files used by this selection are fingerprinted in timing.json. No changes to source, assets, dialogue or clocks. Zero paid calls.

The 13-second select in B15168 stops before delivery. No matching 23.5-second movie was found on the producer branch or main snapshot 54a3fd52dd10ea335501de2077b368ffe45d4aaa. This selection is continuous, eyes, 30 fps, frames [0,705), ticks [0,1410), last image tick 1408. At tick 73 the card opens. Bad ideas 216, flare 296, order 381, balance $200 to $180 at 382, Back 468, card closed 597. Two stacks to house 776. Sal takes money 780, reach-under 1080, serve 1084, slide 1229, bought.1 in shop list 1308, asleep on felt 1309, Sal idle 1368. The flare is not ignited. These are state readings, not claims about visibility.

51 play events: 41 non-looping effects, five continuing room/radio sources and five voices. timing.json lists the 35 aligned word intervals and file durations. Each voice was decoded separately with FFmpeg to mono PCM s16le at 48 kHz; 800 samples per game tick. No cuts, nonzero offsets or rate changes in the five voice rows.

|Voice|Start tick|Scheduled end|Decoded end|Last word end|
|---|---:|---:|---:|---:|
|Donnie E3.04|12|130|129.6|113.82|
|Sal A1.02|130|212|211.6|190.9|
|Vince E3.07|220|347|346.6|336.94|
|Sal G1.01|347|723|723.2|708.8|
|Sal A1.10|1083|1223|1222.8|1204.2|

The initial offline measurement failed its assumption that every file ended at or before the scheduled end. The failed comparison is preserved as withinSchedule=false for G1.01. The scheduler rounds to the nearest tick (src/talk/system.ts, src/talk/engine.ts); the actual decoded file extends 0.2 tick, about 3.33 ms, beyond that integer. Nothing stops or reuses that voice key before the natural end (tools/lib/mixer.mjs, lineSpanOf). The next Sal voice starts at 1083. Neither same-speaker nor inter-speaker voice files overlap. The smallest gap is 0.4 tick. Next voice A1.11 starts outside at 1623. Last fan tick ends at 1369.8, leaving 670 ms. The continuing sources do not finish at the boundary. Listening quality is UNKNOWN.

## Capture command

The first CLI launch at 19:19:26 failed before entry (missing tracked audio/FORMAT.json in the sparse checkout, 0.609 seconds, zero draws). Restored that file and the five character JSON dependencies from the exact commit; checked imports and the frame plan. The corrected command started at 19:19:48 with 17 GiB displayed free and a single renderer, estimate 1,050 seconds, hard cap 2,100 seconds at 19:54:48. Paths below are relative to the separate producer checkout.

```sh
GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.abbrev GIT_CONFIG_VALUE_0=10 \
VRPOKER_REFERENCE_COPY="$(realpath ../out/approved)" VRPOKER_AGENT=shop_slide_operator \
VRPOKER_BROWSER=/opt/pplx-chromium/chrome timeout --kill-after=8 2100 npm run clip -- \
  --take ../out/phase6.menu-in-hand.s15163.take.json --view eyes --from 0 --seconds 23.5 \
  --tier rough --format 640x360 --shipped --captions --chunk 15 --attached \
  --name b15205.menu-slide --dir ../out/B15205
```

## Finished capture

MEASURED 19:35:11 MT. Exit 0 in 923.457 s wall time (922.1 s recorder). One uninterrupted draw, 47 chunks, zero reused, no offsets or overlays added. The built site SHA256 is 3595488d89ac48032729c6e1187ba723a01d5ffdb454b3062fe0d72267f36ae2. The built site and clip records both identify 857045c7e3 without a dirty suffix. The tool's internal frame-zero recheck after 704 matched the first PNG. Its standIns list is empty; the original take separately declares moves, not a claim that the game is complete. The MP4 and original recorder JSON are byte-identical copies under delivery names. The JSON retains original output paths, not instructions to locate the delivered files.

FFprobe with -count_frames measured 705 H.264 yuv420p frames at 640×360, 30/1, start zero and 23.500000 s. AAC stereo at 48 kHz: start zero, duration 1,128,000 sample ticks, 23.500000 s. Full FFmpeg -xerror decode of both streams to null with ebur128=peak=true completed, 705 frames, −19.2 LUFS, 16.9 LU range and −1.2 dBFS true peak. The recorder's 59 plays, 30 shipped files, 0 skips and −19.12 LUFS refer to the entire 30-second input; the 23.5-second selection contains 51 starts, not 59. No listening assessment.

The recorder found 410/410 whole plate frames, 167/167 word-owed frames covered and five script-matching rows. Of 421 voiced frames, 11 had no plate, but none missed an owed word. This is geometry and text matching, not a test for obstruction, phone legibility or acting. No null jaw sample for the speaking man during any of the five file intervals; that alone cannot certify visibility or lip sync.

Full-frame JPEGs were decoded from the final MP4, zero-based FFmpeg select at quality 2. No crop or resizing. At 92 the grid sits in the left hand; at 191 the fingertip covers much of the button beside the flare icon. The small prices and balance are not reliably legible here. Donnie's head is outside the right edge during these views. Sal and the other two heads are back in view by payment. At 643 Sal leans across with the red and yellow flare in his hand; at 695 the flare rests beside the bottle and glass on the right. The glass partly overlaps the near end from this view. No claim of ignition, a purchase-specific spoken response, a live visitor or headset proof.
