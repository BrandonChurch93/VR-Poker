# B15844 · Static inspection of the sealed BM output

This review read the generated files directly, not the source tree. It did not import the game, run hostcheck, use the network to inspect a host or start a separate browser. Free disk before the full read was 11,766,214,656 bytes. The sorted walk found 128 regular files with no hidden paths or symlinks. Every byte count and SHA-256 matched [site.tsv](site.tsv); the path-plus-bytes digest matched [the pin](pin.json).

## What the page requests

The [entry table](entry.tsv) lists the uncompressed HTML and each file named in its src or href attributes. The 26 local module preloads total 4,780,218 bytes. With index.html (9,715), assets/index-49jUQ3JL.js (1,031,393) and lobby-still.png (1,643,010), this equals [firstCodeBytes](build.json) of 7,464,336. The empty data:, favicon adds no file. No root-relative or external entry target was found. The largest file is packs/audio-12.59ccbcad.bin (8,276,780); the site total is 143,879,874. These are disk sizes, not a measurement of transmitted bytes.

All 24 pack references in packs/manifest.json resolve locally; listed sizes agree. No standalone CSS is shipped. The lowercase CSS url() wrapper builds a font reference; both emitted TTF targets exist locally. Root-style file literals found in the service worker and main script are suffix comparisons. Text URL matches included Creative Commons, incompetech, a W3 namespace and a graphics paper. No explicit external fetch, import, socket, beacon or telemetry target was identified. This does not test dynamic destinations or host behavior.

## Credits, path review and models

The normalized JS contains the five title fields (Last Kiss Goodnight, In Your Arms, Apero Hour, Nile's Blues, Two Finger Johnny), the exact pattern below and the creditPattern replacement using the title. The former supplied-by credit was not found. This checks bundled strings, not whether a person saw the credits.

> "&lt;Title&gt;" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/

Pattern checks covered 65 text files (53 JS, 11 JSON and HTML) and printable strings in 63 binaries. No positive match for the checked local filesystem paths, authorization or token formats, email, source maps, localhost or private logs. The dot-environment and Git path text checks were negative. The broad log and test scan matched five text files: 19 log property/function references and 12 test-path mentions in notes, not log files or test sources. The models/test entry is a GLB. These are heuristic checks, not an exhaustive privacy guarantee.

All 12 GLB hashes match the [BL file table](https://github.com/BrandonChurch93/VR-Poker/blob/87308ec6a0232b45fb1a7a303b29849769c40fa9/tests/B15821/site.tsv). The only printable Tripo matches were assets/men/donnie-head.rough.glb and assets/men/vince-head.rough.glb. Their sizes and hashes are in [the site table](site.tsv); a string match or unchanged file does not establish licensing rights. Audio comparisons are in [the inventory record](audio.json).
