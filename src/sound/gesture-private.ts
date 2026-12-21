// B16991 engineering candidate, not a production acceptance. B16980 pins,
// including the unnormalised voice record, not just the filename prefix.
import { allowedGestures, type Acceptance } from "./gesture-approval";
import { prepareBurstWindows } from "./wordless-bursts";
import type { Manifest, SetName } from "./manifest";
import type { World } from "../core/world";

const pins = [
  { id: "F1.10", man: "Sal", role: "wordless", endFrame: 25440,
    item: "d6e09795655e5294b26a525721bce0740036bf62ff950d4eff62f481a9dafec1",
    cut: "0e4e6ee25da8a3cbe43b4745261a5f7084da2f79d862f7a0488948d86574fa0e",
    row: "cdd24c528a075ab706830e0d99d9c3d90f4a5a1739f152f1783d4dfa101d285f",
    face: "acd8d7a526f7fb9c1fb76c970fa2ed8381a2fd5abbab831ff222e4dd3054d054",
    first: "e6cdccab1faa4abbf8115596713c4d7e37a937e8657789f8d0fea3ea22febb29",
    second: "3cdcdb1b2b05851a6720c9354d05a4479dd0bb67897d583ef75cd1c55534e836",
    timing: "b320416158464c752d90e2e25e47937fed9151ff9ee0036de0f772508951a5ad" },
  { id: "F1.43", man: "Donnie", role: "wordless", endFrame: 20640,
    item: "19a8dd36e4e07ecc9eff8f176680967d7331f3380efb10ef73b80376ab3952b8",
    cut: "a1a72476aacf0821550421b02c8e50790b9b0011847bf09961dbb5f39513cf74",
    row: "0d4d819b05a01a78bbd969f8d633edeeb2eb39ec494d7deef87d481a37b8ecb3",
    face: "f2b8c24906b51ffc60e6cd6328444424ee9da0ea46760fb6f5cf2b2ab4ebae41",
    first: "ee1dc7b6bd8ad1272b2bde6fc087b5c91bbd5844ba56420517be9fae4ab08af9",
    second: "d8d9227d3bb5a8efadd6a25f16af483e1fbf5854b9843d15bb34e7f14709d071",
    timing: "1ca90ffecaf2afd19c1e3fb932f46bd9f754eb412d94e7135bdabc7c7b37f1c0" },
] as const;
const stem = (a: Acceptance) => a.id + "." + a.cut;
export const privateFaces = pins.map(a => ({ id: a.id, alias: stem(a), endFrame: a.endFrame }));
const hash = async (value: string | ArrayBuffer) => {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2, "0")).join("");
};
export async function exactPulse(alias: string, raw: unknown) {
  const pin = pins.find(a => stem(a) === alias);
  return !!pin && await hash(JSON.stringify(raw) + "\n") === pin.face;
}

// Keep the result on this list only. No ambient enable bit and no
// dependence on which probe decoded, the audio clock or a worker.
const checks = new WeakMap<Manifest, Promise<boolean>>();
export const privateList = (list: Manifest) => checks.get(list);
export function bindPrivateList(list: Manifest, raw: unknown) {
  if (!pins.every(a => list.items[a.id]?.pieces[0]?.file === "voice/" + stem(a))) return;
  const check = async () => {
    const r = raw as { sets: unknown; items: Record<string, unknown>; privatePair?: unknown;
      record: { voice: { id: string; piece: string }[] } };
    // Compact receipts are only valid in the absence of a full record.
    // A mixed list must never bypass the raw row checks.
    const compact = Object.hasOwn(r, "privatePair");
    if (compact ? Object.hasOwn(r, "record") || !Array.isArray(r.privatePair) ||
        r.privatePair.length !== pins.length : !Array.isArray(r.record?.voice)) return false;
    if (allowedGestures(list, pins).length !== 2 ||
        await hash(JSON.stringify(r.sets)) !== "6891fe1cd7b79087941018fc50b7cd4c10cd33b9145ad1823c2b9c1449cf65f1") return false;
    for (const [i, a] of pins.entries()) {
      if (compact) {
        if (!Array.isArray(r.privatePair) || r.privatePair[i] !== a.row ||
            await hash(JSON.stringify(r.items[a.id])) !== a.item) return false;
      } else {
        const rows = r.record.voice.filter(v => v.id === a.id || v.piece === a.id);
        if (rows.length !== 1 || await hash(JSON.stringify([r.items[a.id], rows[0]])) !== a.row) return false;
      }
      if (Object.entries(list.items).some(([key, item]) => key !== a.id &&
          item.pieces.some(p => p.file === "voice/" + stem(a)))) return false;
    }
    return true;
  };
  checks.set(list, check().catch(() => false));
}

export async function privateAudio(list: Manifest, set: SetName, base: string,
  resident: (id: string) => ArrayBuffer | undefined, fetchBytes: (url: string) => Promise<ArrayBuffer | null>) {
  if (!await privateList(list)) return;
  const files = new Map<string, ArrayBuffer>();
  const hashes: Record<string, string> = {};
  for (const a of pins) {
    const data = resident(a.id);
    if (!data || await hash(data) !== a[set]) return;
    files.set(a.id, data);
    const other = set === "first" ? "second" : "first";
    const url = other === "first" ? "opus/voice/" + stem(a) + ".ogg" : "mp3/voice/" + stem(a) + ".mp3";
    const alternate = await fetchBytes(base + url);
    if (!alternate || await hash(alternate) !== a[other]) return;
    for (const dir of ["opus", "mp3"]) hashes["public/audio/" + dir + "/voice/" + stem(a) + ".json"] = a.timing;
  }
  const windows = await prepareBurstWindows(pins, hashes, async path => {
    const bytes = await fetchBytes(base + path.slice("public/audio/".length));
    return bytes ? new Uint8Array(bytes) : undefined;
  });
  const current = () => pins.every(a => files.get(a.id) === resident(a.id));
  if (current() && pins.every(a => windows[stem(a)]?.endFrame === a.endFrame))
    return { cuts: allowedGestures(list, pins), windows, current };
}
export type PrivateAudio = NonNullable<Awaited<ReturnType<typeof privateAudio>>>;

// A rounded speech tick can precede EOF (A9.22: 160 samples).
// Conservative scheduled end, never a decoder's duration/currentTime.
// A cut can only make this guard longer, not let a gesture through early.
export function scheduledVoice(w: Readonly<World>, list: Manifest, hz: number) {
  const events = w.sound.events;
  for (let i = events.length - 1; i >= 0; i--) {
    const row = events[i]!;
    if (row.action !== "play" || row.kind !== "line" || row.tick >= w.tick) continue;
    const seconds = list.items[row.id]?.pieces[0]?.seconds;
    if (seconds && (w.tick - row.tick - 1 + row.offsetTicks) * row.rate * 48000 <
        Math.round(seconds * 48000) * hz) return true;
  }
  return false;
}
