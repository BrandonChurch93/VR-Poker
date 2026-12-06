# The night's end with an order in the reach, on the desktop page (B1338, 2)

Read on the scratch merge `4df212471ecaede1eb2a20c7b4aea01a0c96a3e9` (never pushed): the heads' branch
`f9299b355ec62d55d51a4058715d5d5f56a42c8a` (merge 8) with the shop's `852021ea9fa9cba91fab2292646bed757d8768ac`.
The tree was clean; the tool lay outside it (`/tmp/b1338/nightend.mjs`, kept here as `tools/nightend.mjs`).
Nothing in `src/` was changed for it.

    TREE=<the scratch tree> node nightend.mjs --out <folder> --name desk_1280x720_nolimit --limit 0

- `desk_1280x720_nolimit.record.json`: the row, the page's world after it stood up, and the same night stepped.
- `desk_1280x720_nolimit.frames.json`: every frame the tool's reader saw (stamp, tick, ui.screen, seated, dollars, serve, bought).

Not run to its end: the same at 1280x720 with the browser's frame limit on (the click on "Sit down" did not come
back in 30 s) and at 320x180 (the page hides "Sit down" at that size).
