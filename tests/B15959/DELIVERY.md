# B15959 · Where the live player gets a wordless face

Static review of the [H opening package](../B15954/RESULT.md). The package permits a wordless reaction to be requested before its face has arrived. This is neither a reproduced live fault nor a pass for [loading row 20](../../kit/09-QA-GAUNTLET.md#L47). No browser, test, build, decode or simulated event was started in this review.

## Sealed contents

H is [a9fbcc94274ea34879e24688003976a44f2c963a](https://github.com/BrandonChurch93/VR-Poker/commit/a9fbcc94274ea34879e24688003976a44f2c963a). The [pack names and full SHA-256 digests](https://github.com/BrandonChurch93/VR-Poker/blob/4dde697613920e209cddd17c85ed4e314b70341b/tests/B15954/site.tsv#L124-L127) bind this inspection to that inventory. Neither the archive nor any pack is attached.

| Pack | Bytes | Contents |
|---|---:|---|
| faces.caf5b18c.json | 2,042,117 | Index of both groups, 428 performances, 76 sidecars including both F1.23 codec envelopes |
| faces-later.decf76b4.json | 1,272,956 | 229 performances including F1.23, no sidecars |

F1 suffixes below are two-digit IDs; for example 23 is F1.23. The first pack lists Vince's 23 as non-silent, 0.61 s. Its index entry and audio sidecars are not the performance.

- First, 22 silent F1 performances: 07, 09, 10, 11, 12, 13, 14, 15, 17, 21, 28, 30, 36, 37, 38, 39, 40, 41, 42, 43, 44, 46.
- Later, all 24 F1 entries with voice files in the shipped list: 01, 02, 03, 04, 05, 06, 08, 16, 18, 19, 20, 22, 23, 24, 25, 26, 27, 29, 31, 32, 33, 34, 35, 45.
- The [14 discretionary rows](../../src/faces/wordless.ts#L161-L176) are a subset of those 24: 06, 08, 16, 18, 19, 20, 22, 23, 24, 25, 26, 27, 29, 45.

F1.23 audio is indexed separately: [Opus pack 5](../B15954/site.tsv#L119), offset 2,464,895, 4,930 bytes; [MP3 pack 15](../B15954/site.tsv#L110), offset 2,235,452, 5,396 bytes. The [packer](../../tools/pack-assets.mjs#L171-L249) puts opening, first-night and silent performances in the first file and carries both sets of reaction envelopes there. A voice-file delivery does not certify a face delivery.

## Time order and recovery

1. The [live page](../../src/main.ts#L409-L429) defers face loading. [First draw](../../src/main.ts#L160-L167) starts the deferred work. [Prefetch](../../src/core/packs.ts#L936-L963) warms first faces and staged audio; it does not require a later face before later audio.
2. The [face store](../../src/faces/store.ts#L225-L256) assigns silent acts to the button and the other entries by [load rank](../../src/sound/loader.ts#L350-L355). It resolves the button share before awaiting the later batch. [Seating](../../src/ui/page/seat-ready.ts#L36-L43) waits on that button, opening sound and portraits. The later transfer can finish before Sit, but need not.
3. The [normal line gate](../../src/core/systems.ts#L56-L64) combines [sound and face readiness](../../src/sound/index.ts#L102). A discretionary [wordless start](../../src/faces/wordless.ts#L424-L459) instead checks [listed duration](../../src/talk/system.ts#L200), not that combined gate. For a non-out-of-turn refusal at the reaction clock T, the [settle and window](../../src/faces/wordless.ts#L351-L375) allow 23 from T+51 through T+111 inclusive, only if the other restrictions permit. A start spans 37 ticks at 60 Hz before any cut. These are game ticks, not measured network time.
4. [Vince's draw](../../src/scenes/vince/built/man.ts#L406-L407) can read null from the [live lookup](../../src/faces/store.ts#L344-L352) until the row is held. After [performance and envelope loading](../../src/faces/store.ts#L283-L335), subsequent lookups can see it; this is not a replay of earlier frames. Null does not establish a frozen or blank character.
5. The [later cache](../../src/core/packs.ts#L637-L652) shares in-flight requests and evicts failed or structurally invalid responses. A subsequent [readiness query](../../src/faces/store.ts#L140-L158) for an absent night row can trigger a coalesced retry. A simple lookup cannot. A structurally valid envelope missing an individual row can stay cached. There is no loose-file fallback for a missing compact row.

## What remains unmeasured

The [embedded pack fixture](../../tests/page.embedded-packs.test.ts#L62-L126) holds F1.01, not an actual refusal. [B3191](../../tests/page.b3153-facespack.test.ts#L145-L343) models a delayed row and a failed fetch then readiness retry. The [quiet fixture](../../tests/B15737/quiet.test.ts#L14-L79) observes F1.23 without the packed loader. The [slow-network observer](../../tools/slownet.mjs#L41-L76) counts talk starts, not this independent reaction. The [H visit](../B15954/visit.txt) measured Donnie's opening only.

A distinct joint observation would have to hold only the actual later face response while independently establishing audio readiness, document a naturally eligible reaction and actual draw state, then distinguish release inside the window from release after expiry. A normal slow-network pass or a caption would not establish that sequence.
