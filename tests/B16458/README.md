# B16458 · Keep depth testing, resolve only color

The [candidate](https://github.com/BrandonChurch93/VR-Poker/commit/370ef7d2f346527cd11c04f9a7b754f790f3c8f7) removed the unused depth copy on the live rough path. All four sampled seated pictures were identical to the [baseline](https://github.com/BrandonChurch93/VR-Poker/commit/b05ea3a0a651027557329e3254484068d68bddc0) byte for byte. **No end-to-end speedup demonstrated.** The one timed pair points to the scene pass, not the resolve or final grade, as the place to investigate the multisecond frame cost.

## What changed

The installed super-three 0.185.0 defaults to depth on, stencil off and depth resolve on (src/core/RenderTarget.js:56–61). Its explicit WebGL2 resolve starts with COLOR_BUFFER_BIT and adds DEPTH_BUFFER_BIT if depth and depth resolution are enabled (src/renderers/webgl/WebGLTextures.js:2446–2510). This browser did not offer WEBGL_multisampled_render_to_texture. Other backends can use a different path. There was no stencil copy to remove.

The [stage](../../src/capture/api.ts#L195-L208) selects color-only resolution for live and its measurement probe. The [sampler](../../src/core/sampler.ts#L185-L225) still allocates multisample depth and changes only resolveDepthBuffer. The [next scene pass](../../src/core/sampler.ts#L295-L328) still clears with autoClear true. Three defaults autoClearDepth to true and passes that flag to clear. The grade reads the color texture, not resolved depth. No clear, geometry, material, color format, sample count, screen size, input, tick, sync or fence change.

Capture and autopilot keep the original resolve flag, including on rough. Film requests zero MSAA, disposing the multisampled target when changing to that path; changing back recreates it with the same per-stage option. The sampler default for other callers is unchanged. [Headset rendering](../../src/capture/api.ts#L548-L559) bypasses the sampler, whose targets are [released at XR entry](../../src/capture/api.ts#L1161-L1163). This is code inspection plus stock lifecycle tests, not a real headset session, browser tier switch, direct clear-mask trace, film render or separate capture-mode comparison.

## Pixel and GL checks

[Before](before.json) and [after](after.json) came from separate local live-mode pages, same Chrome desktop, explicit night.first, seed 1987 and 1280×720 eyes view. The stock test interface sat, stepped to each tick and drew stills sequentially in one task. These are deterministic picture checks, not a real-time visit. The rendered canvas excludes page HTML. The [tick 280 JPEG](seat-280.jpg) is a vertically flipped display copy from the candidate RGBA buffer; it was not used for comparison.

| Tick | Caption count | Calls / triangles, both | Bytes compared | Different |
|---|---:|---:|---:|---:|
| 0 | 0 | 84 / 179,144 | 3,686,400 | 0 |
| 48 | 1 | 85 / 179,154 | 3,686,400 | 0 |
| 120 | 1 | 85 / 179,154 | 3,686,400 | 0 |
| 280 | 1 | 85 / 179,154 | 3,686,400 | 0 |

Each frame had one full-size nearest blit. The real mask changed from 16640 (0x4100) to 16384 (0x4000). Both sides recorded 4 samples, 24 depth bits, zero stencil bits and depth testing enabled on the first draw to that target. Each had eight other offscreen calls, 75 or 76 multisampled calls, then one full-screen two-triangle grade. No reported GL error or context loss. All four direct cmp comparisons passed on bottom-up RGBA/UNSIGNED_BYTE reads, 14,745,600 bytes total per side. The raw reports include the independent SHA-256 digests.

## Where time went

One additional still of the current tick 280 in each existing session used EXT_disjoint_timer_query_webgl2. The [baseline query](before-query.json) and [candidate query](after-query.json) returned ready with no disjoint flag observed before or after, error 0, and 85 calls each. Raw ns arrays follow this order:

| GPU command interval | Before, ms | After, ms |
|---|---:|---:|
| First 4× target draw to immediately before blit | 3,312.887 | 3,400.848 |
| Blit call | 56.605 | 48.632 |
| After blit to immediately before the stock still readback | 11.681 | 16.983 |

These are elapsed command intervals in software WebGL, not CPU times or a physical GPU benchmark. The first interval omits the earlier offscreen pass and initial clear. The last includes target switching, the grade and intervening work. The query total was higher on the candidate. A single pair cannot establish that the smaller blit interval is repeatable. Roughly 98% of these measured intervals was spent between the first multisampled draw and the blit. Profile that pass next; do not infer that cutting depth resolution fixes live cadence.

## Receipt

Clean baseline tree 018d36113aa03717be992810f018bb3d658f8ad5 and clean candidate tree d0c593d02badb9c6099f01793dcdddc83039fadd, with the baseline as sole candidate parent. Same pinned dependencies, lock blob 311fe9aedbe1735f976057892739a223459a5644. Detached reference copy verified against tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 SHA-256 entries. VRPOKER_REFERENCE_COPY was set for stock commands. No original checkout. Same local VRP_SKIP_LOBBY_STILL=1 npm run build:play recipe, with only the prior clean baseline output reused; no extra still renderer or release claim. Same installed Three chunk drawing-C6HEnUcS.js, SHA-256 f2da43efd03945421c29d5c620ae77506f98c7dec919e66bb67de3d2528d707c.

[Raw candidate commands and outputs](checks.log) record successful npm run typecheck, 21/21 passing in six unmodified stock unit files, and successful local build. The [observer record](observer.md) contains the actual measurement and timer code. The extra 1×1 read in each normal row is the stock still's synchronization point; the full-size read is the observer. The desktop browser's accessibility snapshot timed out during the baseline synchronous draws; all files arrived without a restart.

Dec 21 2026 MT, three starts: setup/history from 07:15:54 (300/600 s estimate/ceiling), baseline 07:16:45–07:18:03 (90/180 s), candidate including checks 07:18:17–07:20:01 (180/360 s). Sample windows 07:17:06.597–07:17:21.585 and 07:19:17.403–07:19:32.437. Free space checks exceeded the 5 GiB reserve plus 5 GiB projection. One page at a time. Both servers were deliberately stopped after leaving their pages, not killed by a deadline. No deployment.
