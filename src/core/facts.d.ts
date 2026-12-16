// Facts the build writes down for the page: what exists in the repo when the site is built or served
// (vite.config.ts makes this module).
declare module "virtual:vr-poker-facts" {
  const facts: {
    files: string[];
    commit: string;
    configSha256: string;
    lookSha256: string;
    sdk: string;
    /**
     * The register's own totals of stand-ins (parts/PARTS.json), counted by the build (tools/lib/facts.mjs,
     * `registerFacts`; B8065, B8068): its rows, its stand-in rows, those by unit and their ids. Null or absent
     * where the build had no register; the page reads it through `registerOf` of src/capture/meninfo.ts.
     */
    register?: { rows: number; standIn: number; byUnit: Record<string, number>; ids: string[] } | null;
  };
  export default facts;
}
