# Donnie F1.43 — offline candidate, not an approval

The archive is the unchanged B16823 tool output from the reviewed-input checkout (code parent 1c0126281145570fb08f1eb23f778a4098b874d6). It adds a single voice record to a snapshot of the 635-voice base. The receipt and original cut were retrieved from e40ebd1a9ffbebf9a6ccb2cc55e7d8915880a6a5: audio/records/talk.F1.43.md, and the F1.43 WAV and JSON from audio/voice/cuts. The receipt says 8 credits, 25,415 of 26,400 after that take. This verification used no paid calls.

**Review label error:** the original snapshot's listenFirst order field wrongly groups F1.43 under “heard with another word”. The generic classifier used this fallback for a custom reason. It is not a finding about the recording. The actual reason is “Wordless gesture F1.43: review the named cut; listening unknown.” Do not publish that incorrect category. Keep this evidence immutable; apply the separately reviewed category correction for integration.

## Extract only to an empty scratch directory

Verify archive SHA-256 70247f9fea5a3a9c44cd3e6bac63b51cce2fc661ca61d2b2414863a23e141eaa first. From the repository root on the original base, with dependencies, FFmpeg, Python 3 and libsndfile installed:

```sh
sha256sum tests/B16837/candidate.tar.gz
mkdir -p out/work
stage=$(mktemp -d out/work/B16837-review-XXXXXXXX)
tar -xzf tests/B16837/candidate.tar.gz -C "$stage"
node tests/B16837/verify.mjs "$stage"
python3 tests/B16837/decode.py "$stage"
```

The verifier intentionally refuses drift in the base manifest or face index. Never extract into the application root. Review the single-entry delta instead of replacing a newer manifest or index. The existing silent F1.43 face must stay in place. The new non-silent performance uses its own F1.43.<full WAV digest> stem, as do the two codecs. The cut WAV remains unchanged. The timed cut JSON must match both sidecars byte for byte. The included receipt.json binds input and output hashes and names a proposed acceptance, not a production approval.

## Measurements

FFmpeg native opus and mp3float and libsndfile 1.2.2 each returned 30,240 mono frames at 48 kHz (0.630 seconds). Decoded sample peaks were −7.75212 dBFS for Opus and −9.32873 to −9.32874 dBFS for MP3. These are not oversampled true-peak or device measurements. The two decoders differed by less than 0.000001 per sample for each encoding. Both pass the shipping readback. The shared first-codec loudness metadata gives +4.8 dB gain, no peak hold; the fallback measured −23.3 LUFS rather than −23.8 LUFS, so the shared gain places it about 0.5 dB above the −19 LUFS target. No manual gain is baked in.

The timing has no words, the sounding range is 0.03–0.51 seconds, and the single detected burst is 0.03–0.43 seconds. There are 19 envelope samples and 39 face frames; maximum jaw byte 38. The exact candidate satisfies the game's metadata and reader gates when explicitly injected in this offline check; a wrong digest does not. Production had no acceptance on this base. Integration still requires review, the exact approved tuple, the compatible pulse reader and packed assets, timing inventory and parts updates, and live playback checks. No listening, headset or live deployment claim follows from these tests.
