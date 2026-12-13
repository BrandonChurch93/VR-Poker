# FORECAST.B7335.1 — the men's builder, on the lead's B7335 (3): the picture's camera, its runner, and the one start. Pushed before the start

Clock read 6:49:09 PM MT, Dec 12, 2026 (by the script that wrote this line). Root 1792 MB free, memory's available column 7018 MB (MEASURED by the same script). Checkout scratch/men_builder-b7162-top at de06a74e, git status 0 lines. No process of the tree is on.

## Misses first
1. Reads by file made for this paper with no forecast and no start (kept as readings): src/capture/api.ts lines 278, 358, 440 to 445 and 780 to 830; src/scenes/table/layout.ts lines 1 to 110 and its money rows; src/scenes/vince/built/man.ts 725 to 737; src/scenes/sal/puppet/pose.ts 31 to 35; config/showcase.json 622 to 640; my row and my runner. None changed.
2. Guard on my own PAPER.B7327.1: it named the rows "0743e0b4 above, 186b70d5 below". No start on 186b70d5 is granted (B7285 (6)), and my starts stay on de06a74e as it is (B7272). So the tree with the rise is de06a74e: by my paper it differs from 186b70d5 in tests/men.topuprise.test.ts alone, which the page does not load. Correction C23: for "186b70d5" in that paper's picture read "de06a74e".

## The camera, as numbers
- place [-0.449, 0.78, 0.502] m; aim [-0.53, 0.78, 0.11] m; field of view 50 degrees (upright, as three's camera takes it); picture 2720 by 1530.
- Space, by file (src/scenes/table/layout.ts 9): the room's; x is the player's right, z is toward the player, the origin is under the table's centre; y up from the floor.

## How they were reckoned (by paper; no place of his hand was read from a run)
1. Vince sits at [-0.859, 0] facing +x (layout.ts SEATS). His right is [0, 0, 1] by pose.ts 34 (r = [-f.z, 0, f.x]): his right hand is on the player's side of him.
2. His money lies at [-0.36, 0.045], its stacks at [-0.395, 0.026] and [-0.35, 0.088] (layout.ts 287 to 291). A top up takes his right hand to it over the rail.
3. The rail, by file: felt radius 0.517, table radius 0.6, felt at y 0.74, the rail 0.012 over it, so its top by the layout's numbers is y 0.752. My row counts a pad as over the rail from 0.515 to 0.601 m out. The rail's highest drawn face: NOT READ for this paper.
4. Where his hand crosses the rail: a GUESS between his money (z 0.03 to 0.09) and his right shoulder (z about 0.2): z 0.11, and 0.541 m out from the centre, which is x -0.53. That is the aim, at y 0.78 (28 mm over the rail's top by the layout).
5. Edge on: the camera stands on the line that touches the circle through the aim, 0.40 m from it toward the player. The aim's bearing is atan(0.11 / 0.53) = 11.7 degrees; the touching line's way is [sin, cos] = [0.203, 0.979]; place = aim + 0.40 x that = [-0.449, 0.502]. That is 0.673 m out from the centre, 73 mm outside the table's edge, in the air, at the aim's own height, so the look is level and the rail's top lies 28 mm under the picture's middle line, seen at 4 to 8 degrees.
6. What the picture takes in at the aim's distance: 0.40 x tan(25 degrees) = 0.187 m up and down, x 16/9 = 0.332 m left and right. So his hand may be 0.33 m off my guess along the rail's width and still be in the picture.
7. NOT READ: the camera's near limit; whether a thing of the room or of the player stands between the place and his hand.

## The runner
out/work/men/b7335/side.mjs, pushed beside this paper as scratch/men_builder/b6036/side.b7335.mjs, blob 740c8fbccc7e5f417e3309651d74372434375f21. It is the runner of B7205 (out/work/men/b7205/seat.mjs) with: the stills' folder changed to /dev/shm/men_builder-b6106/b7335; the camera's three numbers as one line; ONE new call, window.vrPoker.setCamera(place, aim, fieldOfView), before the first still, and a line that prints what the page gave back. still("eyes") is kept: by api.ts 440 to 445 the free camera, once set, is what a still is drawn from. No file of the tree is changed.

## The ONE start
node out/work/men/b7335/side.mjs rough de06a74e 68316 68320 68324, on the checkout as it is (de06a74e, the tree with the rise), under my gate script, bound 125 s.
- Night it walks, by file: the page itself, mode capture, preset night.first, seed 1987, stepped by the page's own step() from tick 0 to 68,324.
- Forecast: exit 0; three stills written; Vince in "top up" since 68,312 on all three; 60 to 100 s; no red (the runner has no row). Lowest root 1,780 MB or over; lowest memory 4,000 MB or over. The stills go to /dev/shm, about 6 MB each, 0 MB on root.
- The risk I put at 3 in 10: his hand or the rail's top is not in the picture, or a thing stands before them. Then I stop, say what the stills show, and wait (B7335 (4)).
- If both are in the picture, edge on: the second start granted in B7335 (4), tree 0743e0b4 (the tree without the rise), the same runner and camera, bound 125 s; my checkout changed to 0743e0b4 detached for it and put back to scratch/men_builder-b7162-top after; the same forecast in seconds and MB.
- After: the stills pushed on stills/generated_men_builder (head 03225824 now, by ls-remote). Their git objects cost root about 19 MB a tree; forecast root after both 1,745 MB or over.

## Standing
Nothing called MET; nothing named, offered or laid. Film, the rest of the hand and the count of top ups are not granted and not started. The picture is drawn in software: not a headset.
