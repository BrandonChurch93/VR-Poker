// What trial.mjs gives to a test (tests/world.bench.test.ts). The page's side of it is plain JavaScript.
export declare const ownWideShown: (trial?: { built?: boolean; ownWide?: boolean; [key: string]: unknown }) => boolean;
export declare const applyTrial: (page: unknown, trial: Record<string, unknown>) => Promise<Record<string, unknown>>;
