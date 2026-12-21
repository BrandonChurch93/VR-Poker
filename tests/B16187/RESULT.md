# B16187 — AG private local desktop guest

MEASURED Dec 21, 2026, 03:27–03:29 MT. One ordinary browser visit on a fresh loopback origin, served only from the [B16178 sealed play folder](https://github.com/BrandonChurch93/VR-Poker/tree/2df5b1a1d94cc00e3f73026b6dd1baa497790ca5/tests/B16178) at 05715a6692cdd1bdd87539dad0bbc3156bfc9887. No page script injection, game-state access, stepping, external host, publication or rebuild. The desktop viewport was 1280×800 at scale 1. At least 5 GiB was free.

The Sit down button entered the opening welcome. W raised the wristwatch. H was sent next; the last frame shows a new caption and raised watch, not a visible Help panel. No claim for Help opening, an ante, a dealt hand, late support, remote guest access or headset behavior.

| Event | Start after HTML served (s) | Screenshot call duration (s) |
|---|---:|---:|
| lobby.jpg, ready button | 19.327 | 0.167 |
| Sit down click requested | 23.050 | — |
| seated.jpg, “There he is!” | 44.208 | 8.006 |
| W requested | 54.477 | — |
| watch.jpg, wrist raised | 70.245 | 11.241 |
| H requested | 83.445 | — |
| help.jpg, next welcome caption | 92.129 | 8.287 |

These are wall times around browser calls, not game-clock, input latency, renderer frame times or FPS. times.txt gives Unix nanoseconds. The first lobby screenshot transfer exceeded the command-length limit before writing a file; smaller binary transfer chunks saved the next capture from the same visit. No restart.

The static server hashed every response body against the sealed inventory before sending. served.tsv contains completion Unix milliseconds, path, bytes and SHA-256. All 102 distinct served paths (78,152,987 bytes) matched, including the HTML and assets/index-B_4i-rgv.js (1,048,604 bytes, SHA-256 31cd07e92ae1fac6cbb57307c9130fd2e984afec14da8a2681b1d8bd426943f7). The complete 128-file inventory and site hash matched again after closing the tab; see post.json.
