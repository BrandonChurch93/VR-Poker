# VR Poker · B15486 joined player verification

The stock room shader test passed both tiers, the player build succeeded, and the unchanged B15478 dialog fixture passed on that built player. These are local checks of commit `a74a4a7feb5c946f3f558fd5283a8678fd3dd327`, tree `daaf4e38a24ac5a753b9e7bd296d35c7e4af3985`, not hosted or headset results.

## Execution record

All times are December 20, 2026, Mountain Time. One fresh shallow, single-branch, no-tags, blob-filtered clone of `lead/join-b15480` with no initial checkout was materialized with the cone paths in `inventory.txt`. The starting volume had 18,639,687,680 bytes available and 17,683,263,488 after sparse checkout. The whole approved directory was copied outside the repository. All 15 hashes matched, but the first external directory name lacked the required `/out/` or `/deliver/` component; the stock preflight rejected that location. A full copy under external `out/AH15486-approved` passed stock reference verification. No test used the first path.

Node 20.20.2, npm 10.8.2, Playwright Core 1.65.2 and Chromium 159.0.8154.6 (1255), stock software browser flags. Each test and build ran at the clean pinned root with TZ=America/Boise, NO_COLOR=1 and VRPOKER_REFERENCE_COPY pointing at the verified external folder. The standalone 15 in each job log counts successful external SHA-256 checks. All starts were serial; no test or build was restarted.

| Job | Command ID | Start → finish | Actual exit | Estimate / cap |
| --- | --- | --- | --- | --- |
| Locked npm ci | 85794 | 21:22:55 → 21:23:01 | 0 | 130 / 260 s |
| Room shaders | 94016 | 21:23:20.114 → 21:27:00.228 | 0 | 290 / 580 s |
| Player build | 73110 | 21:27:02.899 → 21:27:24.957 | 0 | 70 / 140 s |
| B15478, objective start 3 of 3 | 92561 | 21:27:31.405 → 21:27:48.736 | 0 | 30 / 60 s |

The install used `timeout 260s npm ci` with 17,602,953,216 bytes free before and 17,142,640,640 after. The remaining commands and free bytes before and after each appear in their respective logs. All logs were written outside the checkout. The dialog runner is the text passed to Node; its only extra instrumentation observes responses, failed requests, console output and shutdown.

## Observations and boundaries

- Rough: 142 shaders, 71 linked programs, wall RGB 117/84/60. Film: 216 shaders, 108 linked programs, wall RGB 116/83/59. Both reported zero shader, console shader and GL errors, six print slots and a developed picture. The bundler warned about deprecated inlineDynamicImports. The frozen code and separately served public directory hashes are in `shader-sites.txt`.
- The embedded player contains 128 files, 143,858,746 bytes. Its stock `siteHash` before and after the dialog run was `0c35f6234d8cf38abdb5dc4e5de6ca7449284f893bdf860d70adc2fe955d3048`. This hashes each sorted relative path, a newline, then its raw bytes. The separate `site.tsv` contains sorted path, byte count, SHA-256 separated by tabs with LF endings. The build report and stamp are unmodified copies; the stamp is renamed for storage.
- Both dialogs at 821 × 400 preserved scroll (320 and 247) when clicking text or interior margins. Close had initial focus; backdrop, Escape and Close returned focus to the opener. Sixteen checks passed. There were 212 responses with status 200, no failed requests or missing paths, and one informational console message. The browser disconnected and loopback listener closed. The original test and runner hashes are in `dialog.log`.
- No site bundle, originals or game changes are included. This does not cover a whole hand, production hosting, a real headset, or other regression gates.
