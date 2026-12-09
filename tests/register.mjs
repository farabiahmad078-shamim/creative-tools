/* Registers the extensionless-import resolve hook (tests/loader.mjs)
   for the test process. Loaded with `node --test --import
   ./tests/register.mjs tests/`. */
import { register } from "node:module";

register("./loader.mjs", import.meta.url);
