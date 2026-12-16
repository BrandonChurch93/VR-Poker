// Types for tools/lib/diststamp.mjs (B4837), so the tests that call it compile.
export const STAMP_NAME: string;
export interface TreeMark {
  commit: string;
  changes: string;
}
export interface DistStamp extends TreeMark {
  index: string;
  embedded?: boolean;
  [more: string]: unknown;
}
export interface Where {
  root: string;
  distDir?: string;
  stampPath?: string;
  embedded?: boolean;
}
export interface DistRead {
  ok: boolean;
  why: string;
  tree: TreeMark;
  stamp: DistStamp | null;
}
export function treeMark(root: string): TreeMark;
export function distMark(distDir: string): string;
export function readDistStamp(stampPath: string): DistStamp | null;
export function clearDistStamp(stampPath: string): void;
export function writeDistStamp(o: Where & { tree?: TreeMark; extra?: Record<string, unknown> }): DistStamp;
export function distOfTree(o: Where): DistRead;
export function distForThisTree(
  o: Where & { command: string; present?: () => boolean; run?: (command: string) => void },
): { built: boolean; ok: boolean; why: string; after?: string };
