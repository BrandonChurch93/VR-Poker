# B17225 — Vince F1.28 piece 1 of 3, only ordinary remake

Dec 21, 2026, 3:16:17 PM MT

Parent b5979dde5f33df4a117c37435e188ba84cd0c662; ledger prefix b1eef1bffa4ee73b5335bd56ae0eac875179ece9b8400a3848ae89bee4b753f3

Journal e08ae59de0994942c264910f74c3f93eb72742b9 SHA256 54aedf024c0741dcb3cb58787a8a6956bb2019de4785d2906cf4cc2cf64eae88

Claim refs/heads/agent/claim-vince-p1-remake digest b9e9e0424b2191764267e871e382c7a58c726e0d1b58615e01da44bb089ece6a; consumed d69b517bc61f0745bdd83969c6643c0568122e510725462289f718d6812d2a63

Fingerprint 7e84ff00e9eb279762f70c6aaa9f0b65be34dff17082bf54b9756252483ca0e0; body SHA256 ab31ad448d23b92cb7db7e078fc2e318186cb1f518e6f7d985c6003fafa98cf9

POST /v1/sound-generation?output_format=pcm_48000; one remake submission; no retries or fallback.

{"text":"A thin wooden toothpick tapped lightly against front teeth, two or three small dry ticks. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.","duration_seconds":0.5,"prompt_influence":0.6,"loop":false,"model_id":"eleven_text_to_sound_v3"}

Ledger row 861; planned 6, charged 6, total 25538 of 26400; lower guard 25999. SHA256 72d8d1369e2c83050f3014354daad6ae358747907c7d0999c188845b5d654d89

Planned ledger SHA256 ad3df0597365c68b36db1072b764cc4fe1d0977a82bc442df8edbb0612d43703

{"before":51961,"after":51961,"status":0,"http":"200"}

{"date":"Mon, 21 Dec 2026 22:16:17 GMT","character-cost":"6","content-type":"audio/pcm","content-length":"92160"}

Shared-account delta 0; response character-cost controls. Original PCM16LE 92160 bytes SHA256 ba61c36dd3703f9a8cce36675bb7391e9a6b1ab917ea00c4a3ebf2d7c50c4fcb; 2 channels inferred from duration, 48000 Hz, 0.48 s.

audio/sfx/source/vince.toothpick_click.piece1.remake.wav SHA256 58beb93863320ca23ddf0d9a7a899a5d871dc171dabbfcb49b3ad9769afd315d; original response unchanged after 44-byte header.

audio/records/vince.toothpick_click.piece1.remake.receipt.json SHA256 9f0fb57cbff106e07c7bd89f8a28ee3a5abf2cae72fe91fc0f04d3a4be7d83f8; transport observation only, not a registry pin.

{"unit":"vince.toothpick_click.piece1.remake","model":"eleven_text_to_sound_v3","format":"pcm_48000","requestedSeconds":0.5,"channels":2,"contentLength":92160,"requestSha256":"ab31ad448d23b92cb7db7e078fc2e318186cb1f518e6f7d985c6003fafa98cf9","rawSha256":"ba61c36dd3703f9a8cce36675bb7391e9a6b1ab917ea00c4a3ebf2d7c50c4fcb","wavSha256":"58beb93863320ca23ddf0d9a7a899a5d871dc171dabbfcb49b3ad9769afd315d","receiptSha256":"9f0fb57cbff106e07c7bd89f8a28ee3a5abf2cae72fe91fc0f04d3a4be7d83f8"}

Checker SHA256 882b7ae15fe898246031a0350587d37849f6e8237497f06cbf76202cff999658

{"lines":[{"name":"Vince transport only","pass":true,"detail":"23040 stereo frames, exact bound receipt and payload; no content or release inference"},{"name":"length","pass":true,"detail":"0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)"},{"name":"no clipping","pass":true,"detail":"0 runs of 3 or more samples at full scale"},{"name":"not silent","pass":false,"detail":"the loudest peak is -Infinity dB (silent is under -45 dB: kit/addenda/007, M13)"},{"name":"one sound, no hole","pass":false,"detail":"0 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)"},{"name":"Vince composite","pass":false,"detail":"expected 2 or 3 whole parts, found 0 stretches at 30 ms gaps; 50 ms minimum, 750 ms maximum hole; identity UNKNOWN"}],"kept":null}

Motion measured against predicted outer cut only: offset 0 frames, span 23040 frames. Whole tick minimum 2400 frames; no sample edited.

[{"stream":"L","spans":[],"lengths":[],"whole":false,"motion":"toothpick cadence outside motion window"},{"stream":"R","spans":[],"lengths":[],"whole":false,"motion":"toothpick cadence outside motion window"},{"stream":"fold","spans":[],"lengths":[],"whole":false,"motion":"toothpick cadence outside motion window"}]

check not passed: Vince composite

Identity and exclusions UNKNOWN. No activation, playback, placement, approval, release, retry, third attempt or further credit authorization.
