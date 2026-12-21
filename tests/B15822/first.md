# B15822 · Take 1 of 2

Diagnostic summary from the observed output, not a complete stderr transcript. At 07:02:21 UTC on Dec 21, 2026, on clean 7efaebf1373340255014d140fe6ee6024e8f548a, the stock command `npm run -s take -- --preset review.hand --seed 27` exited 1 after 2.005 s. Free disk 16,587,948,032 B and MemAvailable 7,392,296 KiB before launch. No browser take or audio analyzer ran.

Vite: “Build failed in 597ms”, “Build failed with 8 errors”, “[UNRESOLVED_IMPORT] Could not resolve '../../audio/FORMAT.json' in src/sound/index.ts”. Sparse inputs were incomplete. The static audit identified six missing tracked JSON files across eight imports. Restored those six files without source changes. See preflight.log for their Git IDs and import sites. The separate string ./lobby-still.json in src/ui/page/still.ts:9 is a runtime URL constant, not a module import.
