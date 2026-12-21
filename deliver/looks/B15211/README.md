# O · Local package inspection · December 20, 2026

MEASURED locally on the unpublished candidate. This is not a release, live-address test, headset session, or QA gauntlet pass.

## Input and build

Clean commit `51cc0f74089e92aee776461e6fcd7aab741c9f4b`, tree `cb81ed15d3b496a100dc26964aa9d713e6109cf6`, from lead/join-b15209. The approved Git tree was `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`. The whole directory was copied with cp -a to out/work/B15211/approved. All 15 manifest checks passed on the external copy; VRPOKER_REFERENCE_COPY pointed there.

Node v20.20.2, npm 10.8.2. A full clone was stopped to preserve disk space. Its cleanup also removed a concurrent empty checkout, so the measured run used a fresh sparse checkout. `npm ci` added 123 packages and reported no vulnerabilities. The first build stopped on seven unresolved imports: five actor JSON files were absent from the sparse selection. Adding the actor inputs caused Git to prune ignored scratch files, so the second invocation stopped at reference verification. After recopying and verifying, the third invocation of `npm run build:play` completed in 22.6 seconds at 7:24:51 PM MT, without product or test edits. See [stamp](dist.stamp.json), [build record](build.json) and [log](build.log).

## Exact static folder

Only `out/work/play/site`, 124 regular files, no symlinks, 143,838,343 bytes. The [manifest](site.tsv) is sorted by relative path with byte lengths and SHA-256. Its own SHA-256 is `e8b5dbdc6d7a660208ceeb777d1bfc84dfb506c15951bac599d26891795ba3cf`.

| Item | SHA-256 |
| --- | --- |
| Repository siteHash (path, newline, bytes for each sorted file) | `378bfbfde7118bc53dafba58ed3010da7c6cef3d002048bb6b69d92fc7aa1e9d` |
| index.html (9,483 bytes) | `0fa39e1d5efa7ddd75b1e847b80f56c0efb637955aa39fc36a1c5876351cd483` |
| assets/index-BPJHSHGy.js (1,010,541 bytes) | `4fcc9cdecf5340a083d1ab2990146f138ce60e7e05f2284c8b651e08bf1adebe` |

`npm run hostcheck -- --strict --skip-build --dist out/work/play/site --record out/work/B15211/hostcheck.json` passed 14/14 at 7:25:09 PM MT. The [record](hostcheck.json) says cleanBuild false because this check intentionally did not rebuild. The Sit down button and still took 26 files (7,423,729 bytes, 0.512 seconds); readiness took 97 files (70,488,537 bytes, about 9.3 seconds). No outside or missing requests. Local top-level xr-spatial-tracking was allowed. Live page and physical Quest UNKNOWN.

## Local visitor

Started at 7:25:12 PM MT using the stock tools/hostcheck.mjs serve helper on the absolute staged folder, without a transform. Command: `node tools/visitor.mjs --address http://127.0.0.1:39301/ --seed 2 --every 108 --again --storage-refused --out out/work/B15211/guest`. This is a software browser using stepped ticks and normal input events, not a frame-rate measurement. The storage-denied option simulates unavailable storage. No move injection or state edits.

The [opening log](opening.log) reports first view at 9 seconds and seating at 21.8 seconds. The [first view](first.jpg) and [seat](seated.jpg) are full-frame encodes of first.png and seated.png, using ImageMagick `convert INPUT -resize "1280x720>" -quality 89 OUTPUT`. At world tick 12 in [state.before.json](state.before.json), night 1, each seat has $200 with nothing in the pot. The opening alone does not establish a hand result.

The [mouse-hand trace](mouse.log) reports the ante at 3930 (one stack, stack.You.14, across the line), a check by knocking with Space at 5008, then standing pat at 5943 by holding the fan and using Space with the free hand. Ticks are observations, not shutter times. [Ante](ante.jpg) is pictures/p00008.png and [draw](draw.jpg) is pictures/p00014.png, encoded as above. No cards were traded in this draw.

At 7021 the visitor checked with Space after the draw. The first call at 8367 carried four stacks (.12, .13, .10 and .11) past the line. The full-frame prompts are [“Forty to you.”](forty.jpg) from p00019 and [“Twenty to you.”](twenty.jpg) from p00028.

At 9181 two more stacks (.8 and .9) crossed the line. At 9714 the visitor turned the cards with F and laid them on the felt. The [showdown log](showdown.log) and [hand](show.jpg) (p00033), [“Straight.”](straight.jpg) (p00036), [“Vince takes it.”](winner.jpg) (p00038) and [payout motion](payout.jpg) (p00045) record that sequence. The money check uses game balances rather than a count of pictured bills.

## Result

PASS locally. [Job 15419](visitor.log) finished at 7:45:23 PM MT, exit 0. [Visitor record](visitor.json): HTTP 200, nine pointer downs on the canvas, Space, F, W, H and L; no direct move keys. Vince won 22 stacks ($220) with an eight-high straight against Sal’s jacks and sevens and the guest’s king high. The guest put in $10 + $40 + $20.

At tick 11114 [hand two](end.jpg) awaited Donnie’s ante. [State after](state.after.json): Donnie $190 + guest $130 + Vince $350 + Sal $130 + pot $0 = $800, matching the opening. At 11296 W then H opened [watch Help](help.jpg). Holding L for 2.2 seconds led to [Sit down](left.jpg) at 12058 after 540 farewell ticks. The [same page](again.jpg) seated night 2, Donnie E3.04 after five ticks. After a [reload](reloaded.jpg), the visitor seated night 1, Sal E1.02 after 248 ticks. No storage writes or return faults.

No page errors, recorded console errors, missing local files or actor fallbacks. The page reported 23 stand-ins. This one visit did not exercise discarding or real headset controls. It did not measure public access or performance.

The loopback server observed 98 distinct requested files. The whole siteHash remained unchanged and the independently read [after manifest](site.after.tsv) is byte-for-byte identical to [the original](site.tsv). [JPEG inventory](jpg.tsv) gives file, bytes, SHA-256 and Git blob ID for each of 15 full-frame 1280×720 stills. The final five use the same source basenames as the visitor PNGs and the same conversion as above.
