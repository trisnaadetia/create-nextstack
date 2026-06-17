import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node18",
  outDir: "dist",
  clean: true,
  minify: false,
  splitting: false,
  sourcemap: false,
  dts: false,
  // Prepend the shebang so `dist/index.js` is directly executable as a bin.
  banner: {
    js: "#!/usr/bin/env node",
  },
  // NOTE on templates: we do NOT bundle or copy `template/` here.
  // It lives at the package root and ships via the `files` field in package.json.
  // At runtime it is resolved relative to `dist/index.js` (see utils/paths.ts).
});
