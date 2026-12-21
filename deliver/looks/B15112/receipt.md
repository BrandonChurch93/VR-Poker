# VR Poker · December 20, 2026 · Release F

The one in-place update returned `uploaded` at 6:35:58 PM Mountain time. It returned the [existing VR Poker address](https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg) for app `12013ac6-3b27-4b2f-b869-8afb649a39be`. There was no second deployment, new address, publishing action, permission change or rollback in this operation.

## Input to the upload

The unmodified `npm run build:play` used commit `47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0`, source checkout tree `f2bd0276bbd6673a73c63f9642dec609f4c72685`. The upload root was `out/work/b15056/F/out/work/play/site` relative to the B15004 workspace. Its parent’s [build report](../B15056/build.json) was not part of the site.

| Local input | Bytes | SHA-256 |
|---|---:|---|
| Site, 124 regular files, no symlinks | 143,821,130 | `17b0d8177af724c901f424be0108ca04bf9b91e348788b55a2d3664695860a46` |
| `index.html` | 9,483 | `13323c2f0e2cae62d7ac7f3afddb817e0b4473281c4e3128993a2d1803681860` |
| `assets/index-Bk3tdDwl.js` | 1,006,726 | `12d3211a550ef08aeb164d1fde3ea75378f5a43d00a98201a830abb78cd248d4` |

The site digest is the repository’s `siteHash`: sorted relative path, newline and file bytes for each file. It was unchanged immediately before and after the operation. The separate [path, length and hash manifest](../B15056/site.tsv) has SHA-256 `fe69e27e9b53add453dd8a043378c5fce922000ab7e74d04c192888141ee7c23`. The local HTML names `./assets/index-Bk3tdDwl.js` as its module entry. The local, uncompressed JavaScript length equals the independently reported decoded length of 1,006,726 bytes. A matching length is not a guest response hash.

## What the browsers established

- **First signed-out visit:** the [request log](../B15097/guest.jsonl) records document HTTP 403 at 6:36:14 PM MT. A verification page remained after two minutes. No game frame appeared, and this run observed no game files. It did not establish an app sign-in requirement or a game error.
- **Independent signed-out visit:** the operator reported HTTP 200 and the F entry filename. Commit `536b7b62920e66c5160b7011c01044c401e9b5bb`, path `deliver/looks/B15102/seat.jpg`, shows the seated greeting “There he is!” in the hosted page. The still’s SHA-256 is `5c8e4a6971bede3429adaac8cb5defaf2381f566a1f43b420c222310637d860c`. The still proves a visible seat, not a network inventory, a full hand or headset support.
- **Local hand:** [B15056](../B15056/README.md) records a separate loopback desktop session through ante, draw, payout, Help, Leave and re-seating. Those actions are not attributed to either public session here.

This receipt does not certify that all 124 files were requested or matched, that the hosted HTML was byte-identical to the local file, or that a physical Quest ran the game.
