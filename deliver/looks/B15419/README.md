# Seven technical views on the B15421 join

A single managed T4 job produced seven named stock camera records and six distinct images. Sal and Room V1 have the same PNG digest: src/capture/views.ts:125 assigns sal.seat to room.v1. They are intentionally the same framing, not two independent visual witnesses. Use one for status. No visual scores, reference comparisons or approval are claimed.

## Capture and retrieval

- Clean regular build 819c604dc8f6cde9c6f0efa645888a668dcb7a0e, tree 338b16a41b4025f5ecf8045621307aed0d4cc5cf. Reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 matched, external whole-directory copy rechecked by blob IDs and 15 manifest SHA-256 hashes. Only the external copy fed the build. Unchanged dependency lock vs AA, npm run build once, 23.9 s. Worker independently checked 3917 paths, 285518954 bytes, exact build index, site digest and manifest digest in result.json.
- Started Dec 20 2026 at 20:53:53 MT, app ap-hWdwIlju5OPrtpsQIYuGzA, call fc-01MABBRDDTDTS2FSF757PC3ZVT. One T4, 2 CPU, 12 GiB, zero retries. Worker 65.170 s. First requested Sal view served as hardware check before remaining six: ANGLE NVIDIA Tesla T4 ES 3.2, 4641 calls and 106 programs. Each decoded native PNG checked for dimensions and variation after reread. No browser/transport errors or visual actor fallback. Sound stand-ins remain.
- Stock 2720×1530 film at 16 samples, 1920×1080 browser viewport, seed 1987. Six hand.before-draw views share one loaded take, frame 0 tick 4416. Shop uses a new page and one show.things take, frame 4 tick 8. The two take digests are in run.log and result.json. The B15383 companion at 0df86b377e23398af07b1ca18f50c3379d044967 supplied the view list and browser expression with the commit check updated for this join. Job and helper SHA-256 recorded in result.json.
- Private Volume vr-poker-b15419, folder /B15419/. Each original is stored there under its full original.file in result.json. Exact PNG byte counts and hashes are also in the corresponding .png.record.json. No native PNG was retrieved. Files below came from the existing call, verified by individual byte counts and SHA-256; every image and record digest was also checked against the result. The 2720×1530 review JPEGs measure 44.187–47.515 dB RGB PSNR, below 50 dB. The 1280×720 status copies are separately resized from the originals. Both sets are for review only.

## Returned files

| File | Bytes | SHA-256 | Git blob |
|---|---:|---|---|
| donnie.donnie.seat.s1987.f0.status.jpg | 285924 | a03fe2433c641d2b25d2d98554b0ed27319768cf4766fd5c454bbd927f37667d | 7b2a3ff780e66620e0c2677a4395d1126896586a |
| hands.hands.seat.s1987.f0.status.jpg | 351024 | 5306d78cbbd22e315ebcf73f6a1c0f0919028f46c5c89a380f97ad727e59fb81 | aafdffcfc43278493272990a48c9c6b4d58c9ec8 |
| room.room.v1.s1987.f0.status.jpg | 336017 | 99e2ec9f26fe1289882b2157abfd173b09719abd67e2abe981256bd2fe1c0547 | 1973a4ae57c7bef7d36458ccc1ec412d1735b747 |
| sal.sal.seat.s1987.f0.status.jpg | 336017 | 99e2ec9f26fe1289882b2157abfd173b09719abd67e2abe981256bd2fe1c0547 | 1973a4ae57c7bef7d36458ccc1ec412d1735b747 |
| shop.shop.things.s1987.f4.status.jpg | 314154 | 9d8ff86c727d4c4ffbf977f5897c033be906ea02660a056618a67c9662f6bb9f | be99212f8e34bc2715537d52b60d66f7758e9505 |
| table.table.top.s1987.f0.status.jpg | 237337 | 595f655e6b1d551a3ef649cc83981e692db2ef4df1edab60b9c7ad8ec5c36324 | 61e65d70f38442fe6ba8b48162a2fc8c48332651 |
| vince.vince.seat.s1987.f0.status.jpg | 234906 | 8a25909e3452c06793e54c319b407e3caccbe72d8863412ce185f92efcb82e26 | 3f04b6df8bf6ec278462e61d0b67586d38d62bce |
| donnie.donnie.seat.s1987.f0.review.jpg | 1060418 | 1261dc47afb80ad4c6def6f095cbf7a5f7381706dbc7c98794dfd5dc7b944d8a | a192365dd4830355a8029a231ea6c71ed7152503 |
| hands.hands.seat.s1987.f0.review.jpg | 1251412 | a10c7f8187f425a5c93b585943fb21317e767d3225c1dd45909aea02c19a2aa8 | 1c8456aa15ee040ba092f9735e02e2ef1c42ff19 |
| room.room.v1.s1987.f0.review.jpg | 1187919 | 7350874d67fef6bc81cf5c03f79e5bf4c6ace125e71d4f9648d99127324fc500 | a5fa7c81a00e477748bbdf137b28423d2dc6c929 |
| sal.sal.seat.s1987.f0.review.jpg | 1187919 | 7350874d67fef6bc81cf5c03f79e5bf4c6ace125e71d4f9648d99127324fc500 | a5fa7c81a00e477748bbdf137b28423d2dc6c929 |
| shop.shop.things.s1987.f4.review.jpg | 1109300 | c5f4c89fa2970525bcebcebf3f02074face1842fe32c8911fbf566902dc295a3 | b996cbd2ae44a1b05d8ba348ab27d2c3cfd5649c |
| table.table.top.s1987.f0.review.jpg | 812890 | c99daeab53ed48c37b51258f65d498fb8ae61a27f943a28103e58f06c7d6bd63 | 799a397e575015bbcda64e5bbcdd4e53a51c0825 |
| vince.vince.seat.s1987.f0.review.jpg | 881951 | 291bc9012246b5be36324ba052fdecb6fdcdbbfc5a2fbd5af1388ceadf8a8fc6 | 8f840dc27b1f38d8ca580fbd02ddacd05117be69 |
| checkpoint.json | 14250 | 4b93a44ddb3783f97d52df78d25c495757b109f9086ef21c6dfaba79b35db626 | 3bc5f65ab68ff05d3bdba18c9aef38b9b4114625 |
| donnie.donnie.seat.s1987.f0.png.record.json | 3900 | 2e367ea021ebc2b63576919af858b92f32c763471a7fa8137cde79d613019238 | 74354127fa8b3dc8d3470210cc098cf2321928c0 |
| hands.hands.seat.s1987.f0.png.record.json | 3894 | 49aab407cec8d2444e6a675ebfb0ffef37eacf9a998db40295e17cd4feb1d89e | 28dc241bac98d97b342c915abc34e2a2bcca08c8 |
| result.json | 14249 | 16afa7d5ca0aee43a42c52dadf0fe881e864be2e8b7d7781683bd842b07de59b | bd5f60b80bced1ef99c4f865ebe3e27b024f4343 |
| room.room.v1.s1987.f0.png.record.json | 3887 | dd2d9ab5d722e0332a6e7fe8c5deafafd6f8d791a436dfcabea8287cf0d0f2fd | 92dca88275c33cb54ad009d2190fb8178d113b78 |
| sal.sal.seat.s1987.f0.png.record.json | 3895 | e652c6c1c0aa3c36aec7d8f517da7f8b700d8ef32cd9fe681537c1a334f010fd | d06614d365330e77b1beba367c7b2f09afcc1fee |
| shop.shop.things.s1987.f4.png.record.json | 3868 | 195be0462cc9e68b9383f7563fd157c8ca3e476569db4d5d02ebbe18a86c49a6 | 1190695ec5316e8e595dfa87f4f99a97f7796a0a |
| table.table.top.s1987.f0.png.record.json | 3904 | f03ed6ecda71a84b63a49e3a64159b42b563ac0045155f30d45299ccad901da7 | 66858245dd86731aa608a0952529ba0e6ce03693 |
| vince.vince.seat.s1987.f0.png.record.json | 3909 | 08dc9a52446f3820881e29799783034c4ac751f3aa1b166eb201bf9a076b745b | 152e58986a1a07caf08c102e3166dd6793fb1256 |
| run.log | 1365 | 7841d975c7f3d88e3ecd1871d1243261723483f4af2e9927aa70218b89acdec2 | a8e938944be9e5c5ee269e9481865a2b3a144586 |
