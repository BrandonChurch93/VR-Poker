# B16224 | Static design review only

Scope: AI parent of this evidence commit. No implementation, launch, test result, hardware claim or release authorization.

## Top-level tracking denial

In src/ui/page/page.ts:101–117,151–165,204–216,296–301, How to play chooses instructions by own.kind. src/ui/page/ownpage.ts:44–60,86–95 returns none on every top page. The live headset lobby already gives the denial priority over the support answer, and Sit down selects desktop under explicit denial. The guide still promises hands or controllers.

Smallest fix: move the existing headset-browser calculation before guide construction. Share one static predicate between the lobby denial and guide: live mode, recognized headset browser, own.kind none, unframed, allowed strictly false. In that branch alone replace the paragraph under the headset heading with copy.page.headsetTrackingDenied from src/copy.ts. No new copy, link, frame notice, support check, UA, navigation or session change. The earlier shared howTo.help mentions touching the watch conditionally in a headset; retain that general reference. If it needs qualification too, decide separately rather than stripping shared text. This does not give a controller-only visitor desktop input or enable XR.

Do not gate on lack of support. With allowed or unknown policy, a missing device, denied session, absent API or late device change is not a page-policy result. Keep existing guidance, fallback and retry behavior. Explicit denial still wins over a positive support result. Desktop including policy-denied desktop, probes, unrecognized browsers and both framed cases remain unchanged. This intentionally does not fix denial for unidentified headset browsers. The embedded private frame is not the top-level issue.

## Proposed checks only

- Extend tests/page.headset-hint-b15665.test.ts:136–200. Its none guide case is an allowed top, not a denied one. Add live Quest and narrow OculusBrowser denied cases with pending and positive support: one exact denial under the heading, no standard headset paragraph or frame notice/link, desktop press and correct farewell on return. Keep default desktop, desktop denied, allowed and unknown policy with unsupported device, probe and both denied frame variants as controls.
- Preserve tests/page.test.ts:241–278 normal guide, focus, watch, controller, shop, tracked hand and refusal assertions. Preserve tests/ui.lettering.test.ts, tests/tools.keyboardpass.test.ts and src/copy.ts as copy authority. Keep tests/page.blocked-lobby-b15485.test.ts, tests/ui.ownpage.test.ts and tests/tools.framed.test.ts unchanged; tools/framed.mjs reads the frame-only notice.
- If separately approved, one focused unit batch (60 s estimate, 120 s cutoff), then one existing local ordinary guide check (180 s estimate, 360 s cutoff) on a clean eligible build. Check free disk immediately before each, count setup and failures, stop on first conflict. No retry or separate build implied.

## Separate metadata boundary

vite.config.ts:22–104 filters config/showcase.json and src/core/required-keys.json for builds. Keep tools/build.mjs:43–44 full disk validation and tests/config.test.ts intact. src/core/validate.ts:86–94 requires elevenlabs.voices.*.id; :108–111 checks elevenlabs.priceTest.sound with sound facts. src/main.ts:62 supplies files and look. src/core/config.ts and src/ui/words3d.ts rely on ordered speaker keys. tests/page.b3389-unreadstrings.test.ts:190–201,259–261 treats full validation reads as page requirements. A Vite-only deletion is unsafe.

Defer pending explicit approval of a separate projected-page schema, ordered speaker roster checks, matching projected required keys and equally strict projection tests alongside B3343/B3361/B3389. Never fake IDs, relax disk checks, change attribution or drop runtime fields. X and AI share the historical performances chunk. Retaining its bytes for stale tabs can retain metadata even if a new page omits it. Preserve compatibility and historical receipts; any future proof must inspect every emitted and retained file without logging values. No cleanup claim.
