import type { Installer } from "./index.js";

/**
 * CSS Modules styling. No extra dependencies — Next.js supports `*.module.css`
 * out of the box. We provide a scoped stylesheet and a page that consumes it,
 * plus a minimal global reset.
 */
export const cssModulesInstaller: Installer = async (ctx) => {
  await ctx.copyExtra("styling/css-modules/globals.css", "src/app/globals.css");
  await ctx.copyExtra("styling/css-modules/page.module.css", "src/app/page.module.css");
  await ctx.copyExtra("styling/css-modules/page.tsx", "src/app/page.tsx");
};
