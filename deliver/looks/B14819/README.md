# B14819 — desktop ranking release and fresh visit

The shop stayed closed through a measured finger crossing. A subsequent house-card pickup and fresh tap reached lighter detail and Back without an order, then the player paid one ante and got five cards.

Clean local build d5fe7e2f6a21610dec5d3b4ebc1711878df8294f, tree 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63. Bundle SHA256 bce202dac76fc8e163c6508960ba0a23cf2512b56889a0e6b84714ef9cad1e44. The public proof branch starts at 802f114e2 and does not contain the build history. The build stamp and Chrome version are in receipt.json.

From that clean game tree with approved reference **copy** configured, npm ci and npm run build:play, run `node --import tsx /path/to/proof/tests/rank-visitor/desktop.mjs /new/external/output` with ImageMagick available. The runner at f7883ad95 uses the normal lobby, seed 1987, headless desktop Chrome at 960×540, trusted mouse and keyboard, first-person viewport resized to 800×450 without cropping. Diagnostic stepping, projection and observation only; no game commands, state edits or camera overrides. This tests input and transitions, not live frame rate or VR.

## Observations

- At You ante 3569, approach rankings, Tab left, take 3639, F to read (01), Shift-wheel +100, carry +80 mm x and +50 mm z. Pointer up 3889. The tick numbers are post-step world samples, not the event's internal tick.
- The 38 samples reconstruct the left index using the game's fingerOnCard on recorded wrist, pinch, curl and card pose outside the page. Gap at 3904 still holding: 18.383 mm; empty 3905: 5.154 mm; touching 3906: 2.674 mm; 3908: 24.106 mm. This is a geometric crossing, not a logged internal press. Rank asleep at home 4069 (02). Every step checked for shop state changes; no opening until deliberate right pickup 4128.
- The move named buy.card is that pickup, not a purchase. Left tap changed grid to lighter detail 4360 (03), Back restored grid 4458, put-down closed 4765. No order, reserve, purchase, serve, spend or move refusal observed. Stack push paid one $10 ante 5293, five cards at You turn 6167 (04), $190 and $40 pot.
- Attempt 1 (7e3ff2ec1) at 800×450 hit the phone-width gate (≤820 px): hidden disabled Sit timed out before gameplay. See lobby-miss.json and lobby-miss.log. No gameplay misses on attempt 2. No console warnings, errors or page exceptions observed; OBS lines record trusted DOM events. Raw second run in desktop.log and receipt.json.

Verify with `sha256sum -c SHA256SUMS` here.
