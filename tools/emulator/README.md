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
| `side-checks.mjs` | Small extra checks quoted in the traps: what the plain page requests, `installRuntime()` without the force option, press and release in one step, `setPin`, a hand shape, no frames while nothing steps. Prints to the terminal, writes nothing. |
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
drew exactly one frame, and between steps the frame counter did not move (`side-checks.mjs`: after 1.5 s of
real time with no step, the next stepped frame was number 16 and the one before the wait was 15).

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

Other things the device object offers, read in `node_modules/iwer/lib/device/*.d.ts` (STATED there). Tried
here (MEASURED, see below): `hands.right.poseId = "fist"` (24 built-in shape names) and
`setPin({ anchor: "index-tip", target })`, which holds a fingertip at an exact point.
`controllers.left.updateAxes("thumbstick", x, y)` ran without an error but its value was not read back. NOT
tried, so UNKNOWN whether they behave: `setFingerPose`, `updateButtonTouch`, the buttons `a-button`,
`b-button`, `x-button`, `y-button`, `thumbstick`, `thumbrest`, `device.recenter()`,
`device.updateVisibilityState()`.

Scripted input, read back from the `XRFrame` of the next stepped frame (MEASURED, every line; the full poses are in `records/emulator_measure.json` under `inputProof`):

| What the test set | Events that arrived in the next stepped frame |
|---|---|
| set head to (0.1, 1.5, 0.4), turned 20 degrees about up | none |
| switch to tracked hands; right hand set to (0.2, 1.1, -0.3), left to (-0.2, 1.1, -0.3) | none |
| right hand pinch set to 1 | selectstart (right) |
| right hand pinch held one more frame | none |
| right hand pinch set to 0 | select (right), selectend (right) |
| right hand moved to (0.05, 0.95, -0.45) | none |
| left hand pinch set to 1 | selectstart (left) |
| left hand pinch set to 0 | select (left), selectend (left) |
| switch to controllers; right set to (0.25, 1.0, -0.35), left to (-0.25, 1.0, -0.35) | none |
| right trigger set to 1 | selectstart (right) |
| right trigger set to 0 | select (right), selectend (right) |
| right squeeze set to 1 | squeezestart (right) |
| right squeeze set to 0 | squeeze (right), squeezeend (right) |
| left trigger and squeeze set to 1 in the same frame | selectstart (left), squeezestart (left) |
| left trigger and squeeze set to 0 | select (left), selectend (left), squeeze (left), squeezeend (left) |

Readings from the same run (MEASURED):

- Head set to (0.1, 1.5, 0.4) and turned 20 degrees about up: `frame.getViewerPose(refSpace)` gives exactly that position and the quaternion (0, 0.17365, 0, 0.98481); the eyes are at (0.0704, 1.5, 0.41077) and (0.1296, 1.5, 0.38923), 0.063 m apart.
- Hands: 2 input sources, each with a `hand` of 25 joints, profiles `oculus-hand`, `generic-hand`, `generic-hand-select`, `generic-trigger`. Right hand set to (0.2, 1.1, -0.3): the target-ray pose reads exactly that; the wrist joint reads (0.24914, 1.10215, -0.18298) and the grip (0.22879, 1.10171, -0.25463).
- Pinch at 1: thumb tip to index tip 0.00208 m and `gamepad.buttons[0].value` 1; open hand 0.09417 m. Pinch at 0.5: 0.05331 m, button value 0.5, no event.
- Controllers: profiles `meta-quest-touch-plus`, `oculus-touch-v3`, `oculus-touch`, `generic-trigger-squeeze-thumbstick`. Right set to (0.25, 1.0, -0.35): target ray exact, grip (0.25398, 0.98414, -0.30036).
- `hands.right.setPin({ anchor: "index-tip", target: [0.1, 0.8, -0.4] })`: the index-tip joint read back exactly (0.1, 0.8, -0.4) (`tools/emulator/side-checks.mjs`).
- `hands.right.poseId = "fist"`: accepted, thumb to index 0.04519 m; 24 shape names are offered (`hands.right.poseIds`).
- Nothing in the list failed.

## The measurement

Machine (MEASURED by the script): Intel(R) Xeon(R) Processor @ 2.90GHz, 4 cores, 7.8 GB of memory, linux 6.1.155, Node v20.20.2, Google Chrome for Testing 159.0.8154.6 headless. There is no graphics card: WebGL2 runs on the processor through SwiftShader (`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`). Every millisecond below is this machine's software drawing and says nothing about a headset. Run of Dec 1, 2026, 9:57 PM MT.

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

| Case | Drawn size | Draw ms: median (p10, p90) | Whole step ms, median | Draw calls | Triangles | Heads hidden, ms |
|---|---|---|---|---|---|---|
| plain page, 3 x 30,000 points | 1280x720, one view | 299.4 (289.9, 321.4) | 299.4 | 9 | 353,948 | 70.2 (3 calls) |
| plain page, 3 x 8,000 points | 1280x720, one view | 137.6 (131, 148.1) | 137.6 | 9 | 93,188 | 73.4 (3 calls) |
| emulator session, 3 x 30,000 points | 640x720 per eye, two eyes side by side in a 1280x720 canvas | 442.8 (429.8, 535) | 449.3 | 14 | 530,928 | 74.7 (5 calls) |
| emulator session, 3 x 8,000 points | 640x720 per eye, two eyes side by side in a 1280x720 canvas | 183.5 (176.4, 202) | 189.1 | 14 | 139,788 | 76.5 (5 calls) |
| control: plain page, 3 x 30,000 points, heads built with no shapes at all | 1280x720, one view | 120.3 (116.6, 132) | 120.3 | 9 | 353,948 | 85.1 (3 calls) |
| control: emulator session, 3 x 30,000 points, no shapes at all | 640x720 per eye, two eyes side by side in a 1280x720 canvas | 153.8 (147.3, 191.1) | 160.1 | 14 | 530,928 | 76 (5 calls) |
| emulator session, 3 x 30,000 points, window made 3360x1760 by the script | 1680x1760 per eye, two eyes side by side in a 3360x1760 canvas | 859.4 (821.7, 968.4) | 906.4 | 14 | 530,928 | 450 (5 calls) |

All MEASURED. "Draw ms" is: set the face values, `renderer.render`, then a 1x1 `gl.readPixels` so the drawing has really finished. "Whole step" is the one call that steps the frame pump, so in the emulator rows it also holds the emulator's own work for the frame. "Heads hidden" is the same frame with the three heads switched off: the room box, the table disc and the lamp's shadow pass alone. The 60 timed frames use 8 to 12 shapes a head, chosen from the frame number.

Cost of the number of shapes in use (MEASURED: median draw ms of 9 draws of one fixed frame, with exactly that many shapes above zero on each head; all 69 stay on the mesh):

| Case | 0 in use | 1 in use | 10 in use | 35 in use | 69 in use |
|---|---|---|---|---|---|
| plain page, 3 x 30,000 points | 271.7 | 283.3 | 311.2 | 386.7 | 604.9 |
| plain page, 3 x 8,000 points | 132.4 | 133 | 134.7 | 156.1 | 208.3 |
| emulator session, 3 x 30,000 points | 405.9 | 416 | 451.7 | 565 | 961.8 |
| emulator session, 3 x 8,000 points | 189.3 | 175 | 188.6 | 214.5 | 303.4 |
| emulator session, 3 x 30,000 points, window made 3360x1760 by the script | 820.9 | 823.4 | 870 | 977.6 | 1332.9 |

How to read it:

- The task asked for 1 shape against 69. On the plain page with 30,000 points: 283.3 ms with 1 in use, 604.9 ms with 69 in use, 2.1 times as long. In the emulator session: 416 ms against 961.8 ms, 2.3 times. With 8,000 points: 133 against 208.3 on the plain page, 175 against 303.4 in the emulator session. MEASURED.
- From 0 to about 10 shapes in use the cost barely moves; it climbs after that (35, then 69). MEASURED here. Why: three.js 0.185 reads every shape from one texture and its vertex shader loops over all 69, skipping the ones at zero (STATED: `node_modules/three/src/renderers/shaders/ShaderChunk/morphtarget_vertex.glsl.js` and `morphinstance_vertex.glsl.js`); on this machine that loop runs on the processor.
- The larger cost is having the shapes on the mesh at all. The same 30,000-point heads built with no shapes draw in 120.3 ms on the plain page and 153.8 ms in the emulator session, against 271.7 ms and 405.9 ms for heads that carry 69 shapes with none in use. MEASURED. So on this machine a head that carries 69 unused shapes costs about 2.3 times a head with none. Whether a headset's graphics chip shows the same is UNKNOWN.
- The emulator session costs 1.5 times the plain page at 30,000 points (442.8 against 299.4 ms) and 1.3 times at 8,000 (183.5 against 137.6 ms), with the same total number of pixels (two 640x720 eyes = one 1280x720 view). MEASURED. The difference is the heads being processed once more for the second eye: draw calls go from 9 to 14 and triangles from 353,948 to 530,928. The shadow pass is done once, not once an eye.
- 8,000 points against 30,000: 137.6 against 299.4 ms on the plain page, 183.5 against 442.8 ms in the emulator session. MEASURED.
- The emulator itself adds little at this window size: whole step minus draw is 6.3 ms median at 1280x720 (p90 7.3). At 3360x1760 it is 47.4 ms, which on this machine is its clear of a larger canvas done in software. MEASURED.
- The last row is NOT a headset size given by the emulator. The emulator takes its eye size from the window (trap 2); the script made the window 3360x1760 so each eye is 1680x1760, to see what more pixels cost here. With the heads hidden that frame is already 450 ms, against 74.7 ms at 1280x720: software drawing pays for every pixel. What size a real Quest 3 draws at is UNKNOWN from this work.
- First frame after load (shader compile and the upload of the shape textures, MEASURED): 1153.6 ms plain and 465.4 ms emulator at 30,000 points. The 10 warm-up frames keep it out of the table.
- p90 is well above the median in several rows because a 4-core machine with a software renderer has pauses of its own; an earlier full run in the same hour gave medians within about 5% of these (emulator 30,000 points 456.7 then 442.8 ms, plain 30,000 points 302.2 then 299.4 ms). That earlier run's file was overwritten by this one, so its two figures rest on the helper's working notes only; `records/emulator_measure.json` holds the second run.

To run it again: `npm install --no-save iwer@2.9.2`, then `node tools/emulator/measure.mjs --big`
(about 6 minutes here). `--frames`, `--warmup` and `--only plain|emulator` are optional.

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
   `isSessionSupported("immersive-vr")`). MEASURED (`side-checks.mjs`): `installRuntime()` with no option then does nothing but warn ("IWER: a native WebXR runtime is already available on navigator.xr; skipping installRuntime. Pass { forceInstall: true } to override."), `navigator.xr` stays the browser's own and `immersive-vr` stays unsupported. `xr-emulator.ts` passes `{ forceInstall: true }`.
7. **The page's user agent changes** to the Quest 3 browser's while the emulator is installed (MEASURED:
   `navigator.userAgent` read `... Quest 3 ... OculusBrowser/33.0.0.x.x.x Chrome/126.0.6478.122 VR ...`). Code
   that sniffs the user agent sees a headset.
8. **Input is applied at the next frame, and `select` comes on release.** A pinch or trigger set to 1 gives
   `selectstart` at the start of the next stepped frame; set back to 0 it gives `select` then `selectend` at
   the start of the frame after. A whole press takes two steps. The events fire before the session's frame
   callbacks of that frame. A press and a release set between the same two steps give NO event at all (MEASURED: `updatePinchValue(1)` then `updatePinchValue(0)`, then two steps, nothing arrived). `setPinchValueImmediate(0)` and `setButtonValueImmediate(id, 0)` on a held press give `selectend` WITHOUT `select` (MEASURED for the pinch; STATED as meant, a cancel, in `node_modules/iwer/lib/device/XRHandInput.js` and `XRController.js`). For a normal press use the `update...` calls and step between press and release.
9. **`position` of a hand or a controller is the origin of its pointing ray, not the wrist or the grip.**
   MEASURED: right hand set to (0.2, 1.1, -0.3) reads back exactly as the target-ray pose; its wrist joint is
   at (0.249, 1.102, -0.183) and its grip at (0.229, 1.102, -0.255). Right controller set to
   (0.25, 1.0, -0.35): target ray exact, grip at (0.254, 0.984, -0.300). For "the fingertip touches this chip"
   use the joint poses you read back, or `setPin`, which put the index tip exactly on the point asked for (MEASURED, `side-checks.mjs`).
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
15. **Memory for the shapes.** 69 targets of positions and normals on 30,000 points are 47.4 MB of
    floats a head before three.js packs them into one texture array a head (MEASURED: the arrays' byte length;
    the texture's size on the graphics side is not measured). Three heads built in 1.2 s of
    JavaScript here.
16. **A lost WebGL context stops the session's frame with a TypeError that does not name it.** The session
    clears the picture at the start of each frame and reads the clear colour first
    (`context.getParameter(context.COLOR_CLEAR_VALUE)`); on a lost context that read gives null, and the frame
    stops with `Cannot read properties of null (reading '0')` (STATED: `node_modules/iwer/lib/session/XRSession.js`,
    `onDeviceFrame`; MEASURED: `tests/tools.emulator.test.ts` loses a context with `WEBGL_lose_context` and reads
    that TypeError). The pump now looks first: `pump.step()` throws `The WebGL context is lost: frame N of the
    session, S s after it began (...)`, hands no frame on and does not try again. A context lost before the
    session's first frame is seen only when that frame throws; the sentence is the same and the TypeError is
    kept as its `cause`. This names the fault. It does not mend it. Why a context was once lost in a whole run
    of the tests (Dec 2, 2026, `tests/engine.headset.test.ts`, one run in three) is UNKNOWN.

    **When a test expects the loss (the manager's call M45).** The throw above is the default and stands. A
    test that forces a loss turns the pump's hold on, either at the start with
    `installEmulator({ expectContextLoss: true })` or with `pump.expectLoss()` before it forces the loss
    (`pump.expectLoss(false)` turns it off again). While it is on and the session's context is lost:
    - `pump.step()` throws nothing and returns 0. It runs no callback at all, neither the session's frame nor
      a plain `window.requestAnimationFrame` of the page; they wait in the queue.
    - It looks again at every step. The first step that finds the context whole hands frames on again.
    - A context that stays lost is held for as long as the pump is stepped. Nothing is thrown.
    - `pump.held()` is the record: `frames` (steps held back), `seconds` (how long, by the wall's clock,
      never game time), `losses`, `restores`, `holding`, `sinceFrame`, `faults` and `lastFault` (a frame
      that threw because the context was lost while it ran; the pump drops the fault and keeps its words).
    - When the session ends, the hold ends with it; `restores` does not count that.

    MEASURED in `tests/tools.emulator.test.ts` (headless Chromium, `WEBGL_lose_context`): with the hold on,
    4 steps on a lost context ran 0 callbacks and threw nothing; after `restoreContext()` and the
    `webglcontextrestored` event 3 steps ran 3 frames of the session and 3 of a plain window loop, and the
    emulated session's own frame threw nothing, so the hold keeps iwer quiet on this road. 40 steps on a
    context that stayed lost threw nothing; `session.end()` on the lost context threw nothing and its `end`
    event came. Three things a test of the game must know:
    - While the pump holds, no frame reaches the page. A clock that must run on through the loss (the about
      5 s to the session's end) cannot count frames; it needs a timer of its own.
    - A restore can only happen if the page called `preventDefault()` on `webglcontextlost`, and that event
      comes in a task of its own after `loseContext()`. MEASURED: `restoreContext()` called in the same
      task as `loseContext()` brought no `webglcontextrestored` in 5 s.
    - A context lost before the session's first frame is seen only when that frame throws; with the hold on
      that fault is dropped (`faults` 1) and the frames go on after the restore.

    **When a test wants the frames handed on to the lost context (the lead's word, Dec 2, 2026).** A third
    way, off by default, of its own beside the hold: `installEmulator({ handOnLostContext: true })` or
    `pump.handOnLost()` (`pump.handOnLost(false)` turns it off). While it is on and the session's context is
    lost:
    - the pump turns the emulated session's clear of the picture off (`device.frameClearEnabled = false`;
      that clear's read of the clear colour is what throws) and runs the queue as on any frame, so the
      page's own frame is called on the lost context;
    - it sets the switch back as it was at the first step that finds the context whole, at the session's
      end, or when the way is turned off;
    - `pump.held()` counts these frames apart: `handedOnLost`, `handedOnSeconds`, `handingOn`. They are not
      in `frames`, which counts the steps held back;
    - a fault of the page's frame is not dropped. The emulated session catches a session's frame callback
      that throws and writes it with `console.error` (it never reaches `pump.step()`), so the pump listens
      to `console.error` during such a frame and counts what is written: `handedOnFaults`,
      `lastHandedOnFault`. A plain `window.requestAnimationFrame` callback that throws is thrown by
      `pump.step()` as `The WebGL context is lost: frame N ... (handed on to the lost context as asked, and
      the frame threw): <its words>`, with the fault as its `cause`;
    - with the hold and this way both on, this way goes first.

    MEASURED in `tests/tools.emulator.test.ts`: 6 steps on a lost context called the session's frame 6
    times, each with a viewer's pose, nothing thrown, `frameClearEnabled` false for that time and true again
    after the restore, `handedOnLost` 6 and `frames` 0. A session's frame that read the clear colour's first
    number on the lost context: `step()` threw nothing and `handedOnFaults` went to 1. NOT MEASURED: what
    three.js or the game does inside such a frame. A context lost before the session's first frame is not
    seen by the pump before that frame; this way does not cover it (the default's throw or the hold's drop
    apply).

    What a real headset does on a lost context stays UNKNOWN.

## What stays UNKNOWN

- Anything about a real Quest 3: frame time, whether 3 x 30,000 points x 69 shapes holds its frame rate, the
  per-eye size and field of view its browser gives, how its hand tracking behaves.
- Whether `iwer`'s hand joints match a real hand closely enough for the game's grabs: only that the 25 joints
  exist, move with the hand and close to 2 mm between thumb tip and index tip on a pinch was measured.
- `@iwsdk/core`'s own input layer (`@iwsdk/xr-input`) on top of the emulator: this harness uses bare three.js.
- The emulator with `layers` (the WebXR Layers polyfill, `installRuntime({ polyfillLayers: true })`): not tried.

## A whole hand by emulated tracked hands

`node tools/emulator/hands-play.mjs [--seeds 2,4,5,7,3,8] [--ticks 12000]` plays one whole hand of poker for
each seed in the emulator and writes `records/emulator_hands.json`. `tests/emulator.hands.test.ts` reads
that record (and tests the mapping in node).

- Page: `hands.html` with `hands-run.ts`. It draws nothing. `window.emuHands` has `ready`, `start(seed)`,
  `run(ticks)`, `fit()` and `info()`.
- Each tick: the scripted player (`src/hands/player-script.ts`) gives both hands and the head; they are set
  on the emulated Quest 3 device; one XR frame is stepped; the 25 joints of each hand and the viewer pose
  are read out of the XRFrame with `jointsFromXR` and `headFromXR` and go through the tracked-hand reader
  into the hands system. One XR frame a tick, no wall clock.
- The mapping (`hands-map.ts`): the wrist is pinned at the script's wrist with its rotation (`setPin`,
  anchor `wrist`), the pose is `open`, each finger is blended toward `fist` by its curl (`setFingerPose`),
  and the pinch is the emulator's pinch value. The emulator's skeleton is its own: `fit` in the record
  shows what the tracked-hand reader reads off it for a few set hands.
- The game is the real one (`src/game`). The table is the real one (`src/scenes/table`, read through
  `src/hands/table-port.ts`); `--table fake` stands the run on `src/hands/fake-table.ts` instead.
- The record's `gate` block is what the Phase 2 gate reads: `aWholeHandReachedItsEnd`, the seeds, the
  device profile, the table, the commit, and its line "emulator, not a headset".
- The emulator is not a headset. What a real Quest 3 does stays UNKNOWN.

## A whole hand again with controllers

kit/09-QA-GAUNTLET.md, row 14: "a scripted hand plays a whole hand with tracked-hand input and again with
controllers". `node tools/emulator/hands-play.mjs --input controller [--seeds 2,4,5,7,3,8]` is the "again":
it writes `records/emulator_controllers.json` and leaves `records/emulator_hands.json` (which the gates read)
as it was. `tests/emulator.controllers.test.ts` tests the mapping in node.

- Page: `controllers.html` with `controllers-run.ts`. It draws nothing. `window.emuControllers` has `ready`,
  `start(seed)`, `run(ticks)`, `fit()` and `info()`.
- The mapping (`controllers-map.ts`): each hand of the script becomes the controller it would hold: the grip
  that puts the wrist where the script has it (`GRIP_TO_WRIST` of `src/hands/sources/controllers.ts`, undone),
  the trigger at the pinch, the squeeze at the mean curl of the last three fingers.
- The device sets a controller by the origin of its pointing ray (trap 9), so at the start the page measures
  where the grip is from the pose it set, once for each side, and checks that measure on a second, turned
  pose (`fit` in the record: the check was off by under a tenth of a micrometre).
- Each tick the grips, triggers and squeezes are read back out of the XRFrame with the page's own reader
  (`readHeadsetFrame` of `src/core/headset.ts`) and go through the page's own `headsetSource`, so through
  `controllerHand`, into the hands system. The record counts the kind of each hand on each tick (`kinds`).
- MEASURED on 217e68fec (the joined top 88738e93 with this branch's tools): exit 0, 6 of 6 hands reached
  their end; every hand on every tick was a controller; the grip, trigger and squeeze read back as set. The
  hands end on the same ticks as with tracked hands on five seeds of six (seed 8: tick 4,408, tracked 4,409),
  with the same moves. Both inputs show the same two refused pushes on seed 3 ("too_few") and the same least
  room between the two hands (-13.3 mm, on seed 3: the hands pass through each other there).
- What a controller cannot say (an index held out beside curled fingers, a thumb of its own) is lost in the
  mapping, as it is in a headset with controllers. No move of these six hands needed it.
- The emulator is not a headset. What a real Quest 3 and its controllers do stays UNKNOWN.

## The game's own page in the emulator: the seat

kit/09-QA-GAUNTLET.md, row 14: "'Sit down' starts an immersive session; the table sits `seat.eyeAboveTableM`
below the eyes". The two runs above play on this folder's bench pages. `node tools/emulator/seat.mjs` opens the
game's OWN page (`?xr=emulator`, the Quest 3 profile) once for each input and writes `emulator_seat.json` with
two-eyed stills. `tests/emulator.seat.test.ts` tests its lines in node.

- "Sit down" is pressed by a real click. The tool reads what the page asked the browser for (an immersive
  session or not), the seat from the page's own state, and the felt's height below the emulated eyes against
  `seat.eyeAboveTableM`. The head is set 1.55 m up and turned 30 degrees before the click.
- Every frame is stepped by the tool; no wall clock is read.
- `--no-hand` stops there: the session and the seat, no hand played. About 6 minutes for both inputs here.
- Without `--no-hand` the made-up player's scripted hands play a hand to its end through the emulated device
  (tracked hands by the page's own door, controllers by `seat-page.ts`), up to `--ticks` (12,000).
- MEASURED with `--no-hand` at 337004f2b (the joined top b21d3d79 with this branch's tools): exit 0, 4 lines
  pass. For tracked hands and for controllers the page asked for "immersive-vr" (local-floor) and presents it;
  the felt is 0.46000 m below the emulated eyes, off by 0.0000 mm from `seat.eyeAboveTableM` (0.46). Record
  and stills: `tools/lib/gate-runs/b21d3d79/emulator-seat/`.
- NOT MEASURED: a whole hand played in that seat. A hand is 4,400 to 8,100 ticks; with the whole room drawn to
  both eyes in software, under 1,500 ticks ran in 43 minutes beside the gates, so one input is hours on this
  machine. The run was stopped. It needs a machine with a graphics card, or a night of this one on a frozen top.
- The emulator is not a headset. What a real Quest 3 does stays UNKNOWN.
