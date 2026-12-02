# tools/emulator

A way to run a three.js page of this stack inside a WebXR emulator with a Meta Quest 3 profile, in the
workspace's headless browser, with no person and no wall-clock waits, and the Phase 0 measurement of three
morphing heads made with it.

Written Dec 1, 2026 (Mountain Time) by the helper `emulator_scout` on branch `agent/tools-emulator`.

Every claim carries a label: **MEASURED** (run on this machine), **STATED** (read, with where) or **UNKNOWN**.

**The emulator is not a headset.** Everything below about "the emulator" is about a JavaScript stand-in for
the WebXR interface, drawn in software on a cloud machine. Frame rate, comfort, tracked hands, the size and
field of view of a real Quest 3's views, and how a real Quest 3 copes with 69 shapes on 30,000 points are all
UNKNOWN and stay UNKNOWN in this plan.

## What is in this folder

| File | What it is |
| --- | --- |
| `xr-emulator.ts` | The only file that imports the emulator. Installs a frame pump and IWER with the Meta Quest 3 profile, stereo on. Reached only by a dynamic import. |
| `harness.ts`, `index.html` | The test page: three procedural heads with the 69 named face shapes, one shadow-casting spot lamp, a table disc, a room box. It draws only when a script asks. |
| `measure.mjs` | Starts Vite, opens the page in the headless browser, steps frames, proves the scripted input, writes `records/`. |
| `records/emulator_measure.json` | Every number below, and the full input proof. |
| `records/still.plain.png`, `records/still.emulator.left-eye.png` | One still of each case. |
| `records/look.close.0-shapes.png`, `records/look.close.69-shapes.png` | One face from half a metre with none and all of its shapes in use (not timed). |

## The choice: plain `iwer`, nothing else

| Candidate | Version | Licence | What it pulls in | With Vite 8.4.1 | With Node 20.20.2 | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| `iwer` | 2.9.2 | MIT | `gl-matrix` 3.4.4 (MIT), `webxr-layers-polyfill` 1.1.0 (Apache-2.0, itself needs only `gl-matrix`). Three packages, 7.7 MB on disk. No peer dependencies, no `engines` field. | MEASURED: works in the dev server and in `vite build` | MEASURED: works | **Use this.** |
| `@iwsdk/vite-plugin-dev` | 1.1.0 | MIT | `ws`, `open`, `sharp`, `three` (super-three 0.185.0), `lucide`, `preact`, `playwright` ^1.58.2, `@iwer/devui` ^2.7.0, `@iwsdk/core` 1.1.0, `@drawcall/uikitml` 0.1.8, `@preact/signals-core`, `three-viewport-gizmo`, `@iwsdk/scene-composition` 1.1.0, `@vitejs/plugin-basic-ssl`. Peer: `vite` ^7.0.0. | MEASURED: `npm install vite@8.4.1 @iwsdk/vite-plugin-dev@1.1.0` in an empty folder stops with `ERESOLVE` (peer `vite@"^7.0.0"`). Whether it runs when forced: UNKNOWN, not tried. | STATED (its `engines`: `>=20.19.0 <21 \|\| >=22.12.0 <23 \|\| >=24`): allowed | Not needed. It is a developer's tool (a browser opener, an on-screen panel, a second Playwright). |
| `@iwsdk/vite-plugin-iwer` | 0.2.2 (the newest, of Nov 21, 2025) | MIT | `iwer` ^2.0.1, `@iwer/sem` ^0.2.5, `@iwer/devui` ^1.1.2. Peer: `vite` ^7.0.0. | MEASURED: the same `ERESOLVE` stop | UNKNOWN | Not needed. |
| `@iwer/devui` | 2.9.2 | MIT | `react`, `react-dom`, `styled-components`, `three` ^0.184.0, `zustand`, `lucide-react`, `@pmndrs/handle`, `@pmndrs/pointer-events` | not tried | not tried | Not needed: the panel a person uses to move the emulated head and hands. A script sets them directly. |
| `@iwer/sem` | 2.9.2 | MIT | `three` ^0.184.0, `ts-proto`, `gl-matrix`, `@drawcall/glts`, `@bufbuild/protobuf` | not tried | not tried | Not needed: rooms for mixed reality. The game is `immersive-vr`. |

Versions, licences and dependency lists are MEASURED in the sense that `npm view <name>` was run against the
npm registry on Dec 1, 2026; for the three installed packages they were also read from the `package.json` in
`node_modules`. `iwer` 2.9.2 was published on Dec 1, 2026 (STATED by the registry's `time` field), so it is
one day old: pin it exactly.

### What to install

On this branch nothing is in `package.json`. It was installed with:

```
npm install --no-save iwer@2.9.2
```

MEASURED: that leaves `package.json` and `package-lock.json` untouched (`git status` clean) and adds
`node_modules/iwer` (2.9.2), `node_modules/gl-matrix` (3.4.4) and `node_modules/webxr-layers-polyfill` (1.1.0).

For the lead to pin: `"iwer": "2.9.2"` under `devDependencies`. Tarball
`https://registry.npmjs.org/iwer/-/iwer-2.9.2.tgz`, integrity
`sha512-ngrwYolOHNKu+vALVqSNK9IjRe2OjWgvsYB3GUmMybzcy8fxa3i40Y6qb44CkR0rvSok7wSjuFZBFgL3G4+3Lw==` (STATED by
the registry). `tsconfig.json` includes `tools`, so until `iwer` is pinned a plain `npm ci` clone cannot
type-check or run this folder. With it installed, `npx tsc --noEmit -p .` passes (MEASURED, TypeScript 7.0.2;
the WebXR types come from `@types/webxr`, already in the lock file).

## How the emulator is loaded only in tests

One file, `xr-emulator.ts`, imports `iwer`. Nothing imports that file statically. The page reaches it like this
(`harness.ts`, `startEmulator`):

```ts
const wantXr = new URLSearchParams(location.search).get("xr") === "emulator";
...
const mod = import.meta.env.VITE_XR_EMULATOR === "off" ? null : await import("./xr-emulator");
```

MEASURED with `vite build` (Vite 8.4.1) on this page:

- Default build: the emulator lands in its own file (`assets/xr-emulator-*.js`, 327 KB). The page's html and
  main script (`assets/index-*.js`) do not contain it and do not load it; it is fetched only when the address
  has `?xr=emulator`.
- Build with the environment variable `VITE_XR_EMULATOR=off`: there is no emulator file at all, and the text
  `installRuntime` appears nowhere in the output. Use this for the live address if the emulator must not even
  be on the server.

In the dev server (MEASURED): without the parameter the browser never requests `xr-emulator.ts` or `iwer`.

## How a test starts the session and steps frames

How the emulator's frame loop is advanced (STATED: `node_modules/iwer/lib/session/XRSession.js`,
`onDeviceFrame`): an emulated session runs one "device frame" from `globalThis.requestAnimationFrame`, and at
the start of each it re-registers itself there. Inside a device frame it applies a pending render state, clears
the canvas, builds an `XRFrame`, applies pending input, fires input events, then runs the callbacks given to
`session.requestAnimationFrame` (three.js's render loop is one of them). The session registers its first device
frame in its constructor.

So a test owns the frames by owning `window.requestAnimationFrame` (MEASURED: this is what the harness does):

```ts
import { installEmulator } from "./xr-emulator";

// 1. Before anything asks for a session: replace window.requestAnimationFrame with a queue, then install IWER.
const { device, pump } = installEmulator(); // new XRDevice(metaQuest3, { stereoEnabled: true }); installRuntime({ forceInstall: true })

// 2. Start the session from script. No click is needed: the emulator has no user-activation check.
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType("local-floor");
renderer.setAnimationLoop((time, frame) => { if (frame) { /* set the scene from the frame NUMBER, then */ renderer.render(scene, camera); } });
const session = await navigator.xr.requestSession("immersive-vr", { requiredFeatures: ["local-floor"], optionalFeatures: ["hand-tracking"] });
await renderer.xr.setSession(session);

// 3. One call is one XR frame. Nothing is drawn between calls.
pump.step(); // the first step applies the base layer and resizes the canvas
pump.step(); // every later step: one device frame, one render of both eyes
```

From Playwright the same thing is `await page.evaluate(() => window.emuHarness.step())`, or
`window.emuHarness.run(n)` for n frames (one browser task each). MEASURED: across the timed runs every step
drew exactly one frame, and between steps the frame counter did not move.

The time handed to the callback and stamped on the `XRFrame` is the emulator's own `performance.now()`
(STATED: same file, `const now = performance.now()`). A test must not take game time from it: count frames.

## How to set the head, the hands and the controllers

All of this is plain property writes on the device object, at the moment the test chooses. A write shows in
the next stepped frame (MEASURED for every line of the table further down).

```ts
// head (metres, in the same space as "local-floor"; the floor is y = 0)
device.position.set(0.1, 1.5, 0.4);
device.quaternion.set(0, 0.17365, 0, 0.98481);

// tracked hands
device.primaryInputMode = "hand";              // the default is "controller"
device.hands.right.position.set(0.2, 1.1, -0.3);
device.hands.right.quaternion.set(0, 0, 0, 1);
device.hands.right.updatePinchValue(1);        // pinch: selectstart in the next frame
device.hands.right.updatePinchValue(0);        // release: select, then selectend, in the next frame

// controllers (Meta Quest Touch Plus in the Quest 3 profile)
device.primaryInputMode = "controller";
device.controllers.right.position.set(0.25, 1.0, -0.35);
device.controllers.right.quaternion.set(0, 0, 0, 1);
device.controllers.right.updateButtonValue("trigger", 1);  // selectstart; back to 0: select, selectend
device.controllers.right.updateButtonValue("squeeze", 1);  // squeezestart; back to 0: squeeze, squeezeend
```

Other things the device object offers, read in `node_modules/iwer/lib/device/*.d.ts` and NOT tried here
(STATED there, UNKNOWN whether they behave): `hands.right.poseId = "fist"` and 20 other built-in hand shapes,
`setFingerPose`, `setPin({ anchor: "index-tip", target })` to hold a fingertip or the wrist at an exact point,
`controllers.right.updateAxes("thumbstick", x, y)`, `updateButtonTouch`, the buttons `a-button`, `b-button`,
`x-button`, `y-button`, `thumbstick`, `thumbrest`, `device.recenter()`, `device.updateVisibilityState()`.

<!--INPUT-->

## The measurement

<!--MACHINE-->

What is drawn: three heads built in code from a seeded generator (seed `config.seed` = 1987, never
`Math.random`), each a closed lat-long surface with ears, nose, chin, brow and eye sockets; each head has all
69 names of `faces.shapes` (52 ARKit, 15 visemes, `sal_cigarClench`, `vince_toothpickBite`) as morph targets in
that order, every target a smooth local bump in a different place with its own position and normal deltas. One
`MeshStandardMaterial` a head, heads cast and receive shadow. One `SpotLight` with a 1024 x 1024 PCF shadow
map over a 1.2 m disc, inside a room box, plus a hemisphere light. `WebGLRenderer` of the repo's `three`
(super-three 0.185.0), no antialiasing, ACES tone mapping, the same seat, table and eye height as
`src/main.ts`. Every frame each head gets 8 to 12 non-zero shape values chosen and valued by the frame number.

How a frame is timed: `performance.now()` around "set the shape values, `renderer.render`, `gl.readPixels` of
one pixel". In the emulator a second number is taken around the whole `pump.step()`, so the emulator's own
work per frame is visible. Each case: a fresh browser, 10 warm-up frames, then 60 timed frames.

<!--TABLE-->

How to read it:

<!--READING-->

To run it again: `npm install --no-save iwer@2.9.2`, then `node tools/emulator/measure.mjs --big`
(about 9 minutes here). `--frames`, `--warmup` and `--only plain|emulator` are optional.

## Traps

1. **Stereo is off by default.** `new XRDevice(metaQuest3)` gives one view. Pass `{ stereoEnabled: true }`.
   STATED: `node_modules/iwer/lib/device/XRDeviceBase.js`, `DEFAULTS`. MEASURED with it on: two views, left and right.
2. **The Quest 3 profile carries no view size and no field of view.** It sets the device name, the controller
   kind (`meta-quest-touch-plus`), the supported features, the frame rates (72, 80, 90, 120; `session.frameRate`
   reads 90) and the user agent. STATED: `node_modules/iwer/lib/device/configs/headset/meta.js`. The size of an
   eye's view is half the browser window's width by its full height, and the field of view is 90 degrees
   vertical for every profile unless `fovy` is passed; both eyes get the same symmetric projection, 63 mm
   apart. STATED: `XRDeviceBase.js`, `getViewport` and `DEFAULTS`; MEASURED: 640 x 720 an eye in a 1280 x 720
   window, 90 degrees by 83.3 degrees. What a real Quest 3 gives is UNKNOWN here.
3. **The emulator resizes the canvas** to `window.innerWidth` x `window.innerHeight` when the session's base
   layer is set, moves it into its own full-window `div` on `document.body`, and puts both back when the
   session ends. STATED: `XRDeviceBase.js`, `onBaseLayerSet` and `onSessionEnd`. A test chooses the per-eye
   size by choosing the browser window size (Playwright's `viewport`). `renderer.setSize` has no say.
4. **Install the frame pump before the session exists.** The session asks for its first device frame in its
   constructor; if the real `requestAnimationFrame` is still there, the browser starts driving frames.
5. **The pump holds every `requestAnimationFrame` on the page**, not just the emulator's. Anything else that
   animates with it moves only when the test steps. That is wanted in a test; just know it.
6. **Headless Chrome already has a `navigator.xr`** (MEASURED: an `XRSystem` object that answers `false` to
   `isSessionSupported("immersive-vr")`). <!--FORCE-->
7. **The page's user agent changes** to the Quest 3 browser's while the emulator is installed (MEASURED:
   `navigator.userAgent` read `... Quest 3 ... OculusBrowser/33.0.0.x.x.x Chrome/126.0.6478.122 VR ...`). Code
   that sniffs the user agent sees a headset.
8. **Input is applied at the next frame, and `select` comes on release.** A pinch or trigger set to 1 gives
   `selectstart` at the start of the next stepped frame; set back to 0 it gives `select` then `selectend` at
   the start of the frame after. A whole press takes two steps. The events fire before the session's frame
   callbacks of that frame. <!--SAMEFRAME-->
9. **`position` of a hand or a controller is the origin of its pointing ray, not the wrist or the grip.**
   MEASURED: right hand set to (0.2, 1.1, -0.3) reads back exactly as the target-ray pose; its wrist joint is
   at (0.249, 1.102, -0.183) and its grip at (0.229, 1.102, -0.255). Right controller set to
   (0.25, 1.0, -0.35): target ray exact, grip at (0.254, 0.984, -0.300). For "the fingertip touches this chip"
   use the joint poses you read back, or try `setPin` (not tried).
10. **Do not use the emulator's timed helpers in tests.** `device.remote` (animate to a pose, run a sequence,
    timed select) advances by the measured wall-clock time between frames, capped at 100 ms. STATED:
    `XRDeviceBase.js`, `onFrameStart` and `MAX_REMOTE_FRAME_MS`. On a machine that takes 460 ms a frame that is
    not repeatable. The direct property writes above have no clock in them.
11. **The drawing buffer is gone after the task that drew it** (`preserveDrawingBuffer` is off, and the
    emulator clears the canvas at the start of every frame). The harness makes its stills inside the frame
    callback, right after the draw. A Playwright screenshot between steps is not guaranteed to show the frame.
12. **`renderer.info` counts both eyes in one render.** In the session one `renderer.render` call draws the
    shadow pass once and the scene twice: 14 draw calls where the plain page has 9.
13. **Vite.** `measure.mjs` starts the server with `optimizeDeps.include: ["three", "iwer"]`, `hmr: false` and
    `watch: null`, so the first import of the emulator does not wait on bundling and a file saved in the repo
    during a run cannot reload the page. MEASURED once, with a cold cache and without `include`: the page still
    came up with a single load, so the first of these is a precaution, not a fix for something seen.
14. **The heads are not where the game seats them.** In the game Vince and Donnie sit about 46 degrees to the
    side of the player's nose; in a 640 x 720 eye that is outside the picture. Here they are moved to 50
    degrees either side of Sal around the table's centre, so every timed view holds all three heads. Their
    points are processed either way (the harness turns frustum culling off for the heads), but their pixels
    would not be.
15. **Memory for the shapes.** 69 targets of positions and normals on 30,000 points are <!--MORPHMB--> MB of
    floats a head before three.js packs them into one texture array a head (MEASURED: the arrays' byte length;
    the texture's size on the graphics side is not measured). Three heads built in <!--BUILDMS--> s of
    JavaScript here.

## What stays UNKNOWN

- Anything about a real Quest 3: frame time, whether 3 x 30,000 points x 69 shapes holds its frame rate, the
  per-eye size and field of view its browser gives, how its hand tracking behaves.
- Whether `iwer`'s hand joints match a real hand closely enough for the game's grabs: only that the 25 joints
  exist, move with the hand and close to 2 mm between thumb tip and index tip on a pinch was measured.
- `@iwsdk/core`'s own input layer (`@iwsdk/xr-input`) on top of the emulator: this harness uses bare three.js.
- The emulator with `layers` (the WebXR Layers polyfill, `installRuntime({ polyfillLayers: true })`): not tried.
