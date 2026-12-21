# B16850 · Seated tonic, through hand two

Yes for this route. The central man's bald crown becomes covered with dark hair and stays covered through the next ante and shuffle. The live game accepted the player's ante and fold in each hand. This is rough-tier visual evidence, not an art verdict, proof of natural human timing, or a headset test.

## Reproduce

Clean recording commit `59baea79554fc804081468456d4f1da652eec85f` on game base `955273a9832406cf65a41f410c07c4dd4d153f99`. Use the repo dependencies, browser, shipped public files and verified detached reference setup. No file under the approved originals is an input to either script. The project preflight materializes verified copies by Git object ID. From the root with a fresh output directory outside the repository:

```sh
d=$(mktemp -d)
export d VRPOKER_AGENT=B16850
timeout 360 bash -c 'node_modules/.bin/tsx tests/B16850/record.ts "$d" && node tests/B16850/replay.mjs "$d"'
for f in before contact reply ante; do
  convert "$d/$f.png" -sampling-factor 4:2:0 -quality 81 "$d/B16850-$f.jpg"
done
sha256sum "$d"/B16850-*.jpg
```

Dec 21, 2026, 11:13–11:14 AM MT. One start, 84.378 s vs 180 s estimate / 360 s stop, 17 GiB free before launch. Node 20.20.2, Chrome for Testing 159.0.8154.6, SwiftShader, frozen code hash `f36ddfbd2a211364ffb4cfd799ca4d8937f42dc76b79e3adeaabd73a1b5e787b`. The ordinary openPage build, not a direct development import, served the capture from local files. No recorded missing requests or console errors. All three actors reported built with rough bodies and heads, no fallback. The parts register still reports 23 stand-ins.

## What the inputs establish

One night.first live night, seed 877, autoplay off; sound list read (635 timed lines of 657). Mouse source events aim at projected controls and visible targets, including tracking Sal's head programmatically. These are engine mouse/keyboard inputs, not OS or browser dispatch. The player picks up the card, orders tonic, grips and opens it, orders hairspray with the other hand to bring Sal close, uses the bottle, withdraws promptly and lets go. No gag trigger, supplied deck, pose write, or hair change by the test. This depends on the second order; it says nothing about reaching Sal at rest.

- Tonic delivered 5035, opened 5494. Bald through world tick 6412. Splash and growth events at game tick 6433; G5.13 at 6445; second order delivered 6492.
- A paid $10 at 6660. X folded with a free check at 7620. First hand ended 11092. Second started 11212. A paid $10 at 11370. X folded facing $10 at 12420. Every step after growth through that fold retained the new hair.
- The event list records money.push from seat:You at 11370 and cards.riffle from seat:Sal at 11432. Chrome decoded the scheduled MP3 variants below. Nonzero sample peaks and positive scheduled gains do not prove audible mix, sync at a speaker, or subjective quality.

| Cue | Tick | Take index | Gain | First-channel absolute peak |
|---|---:|---:|---:|---:|
| tonic.open | 5494 | 0 | .9211 | .24135 |
| tonic.splash | 6433 | 1 | .985265 | .18015 |
| tonic.grow | 6433 | 1 | 1 | .03747 |
| cards.deal | 12227 | 4 | .340525 | .18161 |
| money.push | 12404 | 1 | .150054 | .25934 |

## Image record

Each saved window contains nine consecutive world states (eight ticks), with the real event history and sound counts. The recording API loads each window and draws the last frame via still("eyes", 4). World tick is the state after processing the preceding event tick. Native color 1280×720, rough, no crops or overlays. Working JPEGs produced by the replay are Q88; the four transport copies were encoded directly from PNG at Q81 as above. Binaries remain outside Git.

| Name | World tick | Visual read | Original PNG SHA256 | Transport JPEG SHA256 |
|---|---:|---|---|---|
| before | 5996 | Bald crown, bottle held low at right. | 32222254e8fd7a036bbdcf46ba3133fe16b0f81da9abb65d429271669fedd260 | ec66ae40e11417324a75ce3c09569b9b0494dc7079d76a851a1b36f1902f0ffb |
| contact | 6434 | Raised bottle and forearm obscure part of Sal. Hair already visible; no clear liquid stream. | 6465febd7c4cb65f103e9e7cdf65edd7433962cdb9ec8ca9f96dda03fae12989 | aa55114a7a10bed503e12cf2c6f82aab3e11957b3f85c958972ab3755ce6a4f8 |
| reply | 6554 | Bottle released, full hair silhouette, Sal's hair reaction caption. | a1fd301cfdb7b825139e983a05fda71ff2d4af8d56ca64f48ccf9ad11c33a114 | 88e7afc93dc5005b03854ed4783e3b34fe9fd13109c50912f95bb11ebdbbdd3f |
| ante | 11411 | Second hand, money on felt. Full dark crown with angular fringe. | 20388b26feef8fbb80427c20bb580f3f9234105f36433ed224a283d416431a95 | b7c385c94ba47319cb4041e4bd97a3debfc4bda387e8902cf1fd5808d1a09aab |

The later shuffle view at 11521 also shows hair. The new hair looks more like a smooth cap than the other men's textured hair. The contact frame establishes the change in appearance, not a physically readable pour or a gradual growth animation.
