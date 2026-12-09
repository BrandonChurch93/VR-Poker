# The page's print under Vince's D2.r04 (the lead's B4382): head bone and every weight a tick

Written Tue Dec  8 21:21:51 MST 2026 (Mountain Time). A print, no bar, no change to any game file.

HOW (all MEASURED, read by script from the trace file beside this note):
- Commit drawn: agent/men-breath-act cf314303da981b2cb165d68ab0060c7cc559e3da, film tier, seed 1987, preset night.first,
  the page opened in capture by tools/lib/page.mjs (a built copy of the site), autoplay on, stepped a tick at a time.
- Row D2.r04, its first tick 19,695; the game's laugh for Vince runs 19,696 to 19,808. Read: ticks 19,695 to 19,727 (33 ticks).
- On EVERY tick the page drew one still from the seat's eye (aim -0.8392, 1.1065, 0.0090; fov 40) and then the head
  bone's aim in the room, the head's mount, the chest bone, the two holds and every weight of the face were read from
  the scene as drawn (scratch tool zz_rowstrip3.mjs, --trace 1; not committed).
- elev = asin of the bone's forward axis' height, degrees; yaw = atan2 of that axis' x and z, degrees.

WHAT THE PRINT READS (MEASURED):
- The head bone's elev and yaw differ from the tick before on 32 of 32 ticks; the chest's height and both holds' heights
  on 8 of 32 (the ticks that divide by 4: 19,696, 19,700, ... 19,724); the chest bone's elev on 0 of 32.
- Head elev: least -8.6104, most -2.1244 degrees (span 6.4860); turning points on ticks 19,700 (-6.4454), 19,703 (-2.2638),
  19,709 (-8.6104), 19,716 (-2.1244), 19,721 (-5.6826). Largest step in one tick 2.1331 degrees (tick 19,712). Yaw span 2.4375.
- Read on the ticks that divide by 4 alone: -3.9113, -6.4454, -3.6098, -7.9038, -5.2047, -2.1244, -5.5143, -3.7755
  (steps -2.5341, +2.8356, -4.2941, +2.6991, +3.0803, -3.3898, +1.7387 degrees).
- Weights: 68 read a tick, 27 change in the window, 41 do not. Of the 27, the ones that move through the laugh
  (eyeSquint, cheekSquint, jawOpen, mouthLowerDown, mouthUpperUp, the eyes' look) change on 29 to 32 of 32 ticks;
  the ones that are set at the laugh's start change on ticks 19,696 and 19,697 alone (eyeWide, mouthFrown, mouthPress,
  vince_toothpickBite) or on 19,696 to 19,702 (mouthSmile, browInnerUp, noseSneer).
- Chest height against tick 19,695 (mm): -0.310, -2.598, -4.860 (tick 19,704, the pulse's top), -3.496, -2.502, -1.876,
  -1.617, -1.725; the two holds move by the same mm on the same ticks.

UNKNOWN: whether a seat in the headset shows the same (this is the capture page's draw, not a headset's).

Files: page_print.txt (the table by tick, and the 27 weights by tick), trace.json (everything read, all 68 weights a tick).
