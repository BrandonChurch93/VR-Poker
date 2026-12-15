# B8018 Default: cap_b8003.mjs (c3c8b4152a) Lines to Differ for the 4 V1 Stills
1. l.22, l.40, l.43, l.58 (needed for any draw): tools/lib/browser.mjs launch() returns { browser, page }, not a Playwright Browser; destructure { browser } (and import closeBrowser for l.58) so browser.newPage() at l.43 works.
2. l.7: point default OUT_DIR inside /dev/shm instead of /tmp/b8008_cap_out.
3. l.42: take tiers from argv (["rough","film"] for 07307998 base; ["rough"] alone for afe4d92eb1 and b570dea921) instead of hard-coding both tiers.
4. l.44-45: change viewport and query from 1280x720 preset=hand.ante&seed=42 to 2720x1530 preset=hand.before-draw&seed=1987&tier=${tier}&w=2720&h=1530.
5. l.49-50: replace step(2) and still("eyes") with step(4416) and the V1 room camera name (room.v1).
6. l.52: change output filename from hand_ante_s42_step2_${TAG}_${tier}.png to v1_${TAG}_${tier}.png.
