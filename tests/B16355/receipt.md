# B16355 — desktop W on the return from closing Help

MEASURED Dec 21, 2026, Mountain Time. The [earlier observation](https://github.com/BrandonChurch93/VR-Poker/blob/abbca047e375860a520feeaa8a64ed4f8131a62c/tests/B16340/receipt.md) reproduces in the live-mode engine. This is a new Node regression test, not another browser visit.

The [test](watch-withdraw.test.ts) reads the sound list, starts night.first with seed 1103960688 and autoplay off, and uses the normal A shortcut at 3813, then mouse W at 4777, H at 4831, H at 4902 and W at 4978. It steps one tick at a time and reads the mouse snapshot without writing it. Help opens at 4881 and closes at 4957. At +21, the fingertip is off the button, but two return phases still have 21 ticks left. The existing W guard rejects a nonempty line. Before the fix the watch stays raised even 180 ticks after the first free step.

The change accepts W only during the marked withdrawal of a confirmed Help close after contact clears. It finishes that motion unchanged, starts the existing lower on the first free tick (4999), and discards superseded requests. The existing instruction to wait for the finger remains safe. The tests cover no W, opening, approach, normal W, cancel (the event sent on blur, pagehide and hidden), pointer down/up, wheel, Tab, L, R, a second W and H. Adjacent tests exercise grips, returning from seat holds, Leave, taps, press timing and arm movement.

Both runs kept the player's betting turn and logged two watch.help presses and exactly two watch.button play rows (4881 and 4957). UNKNOWN here: native audio starts, real-time browser behavior and hardware XR. No rendering, deployment, script, UI, timing or sound changes.

## Three starts

- Setup, 05:25:41–05:27:50, estimate 180 s, cutoff 360 s. [Clone](setup.log) left the no-checkout index empty; [materialization](setup-materialize.log) used sparse read-tree. An [out-only filename split](manifest.log) on spaces was corrected by retaining full names from the tab-separated tree; [15/15 verified](verified.log), manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. The approved directory was excluded. An [unsupported sparse-add flag](install.log) was removed before [npm ci](install-actual.log), 10,218,889,216 bytes available. No second install.
- [Red](red.log), 05:28:19–05:28:52, estimate 45 s, cutoff 90 s, 9,738,960,896 bytes available. Unchanged production base b6a8d28277681f9646b3fec26788ba730a659297. Only the first-free and settled wrist assertions failed; the other test passed.
- [Green](green.log), 05:29:21–05:31:09, estimate 240 s, cutoff 480 s. Same test hash as red; 58/58 in 9 files, then typecheck exit 0. Available bytes 9,738,805,248 and 9,738,780,672 respectively. The log identifies the red parent and SHA-256 of the tested mouse.ts working copy.
