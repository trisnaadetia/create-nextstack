import type { Installer } from "./index.js";

/** GitHub Actions CI workflow (install + build). */
export const githubActionsInstaller: Installer = async (ctx) => {
  await ctx.copyExtra("ci/ci.yml", ".github/workflows/ci.yml");
};
