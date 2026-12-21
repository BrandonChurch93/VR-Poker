# B16179 — local strict check of the sealed AG player

MEASURED Dec 21, 2026, 03:26:35–53 MT. One start; 16 GiB displayed free. Ran node tools/hostcheck.mjs --strict --skip-build --dist with the absolute out/work/play/site path and an external --record file. No rebuild, external live check, publication or headset test.

The stock command pipeline reported exit 0 and 14/14 PASS. hostcheck.json records pass true and build.ran false. The button and still took 29 files, 7,487,418 bytes; ready took 101 files, 70,556,952 bytes. No outside call or missing file was reported. Top-page local XR permission was allowed.

The detached source stayed clean. All 128 file records and the site digest matched B16178 after the check; see post.json. The enclosing command runner separately reported exit 1 after printing hostcheck=0 and the completed matching posthash. The reason for this outer status is unknown. The stock result and postcheck evidence are preserved without a rerun.
