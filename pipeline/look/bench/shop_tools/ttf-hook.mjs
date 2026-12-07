// A tool run under tsx cannot read the card's two faces as Vite does (`.ttf?url`, src/shop/type.ts): this hook
// gives such an import the file's own address, so that a bench tool that loads the card's drawer
// (pipeline/look/bench/shop_tools/drawtime.ts) starts. It draws nothing and is no part of the game.
//   npx tsx --import ./pipeline/look/bench/shop_tools/ttf-hook.mjs pipeline/look/bench/shop_tools/drawtime.ts
import { register } from "node:module";

const hooks = `
export async function resolve(specifier, context, next) {
  if (/\\.ttf\\?url$/.test(specifier)) return { url: new URL(specifier, context.parentURL).href, shortCircuit: true };
  return next(specifier, context);
}
export async function load(url, context, next) {
  if (/\\.ttf\\?url$/.test(url)) return { format: "module", source: "export default " + JSON.stringify(url.replace(/\\?url$/, "")) + ";", shortCircuit: true };
  return next(url, context);
}
`;
register("data:text/javascript," + encodeURIComponent(hooks));
