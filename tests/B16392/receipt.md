# B16392 — the Vince sweep does not establish a missed cut

**Stop: no gameplay edit.** The metal could touch the uncut hair on nine adjusted-grip samples, but a miss is possible on every one. The first grip actually earned a cut despite metal missing both base hair meshes on all archived samples. A wider gate or a trigger based solely on tooth midpoint and ellipsoid would not be justified. The baseline remains red; this evidence branch is not for joining.

## Comparison of archived poses

Both records come from [B16387](https://github.com/BrandonChurch93/VR-Poker/tree/79a87013813177de654c4644f44a01a27e2e6125/tests/B16387), never replayed here. [archive.ts](archive.ts) preserves tick, head-local held centre and head-local cutting face midpoint for every logged pose, 1149–1201. Source log SHA-256 values appear at the top of [enclosure.log](enclosure.log). Distances below are to the **midpoint**, not minimum box gaps.

| Pickup | Tier | Miss for every roll | Roll-dependent | Hit for every roll | Closest midpoint |
|---|---|---:|---:|---:|---:|
| −88° | [rough](enclosure.log#L89) | 53 | 0 | 0 | 35.114 mm (1177) |
| −88° | [film](enclosure.log#L202) | 53 | 0 | 0 | 33.627 mm (1177) |
| −125° | [rough](enclosure.log#L143) | 44 | 9 | 0 | 4.794 mm (1179) |
| −125° | [film](enclosure.log#L256) | 44 | 9 | 0 | 3.804 mm (1179) |

At −88° the stock game accepted painted centre cell 7:6 at tick 1173, marked strip 2, played clip.cut and cued Vince's G5.06. At that tick the two midpoint gaps were 35.278 and 33.823 mm; **all** rolls of the metal box missed. At −125° there was no event, mark or reaction. The centre stayed outside its padded gate even though the midpoint was in the painted bare ellipsoid for 1168–1181. Only 1171–1179 admit any possible metal contact with base hair in both tiers. At 1175, of 360 one-degree bins, rough had 294 entirely excluded, 61 entirely hitting and 5 unresolved; film had 279, 77 and 4 respectively. These are geometric bounds, not probabilities.

## What the geometry tests

[enclosure.test.ts](enclosure.test.ts) loads the pinned rough and film Tripo head files in the model's head-root frame, subtracts middleOwn and takes every triangle with any vertex tagged part 6, including mixed boundaries. Rough has 2,493 such triangles (179 mixed), film 11,062 (283 mixed). Mixed triangles count against a miss, never for a definite hair hit. No Y, strip or directional-paint filters here.

The two archived points specify the rotated centre-to-face vector, not roll about that vector. The box is the scaled 36 × 6 × 18 mm metal from [buildClippers](../../src/shop/props3d.ts#L640-L651) at 170/103 scale. Screen by the exact corner radius from the midpoint and forward support along that vector. For the rest, rotate each triangle into the metal frame at each interval centre. Expand and shrink the box by twice the maximum corner distance from the roll axis times sine of a quarter interval width, plus 1 µm. This bounds every point's rotation over half an interval. Missing the outer box excludes the interval; meeting the inner box on a pure hair triangle proves contact throughout. Bisect ambiguous intervals four times to 1/16°. Each uncertain tick has actual intersecting sample rolls as well as excluded rolls. Angles are relative to the shortest alignment of the two axes, not recorded wrist angles.

These are base mesh, discrete tick comparisons. Neither the head's per-tick roll relative to the metal nor the 68 facial morph weights were archived. Maximum single-target displacement over included triangle vertices is 5.16 mm rough and 5.14 mm film, not a combined deformation bound. The sweep does not specify a unique fully deformed render; no visual, between-tick, headset or playback claim.

## Execution and red evidence

Pinned 457cd2e72cf32e5102dbb8ace374dcd413c9cbea, tree 3d2bb1deda5154073a3c56e7b04dec0497fb7c5d. All three starts used on Dec 21 2026 MST. Reference verification used 15/15 copies outside approved; no render or install.

1. [Setup](setup.log) 05:53:05 start, 300/600 s estimate/cap, 9656135680 free bytes. Correct pin and reference checks; redundant --no-cone option on sparse-checkout add failed, exit 129, no trailing timestamp.
2. [Baseline](baseline.log) 05:53:52–54:08, 540/1080 s, 9656209408 before asset recovery, 9642672128/9642713088 before test/type. Added both head paths to the sparse checkout and verified blob hashes. Three failures, seven passes, type 0. The inner-ray and ball proof found no forced contact on either firm patch; an assumed roll is diagnostic only. A separate shop-step fixture using the archived local midpoint direction failed to earn a cut, while outside, skin, off, standing, retreating, missing pose and unsettled controls stayed silent.
3. [Enclosure](enclosure.log) 05:54:55–55:10, 300/600 s, 9642545152/9642504192 before test/type. Two geometry accounting checks passed, type 0. The original baseline and its assertions are intact. No further gameplay checks after the geometry gate failed.
