// Offline projection, not an import of the game. No scan, write, CLI, media
// load or inference of approval from a present file. Review is per recording.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { inspectWordless } from "./wordless-admission";

type Identity = Readonly<{ id: string; man: string; cut: string; timingSha: string }>;
type Review = Identity & Readonly<{ receiptSha256: string }>;
// A reviewer must explicitly add a digest-bound entry here. Neither the
// admission result nor the pack report alone puts a voice on this list.
const reviewed: readonly Review[] = Object.freeze([]);
const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const hex = (s: unknown) => typeof s === "string" && /^[0-9a-f]{64}$/.test(s);
const read = (file: string) => readFileSync(file, "utf8");

// Original silent upper-face performances, before any future voiced rebake.
// A different gesture or a voiced copy cannot stand in for either one.
const originals = {
  "F1.07": { man: "Sal", digest: "c182950c41942c9eeb501b733e4797c3fa55a89e48a3299918320ed4f1f0eca4" },
  "F1.43": { man: "Donnie", digest: "ecdefc6836a249219ce87ea226e347dda540dd34b9a9d8ba59ffa8a4db68c847" },
} as const;
type Witness = keyof typeof originals;

export function witnessPolicy(entries: readonly Pick<Identity, "id" | "man">[]) {
  const seen = new Set<Witness>();
  return entries.map(({ id, man }) => {
    if (id !== "F1.07" && id !== "F1.43") throw Error("not a witness voice");
    if (man !== originals[id].man || seen.has(id)) throw Error(id + ": wrong owner or duplicate");
    seen.add(id);
    return Object.freeze({ id, man, most: 1 as const });
  });
}

export function requireOriginal(id: Witness, text: string | undefined) {
  if (!text || sha(text) !== originals[id].digest) throw Error(id + ": missing or changed silent gesture");
  return originals[id].digest;
}

// This lower gate also works for an existing voice under its own identity.
// It never selects a trigger or adds it to the reviewed witness list.
export function requireVoice(identity: Identity) {
  const { row, reason } = inspectWordless(identity.id);
  if (!row) throw Error(identity.id + ": " + reason);
  if (row.id !== identity.id || row.man !== identity.man ||
      row.cut !== identity.cut || row.timingSha !== identity.timingSha)
    throw Error(identity.id + ": recording differs from review");
  return row;
}

// The external cold-run receipt is itself part of the review. Its digest
// covers every field. This verifies the attestation, not a new decode.
function requireColdRun(id: Witness, review: Review, gesture: string) {
  if (!hex(review.receiptSha256)) throw Error(id + ": missing receipt digest");
  const text = read("pipeline/faces/records/witness/" + id + ".json");
  if (sha(text) !== review.receiptSha256) throw Error(id + ": changed cold-run receipt");
  const r = JSON.parse(text);
  const face = sha(read("public/faces/" + id + ".json"));
  const manifest = JSON.parse(read("public/audio/manifest.json"));
  const voice = manifest.record.voice.find((v: { id: string }) => v.id === id);
  if (r?.version !== 1 || r.id !== id || r.man !== review.man || r.cut !== review.cut ||
      r.timingSha !== review.timingSha || r.faceSha256 !== face || r.gestureSha256 !== gesture ||
      r.gestureAtButton !== true || r.faceFromPack !== true || !hex(r.packManifestSha256))
    throw Error(id + ": missing or mismatched face, fallback or pack proof");
  for (const codec of ["opus", "mp3"]) {
    const result = r.codecs?.[codec], shipped = voice.files[codec];
    if (result?.file !== shipped.file || !hex(result.sha256) || result.sha256.slice(0, 16) !== shipped.sha256 ||
        result.bytes !== shipped.bytes || result.cold !== true || result.fromPack !== true ||
        result.decodedBeforeCue !== true || result.faceReadyBeforeCue !== true || result.skipped !== false)
      throw Error(id + ": missing or failed cold " + codec + " evidence");
  }
}

/** The only future runtime artifact is the returned source. The handoff
 * must separately load the preserved gesture; never replace it with this table.
 * Nonempty projections need a reviewed, byte-identical gesture companion. */
export function projectWitnessVoices(entries: readonly Review[] = reviewed): string {
  const rows = witnessPolicy(entries).map(({ id, man, most }, i) => {
    const review = entries[i]!;
    let fallback: string | undefined;
    try { fallback = read("src/faces/gestures/" + id + ".json"); }
    catch { /* requireOriginal reports the same refusal for unreadable bytes. */ }
    const gesture = requireOriginal(id, fallback);
    const row = requireVoice(review);
    requireColdRun(id, review, gesture);
    const fields = { id, man, seconds: row.seconds, most };
    return "  " + JSON.stringify(id) + ": Object.freeze(" + JSON.stringify(fields) + "),";
  });
  return ["export const witnessVoices = Object.freeze({", ...rows.sort(), "});", ""].join("\n");
}
