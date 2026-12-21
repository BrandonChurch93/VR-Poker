# B15783 · What the two hearing counts leave out

Static reading of BI `09a7d21af6803e885878c3ddf790945e28658a61`. Keep [the gate and its exact list](../../audio/records/PHASE5-GATE.md#L39-L52) unchanged. The [reader](../../pipeline/sound/gate.mjs#L48-L75) checks membership by shipped source filename for sounds and by row for speech. Neither count is a verdict on how a cut sounds.

## A11.01 was checked, missed and shipped listen-first

The 635 historical keys in [words-heard.json](../../audio/records/words-heard.json) include withdrawn F1.17 but not A11.01, hence 634/635 current rows. The [take report](../../audio/records/talk.A11.01.md#L30-L39) records a two-model miss, not a missing attempt. Both tools wrote “Wanna see? Haha! Nothing! I had nothing!” for “Want to see? Nothing, I had nothing!” The report's original NOT KEPT is superseded for shipment by [B2143 (4) in the manifest](../../public/audio/manifest.json#L40240-L40247): first take, listen first, no second take now. Timing and both file readbacks on the 3.56 s cut do not settle its words. Keep the listening question open; do not mark a pass or order a voice.

## 93 absent source names are not 93 missing recordings

Of 220 distinct [sound keys](../../audio/records/sounds-heard.json), 13 do not match current sources, leaving 207/300. The 93 unmatched filenames span 48 row IDs and 96 pieces before the two delivery sets. Their original kept-take entries say “not run”; the manifest records machine passes and both readbacks. Later evidence differs by group:

| Group | Sources | Pieces | Evidence on these versions |
|---|---:|---:|---|
| Shop, 43 shipped rows (not tape.load) | 85 | 85 | No later matching descriptions found. Earlier answers on [camera](../../audio/records/camera.shot.md#L46-L55) and [rocket](../../audio/records/rocket.launch.md#L136-L166) do not transfer to replacements. The M64 tape.hiss recut is not a hearing. |
| [table.fingertap](../../audio/records/table.fingertap.md#L23-L36) | 1 | 1 | Head cut, no later description found. |
| [fan.tick](../../pipeline/sound/HANDOVER.md#L996-L1000) | 1 | 3 | Explicitly left as-is. The three short answer sets mentioned alongside it are not three more missing files. |
| [cigar.ash](../../audio/records/cigar.ash.md#L248-L262) | 3 | 3 | Whole-take answers n1, n4, n5 outside the index, reconstructed by order with the record's caveats. Also later cut answers. |
| watch.button and peanut.ashtray | 3 | 4 | Cut evidence, not whole-take answers. Watch 1 and 3 share one source; watch 2 and peanut 1 use remakes. |

The [seven-cut handover](../../pipeline/sound/HANDOVER.md#L703-L711) and [answer record](../../pipeline/sound/word-cut-described.json) give ten asks, six cuts with descriptions and watch.button.2 with “Silence.” after a retry. [M76](../../kit/notes/mgr/M75-M77.txt#L20-L24) calls for an explicit no-description card; one more ask is permitted only if demonstrably free. No ElevenLabs charge does not establish that. [Status 40](../../kit/PROGRESS.md#L1125) reports delivery of Sampler 11, not listener acceptance.

For the 86 shop/tap sources, no later result or specific waiver was identified. “Not run” establishes neither tool availability nor a failed description. [M25](../../kit/addenda/009-cuts-by-the-sound-and-the-words-heard.md#L61-L70) asks when callable; description alone fails nothing and buys no remake. At review, distinguish that documentation question from the five exact piece IDs already in [listenFirst](../../public/audio/manifest.json) among these 96: coins.single.3, crackers.single.1, crackers.single.2, tape.hiss and rocket.launch.1. Do not expand the recording queue from index absence.

## Existing spend only

Planned/charged credits by kept source, not by cut or delivery copy: [84 shop takes](../../audio/LEDGER.csv#L276-L366) 1,956/1,901 plus [rocket third](../../audio/LEDGER.csv#L825) 34/33; [fan](../../audio/LEDGER.csv#L3) 44/44; [tap](../../audio/LEDGER.csv#L835) 6/6; [ash, watch, peanut](../../audio/LEDGER.csv#L367-L375) 36/33, 12/12 and 12/11. That is 2,100/2,040 for the 93. Including [A11.01, 65 characters](../../audio/LEDGER.csv#L762) at 29/29 gives 2,129/2,069, already inside the [842 ledger charges](../../audio/LEDGER.csv) totaling 25,407 against 25,000 (407 over). No new spend, hearing, playback, measurement or gate run.
