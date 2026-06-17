import type { Installer } from "./index.js";

/**
 * Type-safe env validation with @t3-oss/env-nextjs + Zod. Ensures `zod` is in
 * the project dependencies (per the prompt's logic rule).
 */
export const envValidationInstaller: Installer = async (ctx) => {
  ctx.addDependencies({
    "@t3-oss/env-nextjs": "^0.11.1",
    zod: "^3.23.8",
  });

  await ctx.copyExtra("env/env.ts", "src/env.ts");
};
