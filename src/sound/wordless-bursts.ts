import { readLaughSound } from "../faces/laugh-sound";
import type { Acceptance } from "./gesture-approval";

// Private preparation only. The caller supplies the independently checked
// receipt, not a digest reported by a sidecar. No discovery or asset fetch
// at onset. This can only remove opportunities from an existing reader.
export type BurstWindows = Readonly<Record<string, Readonly<{ seconds: number; endFrame: number }>>>;
const prepared = new WeakSet<BurstWindows>();
export const burstOf = (windows: BurstWindows, alias: string) => prepared.has(windows) ? windows[alias] : undefined;
export async function prepareBurstWindows(cuts: readonly Acceptance[], hashes: Readonly<Record<string, string>>,
  read: (path: string) => Uint8Array | undefined | Promise<Uint8Array | undefined>): Promise<BurstWindows> {
  const out: Record<string, { seconds: number; endFrame: number }> = Object.create(null);
  for (const { id, man, cut } of cuts) {
    if (!/^F1\.\d{2}$/.test(id) || !/^[a-f0-9]{64}$/.test(cut) || cuts.filter(c => c.id === id).length !== 1) continue;
    const alias = id + "." + cut;
    const opus = "public/audio/opus/voice/" + alias + ".json", mp3 = opus.replace("/opus/", "/mp3/");
    const pin = hashes[opus];
    if (!pin || !/^[a-f0-9]{64}$/.test(pin) || pin !== hashes[mp3]) continue;
    try {
      const a = await read(opus), b = await read(mp3);
      if (!a?.length || a.length !== b?.length) continue;
      const bytes = new Uint8Array(a);
      if (!bytes.every((v, i) => v === b[i])) continue;
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      if (Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2, "0")).join("") !== pin) continue;
      const row = JSON.parse(new TextDecoder().decode(bytes));
      const data = readLaughSound(row);
      if (!data || row.id !== id || row.kind !== "sound" || row.speaker !== man ||
          row.timing?.passed !== true || row.timing.cut !== cut.slice(0, 16) || row.timing.state !== "no words" ||
          !Array.isArray(row.wordTimes) || row.wordTimes.length || row.seconds !== data.seconds) continue;
      const [from, to] = data.bursts[0]!;
      if (!(0 <= from && from < to && to <= data.seconds)) continue;
      const endFrame = Math.round(to * 48000);
      if (!Number.isSafeInteger(endFrame) || endFrame <= Math.round(from * 48000)) continue;
      out[alias] = Object.freeze({ seconds: data.seconds, endFrame });
    } catch {
      // A missing, unreadable or unverified pair never falls back to the shorter guard.
    }
  }
  prepared.add(out);
  return Object.freeze(out);
}
