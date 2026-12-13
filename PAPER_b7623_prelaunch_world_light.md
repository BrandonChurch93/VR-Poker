# B7623 — World Light Builder Pre-Launch Paper (Pushed BEFORE Launch)

- **Base commit**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`origin/agent/whole-game-upper`)
- **Script pushed as it will run**: `scratch/world_light_b7623/run_b7623.mjs` (copied verbatim to `/dev/shm/b7623_tree/run_b7623.mjs` to launch under `timeout 188`).
- **Served tree**: `/dev/shm/b7623_tree` — exact copy of `07307998`'s `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `src/`, `config/`, and `tools/lib/`. Zero files edited under `src`, `config`, or `tests`.
- **`node_modules` and `public/assets`**: symlinked from `/home/user/workspace/VR-Poker/node_modules` and `/home/user/workspace/VR-Poker/public` (local commit `9724e903`). `package.json` is byte-for-byte identical to `07307998`; zero install or package fetch needed.
- **File read from another branch**: `scratch/men_builder/b6036/stills3.b7581.mjs` (blob `cbbe48dc85fee2923f87082a4cef8b81d98354b9`) from `scratch/men_builder-holds` commit `8c23522c01fe0e85c70ab7c4e5d1f70963adaa81` (used for the exact camera/step/caption sequence; no file copied verbatim).
- **Donnie rough GLB hash check (MEASURED)**: `public/assets/men/donnie-body.rough.glb` local=`1d932e15f53e7a9dcc0123b4de949c7e467d1a6e` vs 07307998=`1d932e15f53e7a9dcc0123b4de949c7e467d1a6e` (MATCH); `public/assets/men/donnie-head.rough.glb` local=`f233a81f8c031ed720a31f012683bf6abed9f39f` vs 07307998=`f233a81f8c031ed720a31f012683bf6abed9f39f` (MATCH). Other heads/assets below differ from `07307998`, so the reading is on Donnie's two hands alone.

## Forecast (RECKONED, before launch)

### Timing & Resources
- **Seconds**: low **`95 s`**, high **`150 s`** (`<= 160 s`, so `timeout 188` = `1.25 * 150 s`). Breakdown: Vite + Chromium launch `3–6 s`, `over_base` `35–48 s`, `over_changed` `24–38 s`, `v1_base` `16–26 s`, `v1_changed` `16–26 s`, PIL analysis + teardown `2–4 s`.
- **Memory**: before **`~7,150 MB`**, least **`~5,200 MB`** (stops if `< 1,600 MB` RAM or `< 1,000 MB` `/`).

### View 1: Donnie's over still (`2720x1530`, `night.first`, seed `1987`, tick `38,936`, eye `(0.17, 0.93, 0.12) -> (0.385, 0.785, 0.010)` fov `50`)
- `over_R` `(1080, 300, 1380, 560)` as-is: sRGB **`(149, 82, 54)`** (±4)
- `over_L` `(2360, 330, 2600, 450)` as-is: sRGB **`(239, 154, 125)`** (±4)
- Linear L/R ratio as-is: **`(2.88, 4.00, 5.88)`** (±0.15)
- `over_R` changed: sRGB **`(162, 92, 62)`** (±12)
- `over_L` changed: sRGB **`(175, 118, 86)`** (±18)
- Linear L/R ratio changed: **`(1.18, 1.70, 1.95)`** (±0.35)
- Diff px outside Donnie's two hands (`[600,150,1650,950]` & `[1850,150,2720,950]`): **`0`**

### View 2: `room.v1` at tick 33 (`1280x720`, `hand.before-draw`, seed `1987`)
- `donnie_R_hand` `gameBox` `(852, 446, 878, 465)` as-is: sRGB **`(154, 101, 74)`** (±8)
- `donnie_L_hand` `gameBox` `(912, 482, 954, 505)` as-is: sRGB **`(179, 117, 93)`** (±8)
- Linear L/R ratio as-is: **`(1.38, 1.37, 1.63)`** (±0.20)
- `donnie_R_hand` `gameBox` changed: sRGB **`(162, 108, 79)`** (±12)
- `donnie_L_hand` `gameBox` changed: sRGB **`(135, 98, 72)`** (±15)
- Linear L/R ratio changed: **`(0.67, 0.81, 0.82)`** (±0.22)
- Skin-cut fallback rule (`YOUR boxes`, used only if `gameBox` misses hand skin): single mask defined on `v1_base` by `R > 95 and R - G > 20 and R - B > 25` inside `[820, 430, 895, 480]` (R) and `[895, 465, 970, 520]` (L), applied identically to `v1_base` and `v1_changed`.
- Diff px outside Donnie's two hands (`[820, 430, 975, 525]`): **`0`**

## Files in `public/` not matching `07307998` by blob hash (66 files; from local `9724e903`)

- `public/assets/men/sal-body.rough.glb`: served=`fbd86d7b53d29be625f96201cfcd22cf16ac0e55` vs `07307998`=`b0e8492d3daf48e93a7a797ca216e535fb0501ab`
- `public/assets/men/sal-head.film.glb`: served=`ede9e074211f33a15ef114bb7e39dc05188742c8` vs `07307998`=`b069756197ec8d64b9c097c6580904c717657c3b`
- `public/assets/men/sal-head.rough.glb`: served=`8a93a4934f0723793adcfdc64c019d06beb2f677` vs `07307998`=`f7e0655d1d6983b9ea745dc621edba57651bef6f`
- `public/assets/men/vince-head.film.glb`: served=`94558afbf774f928ff3dd7c8580fb84fd8870e75` vs `07307998`=`4bcaaff2541e780a61e9c549424e8c0e0a355568`
- `public/assets/men/vince-head.rough.glb`: served=`f12b7c71fd5d14497e5e1860820c6b5556cd1e00` vs `07307998`=`b8de1b3f95d5de4ba7b3567688b892013957f8fc`
- `public/assets/ui/portrait-sal.png`: served=`d8a8042db5db597838ccf0caa4e6c7e9a64e895b` vs `07307998`=`21425bdb0ee3422085265f5e9cae4c9f3f05522d`
- `public/assets/ui/portrait-vince.png`: served=`04269f71f140bfdb91231c3f59553ee3b6ae87ac` vs `07307998`=`3dc7a703b5d78f6e294c9ea627880ca104352ab2`
- `public/assets/ui/portraits.json`: served=`8430ddc34047797a3faf96ef586eee797ed55559` vs `07307998`=`1d9b133c44de9a4d1e37161d2202e2db00380cce`
- `public/audio/manifest.json`: served=`e4b5fe6f17865cfc12e9bca1bd15c35d8faaffa0` vs `07307998`=`48219cb8271a9cbd58860769acc8e16d03320886`
- `public/audio/mp3/sfx/rocket.launch.1.mp3`: served=`MISSING` vs `07307998`=`3e817980efbb786996085f01faa919ae3be567df`
- `public/audio/mp3/sfx/table.fingertap.mp3`: served=`MISSING` vs `07307998`=`23423cf0db2da37613893b31ad125e50bf374b99`
- `public/audio/mp3/voice/D2.r02.json`: served=`MISSING` vs `07307998`=`357547d873e60d1b2fd736f6e85cd54aba0b3b8a`
- `public/audio/mp3/voice/D2.r02.mp3`: served=`MISSING` vs `07307998`=`5907c6c9a76c3f1d15344a9fb54262e8fd2ebdb0`
- `public/audio/mp3/voice/F1.01.json`: served=`MISSING` vs `07307998`=`a0b2f1533512ee20e7b9d91b8c32bec48f1235a7`
- `public/audio/mp3/voice/F1.01.mp3`: served=`MISSING` vs `07307998`=`fcb609145473afea38a66ac6fc79db5ffe470bd4`
- `public/audio/mp3/voice/F1.02.json`: served=`MISSING` vs `07307998`=`b79333c7a066993b0e546c5af6f2624fe0771511`
- `public/audio/mp3/voice/F1.02.mp3`: served=`MISSING` vs `07307998`=`7db973549ac89d0d4f6c2612d7f9517728be1e78`
- `public/audio/mp3/voice/F1.05.json`: served=`MISSING` vs `07307998`=`f2196671d444cf251b1595da79756643d9a685a7`
- `public/audio/mp3/voice/F1.05.mp3`: served=`MISSING` vs `07307998`=`800df72d160f91e56215d32318722b2c4de8d80d`
- `public/audio/mp3/voice/F1.06.json`: served=`MISSING` vs `07307998`=`e5d6ffcf3e9ef5d3bf64a0d9dc3f299310a643d8`
- `public/audio/mp3/voice/F1.06.mp3`: served=`MISSING` vs `07307998`=`10f9a234702eb101af53f426a06d650f42c653b5`
- `public/audio/mp3/voice/F1.08.json`: served=`MISSING` vs `07307998`=`2eaf83a78fc2fcd2c4eea63f5ecb024d63c4731e`
- `public/audio/mp3/voice/F1.08.mp3`: served=`MISSING` vs `07307998`=`67251100e7ab5bebee686044d576f1a8833be673`
- `public/audio/mp3/voice/F1.16.json`: served=`MISSING` vs `07307998`=`28397957863a0491599c7f6c74e2edac9b787d1d`
- `public/audio/mp3/voice/F1.16.mp3`: served=`MISSING` vs `07307998`=`5ae0727af78db53c9c0338a2a1ffbc195a2f570d`
- `public/audio/mp3/voice/F1.45.json`: served=`MISSING` vs `07307998`=`b45d325754e4d63dc38b427147eeed594b069325`
- `public/audio/mp3/voice/F1.45.mp3`: served=`MISSING` vs `07307998`=`c4e1fecf39beff1045c3588b4ce0087662a01188`
- `public/audio/opus/sfx/rocket.launch.1.ogg`: served=`MISSING` vs `07307998`=`f301471fdf8bf664c69e180d02892e98b6572439`
- `public/audio/opus/sfx/table.fingertap.ogg`: served=`MISSING` vs `07307998`=`4f0c450555d1653e469f04ed541bef571a166d81`
- `public/audio/opus/voice/D2.r02.json`: served=`MISSING` vs `07307998`=`357547d873e60d1b2fd736f6e85cd54aba0b3b8a`
- `public/audio/opus/voice/D2.r02.ogg`: served=`MISSING` vs `07307998`=`08ad195492e5b6e31290376dd9966f0d91ef3d86`
- `public/audio/opus/voice/F1.01.json`: served=`MISSING` vs `07307998`=`a0b2f1533512ee20e7b9d91b8c32bec48f1235a7`
- `public/audio/opus/voice/F1.01.ogg`: served=`MISSING` vs `07307998`=`edcd9ff48744453b9a102b7bbeba9995a6ff6ca5`
- `public/audio/opus/voice/F1.02.json`: served=`MISSING` vs `07307998`=`b79333c7a066993b0e546c5af6f2624fe0771511`
- `public/audio/opus/voice/F1.02.ogg`: served=`MISSING` vs `07307998`=`80bffe2aefd563f65bc9fb96599bb1a8572b7181`
- `public/audio/opus/voice/F1.05.json`: served=`MISSING` vs `07307998`=`f2196671d444cf251b1595da79756643d9a685a7`
- `public/audio/opus/voice/F1.05.ogg`: served=`MISSING` vs `07307998`=`47becee42050fa2b60664ddf667d4a0e5d91de45`
- `public/audio/opus/voice/F1.06.json`: served=`MISSING` vs `07307998`=`e5d6ffcf3e9ef5d3bf64a0d9dc3f299310a643d8`
- `public/audio/opus/voice/F1.06.ogg`: served=`MISSING` vs `07307998`=`31b3ae4422e33fddda61e3e6924cbbbad99a8727`
- `public/audio/opus/voice/F1.08.json`: served=`MISSING` vs `07307998`=`2eaf83a78fc2fcd2c4eea63f5ecb024d63c4731e`
- `public/audio/opus/voice/F1.08.ogg`: served=`MISSING` vs `07307998`=`93bd6136e94eb4e469eb151355b0bb9498cbc065`
- `public/audio/opus/voice/F1.16.json`: served=`MISSING` vs `07307998`=`28397957863a0491599c7f6c74e2edac9b787d1d`
- `public/audio/opus/voice/F1.16.ogg`: served=`MISSING` vs `07307998`=`2ea7e00b6518a83a7e978a3a29255ab54930ceb0`
- `public/audio/opus/voice/F1.45.json`: served=`MISSING` vs `07307998`=`b45d325754e4d63dc38b427147eeed594b069325`
- `public/audio/opus/voice/F1.45.ogg`: served=`MISSING` vs `07307998`=`07cc1d3e53241e4624eb9dbbfcd58ad2d7ae5ce7`
- `public/baked/dartboard.256.webp`: served=`806047718d8ba35e85735e070a74d417553da5a0` vs `07307998`=`8ac577e30771308c438304e5819c3046c84d7758`
- `public/baked/dartboard.512.webp`: served=`c9a201432749fc41b226539941ad5eb6b8491d3f` vs `07307998`=`364d0eece4446c539725c83e994b43142045ceac`
- `public/faces/D2.r02.json`: served=`ae3a9037263f742f05d587b8d1c628d7f44c474e` vs `07307998`=`fda9f3beb29ce64b54f721b401faad8a1bd46040`
- `public/faces/D2.r04.json`: served=`0864488d6da3b2f9a48f291229c9d3964f31729b` vs `07307998`=`88ecc8ad05f2034fd6e38a4ea15914bf89bf3e7d`
- `public/faces/F1.01.json`: served=`80fb17d8d15efd774b5d17fe174a02afed82173e` vs `07307998`=`a1f66cfb02aff2b23c25ad15a55943842860acbc`
- `public/faces/F1.02.json`: served=`b4e310060322de1612cfc046a268fe0791db41ed` vs `07307998`=`fd73bcdd2be93e16ea2023e42f2eb7920df181f6`
- `public/faces/F1.05.json`: served=`cbd00168d5b9c7fefdb3d9851d571b72a9d03d14` vs `07307998`=`6029827c592b0473bd9abbb154c85dbb66476a0b`
- `public/faces/F1.06.json`: served=`d9d5527a226a0964c29322636574fab1d6794df0` vs `07307998`=`7b78e4d817e06ef70637610d15ab309b613280e1`
- `public/faces/F1.08.json`: served=`49a646fa468e158401cfdaef3920fcd6d4c7ecd6` vs `07307998`=`9d6b46a8ed9bcb125d31cc0aef534284b1c602cd`
- `public/faces/F1.16.json`: served=`67cf432d823aeb6e1ad7cf4392276066e351f6a7` vs `07307998`=`1cd4fbb38e840a9c17acb1832eb4572c20460354`
- `public/faces/F1.17.json`: served=`ea7bf8c41adad78b2d52d4913d467caeb9e27d71` vs `07307998`=`85b2d9fcb3d8b46904c83890c0b23d2536307a21`
- `public/faces/F1.45.json`: served=`38728f93b15eefbae217a87e96c67c2268708fa7` vs `07307998`=`297835726876fc1c819b186a118768bc8d7b3610`
- `public/faces/index.json`: served=`cc35db8ad354af52ec0305a3e9bd88f93464292b` vs `07307998`=`c112af69fa8ab572010b72f50e108b9c475dc6db`
- `public/models/hands/build.film.json`: served=`9fecf7001360ccdce3cba879b83c1c8e6f593e9d` vs `07307998`=`9f724c96f7b72dfd3b6587793ce2c126d15e6a13`
- `public/models/hands/build.rough.json`: served=`007203d842608f82f01983004d375ba98c33e504` vs `07307998`=`ecc7c51a481c26fd10c6e1213c4cb68b63142441`
- `public/models/hands/left-hand.film.glb`: served=`43d849021f46cef44691f9d84c9086d38c66eac7` vs `07307998`=`98b1d84246122efc3550049bf74e0f6dd01c21d9`
- `public/models/hands/left-hand.rough.glb`: served=`4f0951610f10804601c2405b42ff24c6331e0ce3` vs `07307998`=`3833d2909a439258ce09b07e423d8a50ce0a6e1a`
- `public/models/hands/right-hand.film.glb`: served=`bed921c4b5fc74a1628e1e51b5793ac415b24d9e` vs `07307998`=`2169d25b06ca99f5d91c69ae51794f2f144cb0f6`
- `public/models/hands/right-hand.rough.glb`: served=`bde276295e49e321f0809246c0568452c4ec03b1` vs `07307998`=`01b12f8ae2e6e88897345c3679c87660a29b3a7f`
- `public/models/table/table_props.film.glb`: served=`d3b07e7d456686209c25d1b508b33613e651a8cf` vs `07307998`=`3b1521aa4d362c8078caa9c8719c4ae05522102d`
- `public/models/table/table_props.rough.glb`: served=`59d36765aa813cfcc9927c055bc838bd299629a4` vs `07307998`=`6592637a32d169cff524eae190a887a390df6cbc`
