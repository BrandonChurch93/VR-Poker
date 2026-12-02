# CMU Pronouncing Dictionary (cmudict) — licence notice

Recorded Dec 1, 2026, about 9:40 PM MT (America/Boise), Phase 0, by the faces helper.
The dictionary is not in this repo. The build fetches exactly the file below into `.tools/cmudict/` (git-ignored).

| | |
| --- | --- |
| Current home | https://github.com/cmusphinx/cmudict (the CMU Sphinx project's repo; last commit 2025-10-24) |
| Revision | commit `74790861f652b15e4ac49015a90074ad62a27690` on `master` (2025-10-24, "Merge pull request #44 from cmusphinx/kal-make-ps-dict") |
| The dictionary file | https://raw.githubusercontent.com/cmusphinx/cmudict/74790861f652b15e4ac49015a90074ad62a27690/cmudict.dict |
| sha256 of `cmudict.dict` | `81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22` |
| Size | 3,618,488 bytes |
| Entries | 135,166 lines, one pronunciation each; 126,052 distinct words; 8,447 words with more than one pronunciation (MEASURED) |
| Phonemes | 39 (ARPAbet), vowels carry a stress digit 0, 1 or 2 (MEASURED from the file; the list is `cmudict.phones`, sha256 `ffb588a5e55684723582c7256e1d2f9fadb130011392d9e59237c76e34c2cfd6`) |
| Version | No version number in this repo: it has no tags and no releases (MEASURED through the GitHub API). The last named version is 0.7b (STATED on http://www.speech.cs.cmu.edu/cgi-bin/cmudict). Pin by the commit and the sha256 above. |

## Licence (MEASURED: the text is the repo's `LICENSE` file, saved beside this note unchanged)

- `LICENSE` here is byte-for-byte the repo's file at that commit, sha256 `bd4ce8e44170a5f9f481310ca85c51de3c4f851a65e679b40e603b143bd3542a`, 1,754 bytes.
- What it is: a two-clause BSD-style licence written by Carnegie Mellon, "Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved." It is not word-for-word the standard BSD-2-Clause, which is why GitHub's licence field for the repo reads "Other" (NOASSERTION) rather than a named licence. It allows use and passing on, changed or not, on two conditions:
  1. copies of the file keep the copyright notice, the conditions and the disclaimer ("The contents of this file are deemed to be source code");
  2. anything passed on in "binary form" reproduces them in its documentation or other materials.
- The repo's `README` adds (STATED, quoted): "Use of this dictionary for any research or commercial purpose is completely unrestricted. If you make use of or redistribute this material we request that you acknowledge its origin in your descriptions."

## What that means for the build

- Fetching and reading the dictionary while baking faces: allowed, nothing to ship.
- If any of its entries travel with the game (a cut-down word list, or an exceptions file that copies entries): ship the `LICENSE` text with it and credit "the CMU Pronouncing Dictionary, Carnegie Mellon University" in `CREDITS.md`. A credit line is asked for in any case.
- Record it in `ASSETS.md` before use.

## Other copies seen, and why this one was picked

| Copy | Note |
| --- | --- |
| https://github.com/Alexir/CMUdict | The old maintainer's repo, holding the named 0.7b files; the CMU page links to it. BSD-3-Clause by GitHub's licence field. Last pushed 2025-01-08. |
| http://svn.code.sf.net/p/cmusphinx/code/trunk/cmudict | SourceForge, the older home the CMU page still links to. Not fetched. |
| `cmudict` on PyPI (1.1.3), https://github.com/prosegrinder/python-cmudict | A Python wrapper around the same data. The wrapper's own code is GPL-3.0-or-later (STATED on PyPI). Not needed: the file above is plain text and is read directly. |

The `cmusphinx/cmudict` copy was picked because it is the one still being corrected, it is lower case with one entry a line, and it can be pinned to a commit.
