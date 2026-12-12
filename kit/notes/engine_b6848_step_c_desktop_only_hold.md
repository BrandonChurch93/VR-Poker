# B6848 (c) Paper — Desktop-Only Beforeunload Draw Hold (No Headset Session Frame Skipped)

- **Clock:** Sat Dec 12 00:08 MST 2026
- **Status:** ON PAPER ONLY — NOT WRITTEN TO TRIAL, NOT RUN, NOT OFFERED
- **Headset:** `UNKNOWN` (no real headset read)
- **File read:** `src/capture/api.ts` (lines 489–583 at `7880a9453`)

## 1. Which Lines of `src/capture/api.ts` Change

Currently at `7880a9453`, `leaving` is checked at the very top of `loop()` (line 529), before `session` is resolved at line 541:

- **Line 529 (current):** `if (firstDrawFailed || leaving) return;`
- **Line 541 (current):** `const session = headset && !headset.ended() && renderer.xr.isPresenting ? headset : null;`
- **Line 542 (current):** `if (headset && !session) return;`

To keep the hold to the **desktop draw alone** so the headset's loop never skips a session frame for it:

1. **Line 529:** change `if (firstDrawFailed || leaving) return;` to `if (firstDrawFailed) return;`
2. **After line 542 (`if (headset && !session) return;`):** insert one line: `if (!session && leaving) return;`
3. **Lines 489–490 (comment only):** clarify "on desktop (outside an active XR session)".

**Net diff against `7880a9453`:** `1 file changed, 3 insertions(+), 3 deletions(-)` (only 2 executable lines moved/changed: line 529 and the new line after line 542).

Why `!session && leaving` is exact:
- When a headset session is active and presenting (`headset && !headset.ended() && renderer.xr.isPresenting`), `session` is non-null, so `!session && leaving` is `false`: `session.frame(xrFrame, again)` (line 549) and `drawHeadset(night.engine.world)` (line 576) run untouched and never skip a frame for `beforeunload`.
- When `headset` is non-null but not presenting (`!session`), line 542 already returns.
- When `headset` is null (desktop), `session` is null, so `!session && leaving` is `true` while `leaving` is set, holding desktop ticks and `draw(...)` identically to `7880a9453` and resuming on interaction, focus, visibility, `pageshow`, or the 1 s fallback timer with `before = null`.

## 2. What the New Row's Words Become

If `tests/page.b6822-beforeunload-hold.test.ts` were paired with the desktop-only form, its description becomes:

> "Beforeunload Draw Hold (desktop only): (1) on a real reload of a seated desktop rough page (outside an XR session), 0 WebGL draws are entered between beforeunload and pagehide; (2) after a called-off leave with the desktop page still visible, drawing resumes within 1.2 s with 0 catch-up ticks of the world's clock; active headset sessions are not held by beforeunload (Headset: UNKNOWN)."

(The two existing browser test bodies in `tests/page.b6822-beforeunload-hold.test.ts` already run on desktop `rough` outside XR and require no behavioral change; an optional third row in the emulator could verify that an active emulated XR session still calls `session.frame` / `drawHeadset` if `beforeunload` fires, though the emulator is not a real headset.)

## 3. What Is Lost

- **If a browser fires `beforeunload` while an active WebXR session is still presenting** (for example, a tab reload or close initiated before the XR session ends), `drawHeadset` is no longer held between `beforeunload` and `pagehide`, so any post-`beforeunload` XR frame entered in that window is not suppressed by this guard.
- On a real headset (`Headset: UNKNOWN`), whether the browser even fires `beforeunload` before ending the XR session (`session.end()`) is `UNKNOWN`.
- **What is gained in exchange:** a called-off leave can never freeze a headset player's view for up to 1 s (avoiding head-locked frame freeze / motion sickness risk in XR).
