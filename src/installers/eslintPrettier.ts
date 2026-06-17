import type { Installer } from "./index.js";

/** ESLint (flat config, Next 15 style) + Prettier. */
export const eslintPrettierInstaller: Installer = async (ctx) => {
  ctx.addDependencies(
    {
      eslint: "^9.17.0",
      "eslint-config-next": "^15.1.0",
      "eslint-config-prettier": "^9.1.0",
      "@eslint/eslintrc": "^3.2.0",
      prettier: "^3.4.1",
    },
    true,
  );

  ctx.addScripts({
    lint: "next lint",
    format: 'prettier --write "**/*.{ts,tsx,js,jsx,json,css,md}"',
  });

  await ctx.copyExtra("tooling/eslint/eslint.config.mjs", "eslint.config.mjs");
  await ctx.copyExtra("tooling/eslint/.prettierrc.json", ".prettierrc.json");
  await ctx.copyExtra("tooling/eslint/.prettierignore", ".prettierignore");
};
