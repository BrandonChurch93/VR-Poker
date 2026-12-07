export interface HeadFileInfo {
  headFile: string;
  headSha256: string;
  headBytes: number;
}

export interface BlindCellRecord extends HeadFileInfo {
  cell: string;
  man: string;
  tier: "rough" | "film";
  condition: string;
  lensDeg: number;
  askedTick: number;
  readBackTick: number;
  pngSha256: string;
}

export interface BlindCellEntry {
  record: BlindCellRecord;
  png: Buffer;
}

export function headFileInfo(man: string, tier: "rough" | "film", rootDir?: string): HeadFileInfo;
export function countDifferingBytes(a: Buffer, b: Buffer): number;
export function buildCellRecord(args: {
  cell: string | number;
  man: string;
  tier: "rough" | "film";
  condition: string;
  lensDeg: number;
  askedTick: number;
  readBackTick: number;
  png: Buffer;
  rootDir?: string;
}): BlindCellRecord;
export function assertTwoTiersDiffer(entries: readonly BlindCellEntry[]): void;
