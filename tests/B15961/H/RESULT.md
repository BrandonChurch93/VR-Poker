# H: Vince's reaction started before the face arrived

RED in stepped desktop live play. The browser started the exact F1.23 recording while the only later-face response was still held. This is evidence of a possible ordering, not its prevalence, audible sound or real-time latency.

## One native input

[Observer](../held.mjs) 7e8d6e7, browser start 1, 2026-12-21 01:24:38.540 MT. One local software Chromium, 240 s estimate / 480 s stop, 126.129 s measured, exit 0 (observer completed, product fault). The [timeline](timeline.jsonl) records both checks against [all H files](../../B15954/site.tsv), disk, browser version, exact URL options and SHA-256 for each image. H a9fbcc94274ea34879e24688003976a44f2c963a, clean, 128 files, unchanged site SHA-256 149b4c2137c445781db32e961b4c8d3edddeca843aaa69af24f01523141c23b8. No rebuild. Live seed 1987, stats enabled, no autoplay. Only the response timing changed. Public clock stepping, no game state writes or synthetic game moves.

| State tick | Browser and game evidence | Native view |
|---|---|---|
| 3 | After Sit, Donnie E1.01 positive control: matching 37,096-byte Opus, decoded 3.99 s, one running-context start at offset 0. F1.23 bytes already sliced, not decoded. | [PNG](greeting.png) · [JPEG](greeting.jpg) |
| 4123–4150 | Native pointer to projected felt (641.84, 538.37), Space down 4147, up 4150. You owe the ante, hands empty. | [PNG](ante.png) · [JPEG](ante.jpg) |
| 4169 | One knock, game event 4168 move_refused / not_now. No speaking or coming lines, no scheduled step, nudge 4468, Vince idle until next business due 4477. | [tick trace](trace.json) |
| 4220 | Game Play 4219 from Vince.mouth, wordless:Vince, no silent flag. Vince.lineId = F1.23 at 4220–4259 inclusive (puppet samples, not file duration). Exact 4,930-byte Opus decoded 0.61 s; one running-context start, clock = scheduled time 49.573333 s, offset 0. | [PNG](held.png) · [JPEG](held.jpg) |
| 4405–4645 | Release at 4405 after expiry. Browser parsed JSON containing F1.23 at that tick. No second Play or matching start through 4645. | [PNG 4525](released.png) · [JPEG](released.jpg) |

Node elapsed ms: audio pack 5 received 2960; later face requested 9846, held 9848, released 86885, sent 86890, received 86904. One intact response, 1,272,956 bytes, SHA-256 decf76b4c1e4b676018dce959c0fa707144fbe7deec01ccf338103fab2756d71. Page performance times have a different origin. Compare [opening](opening.json), [before release](cold.json) and [final](trace.json): the Opus slice, decode and started buffer share SHA-256 ee9de6d12aad53a9ed1ef24323e8b9ce5c080ad45a0b976633cea6b2ad6eefea. Decode was requested and resolved at frozen state 4220, not before the reaction was selected. The observer stops stepping for the draw when it sees Play. It batches the preceding ticks and does not give each an individual draw.

Actual selection proves eligibility, not the values of private queue or readiness callbacks. No sampled player stats line reported a skip; the matching start is positive evidence, not an inference from that absence. The observer cannot inspect private face store admission, prove a later use of that face, measure speaker output on muted Chromium, or exclude replay beyond the measured interval. No ordinary network, hosted page, headset or continuous-clock claim.
