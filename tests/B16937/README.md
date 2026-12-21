# B16937 | Private draft, never activation

Only T1 received in this check. No T2 or T3 placeholder, composition, codec render,
blind pass, gameplay test or authorization. Run from this branch with the immutable
buyer commits available locally. This uses tests/B16917/stage.mjs and dsp.mjs,
which use pipeline/sound/lib/parts.mjs joinParts, M66 and the measured peak guard.
The two failed whole recordings are exclusion checks only.

    node_modules/.bin/tsx --test tests/B16937/master.test.mjs
    B16937_PRIVATE=1 node_modules/.bin/tsx --test tests/B16937/master.test.mjs
    node_modules/.bin/tsx tests/B16937/master.mjs 972dea7b5b09b22cc258c7ea5838497421865f52 a1ed3acae82be763bc9fff1ff31950dd99a2d6ac820c953eb98c363f439177ab

The second test command additionally requires private T1 evidence, not in Git.
The last command must block for missing T2 and T3 before producing any file.
Use the existing staged command for individually authorized custody through the
last part's isolated review. **Instead of** the six-pin staged assembly, run once:

    node_modules/.bin/tsx tests/B16937/master.mjs BUYER_COMMIT LEDGER_SHA256 T1_CUSTODY T1_BLIND T2_CUSTODY T2_BLIND T3_CUSTODY T3_BLIND

Every value after the commit is a separately verified full SHA-256, not a path.
Require all B16917 evidence and measurements. Only the exact lead-reviewed B16923
unavailable packet permits measurement without a description. Its three replies
are preserved verbatim in private storage, including concurrent repeat completion
times. That ruling is not an identity verdict, miss, remake or permission to play.
Its review flag remains true, so B16917 transport still blocks. No generic exception.

One loop-free stereo PCM16 master at 48 kHz and its decoded arithmetic mono view;
no alternate mono master. Opus 128 kbps and MP3 192 kbps come from that one master
with preserved channels. Existing B16917 checks on length, gaps, level ordering,
correspondence, true peaks and readback apply first. levels.json adds stereo and
mono BS.1770, sample peak and true peak, codec loudness differences, FFmpeg read,
loop tags, length and actual plain-sound gain rule. No invented loudness target.
No codec output is valid for review if any later check fails. Exit 1 blocked,
2 private HOLD. Inspect failures without re-encoding. Keep levels.json,
composition.json, their pins and all sounds private. Do not upload or activate.
