# Sal · Live table audio

[Private listening card](VR-Poker-Sal.mp4) — 18.000 seconds, 1,157,747 bytes. One illustrated still and one cue, not gameplay footage, a synchronized face, a trailer or a new take. No physical phone playback or human listening test.

The [B16385 receipt](../B16385/receipt.md) at 2e7734a6e111ee0136802eadce3a283287a38412 identifies the original visit code as a8dd5ed500cfca3a0bcc298665adf6ec59ed7639. Its [whole WAV](../B16385/exchange.wav) supplies all 864000 stereo frames, with no gain, fades, remix, retiming, assembly or rate change. The 48 kHz rate is from the WAV, not an independent live device measurement. [Tick 3806](../B16385/pic-3806.png) is a single game draw, cropped to (188,80)–(452,344) exclusive to leave out its existing caption. Square-to-square enlargement preserves proportions; detail remains limited by the 640×360 original. No face edits. Type: the project's Permanent Marker and Lekton Bold.

The [VTT](../B16385/exchange.vtt) says “Sal: Kid, your friend doesn't say much.” It marks D1.08's full matched buffer, not word boundaries. The caption is burned once at [4.000, 6.435) seconds, frames [100,161) zero-based. Compared with [B16037](https://github.com/BrandonChurch93/VR-Poker/blob/4ed73cae66fcae0565bbdf44c6b767c47bb5f925/tests/B16037/README.md), this uses the entire continuous captured excerpt, no mixer cut or portrait asset, and exact millisecond cue timing rather than rounding to frames. Base 25 fps, with 35 and 45 ms holds either side of the cue end instead of 40 and 40.

Radio repertoire, not an identification of which track is audible: “Last Kiss Goodnight”, “In Your Arms”, “Apero Hour”, “Nile's Blues”, “Two Finger Johnny” by Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), as [credited in game](../../CREDITS.md). In-game stereo excerpted and AAC encoded. Repertoire also in MP4 metadata.

## Checks

[Raw log and input hashes](checks.log) · [offline recipe](card.py). Faststart verified (moov before mdat), H.264 High 3.1 yuv420p 1280×720, AAC-LC stereo 48 kHz at 298162 bit/s measured. Both streams start at zero and declare 18.000 s. All 450 timestamps and decoded caption states matched, worst caption-band mean RGB error 0.739/255 at 320×180. Inspected the full resolution design before encode, then whole decoded frames 99, 100 and 161: unclipped text, one caption only during the cue, no overlay in the source crop.

AAC is lossy. Its decoder returned 256 extra padding frames beyond the 864000 presented. Within presentation: L/R correlation to WAV 0.999917 / 0.999920 at zero samples lag on both; stereo difference RMS 0.012547 before vs 0.012483 after. Peak 0.726595 → 0.726001, 4× interpolated 0.727058 → 0.726463; no measured clipping.

Dec 21, 2026 MT: setup/history 06:29:57, 16905932800 bytes available, estimate 4 min / 8 limit. Prior precedent needed explicit fetch. Unsupported sparse-add flag stopped before switching; count corrected setup separately, complete by 06:30:21 within same budget, no separate disk timestamp recorded at correction. Sparse checkout excluded references; 15/15 checks via out copies. Only encode and verification 06:30:44–57, estimate 6 min / 12 limit, one CPU process group with 720 s kill guard. Projected disk allowance 1 GiB over 5 GiB floor; 16797409280 bytes at start, 16796712960 at mux; verification disk checks in log. No additional runs.

MP4 Git blob f12519f943873f3f4aa0ec81995ab10762cd7178, SHA-256 42ae4704193d50244c234c97735f6f98905c241eb80aa7d7209fc57fb20a6b3b. Checks SHA-256 b835ee499a7813cfded7f6bb68a45da41b02990ed27416db6d6250341e04a038.
