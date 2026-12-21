# B15878 · Moving brush, not a resting pat

Base c7f4b039e2b661ffdcb3a797b995fc372c842384. Only production change: [src/shop/hears.ts](https://github.com/BrandonChurch93/VR-Poker/commit/1c746ca069836710795a4ab327fdd18614c057d5), blob 242599564fe4b7ba0b1c2bd8b6756763ecbeb534 → a447d7033e49b451d5c525f98609f06c16ea4856. History review found no earlier moving release across the height threshold. The older man-contact/first, shop.touch-again, shop.touch-controls and shop.touch-kept tests involve rest, drift, withdrawal or repeat landings. shop.closed-return and shop.glass-anchor concern tracking/grabs and the glass. None rerun.

Same observer and command both starts, December 21 2026 UTC, 25 s estimate / 50 s hard. SHA256 brush.test.ts 240a358fa9322216401e0bb63e4870377b50bcbcb10c9605e6d698d27fadea1f, isolated.config.ts 20bfe177f5c57e54ac4980cf45f4f5862a650ec2ec2c9a5704f3d8627db57fd0.

    NO_COLOR=1 timeout -k 1 50 npm test -- --config tests/B15878/isolated.config.ts tests/B15878/brush.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

- 07:38:00.512 · 16be17927b9e08d72aa203b2dd5c9f55b4ffac54 · 6.309 s exit 1. Two wrong actions/events/sounds and two controls passed. 17493143552 bytes free before and after.
- 07:38:56.825 · 1c746ca069836710795a4ab327fdd18614c057d5 · 6.411 s exit 0. Four passed. 17493057536 bytes free before and after.

Live makeSystems and createEngine, seed 2, player by hands, no stand-ins. One read-only observer immediately before shop, no world writes. Each fresh run supplies only an open tracked right wrist stroke via input, with left hand at rest. At 60 Hz, only ticks 93–96 inside the drawn Donnie ellipsoid enlarged by 85 mm. No grip, tracking recovery, recent throw, blockedBy or carried glass within 200 mm on observed path. All speeds on ticks 92–97 strictly between 0.1 and 2 m/s. One touch and one sound at tick 97, shop dispatch 97, given tick 98.

Local y in mm. r is normalized radius, boundary r=1. Geometry was the same both runs. u is the fraction of the 96→97 interval at exit: linear wrist, center and axes lengths, spherical quaternion interpolation, 32 increasing-radius probes then 45 bisections. Hair = hair_ruffle.Donnie / hands.hair.donnie / hair.ruffle; pat = pat.Donnie / hands.pat.donnie / hit.pat.

| Entry aim | t96 y / r | t97 y / r | u / exit y | Before → after |
|---:|---:|---:|---:|---|
| 80 | 58.999981 / 0.984353 | 40.999993 / 1.051478 | 0.241049 / 54.661102 | pat → hair |
| 20 | 40.999981 / 0.984167 | 58.999993 / 1.050915 | 0.241016 / 45.338271 | hair → pat |
| 20 | 58.999981 / 0.984353 | 77.999993 / 1.050088 | 0.241948 / 63.596991 | hair → hair |
| 80 | 40.999981 / 0.984167 | 21.999993 / 1.051849 | 0.241524 / 36.411029 | pat → pat |

Downstroke local wrist at 96: [0.16557215317020774, 0.05899998136105072, 0.12900625923824213] m. Upstroke: [0.16753239423421865, 0.040999981134682166, 0.1305336082848703] m. Both crossings precede the 50 mm height change. Controls enter the opposite zone, so remembering the first landing alone would fail.

The runtime uses the previous tick's last clean in-contact action for the same person and hand only. It does not continuously solve the boundary; strokes that cross 50 mm between samples before exiting may still be ambiguous. Direct target changes cancel the pending old landing. The witness covers Donnie's moving open brush, not a device, audio playback, other men, grabs, glass, jacket, blocking, rest or a direct target change.
