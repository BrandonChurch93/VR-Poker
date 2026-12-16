// Only the smaller hosted player defines this flag as true. The full embedded
// preview, local development and the recording build still offer every tier.
declare const __VR_POKER_PLAY_ONLY__: boolean;
export const playOnly = (): boolean =>
  typeof __VR_POKER_PLAY_ONLY__ !== "undefined" && __VR_POKER_PLAY_ONLY__;

// In a sandboxed frame even reading this property may throw. Caching is an
// optimization, never a condition for entering the room.
export const siteWorker = (): ServiceWorkerContainer | undefined => {
  if (playOnly() || typeof navigator === "undefined") return;
  try {
    return navigator.serviceWorker;
  } catch {
    return;
  }
};
