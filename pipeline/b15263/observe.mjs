// Wrap only the call from the production shop. No change to arguments, returns or memory.
export async function resolve(specifier, context, next) {
  if (specifier === "./coins" && context.parentURL?.endsWith("/src/shop/system.ts"))
    return { shortCircuit: true, url: new URL("coins.mjs", import.meta.url).href };
  return next(specifier, context);
}
