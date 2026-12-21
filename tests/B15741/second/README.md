# BD · isolated digital playback observed

On Dec 20, 2026 MST, submission 2 ran from 23:23:26 until explicit stop acknowledgment at 23:27:31 (245 seconds including queue and retrieval; worker 86.551 seconds). Stop returned `{"stopped":true}`. One Tesla T4, zero function retries. The only launcher change from [submission 1](../first/README.md) was moving the worker import into the local entry point. New launcher SHA-256: 06ccbae062aa72218fd22e485c21896fdac6d0aeb55cba62924859ea329d1ceb. Fresh lock, 13,299,892 KiB available, clean BD and 15 external checks. The [locked protocol](../README.md), operator, package, thresholds and receipt reader were unchanged.

[Worker receipt](result.json) and [SHA-256 list](SHA256SUMS). The worker verified the sealed site, ANGLE Tesla T4 and WebGL2 readback. Normal Sit, opening caption, Backquote and one A at the first ante. No page, HTTP, transport or external errors. Original Chrome JPEGs in order:

- [Lobby: Sit down](lobby.jpg)
- [Opening: “There he is!”](opening.jpg)
- [Hand 1: You: ante, pot $30, you $200](ante.jpg)
- [Sal: shuffle, pot $40, you $190](paid.jpg)

On the private 48 kHz stereo monitor both baseline peaks were zero. The 12 seconds after the click had RMS 0.07399 left and 0.09397 right. The recorder saw 15.6395 s after the marker against 15.632 s wall time. Chrome was active on the sole virtual output. Only the Opus opening pack was requested. Both channels passed the three E1.01 windows against the identical asset decoded with libopus, with E1.03 and off-time controls.

| Channel | Full correlation | Three signed window correlations | Minimum absolute-correlation margin |
|---|---:|---|---:|
| Left | 0.6009 | 0.5899, −0.6247, 0.8620 | 0.5205 |
| Right | 0.8774 | 0.9088, 0.9079, 0.9076 | 0.8119 |

The result identifies the opening line in digital output, not subsequent dialogue, physical speakers, tab restoration or another build. The ante frames show a later caption, outside the audio window. No PCM was saved or returned. The intermediate table sampling frame is hash-only. Receipt plus four unedited stills total 779,181 bytes.
