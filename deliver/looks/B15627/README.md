# B15627 · Canvas wheel to held cash

On AS 3951dcf5c745f6f0b6b1adb306f50587f3d40ad5, a Shift gesture delivered only on X turned the same way for either sign. The listener now prefers nonzero Y, uses X only for Shift with zero Y, and leaves Ctrl, Meta, unseated, zero and nonfinite selected deltas alone. Plain vertical wheel still lifts or lowers; Shift turns, not lifts.

## Three starts, no retries

Synthetic EventTarget with the actual canvas listener and production mouse hands on a bench table. This is not native device, browser or guest-site evidence. Each run used a verified external reference copy, a 5 GiB disk floor, and a 35 s estimate / 70 s cap.

```sh
timeout -k 4s 65s npm test -- tests/hands.canvas-wheel.test.ts --maxWorkers=1 --no-cache --retry=0 --reporter=verbose
```

1. [Initial fixture](start1.log) c86e791e343bc882b43038fd2b3d95bbafc04c30: exit 1, 5.910 s. Invalid expectation of a move before wheel, not product evidence.
2. [Corrected fixture](start2.log) 976299c9f4a49a30ac3fc397f2dbdda5c1b365ca: exit 1, 5.910 s. Required exactly one wheel and no move. Vertical, mixed, horizontal pairs yielded 1→0, 1→0, 1→2. Eight gestures meant to pass through were each blocked and dispatched once. Ctrl added 40 mm lift and Meta rotated.
3. [Listener change](start3.log) 88e8d4a0ad760ab58c764d14b48459184617198a: exit 0, 6.012 s, 1/1 passed. All three pairs yielded 1→0. All eight ignored gestures were unblocked with no dispatch or change. Both starts 2 and 3 retained the left stack, lifting 119.6874 mm then returning within 0.279 mm of start. Fixture unchanged: SHA-256 45e3579ad86c6c93ef5c501d69a93c42c737e4198ef59d9041a482e484fa45f6.

## Raw log checksums

```
3d75bf979baedca803666ca4fcca519048ebd24c71446ce0e64c53d66a4c97aa  start1.log
afcd1f8891550b26ece9ba68ef5fe08b1c4f0ff099c1e4835b7472faa1ec1012  start2.log
2258ced9b2bf3a010f88d6f06d6637befcd906477573b0e8e01e301322e881c9  start3.log
```

## Exact product change

```diff
diff --git a/src/main.ts b/src/main.ts
index 9ac0e60..928d88b 100644
--- a/src/main.ts
+++ b/src/main.ts
@@ -307,9 +307,12 @@ const makeStage = (): Api => {
         canvas.addEventListener(
           "wheel",
           (e) => {
-            if (!api.seated()) return;
+            if (!api.seated() || e.ctrlKey || e.metaKey) return;
+            // Shift can put a wheel turn on the horizontal axis. Plain lift stays vertical.
+            const dy = e.shiftKey && e.deltaY === 0 ? e.deltaX : e.deltaY;
+            if (!Number.isFinite(dy) || dy === 0) return;
             e.preventDefault();
-            api.mouse({ type: "wheel", dy: e.deltaY, shift: e.shiftKey });
+            api.mouse({ type: "wheel", dy, shift: e.shiftKey });
           },
           { passive: false },
         );
```
