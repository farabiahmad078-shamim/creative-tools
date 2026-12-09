/* ESM resolve hook for the test suite: the store's lib files use
   extensionless relative imports (Next.js resolves them), which
   plain Node cannot. This hook appends `.js` / `.json` so
   `node --test` can import them directly — no bundler, no new
   dependencies. Loaded via tests/register.mjs. */
import { pathToFileURL, fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import path from "node:path";

export async function resolve(specifier, context, nextResolve) {
  if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    !/\.[a-zA-Z0-9]+$/.test(specifier.split("?")[0])
  ) {
    const parentPath = fileURLToPath(context.parentURL);
    const base = path.resolve(path.dirname(parentPath), specifier);
    for (const ext of [".js", ".json"]) {
      if (existsSync(base + ext)) {
        return { url: pathToFileURL(base + ext).href, shortCircuit: true };
      }
    }
  }
  return nextResolve(specifier, context);
}
