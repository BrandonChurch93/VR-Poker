# VR Poker · A live first hand on one T4

MEASURED Dec 20, 2026: A fresh desktop visitor sat down once, drew two tens, won $100 at showdown and opened the watch guide in hand two. The player's balance rose from $170 immediately before payout to $270. The four balances plus the pot independently summed to $800 at all 35 observed step tokens, matching the game total.

## One continuous visit

The private loopback page was the clean O embedded build, commit `51cc0f74089e92aee776461e6fcd7aab741c9f4b`. Its only query was `?seed=1987`. The browser used normal storage and the live rough tier, without autoplay, state changes through an API, patched clocks, offline takes or reloads. One trusted Sit click and nine trusted key-down/up pairs were observed. Both hands were empty at the input milestones. This was a keyboard visit, not a mouse-only gate.

| Step | Native input | Outcome |
|---|---|---|
| 1 | Click Sit | Night one, $200 apiece |
| 5 | A | The fourth $10 ante made $40; all four seats held $190 |
| 11 | Space | Checked with nothing owed |
| 16 | 2, 4, D | 7h 4h 2s 3h 5h became 7h 10d 2s 10h 5h. Exactly two changed. |
| 21 | A | Called the $20 owed after the draw |
| 26 | S | Tens beat Sal's nines and Donnie's fives. The pot was $100. |
| 30 | No input | Player $270, Donnie $170, Sal $170, Vince $190, pot $0 |
| 35 | W, H | Guide open in hand two. The other three had paid $30; the player had not yet anted. |

The shots show live hands and captions. The marked and exchanged shots show card backs; the card values above come from the read-only state paired with the pictures. The showdown shot is before S, and payout is after the pot was credited.

## Measurements and limits

The actual game canvas reported ANGLE (NVIDIA Corporation, Tesla T4/PCIe/SSE2, OpenGL ES 3.2) in Chromium 156.0.8078.159. One T4, two CPU cores requested, 8192 MiB, one page. Sit became available at 15.626 s, the first checked image was logged at 16.266 s and the function reached its final checkpoint at 164.935 s, excluding provisioning and final commit. All seven JPEGs came from the preserved canvas, not a screen fallback.

Across 8,708 seated animation callbacks, the interval median was 16.7 ms, p95 16.8 ms and maximum 200 ms. These are browser callback intervals, not GPU draw time or displayed FPS. Readback includes waiting for the current buffer. JPEG timing includes data URL export. Physical Quest performance and sound quality remain UNKNOWN.

Two resource 404s appeared in the browser console. Their URLs were not recorded, so the causes are unknown. There was no observed WebGL context loss and each sampled GL error code was zero. The managed runner warned about blocking storage commits during browser work; all returned bytes and SHA-256 digests matched. No service was deployed.

## Evidence

App `ap-nX1M4RQ9hkEwBmKJPxsoRI`, call `fc-01MAB6WCYFSJPVW13P6C00XC74`. Volume `vr-poker-b15215` contains `/B15215/result.json`, `/B15215/checkpoint.json`, `/B15215/run.log` and the seven images below. The files persist and can incur storage charges. The local copy of result.json has SHA-256 `e50bf9471332f1b4b44a9418c01b7d036c295b5353fa1d414507e8376d8956f4`.

| Volume path | Tick | Step | Read ms | JPEG ms | Bytes | SHA-256 |
|---|---:|---:|---:|---:|---:|---|
| /B15215/seated.jpg | 15 | 1 | 27.9 | 38.6 | 291119 | 3f2aab8df0c7292f8c6637f2b19d6361f3c73f7a9083cef38696769b1b228268 |
| /B15215/ante.jpg | 3618 | 6 | 10.8 | 25.9 | 286996 | c05b277d0542cc62fdada1c32530fa76a6303e0cfb149d71eda36a92fa4663ed |
| /B15215/marked.jpg | 5276 | 16 | 9.9 | 24.3 | 299594 | bda113ae27ff23a7846fe88428b61a519fd8f6d7fe25c117111bfc03dda3b63b |
| /B15215/exchanged.jpg | 5819 | 19 | 9.4 | 24.0 | 296209 | 45f0ea4c7ea9d56d3f31c2866da51f1de97f72caf5b01dbb212cf36a22ba6de7 |
| /B15215/showdown.jpg | 7070 | 26 | 9.6 | 24.5 | 298474 | e2e9112f79a87a97054c780dbe78573a8997278f346304505104d0e4afe7ea27 |
| /B15215/payout.jpg | 8101 | 30 | 10.3 | 23.6 | 292242 | a112a02b0e10aaa4f18c2707f7b6e4d8060a4ac75132449ec94d96982f746e9b |
| /B15215/guide.jpg | 8788 | 35 | 9.9 | 23.9 | 301624 | 3bc5396f23b4b6fb407372aa58674eaa35394a2298305fc78f5543a1af568ddb |
