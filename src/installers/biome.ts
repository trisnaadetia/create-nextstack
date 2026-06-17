import type { Installer } from "./index.js";

/** Biome (linter + formatter) as an all-in-one alternative to ESLint+Prettier. */
export const biomeInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ "@biomejs/biome": "^1.9.4" }, true);

  ctx.addScripts({
    lint: "biome lint .",
    format: "biome format --write .",
    check: "biome check --write .",
  });

  await ctx.copyExtra("tooling/biome/biome.json", "biome.json");
};
