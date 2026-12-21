# U returned from a hidden tab; Help not confirmed

The same game tab stopped advancing between two hidden samples 5,544.5 ms apart and advanced again after return. The watch rose after W. After one H, **no Help panel was visible in the samples** through 31.9 seconds later. The greeting changed and the game clock continued. This does not establish whether H registered, a reason for the result, or what appeared between observations.

## One visit, 21 December 2026 UTC

This was start 3 of 3 after [X](https://github.com/BrandonChurch93/VR-Poker/blob/e062bbda674d17d1aa32dcb95cf20ead992c7ffa/tests/B15930/guest.md) and [S](https://github.com/BrandonChurch93/VR-Poker/blob/127c1ecd3116f7eff25296d0b7515cfaa179f48b/tests/B16039/RESULT.md). Fresh [Incognito window](private.jpg) in the sandbox Chrome. The navigation tool initially refused this owned tab before any request ([events](events.ndjson)); no tool retry. With approval, the native address bar in that same window made the only root visit, at 09:25:45.848. The browser accessibility tree confirmed “VR Poker” at the loopback root and then enabled “Sit down at the table and start the night” (ref_71). One browser click removed the lobby controls.

| Observation | Public tick | Chrome window |
|---|---:|---|
| Lobby | — | [No speaker](lobby.jpg) |
| Visible after Sit | 20 | [Speaker, “There he is!”](seated.jpg) |
| Native Ctrl+T, new blank Incognito tab in front | 24 → 24 | [Game tab without speaker](away.jpg) |
| Ctrl+W on blank tab, game visible again | 24 → 28 | [Speaker returns](returned.jpg) |
| W once, then H once | — | [Watch raised](watch.jpg), [after H](help.jpg) |
| Visible after H | 69 → 77 → 85 | [Later](later.jpg), [caption changes](end.jpg), [final](final.jpg) |

All eight read-only samples had the same performance.timeOrigin (1797845145842.5). document.hasFocus() reported true even during both hidden samples, so **focus loss is not established**. document.hidden and visibilityState agreed throughout. Speaker icons indicate Chrome's reported tab activity, not sound identity, precise timing, audible output or proven audio recovery. No headset or live-site result.

## Records and limits

[Sit and first hidden sample](visit.ndjson), [second hidden sample and return](return.ndjson), [last observations and close](close.ndjson). Start/end are tool request and return in Unix milliseconds, not exact pixel or event times. The same target supplied document.hidden, document.visibilityState, document.hasFocus(), performance.timeOrigin, performance.now() and the existing public window.vrPoker.state().tick only. No overrides, injected listeners, simulation controls, reload or other play inputs. Window captures cover only the owned 1704 × 863 Incognito window, verified absent before host shutdown.

[Host log](host.ndjson): stock serveDirs on 127.0.0.1 with only the preserved [B16043 site](../B16043/README.md), no build. 102 responses, all 200, no missing paths. Stock siteHash unchanged before and after: 3deff4590eefc49e168e074d444aae3d688678fe6de425ae37c0cf6febd8ff87, 128 files, 143,895,265 bytes. U clean before and after. Free bytes 14,808,985,600 → 14,730,760,192. Host PID/PGID 11178, estimate 180 s, independent process-group kill deadline 355 s, managed Chrome separate. Host exited 0 after SIGUSR2; 145.813 s between hash records. No retry, rebuild, publication or deployment.
