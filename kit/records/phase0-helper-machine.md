# Phase 0: helper machine record

Written by the helper agent `sandbox_tester` on its own fresh cloud machine, Dec 1, 2026, 9:17 to 9:25 PM MT. Every line below is MEASURED on that machine unless it says otherwise. No key, token or password appears in this file.

## 1. Machine

- MEASURED hostname: `space-sandbox`.
- MEASURED OS: Ubuntu 26.04.1 LTS, kernel 6.1.155.
- MEASURED cores: 4 (Intel Xeon @ 2.90GHz, as printed by `npm run caps`).
- MEASURED memory: 7.8 GiB total, 7.2 GiB available at the start.
- MEASURED disk: `/` is 25 GB, 18 GB free at the start; 17 GB free after `npm ci` (`node_modules` is 347 MB).
- MEASURED versions: node v20.20.2, npm 10.8.2, Python 3.14.8, git 2.53.0, gh 2.103.3 (2026-10-26), ffmpeg 8.0.1-3ubuntu2.
- MEASURED `ls ~/.cache/ms-playwright`: `chromium-1255`, `chromium_headless_shell-1255`, `ffmpeg-1013`. A Chromium is there, build 1255; it reports itself as Google Chrome for Testing 159.0.8154.6.
- MEASURED `which blender chromium google-chrome`: prints nothing, exit code 1. None of the three is on the PATH.
- MEASURED a `playwright-core` 1.65.1 sits in `/home/user/node_modules`, outside the repo. Node finds it when the repo has no `node_modules` of its own (see step 4).

## 2. Clone

- MEASURED `git clone https://github.com/BrandonChurch93/VR-Poker.git` worked with no credential, in 5.9 seconds, 111 files.
- MEASURED branch `main`, HEAD `189df376750e9428eda8b817d549ed0bc9db4838` (`189df37`), "Phase 0 step 4: clock, caps and look commands, pinned packages, plain test page".

## 3. Approved pictures

- MEASURED `sha256sum -c MANIFEST.sha256` in `references/approved`: 15 lines, 15 say OK, none fails, exit code 0. Nothing in that folder was edited.

## 4. Packages, caps and looks

### `npm ci`

- MEASURED plain `npm ci` FAILS on a clean clone, exit code 1, in 1.1 seconds. Nothing was installed. The error in full:

```
npm error code ERESOLVE
npm error ERESOLVE could not resolve
npm error
npm error While resolving: vitest@5.1.2
npm error Found: @types/node@20.19.43
npm error node_modules/@types/node
npm error   dev @types/node@"20.19.43" from the root project
npm error   peerOptional @types/node@"^20.19.0 || >=22.12.0" from vite@8.4.1
npm error   node_modules/vite
npm error     dev vite@"8.4.1" from the root project
npm error     peerOptional vite@"^6.0.0 || ^7.0.0 || ^8.0.0" from @vitest/mocker@5.1.2
npm error     node_modules/@vitest/mocker
npm error       @vitest/mocker@"5.1.2" from vitest@5.1.2
npm error       node_modules/vitest
npm error         dev vitest@"5.1.2" from the root project
npm error     1 more (vitest)
npm error
npm error Could not resolve dependency:
npm error peerOptional @types/node@"^22.0.0 || >=24.0.0" from vitest@5.1.2
npm error node_modules/vitest
npm error   dev vitest@"5.1.2" from the root project
npm error
npm error Conflicting peer dependency: @types/node@26.6.11
npm error node_modules/@types/node
npm error   peerOptional @types/node@"^22.0.0 || >=24.0.0" from vitest@5.1.2
npm error   node_modules/vitest
npm error     dev vitest@"5.1.2" from the root project
npm error
npm error Fix the upstream dependency conflict, or retry
npm error this command with --force or --legacy-peer-deps
npm error to accept an incorrect (and potentially broken) dependency resolution.
```

- Cause, read from that error: `vitest` 5.1.2 accepts `@types/node` `^22.0.0 || >=24.0.0`, and the repo pins `@types/node` 20.19.43.
- This differs from `kit/PROGRESS.md`, which says "`npm ci` from the lock file is the install every machine uses". On this machine the plain command does not work.
- Helper's choice: retry as `npm ci --legacy-peer-deps`, the flag `kit/PROGRESS.md` says the lead's own install used. It installs the lock file as written and changes no tracked file.
- MEASURED `npm ci --legacy-peer-deps` worked: exit code 0, 5.3 seconds, "added 110 packages, and audited 111 packages in 5s", "found 0 vulnerabilities". `git status` stayed clean.
- MEASURED it printed one warning: `npm warn EBADENGINE Unsupported engine { package: 'vitest@5.1.2', required: { node: '^22.12.0 || ^24.0.0 || >=26.0.0' }, current: { node: 'v20.20.2', npm: '10.8.2' } }`. `vitest` 5.1.2 asks for Node 22.12 or later; this machine has Node 20.20.2. `vitest` was not run in this test.

### `npm run caps`

- MEASURED it ran twice with the same output: once before any install worked (Node picked up the `playwright-core` 1.65.1 outside the repo) and once after, with the repo's own 1.65.2.

```
MEASURED Dec 1, 2026, 9:18 PM MT on space-sandbox (4 cores, 7.8 GB, Intel(R) Xeon(R) Processor @ 2.90GHz).
Browser: Google Chrome for Testing 159.0.8154.6 at /home/user/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome
WebGL2: yes. WebGL 2.0 (OpenGL ES 3.0 Chromium). Drawn by: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) (Google Inc. (Google)).
Largest texture 8192, 3D texture 2048, array layers 2048, renderbuffer 8192, viewport 8192x8192, samples 4.
Texture units 64 (fragment 32, vertex 32); uniform vectors vertex 4096, fragment 4096; anisotropy 16.
Float targets: yes (half yes, linear filter yes, blend yes). Compressed textures: WEBGL_compressed_texture_astc, WEBGL_compressed_texture_etc, WEBGL_compressed_texture_etc1, WEBGL_compressed_texture_s3tc, WEBGL_compressed_texture_s3tc_srgb. Multiview: yes.
WebXR object in this browser: no. Sound it can decode: ogg probably, opus probably, mp3 probably, aac probably, wav maybe.
Record: /home/user/workspace/VR-Poker/out/work/caps.json
```

### `npm run look -- --part phase0.testpage --view room.v1`

- MEASURED exit code 0, 2.4 seconds for the whole command. A browser was found; nothing was installed into `.tools/`.

```
Look 1 of 12 for part phase0.testpage (unit none, round 0): out/work/looks/look.phase0.testpage.r0.01.room.v1.rough.png
View room.v1, tier rough, 1280x720, drawn in 0.60 s by ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver). Stand-ins on this page: room, table, sal, vince, donnie, hands, shop.
```

- MEASURED file `out/work/looks/look.phase0.testpage.r0.01.room.v1.rough.png`, 336,155 bytes, sha256 `dc9d1446f00de787497427f8eb5ed5952171c2584b5bb2e4527c7475f3be16b0`.
- MEASURED by eye: a real picture, not a blank frame. A green round table with a brown rim, three rounded stand-in figures (grey left, red centre, orange right), a red glow upper left, a red block, a green cylinder and two small discs on the felt.

### `npm run look -- --part phase0.testpage.preview --view room.v1 --tier preview`

- MEASURED exit code 0, 2.7 seconds for the whole command.

```
Look 1 of 12 for part phase0.testpage.preview (unit none, round 0): out/work/looks/look.phase0.testpage.preview.r0.01.room.v1.preview.png
View room.v1, tier preview, 1280x720, drawn in 1.06 s by ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver). Stand-ins on this page: room, table, sal, vince, donnie, hands, shop.
```

- MEASURED file `out/work/looks/look.phase0.testpage.preview.r0.01.room.v1.preview.png`, 341,923 bytes, sha256 `a845cb8e8c5e1a6a4ae3a5c0d55ad0508da201fd5eda02ce4d9e3251cf1d8c02`.

## 5. Video

- MEASURED ffmpeg 8.0.1 made `deliver/VR Poker - Helper Delivery Test 01 - 1280x720.mp4` in 3.1 seconds: the contact sheet scaled to 720 high, then a slow left-to-right pan across it.
- MEASURED ffprobe, container: mp4, duration 6.000000 s, 302,521 bytes, 403 kb/s overall.
- MEASURED ffprobe, video: h264 (High), 1280x720, `yuv420p`, colour range tv, 30/1 fps, 180 frames counted, duration 6.000000 s.
- MEASURED ffprobe, sound: aac (LC), 48,000 Hz, 2 channels, duration 6.000000 s, 282 frames; silent (mean and peak both -91.0 dB).
- MEASURED faststart: the `moov` box comes right after `ftyp`, at byte 32.
- MEASURED sha256 `b78ca43e887f13a101435796aa1b01a0f71abc8474dfe5769946b1c00040bc42`.
- MEASURED one thing to know: a first encode with only `-pix_fmt yuv420p` came out as `yuvj420p` (full range), because the source is a JPEG. Scaling with `in_range=pc:out_range=tv` plus `-color_range tv` gave true `yuv420p`. The file above is the second encode.
- MEASURED `deliver/` and `out/work/` are git-ignored: `git status` showed nothing after both were written.
- The command:

```
ffmpeg -y -loop 1 -framerate 30 -i "references/approved/VR Poker - Approved Pictures Contact Sheet - 3420x1508.jpg" \
  -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=48000 \
  -filter_complex "[0:v]scale=-2:720:in_range=pc:out_range=tv,crop=1280:720:x='(iw-1280)*t/6':y=0,format=yuv420p[v]" \
  -map "[v]" -map 1:a -t 6 -r 30 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -color_range tv \
  -c:a aac -b:a 128k -movflags +faststart "deliver/VR Poker - Helper Delivery Test 01 - 1280x720.mp4"
```
