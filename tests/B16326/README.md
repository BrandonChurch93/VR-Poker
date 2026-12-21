# B16326 — recorded eyes and native words

Capture complete, MP4 delivery incomplete at this checkpoint. All 219 frames from [150,369) of [R](https://github.com/BrandonChurch93/VR-Poker/blob/6bf574cfae0da3ddb22a7b3e688c02a2b69689e6/tests/B16025/preview01.wholehand.take.json.gz) were drawn once from B16320 046997a4676188e5d3a6ac71ede749528652ee55 tree 501296b9643e0049bd621eb739bfb867b371495f. Stock player eyes, built heads and bodies, rough 1280×720, native captions enabled, 30 fps. Actual source T = 2078 + 2f. No missing requests or logged browser errors. The capture retained each required recorded state plus future context through relative tick 800, with no live steering.

[Capture record](evidence/capture.json) SHA-256 ee0c3020384597befb44a60a99f13eed72147473d737d31f5a90c092f76c21f7 includes each source PNG digest, actual mesh jaw readings, projected lip anchors and plate bounds. All plates reported within the frame; this does not prove absence of occlusion. Frames below are inclusive.

|Line|Original frames|Local frames|Count|
|---|---|---|---|
|Sal E1.14, previous line tail|150–153|0–3|4|
|Vince E1.19|163–216|13–66|54|
|Donnie E1.20|226–291|76–141|66|
|Sal E1.21|299–358|149–208|60|

The [B16323 mix record](https://github.com/BrandonChurch93/VR-Poker/blob/a3c30c8f97559aec052f5f02135144e5a896ea9b/tests/B16323/RESULT.md) confirms this same recording and start. 1,600 stereo sample frames per picture maps [150,369) to [240000,590400) at 48 kHz. Input blob 64b7b2c0d9c0abf4fa1de7673f2e86c030f2542f, SHA-256 f7cc74dbffdddfaaec13a4a93ccbbe7363f45e716ee109006c50c39890289045, length 8,016,000.

Starts: #1 (90/180 s) blocked local shallow clone; #2 (90/180 s) local sparse checkout, full WAV pin check, 6.92 s; #3 (1260/2520 s) capture finished after 651.88 s, then encoding failed on literal plus signs in the generated shell invocation. The exact failed script is retained as history, not a command to rerun. No MP4, decoded QA or extra attempt under B16326. Source frames and WAV remain outside Git.
