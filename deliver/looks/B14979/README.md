# B14979 · Caption portraits at the site mount

The clean player build at `6d551d2ac44f8d4ae5e4f8e38d0b3cd2fbd66ce5` (tree `5bbf65a2c3703d1b3c53b9f177efdf2954e4a3e2`) served the three original portrait PNGs at both mounts. This checks a local packaged desktop visit, not a deployment, headset run or art review.

## What was measured

`npm run build:play` produced the player site in `out/work/play/site`. For each mount a fresh browser opened a separate loopback HTTP server restricted to that mount, with no cache reuse, redirects or SPA fallback. Both opened with `?seed=1987`, waited for the enabled “Sit down” button, clicked it, then read the first placed, active caption while seated and took a screenshot. The tick field is the state observation before the screenshot, not a capture-mode frame number.

- `root.png` and `root.png.record.json`: mounted at `/`, Donnie E1.01 at tick 12.
- `nested.png` and `nested.png.record.json`: mounted at `/site/`, Donnie E1.01 at tick 8.

Both whole pictures show “There he is!” with the same portrait. Their SHA256 is `f9599ed525fa87820c01ee5b0f8999418cfd64e96987b57276936be4ac9e69e0`. Each record carries all 102 server requests through the capture, their statuses and response body sizes (78,056,668 bytes in total), and the three browser response hashes checked against `public/assets/ui`. Both runs had zero HTTP, request, console or page errors. The sorted paths, sizes and statuses match after stripping only the mount. No nested request escaped to `/assets/`.

| Path below the mount | HTTP | Body bytes | Browser and original SHA256 |
|---|---:|---:|---|
| assets/ui/portrait-sal.png | 200 | 388219 | `1a95584c3a06a314ff863a20b641f35688dcfbe5262de9a7530cf9acdbe8944c` |
| assets/ui/portrait-vince.png | 200 | 382941 | `4d74f0d36777b0be8041aeae3fc8f81493baf632c8e1567346d7931cc507865c` |
| assets/ui/portrait-donnie.png | 200 | 393428 | `e455acf759703cfc4611a83f8d1e90d509c2b45175f3dc383b245052104b6e33` |

## Why a face was still visible after the earlier nested 404s

This is a source trace of the earlier symptom, not a new fault injection. In parent `8dbc489c426a2e03a72cf280bca3b5bd2347cb0d`, `src/ui/words3d.ts:372–374` supplied host-root URLs even under `/site/`. A non-OK fetch leads to an Image request for the same URL, not a second asset (`words3d.ts:349–370`). When that too fails, the error handler resolves without populating the face map. The gate waits for completion, not success (`words3d.ts:376–378`, `src/ui/portraits-defer.ts:34–54`).

The caption then passes a null face (`words3d.ts:428–435`), so `src/ui/cards.ts:150` uses `speakerPortrait` from `src/ui/portraits.ts:243`. That is a locally generated fallback, not a successful load of Donnie’s PNG. Only the three URL literals changed in product code. The fallback and readiness logic remain in place. The successful visits above each made one fetch per portrait, with no second image requests.
