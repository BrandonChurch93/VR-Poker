# B4659: the eye-white row's lamp-out number on Sal's film, by part (a print only)

The row: `tests/scene.sal.eyewhite-film.browser.test.ts` (lampOutMax against 35). The joiner read it 37 on 1f68b5ad (the mouth's bd865c5d laid over a9697fba) and 33.1 on a9697fba.

`eyebox.mjs` draws the row's own view by the mouth's draw tool (the built site, each head file served in the place of Sal's film head) and reckons the row's
numbers by the row's own lines; `eyeparts.py` reads the crops by part. Three head files:

| name | file | sha256 (first 16) | n | lampOutMax |
|---|---|---|---|---|
| before | public/assets/men/sal-head.film.glb at a9697fba (blob 6d8f5bd2) | ff0b29915ba58eac | 1,732 | 33.1 |
| input | the same path at 7396dda5 (blob f78a8a06): the head's film the fit was given, no mouth piece in it | d8ca9014976f5340 | 1,739 | 37 |
| after | the same path at 1f68b5ad (blob 6fe1e593): the fitted film of bd865c5d | 120129b402d5b89f | 1,739 | 37 |

Prints: `eyeparts.a9697fba.1f68b5ad.txt` (before against after), `eyeparts.input7396dda5.1f68b5ad.txt` (input against after),
`eyeparts.a9697fba.input7396dda5.txt` (before against input), `eyebox.<name>.json` (the numbers as the page gave them).
