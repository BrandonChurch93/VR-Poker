# B16475 · Music source identity and customer credits

Measured on clean `fc1164091fe81c60d171cccecaf7be814e37b436`, tree `ed27f115904c118d0cd3e9efc32c6a6f084fde55`. This child contains evidence only. No playback, live host, external licence lookup, generation, purchase, or production change. ElevenLabs 0/0 credits.

## Source and attribution

All five clean files in `audio/music/source/` match their Git blobs and the full SHA-256 values in both `config/showcase.json` and the public manifest's music records. The items and records in `public/audio/manifest.json`, config, root `CREDITS.md` and local browser agree on the five credited titles and attribution in order. Every artist tag reads Kevin MacLeod. Each credit includes Kevin MacLeod (incompetech.com), Creative Commons: By Attribution 4.0, and https://creativecommons.org/licenses/by/4.0/ in full.

| Actual source | Embedded title | Credited title |
|---|---|---|
| Last Kiss Goodnight.mp3 | Last Kiss Goodnight | Last Kiss Goodnight |
| In Your Arms.mp3 | In Your Arms | In Your Arms |
| Apero Hour.mp3 | Apero Hour | Apero Hour |
| Niles Blues.mp3 | Niles Blues | Nile's Blues |
| Two Finger Johnny.mp3 | Two Finger Johnny High Quality | Two Finger Johnny |

See [identity.log](identity.log) for ffprobe tags, configured page URLs (not fetched), Git blob IDs, full digests, and ten delivered Opus/MP3 sizes and hashes. Shipped hash fields are **16 hexadecimal characters**, not full hashes. The initial probe stopped on that incorrect expectation ([static.log](static.log), workspace path masked); the independent identity check verified every stored prefix and size without weakening the full source check. This proves correspondence to the repository's records, not independent rights clearance or a fresh encode.

## Customer-visible evidence

The stock frozen site was served on loopback only. Chromium opened the lobby, clicked the real Credits button beside How to play, and read the open dialog. [browser.log](browser.log) contains inner text, viewport measurements, and the results of hit-testing the left, middle and right of text fragments. No DOM replacement or mocked services.

- [1280 × 960](desktop.png): all five lines and closing paragraph fully visible without scrolling. Background still shows alternate text and a broken-image indicator during loading at 12%; this was not a production lobby build or loader qualification.
- [1280 × 540](compact-end.png): a mouse wheel carried the dialog from 0 to 107 of 107 px. The final music line ended at y=456 and closing text at y=490, above the dialog bottom at y=524. Both views had zero horizontal overflow.

The probe texts are archived as inert files. For reproduction on a separately provisioned exact checkout, copy them without the final .txt extension to a sibling B16475 directory. From the checkout, with a verified detached reference copy selected by VRPOKER_REFERENCE_COPY, the successful commands were `node ../B16475/identity.mjs` and `node ../B16475/verify.mjs browser`. The earlier `verify.mjs static` invocation is the recorded failed comparison, not a passing gate.
