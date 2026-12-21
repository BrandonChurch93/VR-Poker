# B16720 | Live browser signal, one visitor

This is a private stepped desktop check, not a recording of physical speakers, a headset session, an audio quality rating or a real-time performance test. The two subjects are the palm catch and the resulting board hit of one purchased dart. The browser remains muted. No assertion about dialogue, a room feed or the final output mix follows from a sample at a panner.

## Isolation

The unchanged served dist was previously built clean at a872da67105c94e81646d74f153c9dcc210d6d44. Its index, manifests, relevant pack, build stamp, detached evidence parent and all-file checksum are in prep16720.log. The two new modules ran from out/work beside the existing dist, not inside it. Only this evidence folder is committed. No new build, dependency installation, production change or stock suite. The detached reference copy was checked against its manifest, not supplied to the browser.

## Inputs and clock

visit16720.mjs uses the repository launcher, frame limit on, headless Chromium with SwiftShader and mute-audio. The local live page opens in night.later, seed 41, 1280×720. Sit down is an ordinary DOM click. The input route uses keyboard and mouse hardware events via Playwright, projected from the current objects and head; there is no injected simulation state, scripted purchase or provided throw. Shop navigation follows the B16648 mouse route. Poker uses visitor-plan stack and felt targets.

The native test clock steps single ticks in batches, up to 120 outside the throw. Wall time and simulated time differ: no real-time latency or frame-rate conclusion. During the throw, frames.json starts before mouse-up, then every two simulation ticks with WebGL readback and two animation callbacks per interval. Each frame stamp records world tick, last draw call count, candidate starts observed so far and UTC. Tick-indexed event rows are read before advancing again; a world tick is one past the step just executed. Native picture files are unmodified page screenshots at the paused world ticks, not the meter output.

## Audio identity and scope

1. assets.json identifies all six Opus pieces and MP3 fallbacks. Pack byte ranges are checked against the built loose counterparts. The observer copies matching-length encoded data before the original browser decode detaches it. A SHA-256 match, not length, identifies a piece. The returned AudioBuffer is the WeakMap key; native.json starts reference its decodes array by zero-based index. A same-sized unrelated file is not a match.
2. audio16720.mjs records successful AudioNode connections and AudioParam setValueAtTime arguments. It follows each candidate source's connected path to its PannerNode, logging XYZ automation requests and the panning model. Positions are scheduled arguments, not a later hardware readback. nativeReturned means the ordinary source.start call returned successfully. No native decode or start is substituted or replayed.
3. Additional source and panner branches feed separate inputs of a silent AudioWorklet in the page's own context, followed by gain zero. The existing path is untouched. Each meter reports the first nonzero frame and per-channel absolute peaks in that first nonzero processing block, not the clip peak. A message's reception stamp can lag the audio clock. The worklet technique follows src/sound/testing/offline.ts. No microphone, second context, external recording or audible output is requested.
4. Compare the new dart's own held.from and stuck.p with the play rows and the requested panner positions. The expected buffer index is the zero-based take modulo that sound's piece count. Check the starts and meters independently of the gameplay event list, and distinguish gameplay outcomes from audio outcomes.
