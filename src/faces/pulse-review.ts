// Nonshipping, one-shot inspection. These are evidence commitments, NOT
// acceptances. Nothing in the game constructs a review or reads private WAVs.
import { matches, type Acceptance } from "../sound/gesture-approval";
import { readManifest, type Manifest, type SetName } from "../sound/manifest";
import { readLaughSound } from "./laugh-sound";
import { readPerformance } from "./performance";

export interface PulseReview {
  selection: Acceptance;
  item: unknown;
  voice: unknown;
  sets: unknown;
  regenerated: { timing: Uint8Array; face: Uint8Array };
  read: (path: string) => Uint8Array | undefined;
}

// B16980 five unchanged WAVs + B16942 single gain-only exception. Each
// commitment covers the tuple below, including the complete source record,
// item and both codec bytes. No digest comes from the manifest at runtime.
const evidence = new Map([
  ["F1.10.0e4e6ee25da8a3cbe43b4745261a5f7084da2f79d862f7a0488948d86574fa0e","5bd7eabf6765fd642e0b6111b43ca4d08c96602d208712ad6f110e635b7f75bc"],
  ["F1.11.687a4dd09695c97758ba9f453f922f8fff5bccde5e9c2b8da3d88f86a4339002","a0e720d7ebdb291f6cecca6315702aaffc0c57b4520a1cf480c9462c706efa19"],
  ["F1.12.5795a641342d00138527170ecffd71cd2aad3ff001139a0f22a8d198861f57e3","ffd3c074d784d5b433c9f1007176548b65ae3a26ab016de6c864a63da6c81ba4"],
  ["F1.14.80a0c96e8025f6c64797e49f66929972c426d75bec13c188b49fe9afd43fcb83","63a0f62d297c3604140a1478cbabe2e14dea2f3ccd7c481505beb66dc1bab2d0"],
  ["F1.43.a1a72476aacf0821550421b02c8e50790b9b0011847bf09961dbb5f39513cf74","e294e44bb127aebd7621eb50d145529209160d7eeec0ff41903cc84412cbaff8"],
  ["F1.42.31efaec715e9c6b0e0cd822d6a582b50486fd0928ac1097b3390ad338a01f095","14a744ce5319fb9a1bb6d664459e06a9e4148516e2f95d73ce300b2b14a29ab5"],
]);
export const impactAlias = "F1.42.31efaec715e9c6b0e0cd822d6a582b50486fd0928ac1097b3390ad338a01f095";
export const impactPcm = "8711da5f7c31ee4166d3c6ac8cd50ed6da4bc3000777023b8c1f8118ec77050a";

async function sha(bytes: Uint8Array) {
  const hash = await crypto.subtle.digest("SHA-256", new Uint8Array(bytes));
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
}

export async function inspectPulse(alias: string, raw: unknown, review: PulseReview,
  list?: Manifest | null, set?: SetName | null, packed?: Record<string, unknown>) {
  const expected = evidence.get(alias);
  if (!expected || !list || (set !== "first" && set !== "second")) return null;
  const { id, man, role, cut } = review.selection;
  if (id + "." + cut !== alias || !matches(list, { id, man, role, cut })) return null;
  const snapshot = JSON.stringify(raw);
  const [item, voice, sets] = JSON.parse(JSON.stringify([review.item, review.voice, review.sets]));
  const stem = "audio/voice/cuts/", wav = stem + id + ".wav";
  const pcm = alias === impactAlias ? stem + "levelled/" + id + ".wav" : wav;
  const opus = "public/audio/opus/voice/" + alias, mp3 = "public/audio/mp3/voice/" + alias;
  const read = (path: string) => {
    const data = review.read(path);
    if (!data?.length) throw Error("missing private evidence");
    return new Uint8Array(data);
  };
  const source = read(wav);
  const files = [source, read(stem + id + ".json"), pcm === wav ? source : read(pcm),
    read(opus + ".ogg"), read(mp3 + ".mp3"), read(opus + ".json"), read(mp3 + ".json"),
    read("public/faces/" + alias + ".json")];
  const hashes = await Promise.all(files.map(sha));
  if (await sha(review.regenerated.timing) !== hashes[5] || await sha(review.regenerated.face) !== hashes[7]) return null;
  if (hashes[0] !== cut || hashes[2] !== (alias === impactAlias ? impactPcm : cut) || hashes[5] !== hashes[6]) return null;
  const tuple = JSON.stringify([id, man, role, cut, item, voice, sets, hashes]);
  if (await sha(new TextEncoder().encode(tuple)) !== expected) return null;
  const checked = readManifest({version:1, sets, items:{[id]:item}});
  if (checked.problems.length || list.version !== 1 ||
      JSON.stringify(checked.manifest.items[id]) !== JSON.stringify(list.items[id]) ||
      JSON.stringify(checked.manifest.sets) !== JSON.stringify(list.sets)) return null;
  // Consume only authenticated snapshots; never re-fetch optional metadata
  // or let a cached pack supply different marks after verification.
  const parse = (i: number) => JSON.parse(new TextDecoder().decode(files[i]));
  if (packed && (JSON.stringify(packed[opus.slice(7) + ".json"]) !== JSON.stringify(parse(5)) ||
      JSON.stringify(packed[mp3.slice(7) + ".json"]) !== JSON.stringify(parse(6)))) return null;
  const face = parse(7);
  if (JSON.stringify(face) !== snapshot || JSON.stringify(raw) !== snapshot || face.id !== alias ||
      face.made.sound !== hashes[2].slice(0,16) || face.timing.sha !== hashes[5].slice(0,16)) return null;
  const perf = readPerformance(face), sound = readLaughSound(parse(set === "first" ? 5 : 6));
  if (!perf || !sound || perf.man !== man || perf.silent || perf.kind !== "sound" ||
      perf.timing.from !== "pulses" || perf.words.length || sound.seconds !== perf.seconds) return null;
  perf.sound = sound;
  return perf;
}
