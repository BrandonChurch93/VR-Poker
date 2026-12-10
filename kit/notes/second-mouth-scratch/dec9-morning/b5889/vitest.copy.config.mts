// SCRATCH (B5929 (3)(a)): runs the one copy in b5889/ of the run tree; nothing under tests/ is read as a test by it.
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { include: ["b5889/*.copy.test.ts"], testTimeout: 30_000 } });
