# B16056 — Stop 2 delivered files

On 21 December 2026 the archive returned all 18 requested MP4s across eight catalog pages, with one catalog version per title. Each was retrieved once and preserved privately. S means Sound Sampler; T means Test Talk. The titles below follow the numbered captions.

All 18 reported H.264 video at 1280×720, 30/1 fps, and AAC stereo at 48,000 Hz via ffprobe. All durations agree at the recorded precision. The downloaded byte counts matched the probed sizes. SHA-256 was measured on each complete downloaded file, not on individual streams.

The archive totals 91,245,917 bytes versus 91,014,527 bytes before attachment. All 18 files grew by exactly 12,855 bytes each. All 18 hashes differ from the original records. This is consistent with the documented attachment rewrite, not proof that the encoded or decoded streams are identical. No audio level or subjective assessment was made.

The comparison uses V’s [Status 29](../../kit/PROGRESS.md#L1132) (17 pre-upload hash prefixes), [B224](../../kit/PROGRESS.md#L1729) (Shop, full pre-upload hash) and [B240](../../kit/PROGRESS.md#L1755) (Beds after attachment: 9,916,940 bytes and prefix `79e458fa`, both matched). No other pre-upload hash was expanded beyond its recorded prefix.

| No. | Title | Seconds | Before bytes | Before SHA-256 as recorded | Archive bytes | Archive SHA-256 |
|---|---|---:|---:|---|---:|---|
| S01 | Beds | 174.4 | 9904085 | `6f7ecbb174f7` | 9916940 | `79e458fa843dfd90d3c7ce7c4b3045a43b745812e1a37e7662b621f3bf6b9717` |
| S02 | Cards | 251.3 | 13935789 | `af28858aa3da` | 13948644 | `f1244f2b95adc8479c28cc80f32777692f337de3c9ae1f81366ac1c3c2af1af3` |
| S03 | Drinks | 195.566667 | 10532243 | `68553f179d18` | 10545098 | `2cd6ae708cbbaebae656ebfc926ae77f86f2cc1d3f6a9d6219ad92a9cbbc1883` |
| S04 | Fire | 93.533333 | 4502625 | `c08a9a67ad25` | 4515480 | `e78b92d61b5fb1fb5fc6e49a5afe95aca338139875cddf4e00895dd669efbde3` |
| S05 | Small | 164.5 | 8748536 | `94aaad1791e2` | 8761391 | `86ab0289dd680dee7c8715bfb71fd96c23459e19dc8346442e9f8d6fb564ab20` |
| S06 | Room | 166 | 9110126 | `a1186b98cc3b` | 9122981 | `45c024fd753dad59dcd9ad9096aa7b109e5d2a88a35afa9681a8a81862fde9f6` |
| S07 | Hands | 71.5 | 3298818 | `5246e869803d` | 3311673 | `e7d151cc51e2b70644a41ddba3944dd188b3df516bd48fafe7e9c246e2db6c8d` |
| S08 | The Radio | 96.5 | 4533774 | `d5661032643f` | 4546629 | `eb37d5437b1e54905430f52a5de6c0b5ac2b02da69866b9403135bac73555e12` |
| S09 | Shop | 328.1 | 9887844 | `0ec9e5b241b49e8fe15b89efc1f7fec8d0e2aa0a7d8cd697d92660ce3352a1bb` | 9900699 | `c6f80714c48fd2b5471b7545471eb863d919866d29774525641bf1e860df2ffa` |
| T01 | One Hand At The Table | 86.566667 | 2275046 | `90f72f588dce` | 2287901 | `038f9a12e30746fa283d825cbdac8394a3edd470d9deb985ac072d5e6a1952df` |
| T02 | The Debt | 18.8 | 689696 | `7c1dff6d996e` | 702551 | `a78322649875ff81244324872762334e0fa342f106316efdc8424c2293ad70a1` |
| T03 | The Mustache | 22.166667 | 819504 | `ff6837df0adf` | 832359 | `bac600459e74ebba49725ccf35ec705cf1768c92e0b453686decc64f63426f48` |
| T04 | The Good Bottle | 19.966667 | 738683 | `b78c7491308c` | 751538 | `4d4edc907b2ab0486a275cbeed336438a7ca3612061cebb138a271f9fc24d4ed` |
| T05 | Sal's Pride | 56 | 2002293 | `f59e3d0c7278` | 2015148 | `0bd8f812061bd7bf58ac3f80e9be57e1fbb6669bd14d2bdd67a2be5f71035cf5` |
| T06 | The Weather Girl | 49.633333 | 1882678 | `cf6d8e33aff6` | 1895533 | `52427c1f1affaa695242ad5cb4e35493a0ab24513d9f2587959c621d3148a446` |
| T07 | The Peanut In Sal's Glass | 25.133333 | 900296 | `55abef0c2562` | 913151 | `f87a03f28f0609a3cda05b620a354fa9fe2a7643b02072c414fdabf4c8c2dacd` |
| T08 | Touching Sal's Head | 18.9 | 649771 | `13233cd09246` | 662626 | `a1ea98335723dda9e45405479b14151e1a2413938cbecba36bfe2bc839da4c67` |
| T09 | One Hand At The Table In The Room | 190 | 6602720 | `785301874c11` | 6615575 | `d605a8aa8aa3c8bd83a2d1f39a089b9953ab6b5ee30eaa22d0fe65ef943fc36c` |

Free disk was 13,386,399,744 bytes initially and 12,737,294,336 bytes after inspection. Each retrieval was gated above 5 GiB. Probes ran serially. No media was generated, re-encoded, shared or committed.
