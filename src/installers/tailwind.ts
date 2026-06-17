import type { Installer } from "./index.js";

/**
 * Tailwind CSS v4 setup for Next.js.
 *
 * v4 needs no `tailwind.config.js`: the PostCSS plugin (`@tailwindcss/postcss`)
 * plus a single `@import "tailwindcss"` in the global stylesheet is enough.
 */
export const tailwindInstaller: Installer = async (ctx) => {
  ctx.addDependencies(
    {
      tailwindcss: "^4.0.0",
      "@tailwindcss/postcss": "^4.0.0",
      postcss: "^8.4.0",
    },
    true,
  );

  await ctx.copyExtra(
    "styling/tailwind/postcss.config.mjs",
    "postcss.config.mjs",
  );
  await ctx.copyExtra("styling/tailwind/globals.css", "src/app/globals.css");
  await ctx.copyExtra("styling/tailwind/page.tsx", "src/app/page.tsx");
};
