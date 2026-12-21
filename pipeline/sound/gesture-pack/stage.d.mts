// Structural subset of the runtime Acceptance, without importing the game.
export interface ProposedGesture {
  id: string;
  man: "Sal" | "Vince" | "Donnie";
  role: "wordless" | "breath-only" | "toothpick";
  cut: string;
}
export interface TrustedReview extends ProposedGesture {
  approved: true;
  model: "eleven_v4";
  review: string;
  record: string;
  original: string;
  opus: string;
  mp3: string;
  timing: string;
}
export interface GesturePackage {
  row: Record<string, unknown>;
  bytes: ReadonlyMap<string, Uint8Array>;
}
export interface GestureAudit {
  baseline: string;
  manifest: string;
  rows: readonly {
    id: string;
    originalRecord: string;
    stagedRecord: string;
    original: string;
    cut: string;
    members: readonly { path: string; sha256: string }[];
  }[];
}
export function stageGestures(
  baselineBytes: Uint8Array,
  trustedReviews: readonly TrustedReview[],
  incoming: readonly GesturePackage[],
): {
  directory: "out/work/gesture-proposal";
  manifest: Record<string, unknown>;
  proposed: readonly ProposedGesture[];
  audit: GestureAudit;
};
