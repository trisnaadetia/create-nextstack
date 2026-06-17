import type { Installer } from "./index.js";

/**
 * MUI (Material UI) v6 with Emotion, wired for the App Router via
 * `AppRouterCacheProvider` (correct SSR style injection). The theme registry is
 * registered as a provider so it composes with any other providers.
 */
export const muiInstaller: Installer = async (ctx) => {
  ctx.addDependencies({
    "@mui/material": "^6.1.9",
    "@mui/material-nextjs": "^6.1.9",
    "@emotion/react": "^11.13.5",
    "@emotion/styled": "^11.13.5",
    "@emotion/cache": "^11.13.5",
  });

  await ctx.copyExtra(
    "styling/mui/theme-registry.tsx",
    "src/components/providers/theme-registry.tsx",
  );
  await ctx.copyExtra("styling/mui/globals.css", "src/app/globals.css");
  await ctx.copyExtra("styling/mui/page.tsx", "src/app/page.tsx");

  ctx.addProvider({
    componentName: "ThemeRegistry",
    importPath: "../components/providers/theme-registry",
  });
};
