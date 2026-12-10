# B5794 (4a): where the film man's left arm first parts from the rough man's

sal2, Dec 10 2026, 4:12 AM MT. By files, with the probe's reads of 3:42-3:47 AM already in hand. No file of the scene changed.

1. Not in the body files' bones or clips. Sal's two body files (public/assets/men/sal-body.film.glb, sal-body.rough.glb) hold the
   same rest for every node they share (0 of 57 apart by more than 1e-6) and the same keys in all 143 clips (0 clips with a key
   apart by more than 1e-5). MEASURED: python3 /tmp/k/b5794/glb.py (print b5794.glb.txt).
2. In the points of the meshes. src/scenes/sal/built/sip.ts lines 473-513 (`makeSipRig`) list, for every skinned mesh of the body
   file, the points that weigh more than 0.01 on forearm_L or a bone of the left hand, and `clearStandingGlass` (line 948) moves his
   left arm until none of those points is in the standing glass. The film file hands it 2,574 points in 4 meshes (sal_body 1,060,
   sal_jacket 1,054, sal_shirt 298, sal_buttons 162); the rough file 724 points in 2 (sal_body 595, sal_jacket 129). MEASURED:
   python3 /tmp/k/b5794/pts.py (print b5794.pts.txt).
3. The calls: src/scenes/sal/built/man.ts lines 1678-1680 (the read of the mix), 1933-1936 (the read one step back), 2538-2550 (the
   draw's own), under the comment at 2507-2508 (B1162 (5)(a) and B1288 (4): "keep every vertex of Sal's left hand clear of the
   glass"). The right arm has the same from the same lines (B1344 (3), his money): the right hold is apart in 9 cuts, 2.42 mm at most.
4. By a written rule, and by no rule that the tiers go one way. The rule written is that every point of the arm's own mesh clears
   the glass; each tier's mesh is cleared by its own points. No file says the two men shall take one way, and man.ts lines
   2099-2100 say of this guard that it "is a search in stages that a chest 0.1 mm higher ends on another stage of".
5. What fits this in the probe's reads (MEASURED, python3 /tmp/k/b5760f/part.py, print b5794.part.txt): the 1,176 cuts are
   exactly those that follow 15 clips of 55: "deal" 0/1/2, "shuffle" 0/1/2, "fold" 1/2, "gather the cards", "push the pot",
   "pull in the pot" 0/2 (84 of 84 each), "deal the draw" and "dealer draws" (72 of 84 each), "look at his cards" 1 (24 of 84).
   In 1,109 of them the left wrist is already apart on the sip's last step before the cut (least 0.026 mm, middle 2.09 mm, most
   34.50 mm on an axis). Sip variant: 392 each.
6. What is not shown: that this guard is the first place and the only one. No read with the guard off was made (that is a change
   to a file of the scene). The other reads of mesh points into his pose that I found are serve.ts (the serve, not in these cuts)
   and the head's fit; the wrist guard (wrist.ts) and the lift out of the felt (man.ts 462-475) read bones alone, and the bones
   are the same.
