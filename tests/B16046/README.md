# B16046 — stock sound inventories

U ba78d060fb91e3c572c35cbac211088c4c00a130 failed both checks. Its direct child 619f39edf7fe4176b8e9b39d88a35fed4cba5e40 contains only the two unmodified stock generator outputs and passed both checks. These are console notes and error excerpts, not raw logs.

Sparse prep (120 s estimate, 240 s group kill): PG 15358, 5.715 s, 17988091904 bytes available. Independent reference copy from tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 under out/work, VRPOKER_REFERENCE_COPY set, 15/15, MANIFEST.sha256 digest 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83.

Each row below used a 15 s estimate and 30 s group kill. Commands follow npm run sound:played, with (none) meaning no arguments.

| State | Arguments | PG | Available bytes | Wall s | RC |
|---|---|---:|---:|---:|---:|
| U 09:20:30 UTC | -- --check | 15611 | 17696493568 | 1.606 | 1 |
| U 09:20:31 UTC | -- --shop-music --check | 15702 | 17696485376 | 2.618 | 1 |
| regenerate game | (none) | 16065 | 17696460800 | 1.706 | 0 |
| regenerate shop | -- --shop-music | 16123 | 17696464896 | 2.434 | 0 |
| clean child | -- --check | 16613 | 17696419840 | 1.605 | 0 |
| clean child | -- --shop-music --check | 16695 | 17696415744 | 2.507 | 0 |

~~~
sound:played: src/sound/PLAYED.md is NOT what the tool writes now. Run npm run sound:played.
sound:played --shop-music: src/sound/PLAYED-SHOP-MUSIC.md is NOT what the tool writes now. Run npm run sound:played -- --shop-music.
~~~

546 files read per report. All 89 game rows reached by code, 27 writer calls without an ID read, zero plan faults. Shop/music: 49 rows, 48 PLAYED, tape.load still PLAYED BY THE CODE NO FILE; 9 game sounds via shop hooks (8 exclusively), 13 hooks without an ID read. No change to counts. Only line numbers changed (38 game references, 145 shop). For comparison only, cmp found both pairs byte-identical after sed -E 's@(src/[A-Za-z0-9_./-]+\.ts:)[0-9]+@\1#@g'.

SHA-256, U then child:

~~~
src/sound/PLAYED.md
a3a0a57b6bd2cc905683f431bef4df7b9902aa7859b8a6c384f92e6af3146ebe
6d419c34d69f447a95b18b3784b920b94efd8042410024fbc0726f8f9dd8cf23
src/sound/PLAYED-SHOP-MUSIC.md
14d10460137a908b8eb447515c541fd6d76c01e545aa65269134329773096e81
8d68deb2815fc520dff623f2cf4e18b1e9b7e4698896eedef12a5005a907dd80
~~~
