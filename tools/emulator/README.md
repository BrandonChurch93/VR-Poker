# tools/emulator (work in progress)

Started Dec 1, 2026, 9:30 PM MT by the helper `emulator_scout` on branch `agent/tools-emulator`.

First notes (to be replaced by the full README):

- MEASURED: `iwer` 2.9.2 (MIT; needs `gl-matrix` 3.4.4 MIT and `webxr-layers-polyfill` 1.1.0 Apache-2.0) installs with `npm install --no-save iwer@2.9.2` on Node 20.20.2 next to Vite 8.4.1 without touching package.json or the lock file.
- MEASURED (read in `node_modules/iwer/lib/session/XRSession.js`): the emulated session's frame loop is `globalThis.requestAnimationFrame`. A test steps frames by replacing `window.requestAnimationFrame` with a queue before the session starts.
- MEASURED (read in `node_modules/iwer/lib/device/XRDeviceBase.js`): the emulator sizes the canvas to `window.innerWidth` x `window.innerHeight` and each eye gets half the width; defaults are mono (`stereoEnabled: false`), `fovy` 90 degrees, `ipd` 0.063 m, head at (0, 1.6, 0).
