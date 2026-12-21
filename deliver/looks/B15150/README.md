# B15150 · K stock take timing audit

All four B15130 takes use **silent lengths with shipped mix**, including the menu and quarters working movies if rendered directly. This is a comparison of recorded data, not a new take, clip, listening claim or judgment of the page. K tools/phase6takes.mjs starts a night without calling readTheList. See src/sound/testing/listread.ts:1–19 and tools/phase7take.mjs:16–22,245–268. Across 27 line starts, zero have the manifest file duration. All files are available; that does not make their schedule valid.

Ticks at 60Hz. World = endTick minus startTick from slices.talk.started, file = round(60 × pieces[0].seconds) from public/audio/manifest.json. Sound = startTick + 60 × timing.sound, word limits from timing.words; these are natural spans before key reuse. Negative or zero overlaps excluded. Next-play comparisons reflect the next line, not necessarily the next actor. Separate voice keys can actually cross. On a shared key the previous row ends with a 3-tick fade, so a nominal shared-key overlap is a truncation risk, not two full voices playing together. Entry levels and landing rules from script/moments.json.

Under kit/11-TALK.md:90–95,213, neither E3.04→G1.01 nor G4.13→A1.11 qualifies as an overlap exception. G4.22→C11.01 loses words on the same speaker, as documented in B15130. A dash does not certify the displayed captions or acting. Original, unmodified takes and receipts: sibling B15130, commit 76e750e5c2d306e20f0ae655af07debd9d882daa.

## menu-in-hand · silent lengths with shipped mix

|Line|Speaker, rule|Talk ticks|World / file|Sound ticks|First to last word ticks|Next-play conflict|
|---|---|---|---|---|---|---|
|E3.04|Donnie L2 right away|12–96|84 / 118|13.8–122.4|15.66–113.82|cross 18.6; seat. / House 8.22|
|G1.01|Sal L2 right away|102–470|368 / 376|103.8–472.2|105.6–463.8|same key, potential overlap 0.4; reused at 470; fade to 473|
|A1.01|Sal L1 starts it|470–542|72 / 59|471.8–510.2|478.58–505.52|—|
|A1.10|Sal L1 starts it|1212–1344|132 / 140|1213.8–1344.6|1213.8–1333.2|—|

## quarters-bought · silent lengths with shipped mix

|Line|Speaker, rule|Talk ticks|World / file|Sound ticks|First to last word ticks|Next-play conflict|
|---|---|---|---|---|---|---|
|E3.04|Donnie L2 right away|12–96|84 / 118|13.8–122.4|15.66–113.82|cross 18.6; seat. / House 8.22|
|G1.01|Sal L2 right away|102–470|368 / 376|103.8–472.2|105.6–463.8|same key, potential overlap 0.4; reused at 470; fade to 473|
|A1.01|Sal L1 starts it|470–542|72 / 59|471.8–510.2|478.58–505.52|—|
|G3.11|Sal L2 right away|1147–1303|156 / 165|1148.8–1304.8|1150.6–1301.14|reused at 1303; fade to 1306|
|A1.10|Sal L1 starts it|1303–1435|132 / 140|1304.8–1435.6|1304.8–1424.2|—|
|A1.11|Sal L1 starts it|1752–1908|156 / 138|1753.8–1882.8|1754.4–1880.34|take ends 1768 before voice end|

## flare-strike · silent lengths with shipped mix

|Line|Speaker, rule|Talk ticks|World / file|Sound ticks|First to last word ticks|Next-play conflict|
|---|---|---|---|---|---|---|
|E3.04|Donnie L2 right away|12–96|84 / 118|13.8–122.4|15.66–113.82|cross 18.6; seat. / House 8.22|
|G1.01|Sal L2 right away|102–470|368 / 376|103.8–472.2|105.6–463.8|same key, potential overlap 0.4; reused at 470; fade to 473|
|A1.01|Sal L1 starts it|470–542|72 / 59|471.8–510.2|478.58–505.52|—|
|A1.10|Sal L1 starts it|1212–1344|132 / 140|1213.8–1344.6|1213.8–1333.2|—|
|G4.12|Sal L2 cuts in|1433–1613|180 / 210|1434.2–1635.8|1439.06–1635.8|—|
|G4.13|Donnie L2 a beat|1658–1794|136 / 161|1658.6–1813.4|1665.2–1803.74|cross 17.6; now. / We're 7.34|
|A1.11|Sal L1 starts it|1794–1950|156 / 138|1795.8–1924.8|1796.4–1922.34|—|
|G4.14|Vince L2 a beat|1950–2034|84 / 118|1951.8–2061|1962.06–2050.08|—|
|D5.08|Vince L4 starts it|3234–3314|80 / 147|3235.8–3373.8|3283.8–3365.4|take ends 3322 before voice end|

## extinguisher-sal · silent lengths with shipped mix

|Line|Speaker, rule|Talk ticks|World / file|Sound ticks|First to last word ticks|Next-play conflict|
|---|---|---|---|---|---|---|
|E3.04|Donnie L2 right away|12–96|84 / 118|13.8–122.4|15.66–113.82|cross 18.6; seat. / House 8.22|
|G1.01|Sal L2 right away|102–470|368 / 376|103.8–472.2|105.6–463.8|same key, potential overlap 0.4; reused at 470; fade to 473|
|A1.01|Sal L1 starts it|470–542|72 / 59|471.8–510.2|478.58–505.52|—|
|G4.21|Sal L2 right away|1147–1359|212 / 224|1148.8–1367.8|1150.6–1358.14|same key, potential overlap 7; reused at 1359; fade to 1362|
|A1.10|Sal L1 starts it|1359–1491|132 / 140|1360.8–1491.6|1360.8–1480.2|—|
|G4.22|Sal L2 long pause|1647–1719|72 / 167|1648.8–1807.2|1725.6–1797.6|same key, potential overlap 68.4; reused at 1737; fade to 1740; lit. / What? 7.08|
|C11.01|Sal L2 starts it|1737–1809|72 / 57|1738.8–1786.8|1761.24–1780.68|—|
|A1.11|Sal L1 starts it|1827–1983|156 / 138|1828.8–1957.8|1829.4–1955.34|—|
