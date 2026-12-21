# B15229 — buying and using the boombox in O

One ordinary live desktop session reached a paid delivery, Play, Stop, Eject, reseat, release and a return to poker. These are game-state results, not a listening test or a visual sign-off on the cassette door.

## Session

- Private source 51cc0f74089e92aee776461e6fcd7aab741c9f4b. The staged site matched all 124 paths, sizes and hashes (143,838,343 bytes) in visitor manifest blob 367220b0e0b2cd5c6077e53dc5e4f983b3f0c231. The worker recomputed manifest SHA-256 e8b5dbdc6d7a660208ceeb777d1bfc84dfb506c15951bac599d26891795ba3cf and site digest 378bfbfde7118bc53dafba58ed3010da7c6cef3d002048bb6b69d92fc7aa1e9d.
- Managed app ap-llxWakWWZY6p3tkmuobEc1, call fc-01MAB7CK1RFE2V2NCDM3Z0K57F. Single Tesla T4, driver 620.70.10, Chromium 156.0.8078.159, ANGLE NVIDIA Tesla T4 OpenGL ES 3.2. No retries. First seated canvas at tick 15: rough tier, three built actors, 85 calls, red sample range 0–255, 31.5 ms readback and 34.7 ms JPEG capture. Those are capture costs, not frame times. The job logged finish at 146.079 seconds including waits and checkpoints. No context loss.
- Unmodified localhost release, seed 1987, night one. Normal seat click and projected pointer targets, native keyboard, no clock stepping. All 38 recorded input events trusted. This is scripted desktop play, not evidence of unaided discoverability or physical Quest performance.
- Server log: 100 responses at 200 and one 304. Both /lobby-still.png and /lobby-still.json returned 200. No HTTP errors, failed requests, page exceptions or console errors recorded. This does not establish the paths of errors in other runs.

## What happened

- With the player's ante pending, the other stacks had put $30 into the pot. Taps opened the house card, Fun and games and the boombox detail. The icon and purchase area are visible, but the hand partly covers tiny type. The $50 price is established by config/showcase.json (boombox) and the actual debit, not by clearly legible numerals in price.jpg.
- One Buy press (pointer down tick 4289) produced order bought.1 at tick 4323. The player's $200 became $150; stacks plus pot totaled $750, plus $50 spent for $800. Delivery registered at tick 4856. The unit rested at [0.352, 0.149, 0.86] on the floor. A look drag, E and mouse grab put that same ID in the right hand.
- T at 5503 started playback; T at 5690 stopped it. Shift+T at 5798 opened the door (true at 6095). T at 6201 closed it and restarted playback. The cabinet is visible at left, but its cassette faces away.
- The sound-event stream included tape.buttons, tape.donnie and tape.hiss, plus a tape.load play command at 6201. The audio manifest excludes tape.load after failed checks. A command is not a shipped recording or evidence that sound was heard.
- After release and A at tick 6695, tick 7602 showed five cards, pending You/turn, player $140 and pot $40. Both hands were empty, the box was back on the floor and playback state remained true. This session stopped there, not at showdown.

## Why the door was not visible

The [Eject picture](https://github.com/BrandonChurch93/VR-Poker/blob/36fb7488bcde0a40368af1b378a85c548e963906/deliver/looks/B15229/eject.jpg) shows a dark cabinet partly cropped on the left, behind the blue sleeve. The [desktop controls](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/src/hands/mouse-keys.json#L27-L30) say, “With the boombox, press F once to see the cassette door.” This session never pressed F. T and Shift+T operate the deck; [F turns the cassette toward the player](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/src/hands/sources/mouse.ts#L2114-L2129).

The following is a projection from recorded poses, not another run. The [look drag](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/src/hands/sources/mouse.ts#L6342-L6343) reached the [limits](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/src/hands/mouse-keys.json#L41-L42): 60° right, about 60.53° down including the initial line to the table. The [camera equations](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/src/hands/sources/mouse.ts#L833-L851) reproduce the recorded pre-lean pickup target at tick 5089: (717, 448) pixels.

At ticks 5494, 5603, 5788, 6095 and 6314 the same cabinet center projects to **(253, 283)** on the 1280×720 canvas, measured from upper left. The recorded rotation maps the local cassette axis +Z to approximately (−0.139, 0, −0.990), away from the player. The open and shut states are recorded; the pictures do not prove the visible swing or the view between samples.

## Records

Original [deliver/looks/B15229/result.json](https://github.com/BrandonChurch93/VR-Poker/blob/36fb7488bcde0a40368af1b378a85c548e963906/deliver/looks/B15229/result.json) and [run log](https://github.com/BrandonChurch93/VR-Poker/blob/36fb7488bcde0a40368af1b378a85c548e963906/deliver/looks/B15229/run.log) are unchanged. The single call finished normally and returned its files. The launcher reported completion and the retrieval client exited successfully. No manual cancellation or deployment; no separate live container check.

The same call returned the Volume records (vr-poker-b15229, /B15229). Each received file was checked for size and SHA-256 against the worker manifest. All twelve canvas JPEGs were also checked locally against result.json and measured 1280×720. Scripts are under out/work/B15229; the site is not duplicated here.

| File | Tick | SHA-256 |
|---|---:|---|
| seated.jpg | 15 | `74ea3cdf9ae3729ba694752b921ae419b27bf44e8ace96931f97aa2c842b0ad0` |
| category.jpg | 4012 | `40c55501eca1854b86de0ad7231431ffc18641887d8acf6c2a5e2d248049fe73` |
| price.jpg | 4181 | `a578a13f733e115f2c8fe727900f55e5411f27a9cf1a5f4256616a41832cd838` |
| order.jpg | 4421 | `691a27b809906acef281de832d779e1df59caf93ccb044ea8e28666c844d4635` |
| delivery.jpg | 4919 | `870223ebfb5b0525c1ca8c1900bf89b9e76be7a7c00ace132ae2acd92e628103` |
| floor.jpg | 5083 | `b48647585348dc08531651d9f3a13ceb1aa1fc73a53d11b507bb091122031242` |
| held.jpg | 5494 | `dfe36c048f20d32b53b9909e538b1f87ef207aac4fa824baf102c100472cfd34` |
| playing.jpg | 5603 | `9c42e198f4221c8d5a695bfc8d4e6a2e198a9e4010171ff21ee31b08713a50b8` |
| stopped.jpg | 5788 | `c7136ee2e89b257dead4d1b41ddaf6daa14b03a26e62cd627833d915f71a7e7c` |
| eject.jpg | 6095 | `fe0fc011719c7cd18a6aec350e47460a72f4e400132a1c9066bcfa114f61ff9f` |
| reseat.jpg | 6314 | `2611f26dafb4cc8f85b7d587df6e0e164efcb99a7a4d961a672179b8162b09b7` |
| resumed.jpg | 7602 | `db54ea6575b6a4082b5e9db58080d3ac12afc2188a54c5907ec85491b8870afa` |
| result.json | — | `f96247d8bc566c6c14531cc22b10bd291d76a69986b6cae2ff03ae77a789b70a` |
| checkpoint.json | — | `2dbad8ee6f392dc7018719eeeafcb1fcedf242302d6040f5b9e13413dbbfc884` |
| run.log | — | `181c0df43a992d7d4adaa2dc33d2989dd93c6448ce60bd1d1a680eea841a15a1` |
