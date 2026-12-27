// Lets plain Node run the project's TypeScript: "@/lib/x" becomes <project>/lib/x.ts
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith("@/")) return next(specifier, context);
    return { url: new URL(`${specifier.slice(2)}.ts`, root).href, shortCircuit: true };
  },
});
