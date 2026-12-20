# B14850 — case beer, actual opener and right-hand ante

The first desktop run took one sealed beer with the left hand, opened that bottle with the left-held opener and paid one $10 ante with the right hand. At the next player turn the same open beer stood on the felt. No shop order, purchase, move refusal, console warning or page exception was observed.

## What the receipt shows

- From the ordinary lobby, seed 1987, You ante pending. Tab, drag to look, E toward the near half of the open case (01). The stock counter beer.made changed once, 0 to 1 at 3939, leaving 11 of 12. The left hand took beer_bottle.0 at 3940. It stood sealed on the felt by 4193 (02).
- Left grip on bottle_opener at 4512. The last 15 consecutive ticks through the pop were within 55 mm of the upright bottle top: maximum 53.425 mm, final 18.849 mm. One beer.pop at 4712; cap.3 came from that bottle (03, eight ticks later). Activity, hands and game rows report the same single take and pop, not three of each.
- After laying the opener, the left hand moved stack.You.14 to the right without betting. Cash stayed $200 and pot $30. Tab, right grip on that same stack at 5482, deliberate drag past the line, one ante at 5751. Five cards and You to act at 6720, cash $190 and pot $40 (04). The bottle remained open, upright, full and asleep on the table.

This verifies play continuity, not grip-quality or exact landing accuracy. The left sleeve looks partly transparent against the case in the stills. As in the earlier route, requested and actual resting positions differ: bottle x/z −0.150/0.380 to −0.216/0.404 m; opener −0.025/0.405 to 0.151/0.279 m. This run does not clear the earlier reach or collision findings.

## Reproduction

Clean package 3945ac780970a5a8082a4b05b853f97428f1dbdf, tree b84c3b5d1edcb4ce609cdb30b6a020f729d0f316. Build with the approved reference copy configured, npm ci and npm run build:play. From that clean tree run `node /path/to/proof/tests/case-visitor/desktop.mjs /new/external/output`. Pinned headless Chrome, 960×540. Browser mouse and keyboard only for play, diagnostic stepping, projection and observation. Not a headset or wall-clock test.

Run `node tests/case-visitor/check.mjs` from the proof root and `sha256sum -c SHA256SUMS` here. The raw receipt records inputs, trusted browser button/key observations, summary transitions, marks and events. Tick labels are post-step, one after internal event timestamps. Pose rows contain tick, beer ID, location, holder, seal, position, orientation, opener holder and position, left grip blend. The stock counter is the number extracted, not a visual count of drawn bottles.
