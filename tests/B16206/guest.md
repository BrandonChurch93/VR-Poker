# B16206 • public desktop guest • 21 December 2026, MST (UTC−07:00)

One cold [VR Poker](https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg) visit in a fresh isolated sandbox (18 GiB available at 03:38:55). No sign-in, reload, direct app navigation or local build. The public viewer showed “Build your own” without an account prompt. This describes guest behavior, not a check of cookies or account state. The archive base is 04558ed0, not proof of hosted source.

## Public browser readings

In-frame Resource Timing: **HTTP 200 for each**. Columns are decoded body bytes and transfer bytes, not file hashes. The main script name and byte count match the intended release; the browser did not retain its body for an independent digest. No refetch. Pack 6 not observed in this sample. These transfers do not establish decoding, playback, synchronization or what anyone heard.

| Asset | Decoded | Transfer |
| --- | ---: | ---: |
| index-C_DRaMFB.js | 1048716 | 354311 |
| watch-seat-B_2UKQEN.js | 10492 | 4828 |
| baked/manifest.json | 2892 | 944 |
| audio/manifest.json | 410740 | 58597 |
| packs/manifest.json | 2035 | 869 |
| audio-index.1ed9ac90.json | 152870 | 34053 |
| audio-0.4b152eda.bin | 1606636 | 1606936 |
| audio-1.a97f341f.bin | 1096754 | 1097054 |
| audio-2.58815cdf.bin | 7290503 | 7290803 |
| audio-3.f3a21145.bin | 6344489 | 6344789 |
| audio-4.9d7c64c0.bin | 709139 | 709439 |
| audio-5.b5a218a3.bin | 4900840 | 4901140 |
| audio-7.804cc400.bin | 5856416 | 5856716 |

The embedded app's allow string was empty. Both outer and embedded documents reported xr-spatial-tracking disallowed via featurePolicy. In the frame navigator.xr existed but isSessionSupported("immersive-vr") rejected with SecurityError. Effective policy only; raw response headers unverified. No headset test.

## Directed play

Sit down enabled after loading. An accessibility click could not locate the nested button; one visible mouse click seated the guest. W raised the watch. At 03:40:25 a click aimed at a partially raised dial found the watch displaced in the following frame. At 03:40:51 a click targeted the stationary dial. A finger moved up toward the face. The first click alone cannot be credited with a successful tap.

Game-only JPEGs, 1240×696 CSS-pixel crop at (227,57). Times are capture readings, not keydown timestamps. SHA-256:

- 03:39:58.170 seat.jpg — “There he is!” — b91abf695f6c7002ee48271f8b99234e23dadc17ce31d760609d887dff38daf3
- 03:41:32.865 dial.jpg — raised watch, fingertip and second greeting — eb044e98a70ad6fdf81133c1e355c89540afcb46c3b4ba1641175f7514b2c8b8
- 03:41:50.663 help.jpg — How to play unfolded after the mouse taps; H was not used. Its ante rule is not a turn prompt — 26e46416b4bf0dc57ba418a4a8e52218c8717d9a4aaaab3ad536b3986c6f0c08
- 03:44:14.806 conversation.jpg — “The one with the money?” after the watch lowered — 9d76be2be8ae5b192383499c6759a35ad7265a3b54b6012044ed0d352aede924

## Follow-through in the same visit

At 03:42:44 Chrome Page.getPermissionsPolicyState identified the cause in both documents: xr-spatial-tracking allowed=false, locator.blockReason=Header, with the locator pointing to the outer viewer's frame in both cases. This is evidence of an outer viewer header block, not just an empty allow attribute. It does not identify the literal header value.

Comparing only the embedded document's host to the PRIVATE_HOSTS recognizer in src/ui/page/ownpage.ts at the archive base yielded recognized-as-private. No direct navigation was attempted.

One backquote at 03:42:13, followed by W at 03:42:24 after the finger withdrew, left the watch down and the game continuing. “The one with the money?” was visible by 03:44:00. A read-only sample of 12 consecutive animation-frame callback timestamps in the embedded document spanned 250849–289031 ms (11 intervals, 38.182 seconds; about 0.29 callbacks per second). This is the sandbox browser's observed cadence, not a game counter, a headset measurement or a prediction for another machine.

At 03:49:28 the welcome still showed “Sit! You're sitting, good.” No “You: ante” appeared in the observations. No blind A input. Payment, a deal and the next hand remain unverified, not failed.
