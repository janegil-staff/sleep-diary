// tests/hooks.mjs – lets node:test read "@/…" imports
import { registerHooks } from "node:module";
registerHooks({
  resolve: (s, c, next) => next(s.startsWith("@/") ? new URL(`../src/${s.slice(2)}.js`, import.meta.url).href : s, c),
});
