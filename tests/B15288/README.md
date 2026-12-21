# B15288-A · Controller interruption before the next simulation tick

T emitted an unintended Seat command and kept a raised glass in the closed replacement grip. Both failures reproduced with a valid viewer throughout. This is an instrumented Node simulation with synthetic device frames and events, not a browser, renderer, headset, debit, or applied room placement.

## One execution

- Dec 20 2026, 19:56:08–19:56:22 MT. First matching start found, no retries. Job 11/22 min overall; command 2/4 min. B15275 and B15282 are viewer tests and not present here. Stock hand loss, kind switch and session interruption cases not run.
- Clean T 8d86c9561fb9e45b6ba467c42ff5eeff66eced9d, tree d4d7937b9fb736a6b71bd481276985a673ba92fc. Clean tested commit b73729a479c3e5c652397ca957ddd7a3ab9e5143 adds only controller.test.ts, SHA256 4e59b580f213f93b472b08337e9235bcc46f530ceee3cc96fe7fd2a9c67784b9. Clean after.
- Verified external copies: 16 Git hashes, 15 checksums, 14 config keys; committed tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Free 17453666304 bytes; 5 GiB gate repeated at launch.
- `NO_COLOR=1 TZ=America/Boise timeout -k 2s 240s node_modules/.bin/vitest run --project unit tests/B15288/controller.test.ts --reporter=verbose` with verified reference copy. Exit 1, four failed, six passed. A.txt combined output SHA256 8b4de096695db656914dd7c316f043d6a2e96458a7c6a679fe010f25d926c6aa.

## Observations

Session.frame, headsetSource, sessionInputs and engine.follow consume controller poses. Grip loss on a half-tick callback yields null raw grip, no new read; the next half tick restores it. For removal, two inputsourceschange events replace the selected source with a new same-side controller, without any intervening frame. No absent callback fabricated or world values edited.

| Stimulus | Physical Seat at age 59 | Raised glass in right hand |
|---|---|---|
| Right grip missing between ticks | Red: watch.seat at 646 | Red: still held at 156 |
| Selected right removed, new right added | Red: watch.seat at 646 | Red: still held at 156 |
| Earlier unselected right removed | Pass: one requested Seat | Pass: stays held until opened |
| Ray-only input added | Pass: one requested Seat | Pass: stays held until opened |
| Left grip missing between ticks | Not a watch row | Pass: right stays held until opened |
| Selected left removed, new left added | Not a watch row | Pass: right stays held until opened |

The red watch rows stop at the cancellation assertion before the restored dwell and new hold. The red glass rows stop at the failed release before the closed-return interlock checks. No downstream passes are inferred.
