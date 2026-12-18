import { noteDecodeProgress, onPageShutdown } from "../../core/packs";
import type { World } from "../../core/world";
import { waitForButtonLines, type ButtonDecodeSound } from "./button-decode";

interface OpeningSound extends ButtonDecodeSound {
  stats(): { loader: { files: number; loaded: number; onShelf: number; buttonDone: boolean } | null };
  buttonReady(): Promise<unknown>;
}

// The stage being ready is not the first draw. If that draw fails, the loaders that
// would start there may never answer. Stop the whole wait, not only its progress timer.
export const waitForSeat = async (
  started: Promise<{ state(): unknown }>,
  opening: AbortController,
  sound: OpeningSound,
  facesReady: () => Promise<unknown>,
  portraitsReady: () => Promise<unknown>,
  phase: "lobby" | "press" = "lobby",
): Promise<void> => {
  const { signal } = opening;
  const unsubscribe = onPageShutdown(() => opening.abort());
  let interrupt!: () => void;
  const stopped = new Promise<never>((_, reject) => {
    interrupt = () => reject(signal.reason);
    if (signal.aborted) interrupt();
    else signal.addEventListener("abort", interrupt);
  });
  // On a press the world may be a new night, with different opening lines.
  // Check those lines again but never restart the lobby progress readout.
  const poll = phase === "press" ? undefined : setInterval(() => {
    const l = sound.stats().loader;
    if (!l || l.files <= 0) return;
    const estButton = Math.max(1, Math.round((l.files - l.onShelf) * 0.56));
    noteDecodeProgress(l.buttonDone ? 1 : Math.min(0.98, l.loaded / estButton));
  }, 100);
  try {
    const api = await Promise.race([started, stopped]);
    signal.throwIfAborted();
    await Promise.race([Promise.all([sound.buttonReady(), facesReady(), portraitsReady()]), stopped]);
    signal.throwIfAborted();
    const w = api.state() as World | null;
    if (w) await waitForButtonLines(w, sound, { signal });
    signal.throwIfAborted();
    if (phase === "lobby") noteDecodeProgress(1);
  } finally {
    clearInterval(poll);
    signal.removeEventListener("abort", interrupt);
    unsubscribe();
  }
};
