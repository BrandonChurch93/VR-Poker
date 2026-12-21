# M50 — tape.load.T2, second component, first take only

Dec 21, 2026, 12:15:34 PM MT

Journal 6f9955bc4cae985b5c9bf5ca96a747b53c681cc3

Binding 74846598120c5baa7ea8b159d90b473ec0f38063a24204824f3667776c3c953b

POST /v1/sound-generation; eleven_text_to_sound_v3; pcm_48000; duration_seconds 1; prompt_influence 0.6; loop false

A cassette tape dropped into the open door of a 1980s portable tape player, one light plastic clatter. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.

Row 858; planned 12; charged 11; total 25515 of 26400; lower guard 25999

The runner's ledger wording “T2 first part only” means T2 take 1 only. T2 is component two, not T1. Before and immediately after: 51989 account credits. The HTTP 200 response's character-cost header supplies the charge. The model is recorded as sent, not independently named by the response.

Parent 972dea7b5b09b22cc258c7ea5838497421865f52. Ledger before a1ed3acae82be763bc9fff1ff31950dd99a2d6ac820c953eb98c363f439177ab, persisted plan 6bb41ebe6eb62cc5eacd251fc106a4020c543db68f628f6a18a399cf52bb2d74, final 68f28bf6b80cfdfe2bd46c0ca1dd8aa343a84ba67f59e64da1d0c4a01753d670. Exclusive claim refs/heads/agent/claim-m50-t2-first verified before transmission. Consumed marker SHA256 860ef74c6e9157f7cf2fb0011d5332705eccc5fde2dc99ed54006d0461f93ec3. One submission, no retries.

{"date":"Mon, 21 Dec 2026 19:15:34 GMT","character-cost":"11","content-type":"audio/pcm","content-length":"192000"}

audio/sfx/source/tape.load.T2.take1.wav SHA256 3f1b546a98905c5da6d765054a07638c4fe53940f3d7b4a64526018c78bf981a

Raw PCM SHA256 2bcd175ca9a6cc894496ff9bcb6d8896b56f83418959288099b2399cfd18547f

{"channels":2,"seconds":1,"level":{"lufs":-24.8,"truePeak":-1.2}}

At 48 kHz PCM16 the raw bytes give 1.000 s stereo versus 2.000 s mono. The kit's channel ratio 0.70545 supports two channels. All 192000 original bytes are preserved without trimming or processing. Length is followed by four checks each for left, right and arithmetic mono, including both kept and raw hole checks.

PASS: the part's length — T2: the take is 1.000 s against the 1 s of its own call (off by 0.000 s; allowed 0.100 s, 10%; M66)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -2.1 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)

PASS: one sound, no hole — 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -1.2 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)

PASS: one sound, no hole — 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -1.7 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)

PASS: one sound, no hole — 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)

checks passed

Blind review pending. Listening UNKNOWN. No approval or release.


## Dec 21, 2026 (MT): B16968, cassette actions

STATED by evaluate_audio on unnamed copies, not a human hearing. Question: “What do you hear?” Three real replies per file; “b” means the answer missed the requested cassette action, not that it named VHS. All four sets cross the two-of-three flag. Under [addendum 009, section 6](https://github.com/BrandonChurch93/VR-Poker/blob/fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3/kit/addenda/009-cuts-by-the-sound-and-the-words-heard.md#6-a-blind-description-is-evidence-not-a-verdict-m25) this calls for listening first, not a rejection or remake. The earlier attempts without audio remain recorded; no unavailable reply counts toward three.

### T2: Tape insertion

Source WAV SHA256: 3f1b546a98905c5da6d765054a07638c4fe53940f3d7b4a64526018c78bf981a.

Three of three: b. Zero name the forbidden sound. Listen first.

Attempt 1 (b, misses sounds_like):

> I hear a single, sharp "clack" or clicking sound, like two hard objects (such as wood or thick plastic) striking together once.

Attempt 2 (unavailable, not counted):

> It looks like you didn't attach or upload an audio file! Please provide the audio clip, and I will be happy to tell you what I hear.

Attempt 3 (b, misses sounds_like):

> Based on the audio, I hear the distinct sounds of someone typing on a manual typewriter.
> 
> Here is a breakdown of the specific sounds:
> 
> *   **Key Strikes:** There is a rapid, percussive clacking sound as the mechanical keys are pressed and strike the paper.
> *   **The Bell:** A sharp, clear "ding" occurs, which on a typewriter signals that the typist is nearing the end of the line.
> *   **Carriage Return:** Immediately after the bell, you can hear the mechanical sliding sound of the carriage being pushed back to the left margin to start a new line.

Attempt 4 (b, misses sounds_like):

> Based on the audio, I hear a very brief, sharp mechanical clicking or snapping sound. It sounds like a small metal mechanism engaging, such as a lighter opening or closing, a heavy switch being flipped, or a latch snapping shut.

MEASURED: [joined checks](https://github.com/BrandonChurch93/VR-Poker/commit/427d176b242fb04f8c6f4ba9ed1a6be7a55a4f18). PCM and Opus cleared the measured balance rule; the MP3 mono fold gives the closing click a 3.091352 dB lead over the opening (limit 3 dB). With the whole sequence started on the close command it starts 1.120 s after the door finishes. The joined file remains out of playback. No new purchase, shipped sound, ledger change or listening verdict.

[Machine record](tape.load.B16968.json) with exact text, source hashes and excluded attempts. Human assessment: UNKNOWN.
