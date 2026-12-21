# Ante gesture

The [sanitized second log](start-2-sanitized.txt) retains every milestone and the receipt. Only milestone ticks and final state were logged; intermediate times below follow from [the input functions](continuous.mjs#L94-L135), not new measurements.

- 5437–5468: return drag to (0.94, −0.18) over five moves, down for two ticks before 20 moves to (−0.06, 0.82), up then five ticks. Rest 40 ticks.
- 5509–5536: select the highest unheld player stack at z > 0.2 m, breaking ties toward greater x. Move 28 times to its projection. Rest 18 ticks.
- 5555: down; advance 90 ticks.
- 5645: active hand holds selected ID (assertion passed). Move 28 times to the projection of (−0.04, feltY, 0.09) m. Rest 18 ticks.
- 5691: up after 136 ticks held down. Advance 60 ticks.
- 5751: first failed assertion. No subsequent step.

The gesture from 5509 accounts for 58 of 264 hashed inputs. The individual positions, selected stack ID, hand trajectory and cancellation state were not serialized. Pointer targets do not establish actual release coordinates.
