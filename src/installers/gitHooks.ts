import type { Installer } from "./index.js";

/**
 * Husky + lint-staged + commitlint. The lint-staged config adapts to the chosen
 * linter (Biome vs ESLint+Prettier). `prepare` is guarded so `install` never
 * fails when there is no git repo yet.
 */
export const gitHooksInstaller: Installer = async (ctx) => {
  ctx.addDependencies(
    {
      husky: "^9.1.7",
      "lint-staged": "^15.2.10",
      "@commitlint/cli": "^19.6.0",
      "@commitlint/config-conventional": "^19.6.0",
    },
    true,
  );

  ctx.addScripts({ prepare: "husky || true" });

  await ctx.copyExtra("tooling/git-hooks/pre-commit", ".husky/pre-commit");
  await ctx.copyExtra("tooling/git-hooks/commit-msg", ".husky/commit-msg");
  await ctx.copyExtra(
    "tooling/git-hooks/commitlint.config.mjs",
    "commitlint.config.mjs",
  );

  const lintStaged =
    ctx.stack.linter === "biome"
      ? "tooling/git-hooks/lintstaged.biome.json"
      : "tooling/git-hooks/lintstaged.eslint.json";
  await ctx.copyExtra(lintStaged, ".lintstagedrc.json");
};
