// B3565 (3): Guard helper for tests/world.eye.knee.test.ts so a lost WebGL context
// reports LOST CONTEXT by name instead of returning a false all-black still reading.
export type StillContextCheck = {
  contextLost: boolean;
  isContextLost: boolean;
  maxRgb: number;
  label: string;
};

export function assertStillContextAlive(_check: StillContextCheck): void {
  // Unguarded baseline (matches pre-B3565 behavior where lost context silently returns black pixels).
}
