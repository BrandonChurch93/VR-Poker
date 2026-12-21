# M50 — tape.load.T3, take 1 only

Dec 21, 2026, 12:24:10 PM MT

Journal 278051c33f79ea65924ba9645debf171eb57a872

Binding 9fa528a1574b9449ad2ffec96b7955b414eca491d7eff207fb0d826e87cd2f3c

POST /v1/sound-generation; eleven_text_to_sound_v3; pcm_48000; duration_seconds 1; prompt_influence 0.6; loop false

The cassette door of a 1980s portable tape player pressed shut, one firm click. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.

Row 859; planned 12; charged 11; total 25526 of 26400; lower guard 25999

{"date":"Mon, 21 Dec 2026 19:24:09 GMT","character-cost":"11","content-type":"audio/pcm","content-length":"192000"}

audio/sfx/source/tape.load.T3.take1.wav SHA256 9eebb94b549a703be12b942a06ad8c258f933e30707d0c8bf8874cc9be6dec47

Raw PCM SHA256 4d77485936bbbb2521e11e8b383085538691b30ca53793bd355a3aee3254cb8b

{"channels":2,"seconds":1,"level":{"lufs":-23.5,"truePeak":-1}}

PASS: the part's length — T3: the take is 1.000 s against the 1 s of its own call (off by 0.000 s; allowed 0.100 s, 10%; M66)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -1.2 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 1 sounding part counts; 1 sliver does not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.000 s (allowed 0.75 s)

PASS: one sound, no hole — 1 sounding part counts; 1 sliver does not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.000 s (allowed 0.75 s)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -2.9 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 1 sounding part counts; 1 sliver does not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.000 s (allowed 0.75 s)

PASS: one sound, no hole — 1 sounding part counts; 1 sliver does not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.000 s (allowed 0.75 s)

PASS: no clipping — 0 runs of 3 or more samples at full scale

PASS: not silent — the loudest peak is -3.2 dB (silent is under -45 dB: kit/addenda/007, M13)

PASS: one sound, no hole — 1 sounding part counts; 2 slivers do not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.000 s (allowed 0.75 s)

PASS: one sound, no hole — 1 sounding part counts; 2 slivers do not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.000 s (allowed 0.75 s)

checks passed

Blind review pending. Listening UNKNOWN. No approval or release.

## B16958 — evidence supplement to B16952

Direct response: HTTP 200 (final status line HTTP/1.1 200 OK). The retained response headers report character-cost 11, audio/pcm and 192000 bytes. The response did not independently identify the model. The model and settings above describe the submitted request.

Runner evidence: One submission, no retries. The live runner (SHA256 1c00d153e436d39b8b1ecbfa13091f145a3769ead782d25c7fb53f3286398b24) consumed the exclusive marker and persisted the plan before the single generation POST with curl --retry 0. It required exit status 0 and final HTTP code 200. The separate account reads returned 51,978 before and after; the debit comes from the response header, not a balance difference.

Immutable claim: refs/heads/agent/claim-m50-t3-first at 278051c33f79ea65924ba9645debf171eb57a872, raw kit/PROGRESS.md SHA256 b5b7432ba7abdeb163c1bfdf8fc03c4e4b14c819804e194860d88bd848987217. M50-T3-first.claim and its .verified copy both have SHA256 f42e5edd20df39dadd64ef9b7a05b60462341b8faa6014fd6d16a23575f2a09e. The .consumed marker has SHA256 d8fbea7300768c24cb7278f98605c9c93a66214ffeba8cb9c98d2623c78bf512. No reuse.

Ledger evidence for audio/LEDGER.csv:

- Previous buyer commit a4cb864f6ffd730ef845d5c4946593d9669c6273, 858 closed rows, 25,515 credits. Blob e275a6f77e0aed389c116fa58b8f6889c4d86422, SHA256 68f28bf6b80cfdfe2bd46c0ca1dd8aa343a84ba67f59e64da1d0c4a01753d670.
- Planned ledger SHA256 4dde077c445731f619cb018c77960c8956cb581fd274b6654a8e216055fff647, as recorded by the runner before submission.
- Original receipt commit a7d1d49db915ff38c9d053d0f90ff39a5f96fa8a, 859 closed rows, 25,526 credits. Closed ledger blob 3680d4708f9336663f9bd495a272dfaaa25ed015, SHA256 7874af3c477b28700b0bcd231bd84796afa88d2283f0607101d8d6cf9def1998.
