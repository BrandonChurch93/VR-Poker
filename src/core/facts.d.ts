// Facts the build writes down for the page: what exists in the repo when the site is built or served
// (vite.config.ts makes this module).
declare module "virtual:vr-poker-facts" {
  const facts: {
    files: string[];
    commit: string;
    configSha256: string;
    lookSha256: string;
    sdk: string;
  };
  export default facts;
}
