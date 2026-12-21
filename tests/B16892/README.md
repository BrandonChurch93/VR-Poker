# B16892 · Quick T on a shut boombox

Base 5645394457362514fc7d3a76b1e996a3155dc56a. The deck stays shut throughout. Kit 13-SHOP §5 specifies Play and Stop; src/hands/mouse-keys.json, tip, explicitly says to hold the boombox and tap T to play or stop.

From the project root run `node_modules/.bin/tsx tests/B16892/shut.ts`. Node 20.20.2, Dec 21 2026 MT. Setup inside 120/240 s, red 5.921 s (35/70), green 6.613 s (60/120). No render, real playback, XR session or B16883 rerun. Green stdout SHA256 ab0a9c4f425d43a3903ed1b331816ccc875d64e0a7b15401bec7869d781aacd8.

## Live-mode evidence

New night.later seed 451, shipped list read. The fixture orders once with shop.buy:boombox, then uses mouseHands to look down, lean, take the delivered box and sit back. Delivery 1157, bought.1 settled in the right hand by 1546. No Eject, no direct transport requests, no synthetic state in the engine.

Before: down and up queued in one sample left pinch at zero. Quick Play at 1546 and quick Stop at 1594 each emitted zero tape rows, leaving the deck stopped and playing respectively. Six-tick positive controls at 1567 and 1615 worked. The old one-sample retention required an open door, though the control is the same.

After: the existing one-sample edge now applies to a fresh T on the delivered, held deck independent of hinge angle. The mouse does not pick Play vs Stop; the shop still does. The gate checks the same hand and button, full grip, tracking, recovery, receipt, location and active seat. The camera condition, XR sources, transport state and sound gate are unchanged.

| Input | Play tick | Stop tick |
|---|---:|---:|
| Down/up in the same sample | 1546 | 1567 |
| Two down/up pairs coalesced in one sample | 1588 | 1609 |
| Held 45 ticks with extra down events every tick | 1630 | 1696 |
| Ordinary six-tick press | 1762 | 1789 |

Each produced exactly one tape.buttons play and the two expected transport rows, all on the initial tick from thing:bought.1. Play started tape.hiss and tape.donnie; Stop stopped both. No tape.load, no door movement, no lost grip or additional purchase.

## Isolated input controls

In both stopped and playing states, 16 disabled or interrupted copies of the current world compared the sampled hands to no-input controls. These include invalid receipt, broken unit, changed grip or holding hand, partial grip, tracking/recovery, XR body flag, page, game over, autoplay, help and leave. Four more source controls cover cancellation, switch, keyboard focus and a stale stamp. A skipped-source tap read 21 ticks later produced no retained squeeze in either state. These are mouse input checks, not live headset or browser tests. No full suite run.
