/** `shop.items.3.name` -> `shop.items.*.name`. */
export function norm(dotted: string): string;
export interface ConfigReads {
  /** A key of the config (list places as `*`) -> the places that name it. */
  named: Map<string, string[]>;
  /** An object of the config handed on whole -> the places and the reason. */
  handed: Map<string, string[]>;
  /** Every place that names a key, as `file:line:key's own name`. */
  sites: Set<string>;
  noRule: [string, number][];
  counts: { files: number; places: number; objects: number; spreadObjects: number; twins: number };
}
export function configReads(options: { root: string; files: string[]; config?: string; pathReaders?: string[] }): Promise<ConfigReads>;
