# B15189 · Fixed H3 and H4 hand studies

MEASURED on K 12ae87145f6eddabe405728a8561f56d80172ce5, tree 5c39898ec8db97ecf1abb2a0f23d6d1fd754d7cf. Clean checkout before and after each stock still and comparison. Original records 12ae871 without changes. No product or reference changes.

- 41956 hands.h3, 20.57 s draw. 89168 hands.h4, 18.59 s draw. Each 2752×1536, film 16 samples, hand.before-draw seed 1987 frame 0. These are fixed studio poses from src/capture/studies/grips, not a hand played in the room or a physical controller test.
- For each n = 3, 4: node tools/compare.mjs --key Hn --frame ../B15189.hands.hn.png --view hands.hn --max 5700x1800 --out ../B15189.hands.hn.beside.Hn.png. Both sheets 5572×1696, build on left, equal-size R5 external copy on right. Each original keyed record, source digest, copy digest and output digest checked. No fitting.
- External copy verified against tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 (16 blobs, 15 manifest hashes, 14 configured pictures). Both comparisons read only that copy. JPEGs are whole resizes, 1280×714 singles and 1280×390 pairs. Files compared to the external originals before commit. See sibling B15200 for the same-build H5 pair. No rating.
